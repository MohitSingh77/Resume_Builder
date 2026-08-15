const mongoose = require('mongoose');

const ResumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  originalFile: {
    filename: String,
    size: Number,
    mimetype: String,
  },
  atsScore: {
    type: Number,
    min: 0,
    max: 100,
  },
  suggestions: [String],
  selectedModel: {
    type: String,
    default: 'Classic Pro',
  },
  userDetails: {
    name: String,
    profession: String,
    experienceLevel: String,
    phone: String,
    projects: String,
    socialLinks: {
      github: String,
      linkedin: String,
      facebook: String,
      instagram: String,
      whatsapp: String,
      twitter: String,
    },
  },
  generatedPdfPath: {
    type: String, // Could be a file path or a cloud URL
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Resume', ResumeSchema);
