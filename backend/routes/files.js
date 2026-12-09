const express = require('express');
const router = express.Router();
const File = require('../models/File');
const User = require('../models/User');
const { protect, admin, contributor } = require('../middleware/authMiddleware');
const { convertOfficeUrlToPdf } = require('../utils/convertToPdf');
const Groq = require('groq-sdk');
const mongoose = require('mongoose');
const axios = require('axios');
const pdfParse = require('pdf-parse');

// Configure Groq
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || 'fake-key' });

// Get all files with advanced filtering, search and sorting
router.get('/', async (req, res) => {
  try {
    const { 
      search, department, course, year, semester, subjectName, 
      subjectCode, batch, examType, fileType, uploaderId,
      status, sort, tags, limit = 20, page = 1 
    } = req.query;

    let query = {};
    
    // Default to only showing approved unless Admin
    if (status) query.status = status;
    else query.status = 'Approved';

    if (search) {
      query.$text = { $search: search };
    }

    if (department) query.department = { $in: department.split(',') };
    if (course) query.course = { $in: course.split(',') };
    if (year) query.year = { $in: year.split(',') };
    if (semester) query.semester = { $in: semester.split(',') };
    if (subjectName) query.subjectName = subjectName;
    if (subjectCode) query.subjectCode = subjectCode;
    if (batch) query.batch = { $in: batch.split(',') };
    if (examType) query.examType = { $in: examType.split(',') };
    if (fileType) query.fileType = { $in: fileType.split(',') };
    if (uploaderId) query.contributor = uploaderId;
    if (tags) query.tags = { $in: tags.split(',') };

    let sortObj = { createdAt: -1 }; // default latest
    if (sort === 'downloads') sortObj = { downloads: -1 };
    else if (sort === 'views') sortObj = { views: -1 };

    const skipIndex = (page - 1) * limit;

    const files = await File.find(query)
      .populate('contributor', 'name email batch department')
      .sort(sortObj)
      .limit(parseInt(limit))
      .skip(skipIndex);

    const total = await File.countDocuments(query);

    res.json({ files, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single file
router.get('/:id', async (req, res) => {
  try {
    const file = await File.findById(req.params.id).populate('contributor', 'name email batch department');
    if (!file) return res.status(404).json({ message: 'File not found' });
    
    const updates = { $inc: { views: 1 } };
    if (!file.previewPdfUrl) {
      const converted = await convertOfficeUrlToPdf(file.fileUrl);
      if (converted) {
        file.previewPdfUrl = converted;
        updates.$set = { previewPdfUrl: converted };
      }
    }

    await File.findByIdAndUpdate(req.params.id, updates, { runValidators: false });

    res.json(file);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Advanced AI Summary function actually reading PDF
async function generateAiSummary(title, desc, fileType, fileUrl) {
  if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === 'fake-key') {
    return 'AI Summary generation requires a valid API key.';
  }

  let fileContext = '';
  
  if (fileUrl && fileUrl.toLowerCase().split('?')[0].endsWith('.pdf')) {
    try {
      // Download PDF into memory buffer
      const response = await axios.get(fileUrl, { responseType: 'arraybuffer' });
      // Extract text
      const pdfData = await pdfParse(response.data);
      // Grab first 8000 characters to stay within safe token limits for cheap models
      fileContext = pdfData.text.substring(0, 8000);
    } catch (err) {
      console.error('Failed to parse PDF for AI:', err.message);
      fileContext = 'Could not extract text from file.';
    }
  }

  const systemPersona = "You are an expert academic tutor, examiner, and subject-matter specialist.";
  
  let typeSpecificInstructions = "";
  let outputSchema = "";

  switch (fileType) {
    case 'Notes':
      typeSpecificInstructions = "Analyze the content for key theories, definitions, and complex concepts. Provide deep conceptual clarity.";
      outputSchema = "1. CONCEPTUAL SUMMARY (8-15 lines)\n2. KEY THEORIES & DEFINITIONS\n3. LOGICAL MIND-MAP (Text-based)\n4. MUST-KNOW EXAM QUESTIONS\n5. QUICK REVISION BLOCKS";
      break;
    case 'PYQ':
      typeSpecificInstructions = "Identify recurring trends, question frequency, and exam patterns. Provide strategic tips for high-weightage topics.";
      outputSchema = "1. EXAM TREND ANALYSIS\n2. RECURRING TOPICS & WEIGHTAGE\n3. STRATEGIC EXAM TIPS\n4. SAMPLE ANSWERS FOR COMPLEX QUESTIONS\n5. PREDICTED UPCOMING QUESTIONS";
      break;
    case 'Lab Manual':
    case 'Practical':
      typeSpecificInstructions = "Extract the step-by-step procedural steps and underlying scientific principles. Focus on practical execution and viva preparation.";
      outputSchema = "1. EXPERIMENTAL AIM & THEORY\n2. EXECUTION PROTOCOL (Step-by-step)\n3. VIVA VOCE QUESTIONS & ANSWERS\n4. SAFETY & OBSERVATION TIPS\n5. KEY FORMULAS/APPARATUS USED";
      break;
    case 'Assignment':
      typeSpecificInstructions = "Identify EVERY question, problem, or task in the assignment and provide complete, accurate, step-by-step answers with full explanations, derivations, formulas, and code/examples where applicable. Include a Markdown summary table mapping each Question # to its topic and final answer, followed by thorough question-by-question solutions and key reference concepts.";
      outputSchema = "1. ASSIGNMENT OVERVIEW\n2. QUICK ANSWER SUMMARY TABLE (| Question # | Topic | Final Answer / Key Formula |)\n3. COMPLETE QUESTION-BY-QUESTION SOLUTIONS (Step-by-step answers for every question)\n4. KEY CONCEPTS & FORMULAS USED\n5. COMMON MISTAKES & SUBMISSION TIPS";
      break;
    default:
      typeSpecificInstructions = "Provide a detailed academic summary and breakdown of the content.";
      outputSchema = "1. DETAILED SUMMARY\n2. KEY CONCEPTS\n3. IMPORTANT QUESTIONS\n4. REVISION POINTS";
  }

  const prompt = `${systemPersona}

Title: ${title}
Description: ${desc}
Document Type: ${fileType}

${fileContext ? `Extracted Content from File:\n\"\"\"\n${fileContext}\n\"\"\"` : ''}

TASK: Analyze the document and generate a specialized analysis based on the following instructions:
- Instructions: ${typeSpecificInstructions}
- Humanize the text. Do not use AI-sounding fluff.
- Be direct, academic, and highly informative.
- Whenever comparing concepts, listing key terms/formulas, summarizing exam weightage, or presenting structured items, use a clean GitHub-flavored Markdown table with | Column | Column | headers and | --- | --- | separator rows.
- DO NOT use the '#' symbol anywhere in your output.

STRICT OUTPUT FORMAT (Maintain this exact header structure):
${outputSchema}

Generate the specialized output now.
`;

  try {
    const response = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'openai/gpt-oss-20b',
      temperature: 0.3,
      max_tokens: 4000,
    });
    return response.choices[0]?.message?.content || 'Summary generated.';
  } catch (err) {
    console.error('Groq AI error:', err);
    return 'AI Summary failed to generate.';
  }
}

// Upload file metadata
router.post('/', protect, contributor, async (req, res) => {
  try {
    const {
      title, description, department, course, year, semester, 
      subjectName, subjectCode, batch, examType, fileType, 
      tags, fileUrl
    } = req.body;

    const previewPdfUrl = await convertOfficeUrlToPdf(fileUrl);
    const aiSummary = await generateAiSummary(title, description, fileType, previewPdfUrl || fileUrl);

    const newFile = await File.create({
      title, description, department, course, year, semester,
      subjectName, subjectCode, batch, examType, fileType,
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      fileUrl, previewPdfUrl, aiSummary,
      contributor: req.user._id,
      status: ['System Root', 'B2B Executive', 'Content Moderator'].includes(req.user.role) ? 'Approved' : 'Pending'
    });

    // Reward user with credits for uploading
    await User.findByIdAndUpdate(req.user._id, { $inc: { credits: 5 } }, { runValidators: false });

    res.status(201).json(newFile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin Approve/Reject File
router.put('/:id/status', protect, admin, async (req, res) => {
  try {
    const { status } = req.body;
    const file = await File.findById(req.params.id);
    if (!file) return res.status(404).json({ message: 'File not found' });

    const updated = await File.findByIdAndUpdate(
      req.params.id, 
      { status }, 
      { new: true, runValidators: false }
    );
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete file
router.delete('/:id', protect, contributor, async (req, res) => {
  try {
    const file = await File.findById(req.params.id);
    if (!file) return res.status(404).json({ message: 'File not found' });

    if (file.contributor.toString() !== req.user._id.toString() && !['System Root', 'B2B Executive', 'Content Moderator'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    await File.deleteOne({ _id: req.params.id });
    res.json({ message: 'File removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Increment downloads and deduct credit
router.post('/:id/download', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    // Check if user has enough credits
    if (!user.isPro && user.credits < 1) {
      return res.status(403).json({ message: 'Insufficient credits to download this file. Please upgrade to Pro or earn more credits.' });
    }

    const file = await File.findById(req.params.id);
    if (!file) return res.status(404).json({ message: 'File not found' });

    // Deduct credit if user is not Pro
    if (!user.isPro) {
      await User.findByIdAndUpdate(user._id, { $inc: { credits: -1 } }, { runValidators: false });
    }

    await File.findByIdAndUpdate(req.params.id, { $inc: { downloads: 1 } }, { runValidators: false });
    res.json({ downloads: file.downloads, creditsRemaining: user.credits });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
