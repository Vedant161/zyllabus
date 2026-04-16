const express = require('express');
const router = express.Router();
const User = require('../models/User');
const File = require('../models/File');
const Interaction = require('../models/Interaction');
const { protect } = require('../middleware/authMiddleware');

// @desc    Get Departmental Leaderboard
// @route   GET /api/social/leaderboard
router.get('/leaderboard', protect, async (req, res) => {
  try {
    const { department } = req.query;
    let query = { role: { $in: ['Student', 'Contributor'] } };
    if (department) query.department = department;

    // Aggregate users by reputation points (based on their file quality scores)
    // For simplicity, we fetch top 10 users with highest reputation
    const leaderboard = await User.find(query)
      .select('name avatar department reputationPoints streak')
      .sort({ reputationPoints: -1, streak: -1 })
      .limit(10);
    
    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get Alumni Mentors
// @route   GET /api/social/mentors
router.get('/mentors', protect, async (req, res) => {
  try {
    const { department } = req.query;
    let query = { isAlumni: true };
    if (department) query.department = department;

    const mentors = await User.find(query).select('name avatar department mentorshipArea email');
    res.json(mentors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Toggle Alumni Status (Self)
// @route   PUT /api/social/alumni-status
router.put('/alumni-status', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.isAlumni = req.body.isAlumni;
    user.mentorshipArea = req.body.mentorshipArea;
    await user.save();
    res.json({ message: 'Status updated', isAlumni: user.isAlumni });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
