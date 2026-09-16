const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true },
  department: { type: String, required: true },
  course: { type: String, required: true },
  semester: { type: Number, required: true },
  contributor: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: false 
  },
  institution: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Institution',
    required: true
  }
}, { timestamps: true });

subjectSchema.index({ code: 1, department: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('Subject', subjectSchema);
