const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const multer = require('multer');
const axios = require('axios');
const pdfParse = require('pdf-parse');
const Groq = require('groq-sdk');

// Models & Middleware
const File = require('../models/File');
const { protect, admin, contributor } = require('../middleware/authMiddleware');

// Configure Groq
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || 'fake-key' });

// Upload Setup
const upload = multer({ dest: 'uploads/' });

// --- ROUTES ---

// @desc    Get all files
router.get('/', async (req, res) => {
  try {
    const { status, limit = 20, page = 1, search } = req.query;
    let query = {};
    query.status = status || 'Approved';

    if (search) query.$text = { $search: search };

    const skipIndex = (page - 1) * limit;
    const files = await File.find(query)
      .populate('contributor', 'name email batch department')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skipIndex);

    const total = await File.countDocuments(query);
    res.json({ files, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// AI Summary Logic
async function generateAiSummary(title, desc, fileType, fileUrl) {
  if (!process.env.GROQ_API_KEY) return 'AI Summary currently unavailable.';
  
  let fileContext = '';
  if (fileUrl && fileUrl.toLowerCase().split('?')[0].endsWith('.pdf')) {
    try {
      const response = await axios.get(fileUrl, { responseType: 'arraybuffer' });
      const pdfData = await pdfParse(response.data);
      fileContext = pdfData.text.substring(0, 8000);
    } catch (err) {
      console.error('PDF Parse error:', err.message);
    }
  }

  const prompt = `Task: Academic Summary. Document: ${title}. Type: ${fileType}. Content: ${fileContext || desc}`;

  try {
    const response = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.3
    });
    return response.choices[0]?.message?.content || 'Analysis complete.';
  } catch (err) {
    return 'Summary generation failed.';
  }
}

// @desc    Upload file metadata
router.post('/', protect, contributor, async (req, res) => {
  try {
    const { title, description, fileUrl, fileType } = req.body;
    const aiSummary = await generateAiSummary(title, description, fileType, fileUrl);

    const newFile = await File.create({
      ...req.body,
      aiSummary,
      contributor: req.user._id,
      status: req.user.role === 'Admin' ? 'Approved' : 'Pending'
    });
    res.status(201).json(newFile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get single file
router.get('/:id', async (req, res) => {
  try {
    const file = await File.findById(req.params.id).populate('contributor', 'name email');
    if (!file) return res.status(404).json({ message: 'File not found' });
    file.views += 1;
    await file.save();
    res.json(file);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Admin Status Update
router.put('/:id/status', protect, admin, async (req, res) => {
  try {
    const file = await File.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json(file);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete file
router.delete('/:id', protect, contributor, async (req, res) => {
  try {
    const file = await File.findById(req.params.id);
    if (file.contributor.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    await File.deleteOne({ _id: req.params.id });
    res.json({ message: 'Removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Increment Download
router.post('/:id/download', async (req, res) => {
  try {
    const file = await File.findById(req.params.id);
    file.downloads += 1;
    await file.save();
    res.json({ downloads: file.downloads });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
