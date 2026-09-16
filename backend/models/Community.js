const mongoose = require('mongoose');

const communitySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, required: true },
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isPrivate: { type: Boolean, default: false },
  coverImage: { type: String, default: '' },
  bannerImage: { type: String, default: '' },
  moderators: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  rules: [{ 
    title: { type: String, required: true },
    description: { type: String }
  }],
}, { timestamps: true });

module.exports = mongoose.model('Community', communitySchema);
