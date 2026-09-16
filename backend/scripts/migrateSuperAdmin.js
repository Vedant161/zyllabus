const mongoose = require('mongoose');
require('dotenv').config({ path: '.env' });
const User = require('../models/User');

const migrate = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    const result = await User.updateMany(
      { role: { $in: ['SuperAdmin', 'superadmin', 'Superadmin', 'super admin', 'Super Admin'] } },
      { role: 'System Root' }
    );
    
    console.log(`Migrated ${result.modifiedCount} 'SuperAdmin' accounts to 'System Root'`);
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

migrate();
