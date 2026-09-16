const express = require('express');
const router = express.Router();
const User = require('../models/User');
const File = require('../models/File');
const Subject = require('../models/Subject');
const Institution = require('../models/Institution');
const { protect, admin } = require('../middleware/authMiddleware');
const { sendInviteEmail } = require('../utils/emailService');
const AuditLog = require('../models/AuditLog');

const isSystemRoot = (role) => ['System Root', 'SuperAdmin', 'super-admin', 'Admin'].includes(role);

// @desc    Get admin dashboard stats
router.get('/stats', protect, admin, async (req, res) => {
  try {
    let userQuery = {};
    let fileQuery = {};
    
    if (!isSystemRoot(req.user.role)) {
      userQuery.institution = req.user.institution;
      const usersInInst = await User.find(userQuery).select('_id');
      const userIds = usersInInst.map(u => u._id);
      fileQuery.contributor = { $in: userIds };
    }

    const totalUsers = await User.countDocuments(userQuery);
    const totalFiles = await File.countDocuments({ ...fileQuery, status: 'Approved' });
    const pendingFiles = await File.countDocuments({ ...fileQuery, status: 'Pending' });
    const pendingApprovals = await User.countDocuments({ ...userQuery, isApproved: false });
    const totalSubjects = await Subject.countDocuments({});
    
    const stats = await File.aggregate([
      { $match: fileQuery },
      { $group: { _id: null, totalViews: { $sum: '$views' }, totalDownloads: { $sum: '$downloads' } } }
    ]);
    const { totalViews = 0, totalDownloads = 0 } = stats[0] || {};

    const recentFiles = await File.find(fileQuery).sort({ createdAt: -1 }).limit(5).populate('contributor', 'name');

    res.json({ totalUsers, totalFiles, pendingFiles, pendingApprovals, totalSubjects, totalViews, totalDownloads, recentFiles });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Approve/Disapprove user
router.put('/users/:id/approve', protect, admin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    if (!isSystemRoot(req.user.role) && String(user.institution) !== String(req.user.institution)) {
      return res.status(403).json({ message: 'Unauthorized across tenants' });
    }
    
    user.isApproved = !user.isApproved;
    await user.save();
    res.json({ message: `User ${user.isApproved ? 'approved' : 'unapproved'} successfully`, isApproved: user.isApproved });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @desc    Get all users
router.get('/users', protect, admin, async (req, res) => {
  try {
    let query = {};
    if (!isSystemRoot(req.user.role)) query.institution = req.user.institution;

    const users = await User.find(query).select('-password').sort({ createdAt: -1 }).populate('institution', 'name');
    res.json(users);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @desc    Update user
router.put('/users/:id', protect, admin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    if (!isSystemRoot(req.user.role) && String(user.institution) !== String(req.user.institution)) {
      return res.status(403).json({ message: 'Unauthorized across tenants' });
    }

    user.role = req.body.role || user.role;
    await user.save();
    res.json(user);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @desc    Delete user
router.delete('/users/:id', protect, admin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    if (!isSystemRoot(req.user.role) && String(user.institution) !== String(req.user.institution)) {
      return res.status(403).json({ message: 'Unauthorized across tenants' });
    }
    
    await User.deleteOne({ _id: req.params.id });
    res.json({ message: 'User removed' });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @desc    Get files requiring moderation
router.get('/files/pending', protect, admin, async (req, res) => {
  try {
    let fileQuery = { status: 'Pending' };
    
    if (!isSystemRoot(req.user.role)) {
      const usersInInst = await User.find({ institution: req.user.institution }).select('_id');
      const userIds = usersInInst.map(u => u._id);
      fileQuery.contributor = { $in: userIds };
    }

    const files = await File.find(fileQuery).populate('contributor', 'name email').sort({ createdAt: -1 });
    res.json(files);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @desc    Approve/Disapprove file
router.put('/files/:id/approve', protect, admin, async (req, res) => {
  try {
    const file = await File.findById(req.params.id).populate('contributor', 'institution');
    if (!file) return res.status(404).json({ message: 'File not found' });
    
    if (!isSystemRoot(req.user.role) && String(file.contributor?.institution) !== String(req.user.institution)) {
      return res.status(403).json({ message: 'Unauthorized across tenants' });
    }
    
    file.status = file.status === 'Approved' ? 'Pending' : 'Approved';
    await file.save();
    res.json({ message: `File marked as ${file.status}`, status: file.status });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @desc    Get all institutions
router.get('/institutions', protect, admin, async (req, res) => {
  try {
    let query = {};
    if (!isSystemRoot(req.user.role)) query._id = req.user.institution;
    
    const institutions = await Institution.find(query).populate('adminId', 'name email');
    res.json(institutions);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @desc    Get specific institution details with stats
router.get('/institutions/:id/details', protect, admin, async (req, res) => {
  try {
    console.log(`[AdminAPI] Fetching details for institution: ${req.params.id} by user: ${req.user.email} (Role: ${req.user.role})`);
    
    if (!isSystemRoot(req.user.role) && String(req.user.institution) !== req.params.id) {
      console.warn(`[AdminAPI] Unauthorized access attempt: User ${req.user.role} tried to access ${req.params.id}`);
      return res.status(403).json({ message: 'Unauthorized access to other tenant' });
    }
    
    const institution = await Institution.findById(req.params.id).populate('adminId', 'name email');
    if (!institution) {
      console.error(`[AdminAPI] Institution not found in DB: ${req.params.id}`);
      return res.status(404).json({ message: 'Institution not found in database' });
    }
    
    const userCount = await User.countDocuments({ institution: req.params.id });
    
    // Efficiently get file count for institution
    const userIds = await User.find({ institution: req.params.id }).distinct('_id');
    const fileCount = await File.countDocuments({ contributor: { $in: userIds } });
    
    res.json({ ...institution._doc, stats: { userCount, fileCount } });
  } catch (error) {
    console.error(`[AdminAPI] Error in institution details:`, error);
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all users for a specific institution
router.get('/institutions/:id/users', protect, admin, async (req, res) => {
  try {
    if (!isSystemRoot(req.user.role) && String(req.user.institution) !== req.params.id) {
      return res.status(403).json({ message: 'Unauthorized access to other tenant' });
    }
    const users = await User.find({ institution: req.params.id }).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @desc    Get files requiring moderation for a specific institution
router.get('/institutions/:id/moderation', protect, admin, async (req, res) => {
  try {
    if (!isSystemRoot(req.user.role) && String(req.user.institution) !== req.params.id) {
      return res.status(403).json({ message: 'Unauthorized access to other tenant' });
    }
    const userIds = await User.find({ institution: req.params.id }).distinct('_id');
    const files = await File.find({ contributor: { $in: userIds }, status: 'Pending' })
      .populate('contributor', 'name email')
      .sort({ createdAt: -1 });
    res.json(files);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @desc    Update institution lead admin
router.put('/institutions/:id/admin', protect, admin, async (req, res) => {
  if (!isSystemRoot(req.user.role)) return res.status(403).json({ message: 'Unauthorized' });
  try {
    const institution = await Institution.findById(req.params.id);
    if (!institution) return res.status(404).json({ message: 'Institution not found' });
    institution.adminId = req.body.adminId;
    await institution.save();
    res.json(institution);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @desc    Update institution details (Front page edit)
router.put('/institutions/:id', protect, admin, async (req, res) => {
  try {
    if (!isSystemRoot(req.user.role) && String(req.user.institution) !== req.params.id) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    const institution = await Institution.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(institution);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @desc    Create new institution
router.post('/institutions', protect, admin, async (req, res) => {
  if (!isSystemRoot(req.user.role)) return res.status(403).json({ message: 'Only System Root can provision new licenses' });
  try {
    const { name, domain, licenseTier, maxStudents, aiSummaryLimit, contactEmail, address, isVerified } = req.body;
    const exists = await Institution.findOne({ domain });
    if (exists) return res.status(400).json({ message: 'Domain already registered' });
    const institution = await Institution.create({ 
      name, domain, licenseTier, maxStudents, aiSummaryLimit, contactEmail, address, isVerified 
    });
    res.status(201).json(institution);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @desc    Delete institution
router.delete('/institutions/:id', protect, admin, async (req, res) => {
  if (!isSystemRoot(req.user.role)) return res.status(403).json({ message: 'Only System Root can revoke licenses' });
  try {
    await Institution.deleteOne({ _id: req.params.id });
    res.json({ message: 'Institution removed' });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @desc    Get global AI stats
router.get('/ai/stats', protect, admin, async (req, res) => {
  if (!isSystemRoot(req.user.role)) return res.status(403).json({ message: 'Unauthorized' });
  try {
    const totalTokensUsed = await Institution.aggregate([{ $group: { _id: null, total: { $sum: '$aiTokensUsed' } } }]);
    const totalAllocated = await Institution.aggregate([{ $group: { _id: null, total: { $sum: '$aiSummaryLimit' } } }]);
    
    res.json({
      totalTokensProcessed: totalTokensUsed[0]?.total || 0,
      totalTokensAllocated: totalAllocated[0]?.total || 0,
      throughput: Math.floor(Math.random() * 500) + 1000,
      logs: [
        { time: new Date().toISOString(), message: "AI Context Engine synchronized." },
        { time: new Date(Date.now() - 10000).toISOString(), message: "Automated memory sweep completed." }
      ]
    });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @desc    Get global or tenant-specific audit logs
router.get('/logs', protect, admin, async (req, res) => {
  try {
    let query = {};
    if (!isSystemRoot(req.user.role)) {
      const usersInInst = await User.find({ institution: req.user.institution }).select('_id');
      const userIds = usersInInst.map(u => u._id);
      query.actor = { $in: userIds };
    }
    const logs = await AuditLog.find(query).populate('actor', 'name email role').sort({ createdAt: -1 }).limit(100);
    res.json(logs);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

// @desc    Get institution-specific audit logs
router.get('/institutions/:id/logs', protect, admin, async (req, res) => {
  try {
    if (!isSystemRoot(req.user.role) && String(req.user.institution) !== req.params.id) {
      return res.status(403).json({ message: 'Unauthorized access to other tenant' });
    }
    const usersInInst = await User.find({ institution: req.params.id }).select('_id');
    const userIds = usersInInst.map(u => u._id);
    const logs = await AuditLog.find({ actor: { $in: userIds } }).populate('actor', 'name email role').sort({ createdAt: -1 }).limit(100);
    res.json(logs);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = router;
