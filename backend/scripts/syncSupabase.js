const mongoose = require('mongoose');
const axios = require('axios');
require('dotenv').config();

const File = require('../models/File');
const User = require('../models/User');

const supabaseUrl = 'https://vjaqkmpwsbxaycfmurlj.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZqYXFrbXB3c2J4YXljZm11cmxqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc4MDI1MTcsImV4cCI6MjA4MzM3ODUxN30.yOlpXQ0reCwJjl7WUvAHwmSRMl2mabkj5Vt7Zzmg4xk';

async function syncFiles() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB.');

    let user = await User.findOne({});
    if (!user) {
      user = await User.create({
        name: "Admin",
        email: "admin_sync@pcu.edu.in",
        password: "password123",
        role: "Admin",
        batch: "Staff",
        department: "Computer"
      });
    }

    console.log('Fetching files from Supabase...');
    const response = await axios.post(`${supabaseUrl}/storage/v1/object/list/acadshare-files`, {
      prefix: "uploads",
      limit: 500,
      offset: 0,
      sortBy: { column: "name", order: "asc" }
    }, {
      headers: {
        'Authorization': `Bearer ${supabaseKey}`,
        'apikey': supabaseKey
      }
    });

    const files = response.data;
    
    const validFiles = files.filter(f => f.name !== '.emptyFolderPlaceholder' && f.name.includes('.'));
    console.log(`Found ${validFiles.length} files in Supabase bucket.`);

    let syncedCount = 0;

    for (const sFile of validFiles) {
      const publicUrl = `${supabaseUrl}/storage/v1/object/public/acadshare-files/uploads/${sFile.name}`;
      
      const existing = await File.findOne({ fileUrl: publicUrl });
      if (!existing) {
        await File.create({
          title: `Imported File (${sFile.name.substring(0, 8)}...)`,
          description: "This file was automatically synced from Supabase storage.",
          department: "Computer",
          course: "BTech",
          year: "1",
          semester: 1,
          subjectName: "Imported Resource",
          subjectCode: "SYNC101",
          batch: "2023-2027",
          fileType: "Notes",
          fileUrl: publicUrl,
          contributor: user._id,
          status: "Approved"
        });
        syncedCount++;
      }
    }

    console.log(`Successfully synced ${syncedCount} new files into the database!`);
    process.exit();
  } catch (err) {
    console.error('Error during sync:', err.response ? err.response.data : err.message);
    process.exit(1);
  }
}

syncFiles();
