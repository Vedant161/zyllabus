require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/zyllabus';

mongoose.connect(MONGO_URI).then(async () => {
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('admin123', salt);
  
  const result = await User.updateOne(
    { email: 'admin@pcu.edu.in' },
    { $set: { password: hashedPassword }, $unset: { institution: "" } }
  );
  
  console.log('Update result:', result);
  process.exit(0);
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
