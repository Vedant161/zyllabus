const mongoose = require('mongoose');

const interactionSchema = new mongoose.Schema({
  fileId: { type: mongoose.Schema.Types.ObjectId, ref: 'File', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['vote', 'comment'], required: true },
  value: { type: Number }, // 1 for upvote, -1 for downvote (if type is vote)
  comment: { type: String }, // (if type is comment)
  isAnonymous: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Interaction', interactionSchema);
