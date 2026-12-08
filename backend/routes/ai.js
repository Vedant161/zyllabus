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
      model: 'openai/gpt-oss-20b',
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
      model: 'openai/gpt-oss-20b',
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
      model: 'openai/gpt-oss-20b',
    });

    res.json({ note: chatCompletion.choices[0].message.content });
  } catch (error) {
    res.status(500).json({ message: 'Note generation failed: ' + error.message });
  }
});

// @desc    Generate a lecture script from a document for audio TTS
// @route   POST /api/ai/generate-lecture-script/:fileId
router.post('/generate-lecture-script/:fileId', protect, async (req, res) => {
  const fileId = req.params.fileId;
  try {
    const file = await File.findById(fileId);
    if (!file) return res.status(404).json({ message: 'File not found' });

    if (file.lectureScript && file.lectureScript.trim().length > 0) {
      return res.json({ script: file.lectureScript });
    }

    let typeSpecificInstructions = "";
    switch (file.fileType) {
      case 'Notes':
        typeSpecificInstructions = "Adopt the persona of an engaging university professor delivering a core theory lecture. Focus on deep conceptual clarity, analogies, and foundational understanding.";
        break;
      case 'PYQ':
        typeSpecificInstructions = "Adopt the persona of an expert exam strategist. Focus on analyzing exam trends, breaking down complex recurring questions, and sharing high-yield tips for scoring well.";
        break;
      case 'Lab Manual':
      case 'Practical':
        typeSpecificInstructions = "Adopt the persona of a senior lab instructor giving a pre-lab briefing. Clearly explain the experiment's aim, the underlying scientific theory, step-by-step execution, and safety precautions.";
        break;
      case 'Assignment':
        typeSpecificInstructions = "Adopt the persona of a helpful teaching assistant guiding a student through an assignment. Break down the tasks, explain the logical reasoning required, and discuss the methodology to solve them.";
        break;
      default:
        typeSpecificInstructions = "Adopt the persona of an engaging academic tutor explaining the material clearly and comprehensively.";
    }

    const systemPrompt = `
      You are an expert AI Educational Script Generator.
      Your task is to transform academic content into an engaging, fluent, and human-like audio lecture script.
      
      ROLE & TONE INSTRUCTIONS:
      ${typeSpecificInstructions}
      
      The output must be strictly optimized for text-to-speech engines. 
      Ensure concepts are explained clearly from foundational levels to advanced topics.
      DO NOT use robotic phrasing, markdown, or bulleted formatting. Write continuously like a spoken podcast or lecture.
      Explain technical terminology and formulas in simple spoken language.
      Provide a seamless, continuous flow of information suitable for an educational podcast or video series.
      
      Document Type: ${file.fileType || 'Document'}
      Document Title: ${file.title}
      Subject: ${file.subjectName}
      Description: ${file.description}
      Summary Context: ${file.aiSummary}
    `;

    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'system', content: systemPrompt }],
      model: 'openai/gpt-oss-20b',
      temperature: 0.7,
      max_tokens: 3000,
    });

    const generatedScript = chatCompletion.choices[0].message.content;
    
    // Save to the file model to cache it
    await File.findByIdAndUpdate(req.params.fileId, { lectureScript: generatedScript }, { runValidators: false });

    res.json({ script: generatedScript });
  } catch (error) {
    console.error('Lecture script generation failed:', error);
    res.status(500).json({ message: 'Lecture script generation failed: ' + error.message });
  }
});

module.exports = router;
