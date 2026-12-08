const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  time: { type: String, required: true },
  icon: { type: String, enum: ['Video', 'Mic', 'Monitor'], default: 'Video' },
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  community: { type: mongoose.Schema.Types.ObjectId, ref: 'Community' },
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);
