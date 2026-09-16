const mongoose = require('mongoose');

const institutionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  domain: { type: String, required: true, unique: true }, // e.g. pcu.edu.in
  licenseTier: { 
    type: String, 
    enum: ['Department License', 'Campus License', 'Institution Group'], 
    default: 'Department License' 
  },
  maxStudents: { type: Number, default: 500 },
  branding: {
    logoUrl: { type: String, default: '' },
    primaryColor: { type: String, default: '#3b82f6' }, // default blue
  },
  aiSummaryLimit: { type: Number, default: 50000 }, // Tokens per month
  aiTokensUsed: { type: Number, default: 0 },
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // The HOD or Dean who owns the license
  address: { type: String, default: '' },
  contactEmail: { type: String, default: '' },
  isVerified: { type: Boolean, default: false },
  status: { type: String, enum: ['Active', 'Suspended', 'Pending'], default: 'Active' }
}, { timestamps: true });

module.exports = mongoose.model('Institution', institutionSchema);
