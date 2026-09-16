const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { 
    type: String, 
    required: true, 
    unique: true,
    match: [/^[a-zA-Z0-9._%+-]+@pcu\.edu\.in$/, 'Please fill a valid pcu.edu.in email address']
  },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['Scholar', 'Creator', 'Content Moderator', 'B2B Executive', 'System Root'], 
    default: 'Scholar' 
  },
  batch: { type: String, required: true }, // e.g. 2021-2025
  department: { type: String, required: true },
  avatar: { type: String, default: '' },
  isApproved: { type: Boolean, default: true },
  isAlumni: { type: Boolean, default: false },
  mentorshipArea: { type: String }, // e.g., "Fullstack Development"
  bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'File' }],
  savedPosts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'ForumPost' }],
  starredCommunities: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Community' }],
  streak: { type: Number, default: 0 },
  lastActive: { type: Date, default: Date.now },
  reputationPoints: { type: Number, default: 0 },
  credits: { type: Number, default: 10 }, // Freemium model credits
  isPro: { type: Boolean, default: false }, // Freemium model pro status
  institution: { type: mongoose.Schema.Types.ObjectId, ref: 'Institution' } // B2B Licensing
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match password
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
