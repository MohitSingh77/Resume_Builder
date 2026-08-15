// const { OpenAI } = require('openai'); // Uncomment to use real AI
// const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Extract text from buffer (simplified - you can add pdf-parse, mammoth etc.)
 */
const extractText = (buffer, mimetype) => {
  // For demo, we return a placeholder. 
  // Integrate pdf-parse (PDF) or mammoth (DOCX) here.
  return "Professional with 5 years of experience in software development. Led teams and delivered projects on time.";
};

/**
 * Calculate ATS Score and generate suggestions
 */
const analyzeResume = async (fileBuffer, mimetype) => {
  // 1. Extract text
  const text = extractText(fileBuffer, mimetype);

  // 2. Simulated Score (60-95)
  const score = Math.floor(Math.random() * 35) + 60;

  // 3. Generate Suggestions (AI or Static)
  const suggestions = [
    'Add more quantifiable achievements (e.g., "increased sales by 20%")',
    'Use action verbs like "led", "developed", "implemented"',
    'Include relevant keywords from the job description',
    'Ensure your resume is 1-2 pages max',
    'Add a professional summary at the top',
  ];

  // --- OPTIONAL: REAL AI INTEGRATION ---
  /*
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        { role: "system", content: "You are an expert ATS resume reviewer. Provide 5 concise, actionable suggestions." },
        { role: "user", content: `Analyze this resume and give 5 tips to improve its ATS score: ${text}` }
      ],
      max_tokens: 300,
    });
    const aiSuggestions = response.choices[0].message.content.split('\n').filter(s => s.trim().length > 0);
    // Replace static suggestions with AI ones
    // suggestions = aiSuggestions;
  } catch (error) {
    console.error('OpenAI Error:', error.message);
  }
  */

  return {
    score,
    suggestions,
    extractedText: text,
  };
};

/**
 * Enhance user details using AI to build a stronger profile
 */
const enhanceProfile = async (userDetails) => {
  // If you have an API key, this will rewrite the "projects" field to sound more professional
  /*
  try {
    const prompt = `Rewrite the following project/experience summary to be more impactful and professional for a resume. Keep it concise: ${userDetails.projects || 'N/A'}`;
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
    });
    return response.choices[0].message.content;
  } catch (error) {
    console.error('Enhancement error:', error);
    return userDetails.projects;
  }
  */
  return userDetails.projects || 'Experienced professional with a strong track record.';
};

module.exports = { analyzeResume, enhanceProfile };
