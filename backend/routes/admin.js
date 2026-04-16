const express = require('express');
const router = express.Router();
const User = require('../models/User');
const File = require('../models/File');
const Subject = require('../models/Subject');
const { protect, admin } = require('../middleware/authMiddleware');
const { sendInviteEmail } = require('../utils/emailService');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private (Admin)
router.get('/stats', protect, admin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});
    const totalFiles = await File.countDocuments({ status: 'Approved' });
    const pendingFiles = await File.countDocuments({ status: 'Pending' });
    const pendingApprovals = await User.countDocuments({ isApproved: false });
    const totalSubjects = await Subject.countDocuments({});
    
    // Aggregation for total views and downloads
    const stats = await File.aggregate([
      {
        $group: {
          _id: null,
          totalViews: { $sum: '$views' },
          totalDownloads: { $sum: '$downloads' }
        }
      }
    ]);

    const { totalViews = 0, totalDownloads = 0 } = stats[0] || {};

    // Get recent activity (last 5 uploads)
    const recentFiles = await File.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('contributor', 'name');

    res.json({
      totalUsers,
      totalFiles,
      pendingFiles,
      pendingApprovals,
      totalSubjects,
      totalViews,
      totalDownloads,
      recentFiles
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Approve/Disapprove user
// @route   PUT /api/admin/users/:id/approve
// @access  Private (Admin)
router.put('/users/:id/approve', protect, admin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    user.isApproved = !user.isApproved;
    await user.save();
    res.json({ message: `User ${user.isApproved ? 'approved' : 'unapproved'} successfully`, isApproved: user.isApproved });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all users (students) with filters
// @access  Private (Admin)
router.get('/users', protect, admin, async (req, res) => {
  try {
    const { batch, department, role, search, isApproved } = req.query;
    let query = {};

    if (batch) query.batch = batch;
    if (department) query.department = department;
    if (role) query.role = role;
    if (isApproved !== undefined) query.isApproved = isApproved === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update user details
// @access  Private (Admin)
router.put('/users/:id', protect, admin, async (req, res) => {
  try {
    const { name, email, role, batch, department, isApproved } = req.body;
    const user = await User.findById(req.params.id);

    if (user) {
      user.name = name || user.name;
      user.email = email || user.email;
      user.role = role || user.role;
      user.batch = batch || user.batch;
      user.department = department || user.department;
      if (isApproved !== undefined) user.isApproved = isApproved;

      const updatedUser = await user.save();
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        batch: updatedUser.batch,
        department: updatedUser.department,
        isApproved: updatedUser.isApproved
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete user
// @access  Private (Admin)
router.delete('/users/:id', protect, admin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (user) {
      await User.deleteOne({ _id: req.params.id });
      res.json({ message: 'User removed' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a new user (Admin only)
// @access  Private (Admin)
router.post('/users', protect, admin, async (req, res) => {
  try {
    const { name, email, password, role, batch, department } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      batch,
      department,
      isApproved: true // Admin-created users are auto-approved
    });

    // Send Invite Email
    await sendInviteEmail({ name, email, password, role });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      batch: user.batch,
      department: user.department
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get audit logs
// @route   GET /api/admin/audit-logs
// @access  Private (Admin/Executive)
router.get('/audit-logs', protect, admin, async (req, res) => {
  try {
    const AuditLog = require('../models/AuditLog');
    const logs = await AuditLog.find({})
      .populate('actor', 'name role')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get resource distribution map
// @route   GET /api/admin/resource-map
// @access  Private (Admin/Executive)
router.get('/resource-map', protect, admin, async (req, res) => {
  try {
    const distribution = await File.aggregate([
      {
        $group: {
          _id: { department: '$department', course: '$course' },
          count: { $sum: 1 },
          avgQuality: { $avg: '$qualityScore' }
        }
      },
      { $sort: { '_id.department': 1 } }
    ]);
    res.json(distribution);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
