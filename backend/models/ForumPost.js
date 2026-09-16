const mongoose = require('mongoose');

const forumPostSchema = new mongoose.Schema({
  community: { type: mongoose.Schema.Types.ObjectId, ref: 'Community', required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  body: { type: String }, // Optional if link/media/poll
  type: { type: String, enum: ['text', 'link', 'media', 'poll'], default: 'text' },
  mediaUrl: { type: String },
  linkUrl: { type: String },
  pollOptions: [{
    text: { type: String, required: true },
    votes: { type: Number, default: 0 },
    voters: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  }],
  upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  downvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  score: { type: Number, default: 0 },
  tag: { type: String, default: '' },
  isPinned: { type: Boolean, default: false },
  isLocked: { type: Boolean, default: false },
  reports: { type: Number, default: 0 }
}, { timestamps: true });

// Index for sorting by score/hot
forumPostSchema.index({ score: -1, createdAt: -1 });

module.exports = mongoose.model('ForumPost', forumPostSchema);
