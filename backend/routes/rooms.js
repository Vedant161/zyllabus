const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const { protect } = require('../middleware/authMiddleware');

// @desc    Get active rooms
// @route   GET /api/rooms
router.get('/', protect, async (req, res) => {
  try {
    const rooms = await Room.find({ 
      isActive: true,
      $or: [
        { isPrivate: false },
        { host: req.user._id },
        { participants: req.user._id }
      ]
    }).populate('host', 'name avatar');
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a new room
// @route   POST /api/rooms
router.post('/', protect, async (req, res) => {
  try {
    const { name, fileId, isPrivate } = req.body;
    const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    const room = await Room.create({
      name,
      fileId,
      host: req.user._id,
      roomCode,
      participants: [req.user._id],
      isPrivate: isPrivate || false,
      activeParticipants: 0 // Will be incremented by socket join
    });
    
    res.status(201).json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Join a room by code
// @route   POST /api/rooms/join
router.post('/join', protect, async (req, res) => {
  try {
    const { roomCode } = req.body;
    const room = await Room.findOne({ roomCode, isActive: true });
    
    if (!room) {
      return res.status(404).json({ message: 'Room not found or inactive' });
    }
    
    if (!room.participants.includes(req.user._id)) {
      room.participants.push(req.user._id);
      await room.save();
    }
    
    res.json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get a single room by ID
// @route   GET /api/rooms/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id).populate('host', 'name avatar');
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
