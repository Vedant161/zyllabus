const express = require('express');
const router = express.Router();
const Interaction = require('../models/Interaction');
const File = require('../models/File');
const { protect } = require('../middleware/authMiddleware');

// @desc    Add vote or comment to a file
// @route   POST /api/interactions/:fileId
router.post('/:fileId', protect, async (req, res) => {
  const { type, value, comment } = req.body;
  const fileId = req.params.fileId;
  const userId = req.user._id;

  try {
    if (type === 'vote') {
      // Check if already voted
      const existingVote = await Interaction.findOne({ fileId, userId, type: 'vote' });
      if (existingVote) {
        existingVote.value = value;
        await existingVote.save();
      } else {
        await Interaction.create({ fileId, userId, type: 'vote', value });
      }
      
      // Update File counts
      const votes = await Interaction.find({ fileId, type: 'vote' });
      const upvotes = votes.filter(v => v.value === 1).length;
      const downvotes = votes.filter(v => v.value === -1).length;
      
      await File.findByIdAndUpdate(fileId, { 
        upvotes, 
        downvotes,
        qualityScore: upvotes - downvotes
      });
      
      return res.json({ message: 'Vote recorded', upvotes, downvotes });
    }

    if (type === 'comment') {
      const newComment = await Interaction.create({ fileId, userId, type: 'comment', comment });
      return res.status(201).json(newComment);
    }

    res.status(400).json({ message: 'Invalid interaction type' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all interactions for a file
// @route   GET /api/interactions/:fileId
router.get('/:fileId', async (req, res) => {
  try {
    const interactions = await Interaction.find({ fileId: req.params.fileId })
      .populate('userId', 'name avatar role')
      .sort('-createdAt');
    res.json(interactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
