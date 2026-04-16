require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/auravault';

const seedAdmin = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to DB');

    let adminUser = await User.findOne({ email: 'admin@pcu.edu.in' });
    
    if (!adminUser) {
      adminUser = new User({
        name: 'Super Admin',
        email: 'admin@pcu.edu.in',
        password: 'adminpassword',
        role: 'Admin',
        batch: 'Staff',
        department: 'System'
      });
      await adminUser.save();
      console.log('Admin user created successfully!');
    } else {
      adminUser.role = 'Admin';
      await adminUser.save();
      console.log('Existing user was elevated to Admin!');
    }

    console.log('Login Email: admin@pcu.edu.in');
    console.log('Login Password: adminpassword');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin', error);
    process.exit(1);
  }
};

seedAdmin();
