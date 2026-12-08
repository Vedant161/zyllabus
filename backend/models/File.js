const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  department: { type: String, required: true }, // e.g., Computer, IT, Mechanical
  course: { type: String, required: true }, // e.g., BTech, Diploma
  year: { type: String, required: true }, // 1st, 2nd, 3rd, 4th
  semester: { type: Number, required: true }, // 1-8
  subjectName: { type: String, required: true },
  subjectCode: { type: String, required: true },
  batch: { type: String, required: true }, // e.g., 2021-2025
  examType: { type: String }, // Optional. Mid Sem, End Sem, Practical, Viva
  fileType: { type: String, required: true }, // Notes, PYQ, Assignment, Lab Manual
  tags: [{ type: String }],
  fileUrl: { type: String, required: true },
  previewPdfUrl: { type: String, default: '' },
  aiSummary: { type: String, default: '' },
  lectureScript: { type: String, default: '' },
  contributor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  isVerified: { type: Boolean, default: false }, // Verified by top level executive
  views: { type: Number, default: 0 },
  downloads: { type: Number, default: 0 },
  upvotes: { type: Number, default: 0 },
  downvotes: { type: Number, default: 0 },
  qualityScore: { type: Number, default: 0 } // Computed: upvotes - downvotes + (downloads * 0.5)
}, { timestamps: true });

// Create text index for search
fileSchema.index({ 
  title: 'text', 
  description: 'text', 
  subjectName: 'text', 
  subjectCode: 'text', 
  tags: 'text' 
});

module.exports = mongoose.model('File', fileSchema);
