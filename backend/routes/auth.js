const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { protect } = require('../middleware/authMiddleware');
const { OAuth2Client } = require('google-auth-library');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${req.user._id}-${Date.now()}${path.extname(file.originalname)}`)
});
const upload = multer({ storage });

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: '30d',
  });
};

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, batch, department } = req.body;

    if (!email.endsWith('@pcu.edu.in')) {
      return res.status(400).json({ message: 'Must use a @pcu.edu.in email address' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const unapprovedRoles = ['Contributor', 'Chancellor', 'Vice Chancellor', 'Pro Vice Chancellor', 'Dean', 'HOD'];
    
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'Student',
      isApproved: !unapprovedRoles.includes(role || 'Student'),
      batch,
      department
    });

    if (user) {
      if (!user.isApproved) {
        return res.status(201).json({
          message: 'Registration successful. Please wait for admin approval.',
          pendingApproval: true
        });
      }
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        batch: user.batch,
        department: user.department,
        avatar: user.avatar,
        token: generateToken(user._id)
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      if (!user.isApproved) {
        return res.status(403).json({ 
          message: 'Your account is pending admin approval. Please check back later.',
          pendingApproval: true 
        });
      }
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        batch: user.batch,
        department: user.department,
        avatar: user.avatar,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get User Profile
router.get('/profile', protect, async (req, res) => {
  const user = await User.findById(req.user._id);
  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      batch: user.batch,
      department: user.department,
      avatar: user.avatar,
      bookmarks: user.bookmarks
    });
  } else {
    res.status(404).json({ message: 'User not found' });
  }
});

// Add to bookmarks
router.post('/bookmarks/:fileId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { fileId } = req.params;
    
    if (user.bookmarks.includes(fileId)) {
      user.bookmarks = user.bookmarks.filter(id => id.toString() !== fileId);
    } else {
      user.bookmarks.push(fileId);
    }
    await user.save();
    res.json(user.bookmarks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Public User Profile
router.get('/user/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('name role department batch avatar createdAt');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update User Avatar
router.put('/profile/avatar', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    user.avatar = req.body.avatarUrl || '';
    await user.save();
    
    res.json({ avatar: user.avatar });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Upload New Avatar
router.post('/upload-avatar', protect, upload.single('avatar'), async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.avatar = `http://localhost:5000/uploads/${req.file.filename}`;
    await user.save();

    res.json({ avatar: user.avatar });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Remove Avatar
router.delete('/profile/avatar', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.avatar = '';
    await user.save();

    res.json({ message: 'Avatar removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update User Profile
router.put('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.batch = req.body.batch || user.batch;
      user.department = req.body.department || user.department;
      
      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        batch: updatedUser.batch,
        department: updatedUser.department,
        avatar: updatedUser.avatar,
        token: generateToken(updatedUser._id),
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Manual Google Auth
router.post('/google', async (req, res) => {
  const { idToken } = req.body;

  try {
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { email, name, picture, email_verified } = payload;

    if (!email_verified) {
      return res.status(401).json({ message: 'Email not verified by Google' });
    }

    if (!email.endsWith('@pcu.edu.in')) {
      return res.status(403).json({ message: 'Access restricted to @pcu.edu.in domains.' });
    }

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name,
        email,
        password: Math.random().toString(36).slice(-10),
        role: 'Student',
        batch: '2023-2027',
        department: 'Computer',
        avatar: picture
      });
    } else if (picture && !user.avatar) {
      user.avatar = picture;
      await user.save();
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      batch: user.batch,
      department: user.department,
      avatar: user.avatar,
      token: generateToken(user._id)
    });
  } catch (error) {
    console.error(error);
    res.status(401).json({ message: 'Google authentication failed' });
  }
});

module.exports = router;