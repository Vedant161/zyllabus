const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  fileId: { type: mongoose.Schema.Types.ObjectId, ref: 'File', required: true },
  host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isActive: { type: Boolean, default: true },
  name: { type: String, required: true },
  roomCode: { type: String, unique: true, required: true },
  isPrivate: { type: Boolean, default: false },
  activeParticipants: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Room', roomSchema);
