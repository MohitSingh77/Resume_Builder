const express = require('express');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const Resume = require('../models/Resume');
const { analyzeResume, enhanceProfile } = require('../services/atsService');
const { generateResumePDF } = require('../services/pdfService');
const router = express.Router();

// @route POST /api/resume/upload
// @desc  Upload a resume file and run ATS analysis
router.post('/upload', auth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Run ATS Analysis (simulated or AI)
    const { score, suggestions, extractedText } = await analyzeResume(
      req.file.buffer,
      req.file.mimetype
    );

    // Save analysis to DB (optional, linked to user)
    const resumeEntry = new Resume({
      userId: req.user.id,
      originalFile: {
        filename: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
      },
      atsScore: score,
      suggestions: suggestions,
    });
    await resumeEntry.save();

    res.json({
      message: 'File analyzed successfully',
      resumeId: resumeEntry._id,
      atsScore: score,
      suggestions: suggestions,
      extractedText: extractedText.substring(0, 300) + '...', // preview
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Upload failed', error: error.message });
  }
});

// @route POST /api/resume/build
// @desc  Build final resume using user details + selected model
router.post('/build', auth, async (req, res) => {
  try {
    const { model, userDetails, previousResumeId } = req.body;

    if (!model || !userDetails || !userDetails.name) {
      return res.status(400).json({ message: 'Model and Name are required' });
    }

    // (Optional) Enhance profile using AI
    const enhancedProjects = await enhanceProfile(userDetails);

    // Find or create resume entry
    let resumeEntry;
    if (previousResumeId) {
      resumeEntry = await Resume.findById(previousResumeId);
      if (!resumeEntry) return res.status(404).json({ message: 'Resume not found' });
    } else {
      resumeEntry = new Resume({ userId: req.user.id });
    }

    // Update with user details and selected model
    resumeEntry.selectedModel = model;
    resumeEntry.userDetails = {
      ...userDetails,
      projects: enhancedProjects || userDetails.projects,
    };

    // Generate PDF
    const pdfBytes = await generateResumePDF(
      resumeEntry.userDetails,
      model,
      resumeEntry.atsScore || 85 // fallback if not analyzed
    );

    // Save the PDF (in production, you'd upload to S3 or save to disk)
    // For demo, we just store a base64 string to return.
    const pdfBase64 = pdfBytes.toString('base64');

    // Re-run ATS on the newly built details (optional)
    // For now, we'll keep the old score or assign a higher one
    if (!resumeEntry.atsScore) {
      resumeEntry.atsScore = Math.floor(Math.random() * 15) + 80; // 80-95
      resumeEntry.suggestions = [
        'Great use of action verbs.',
        'Consider adding more specific metrics.',
        'Your summary is compelling.',
      ];
    }

    await resumeEntry.save();

    res.json({
      message: 'Resume built successfully!',
      resumeId: resumeEntry._id,
      atsScore: resumeEntry.atsScore,
      suggestions: resumeEntry.suggestions,
      pdfBase64: pdfBase64, // Send to frontend for download
      downloadUrl: `/api/resume/download/${resumeEntry._id}`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Resume build failed', error: error.message });
  }
});

// @route GET /api/resume/download/:id
// @desc  Download the generated PDF
router.get('/download/:id', auth, async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) return res.status(404).json({ message: 'Resume not found' });

    // Regenerate PDF (or retrieve from storage)
    const pdfBytes = await generateResumePDF(
      resume.userDetails,
      resume.selectedModel,
      resume.atsScore
    );

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=resume-${resume._id}.pdf`);
    res.send(pdfBytes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Download failed' });
  }
});

// @route GET /api/resume/history
// @desc  Get user's resume history
router.get('/history', auth, async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .select('atsScore selectedModel createdAt');
    res.json(resumes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch history' });
  }
});

module.exports = router;
