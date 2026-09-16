const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

require('dotenv').config();

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/zyllabus';

mongoose.connect(MONGO_URI).then(async () => {
  const User = require('./models/User');
  const user = await User.findOne({ role: 'System Root' }) || await User.findOne({ role: 'SuperAdmin' });
  if (!user) {
    console.log('No user found');
    process.exit(1);
  }
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'fallback_secret');
  
  const res = await fetch('http://localhost:5000/api/admin/files/pending', {
    headers: { Authorization: `Bearer ${token}` }
  });
  console.log('Status:', res.status);
  console.log('Body:', await res.text());
  
  const res2 = await fetch('http://localhost:5000/api/admin/institutions', {
    headers: { Authorization: `Bearer ${token}` }
  });
  console.log('Institutions Status:', res2.status);
  
  process.exit(0);
});
