const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Institution = require('../models/Institution');
const jwt = require('jsonwebtoken');
const { protect } = require('../middleware/authMiddleware');
const { OAuth2Client } = require('google-auth-library');
const { S3Client, DeleteObjectCommand } = require('@aws-sdk/client-s3');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const deleteS3ObjectByUrl = async (fileUrl) => {
  if (!fileUrl || !fileUrl.includes('amazonaws.com')) return;
  try {
    const urlObj = new URL(fileUrl);
    const objectKey = decodeURIComponent(urlObj.pathname.substring(1));
    const bucketName = 'zyllabus-media-files'; 
    
    const s3Client = new S3Client({
      region: process.env.AWS_REGION || 'ap-south-1',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
      }
    });

    await s3Client.send(new DeleteObjectCommand({
      Bucket: bucketName,
      Key: objectKey
    }));
  } catch (err) {
    console.error('Failed to clean up old S3 file:', err);
  }
};

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: '30d',
  });
};

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email: rawEmail, password, role, batch, department } = req.body;
    const email = rawEmail.toLowerCase();
    const domain = email.split('@')[1];

    if (!domain) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    const institution = await Institution.findOne({ domain });
    if (!institution) {
      return res.status(403).json({ message: `Access restricted. Your institution (${domain}) is not registered with AcadShare.` });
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
      department,
      institution: institution._id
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
    const { email: rawEmail, password } = req.body;
    const email = rawEmail.toLowerCase();
    
    const user = await User.findOne({ email }).populate('institution');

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
        institution: user.institution,
        credits: user.credits,
        isPro: user.isPro,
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
  const user = await User.findById(req.user._id).populate('institution');
  if (user) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      batch: user.batch,
      department: user.department,
      avatar: user.avatar,
      bookmarks: user.bookmarks,
      institution: user.institution,
      credits: user.credits,
      isPro: user.isPro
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

// Update User Avatar URL (Handled via Cloud Storage link from frontend)
router.put('/profile/avatar', protect, async (req, res) => {
  try {
    const oldUser = await User.findById(req.user._id);
    const oldAvatarUrl = oldUser?.avatar;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: req.body.avatarUrl || '' },
      { new: true, runValidators: false }
    );
    
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    // Clean up old avatar from S3 if it changed
    if (oldAvatarUrl && oldAvatarUrl !== user.avatar) {
      await deleteS3ObjectByUrl(oldAvatarUrl);
    }
    
    res.json({ avatar: user.avatar });
  } catch (err) {
    console.error('Avatar Update Error:', err);
    res.status(500).json({ message: err.message });
  }
});

// Remove Avatar
router.delete('/profile/avatar', protect, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: '' },
      { new: false, runValidators: false }
    );

    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.avatar) {
      await deleteS3ObjectByUrl(user.avatar);
    }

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
      const updateData = {
        name: req.body.name || user.name,
        batch: req.body.batch || user.batch,
        department: req.body.department || user.department,
      };
      
      if (req.body.password) {
        const bcrypt = require('bcryptjs');
        const salt = await bcrypt.genSalt(10);
        updateData.password = await bcrypt.hash(req.body.password, salt);
      }

      const updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        updateData,
        { new: true, runValidators: false }
      );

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
    const { email: rawEmail, name, picture, email_verified } = payload;
    const email = rawEmail.toLowerCase();

    if (!email_verified) {
      return res.status(401).json({ message: 'Email not verified by Google' });
    }

    const domain = email.split('@')[1];
    const institution = await Institution.findOne({ domain });

    if (!institution) {
      return res.status(403).json({ message: `Access restricted. Your institution (${domain}) is not registered with AcadShare.` });
    }

    let user = await User.findOne({ email }).populate('institution');

    if (!user) {
      user = await User.create({
        name,
        email,
        password: Math.random().toString(36).slice(-10),
        role: 'Student',
        batch: '2023-2027',
        department: 'Computer',
        avatar: picture,
        institution: institution._id
      });
      // Re-fetch to populate
      user = await User.findById(user._id).populate('institution');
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
      institution: user.institution,
      credits: user.credits,
      isPro: user.isPro,
      token: generateToken(user._id)
    });
  } catch (error) {
    console.error(error);
    res.status(401).json({ message: 'Google authentication failed' });
  }
});

// Get User Bookmarks
router.get('/bookmarks', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'bookmarks',
      populate: { path: 'contributor', select: 'name email batch department' }
    });
    
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    // Return them in the { files: [...] } format to match GenericFileList expectations
    res.json({ files: user.bookmarks });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;