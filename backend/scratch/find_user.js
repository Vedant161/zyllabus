require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/zyllabus';

mongoose.connect(MONGO_URI).then(async () => {
  const users = await User.find({ role: { $in: ['System Root', 'SuperAdmin', 'super-admin'] } });
  console.log('Admin Users:');
  console.log(users.map(u => ({ id: u._id, name: u.name, email: u.email, role: u.role })));
  process.exit(0);
}).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
