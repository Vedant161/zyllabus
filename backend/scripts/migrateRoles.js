const mongoose = require('mongoose');
require('dotenv').config({ path: '.env' });
const User = require('../models/User');

const migrate = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to DB. Starting migration...');

    // 1. System Root Migration
    await User.updateMany(
      { role: { $in: ['Admin', 'super-admin', 'Super-Admin'] } },
      { role: 'System Root' }
    );

    // 2. B2B Executive Migration
    await User.updateMany(
      { role: { $in: ['Chancellor', 'Vice Chancellor', 'Pro Vice Chancellor', 'Dean', 'HOD'] } },
      { role: 'B2B Executive' }
    );

    // 3. Creator Migration
    await User.updateMany(
      { role: 'Contributor' },
      { role: 'Creator' }
    );

    // 4. Scholar Migration
    await User.updateMany(
      { role: 'Student' },
      { role: 'Scholar' }
    );

    console.log('Migration complete. All roles upgraded to Next-Gen.');
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

migrate();
