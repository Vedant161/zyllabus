const express = require('express');
const router = express.Router();
const Subject = require('../models/Subject');
const { protect, contributor, admin } = require('../middleware/authMiddleware');

// @desc    Get all subjects (filtered based on user role)
// @route   GET /api/subjects
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    
    const isSystemAdmin = ['System Root', 'SuperAdmin', 'super-admin', 'Admin'].includes(req.user.role);
    
    if (!isSystemAdmin) {
      // Filter by institution for regular users/contributors
      query.institution = req.user.institution;
    }

    const subjects = await Subject.find(query)
      .populate('contributor', 'name email')
      .populate('institution', 'name')
      .sort({ name: 1 });
      
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a new subject
// @route   POST /api/subjects
// @access  Private (Contributor/Admin)
router.post('/', protect, contributor, async (req, res) => {
  const { name, code, department, course, semester, institutionId } = req.body;

  try {
    const isSystemAdmin = ['System Root', 'SuperAdmin', 'super-admin', 'Admin'].includes(req.user.role);
    const targetInstitution = isSystemAdmin ? (institutionId || req.user.institution) : req.user.institution;

    if (!targetInstitution) {
      return res.status(400).json({ message: 'Institution is required for subject creation' });
    }

    const subjectExists = await Subject.findOne({ code, department, course, institution: targetInstitution });
    if (subjectExists) {
      return res.status(400).json({ message: 'Subject with this code already exists in this institution' });
    }

    const subject = await Subject.create({
      name,
      code,
      department,
      course,
      semester,
      institution: targetInstitution,
      contributor: isSystemAdmin ? null : req.user._id
    });

    res.status(201).json(subject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update a subject
// @route   PUT /api/subjects/:id
// @access  Private (Owner or Admin)
router.put('/:id', protect, async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) return res.status(404).json({ message: 'Subject not found' });

    // Only owner or admin can update
    if (subject.contributor && subject.contributor.toString() !== req.user._id.toString() && !['System Root', 'B2B Executive', 'Content Moderator'].includes(req.user.role)) {
      return res.status(401).json({ message: 'Not authorized to update this subject' });
    }
    
    // Admin can also update global subjects
    if (!subject.contributor && !['System Root', 'B2B Executive', 'Content Moderator'].includes(req.user.role)) {
       return res.status(401).json({ message: 'Only admin can update global subjects' });
    }

    const updatedSubject = await Subject.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedSubject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete a subject
// @route   DELETE /api/subjects/:id
// @access  Private (Owner or Admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) return res.status(404).json({ message: 'Subject not found' });

    if (subject.contributor && subject.contributor.toString() !== req.user._id.toString() && !['System Root', 'B2B Executive', 'Content Moderator'].includes(req.user.role)) {
      return res.status(401).json({ message: 'Not authorized to delete' });
    }
    
    if (!subject.contributor && !['System Root', 'B2B Executive', 'Content Moderator'].includes(req.user.role)) {
       return res.status(401).json({ message: 'Only admin can delete global subjects' });
    }

    await subject.deleteOne();
    res.json({ message: 'Subject removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
