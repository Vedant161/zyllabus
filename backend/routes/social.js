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

    const mentors = await User.find(query).select('name avatar department mentorshipArea email company mentorRole expertise rating sessionsCount');
    res.json(mentors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a dummy mentor (Admin only)
// @route   POST /api/social/mentors
router.post('/mentors', protect, async (req, res) => {
  try {
    if (!['System Root', 'Admin', 'SuperAdmin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { name, company, mentorRole, expertise, avatar } = req.body;
    
    const mentor = await User.create({
      name,
      email: `mentor_${Date.now()}@acadshare.com`,
      password: Date.now().toString(), // dummy password
      role: 'Scholar',
      batch: 'N/A',
      department: 'N/A',
      isAlumni: true,
      company,
      mentorRole,
      expertise: Array.isArray(expertise) ? expertise : expertise.split(',').map(s => s.trim()),
      avatar,
      rating: 5.0,
      sessionsCount: 0
    });

    res.status(201).json(mentor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update a mentor (Admin only)
// @route   PUT /api/social/mentors/:id
router.put('/mentors/:id', protect, async (req, res) => {
  try {
    if (!['System Root', 'Admin', 'SuperAdmin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { name, company, mentorRole, expertise, avatar } = req.body;
    const mentor = await User.findById(req.params.id);
    
    if (!mentor) return res.status(404).json({ message: 'Mentor not found' });

    if (name) mentor.name = name;
    if (company) mentor.company = company;
    if (mentorRole) mentor.mentorRole = mentorRole;
    if (avatar) mentor.avatar = avatar;
    if (expertise) mentor.expertise = Array.isArray(expertise) ? expertise : expertise.split(',').map(s => s.trim());

    await mentor.save();
    res.json(mentor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete a mentor (Admin only)
// @route   DELETE /api/social/mentors/:id
router.delete('/mentors/:id', protect, async (req, res) => {
  try {
    if (!['System Root', 'Admin', 'SuperAdmin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const mentor = await User.findById(req.params.id);
    if (!mentor) return res.status(404).json({ message: 'Mentor not found' });

    // Since this might be a real user, we just set isAlumni to false instead of deleting the whole User account
    mentor.isAlumni = false;
    await mentor.save();

    res.json({ message: 'Mentor removed' });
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
