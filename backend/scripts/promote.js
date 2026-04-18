const mongoose = require('mongoose');
const User = require('../models/User');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const promote = async () => {
  const email = process.argv[2];

  if (!email) {
    console.error('CRITICAL ERROR: Please provide an email address.');
    console.log('Usage: node scripts/promote.js <email>');
    process.exit(1);
  }

  try {
    console.log('Connecting to Zyllabus Cluster...');
    await mongoose.connect(process.env.MONGODB_URI);
    
    const user = await User.findOneAndUpdate(
      { email },
      { 
        role: 'SuperAdmin', 
        institution: 'GLOBAL_HQ',
        isApproved: true 
      },
      { new: true }
    );

    if (user) {
      console.log('------------------------------------------');
      console.log(`SUCCESS: Identity Elevation Complete.`);
      console.log(`User: ${user.name}`);
      console.log(`Role: ${user.role}`);
      console.log(`Org:  ${user.institution}`);
      console.log('------------------------------------------');
      console.log('You may now access the Global Governance Hub.');
    } else {
      console.error(`ERROR: User with email "${email}" not found in registry.`);
    }
  } catch (err) {
    console.error('FATAL CLUSTER ERROR:', err.message);
  } finally {
    mongoose.connection.close();
  }
};

promote();
