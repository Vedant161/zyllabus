const express = require('express');
const router = express.Router();
const Subject = require('../models/Subject');
const { protect, contributor, admin } = require('../middleware/authMiddleware');

// @desc    Get all subjects (filtered based on user role)
// @route   GET /api/subjects
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let subjects;
    if (req.user.role === 'Admin') {
      // Admin sees ALL subjects
      subjects = await Subject.find({}).populate('contributor', 'name email');
    } else if (req.user.role === 'Contributor') {

      subjects = await Subject.find({
        $or: [
          { contributor: req.user._id },
          { contributor: null }
        ]
      });
      
      subjects = await Subject.find({}).sort({ name: 1 });
    } else {
      // Regular users or others
      subjects = await Subject.find({ contributor: null }).sort({ name: 1 });
    }
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a new subject
// @route   POST /api/subjects
// @access  Private (Contributor/Admin)
router.post('/', protect, contributor, async (req, res) => {
  const { name, code, department, course, semester } = req.body;

  try {
    const subjectExists = await Subject.findOne({ code, department, course });
    if (subjectExists) {
      return res.status(400).json({ message: 'Subject with this code already exists in this department/course' });
    }

    const subject = await Subject.create({
      name,
      code,
      department,
      course,
      semester,
      contributor: req.user.role === 'Admin' ? null : req.user._id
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
    if (subject.contributor && subject.contributor.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(401).json({ message: 'Not authorized to update this subject' });
    }
    
    // Admin can also update global subjects
    if (!subject.contributor && req.user.role !== 'Admin') {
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

    if (subject.contributor && subject.contributor.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(401).json({ message: 'Not authorized to delete' });
    }
    
    if (!subject.contributor && req.user.role !== 'Admin') {
       return res.status(401).json({ message: 'Only admin can delete global subjects' });
    }

    await subject.deleteOne();
    res.json({ message: 'Subject removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
