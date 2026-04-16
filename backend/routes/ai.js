const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const File = require('../models/File');
const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// @desc    Chat with a specific PDF/File using AI
// @route   POST /api/ai/chat/:fileId
router.post('/chat/:fileId', protect, async (req, res) => {
  const { message, history } = req.body;
  const fileId = req.params.fileId;

  try {
    const file = await File.findById(fileId);
    if (!file) return res.status(404).json({ message: 'File not found' });

    // In a real production app, we would Fetch the text content of the file
    // For this implementation, we use the title, description and AI summary 
    // to provide context for the "Study Assistant"
    
    const systemPrompt = `
      You are the "Zyllabus Study Assistant". 
      You are helping a student understand a document titled: "${file.title}"
      Subject: ${file.subjectName}
      Context: ${file.description}
      Summary: ${file.aiSummary}
      
      Instructions:
      1. Be concise and academic.
      2. If the student asks something outside the scope of this topic, politely redirect them.
      3. Use markdown for formatting.
    `;

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        ...history.map(h => ({ role: h.role, content: h.content })),
        { role: 'user', content: message }
      ],
      model: 'llama-3.3-70b-versatile',
    });

    res.json({ response: chatCompletion.choices[0].message.content });
  } catch (error) {
    res.status(500).json({ message: 'AI Assistant currently unavailable: ' + error.message });
  }
});

// @desc    Generate a quiz from a document
// @route   POST /api/ai/generate-quiz/:fileId
router.post('/generate-quiz/:fileId', protect, async (req, res) => {
  const fileId = req.params.fileId;
  try {
    const file = await File.findById(fileId);
    if (!file) return res.status(404).json({ message: 'File not found' });

    const systemPrompt = `
      You are an academic examiner. Generate 10 multiple-choice questions based on the following document context:
      Title: ${file.title}
      Subject: ${file.subjectName}
      Context: ${file.description}
      Summary: ${file.aiSummary}

      Return ONLY a JSON array of objects with this structure:
      {
        "questions": [
          {
            "questionText": "...",
            "options": ["A", "B", "C", "D"],
            "correctAnswer": "...",
            "explanation": "..."
          }
        ]
      }
    `;

    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'system', content: systemPrompt }],
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' }
    });

    res.json(JSON.parse(chatCompletion.choices[0].message.content));
  } catch (error) {
    res.status(500).json({ message: 'Quiz generation failed: ' + error.message });
  }
});

// @desc    Convert raw transcript to structured notes
// @route   POST /api/ai/voice-to-note
router.post('/voice-to-note', protect, async (req, res) => {
  const { transcript } = req.body;
  try {
    const systemPrompt = `
      You are an expert Note Taker. Convert the following raw speech transcript into a professional, structured academic note.
      Use bullet points, bold headings, and a clear summary.
      
      Transcript: ${transcript}
    `;

    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'system', content: systemPrompt }],
      model: 'llama-3.3-70b-versatile',
    });

    res.json({ note: chatCompletion.choices[0].message.content });
  } catch (error) {
    res.status(500).json({ message: 'Note generation failed: ' + error.message });
  }
});

module.exports = router;
