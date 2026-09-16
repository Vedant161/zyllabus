const mongoose = require('mongoose');

const forumCommentSchema = new mongoose.Schema({
  post: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumPost', required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  body: { type: String, required: true },
  parentComment: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumComment', default: null }, // For threading
  upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  downvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  score: { type: Number, default: 0 },
  reports: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('ForumComment', forumCommentSchema);
