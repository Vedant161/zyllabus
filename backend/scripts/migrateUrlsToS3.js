const mongoose = require('mongoose');
require('dotenv').config({ path: '../.env' });

const OLD_URL_PREFIX = 'https://vjaqkmpwsbxaycfmurlj.supabase.co/storage/v1/object/public/acadshare-files/';
const OLD_AVATAR_PREFIX = 'https://vjaqkmpwsbxaycfmurlj.supabase.co/storage/v1/object/public/avatars/';
const NEW_URL_PREFIX = 'https://zyllabus-media-store.s3.ap-south-1.amazonaws.com/';

const migrateDatabase = async () => {
  try {
    const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/zyllabus';
    await mongoose.connect(MONGO_URI);
    console.log('Connected to Database');

    const db = mongoose.connection.db;

    // 1. Update Users (Avatars)
    let updatedUsers = 0;
    const users = await db.collection('users').find({ avatar: { $regex: 'supabase.co' } }).toArray();
    for (let user of users) {
      if (!user.avatar) continue;
      let newAvatar = user.avatar;
      
      if (user.avatar.includes(OLD_AVATAR_PREFIX)) {
        newAvatar = user.avatar.replace(OLD_AVATAR_PREFIX, NEW_URL_PREFIX + 'avatars/');
      } else if (user.avatar.includes('supabase.co')) {
        const parts = user.avatar.split('/public/');
        if (parts.length > 1) {
          newAvatar = NEW_URL_PREFIX + parts[1];
        }
      }

      if (newAvatar !== user.avatar) {
        await db.collection('users').updateOne({ _id: user._id }, { $set: { avatar: newAvatar } });
        updatedUsers++;
      }
    }
    console.log(`Updated ${updatedUsers} user avatars.`);

    // 2. Update Files
    let updatedFiles = 0;
    const files = await db.collection('files').find({ fileUrl: { $regex: 'supabase.co' } }).toArray();
    for (let file of files) {
      if (!file.fileUrl) continue;
      let newFileUrl = file.fileUrl;

      if (file.fileUrl.includes(OLD_URL_PREFIX)) {
        newFileUrl = file.fileUrl.replace(OLD_URL_PREFIX, NEW_URL_PREFIX);
      } else if (file.fileUrl.includes('supabase.co')) {
         const parts = file.fileUrl.split('/public/acadshare-files/');
         if (parts.length > 1) {
           newFileUrl = NEW_URL_PREFIX + parts[1];
         }
      }

      if (newFileUrl !== file.fileUrl) {
        await db.collection('files').updateOne({ _id: file._id }, { $set: { fileUrl: newFileUrl } });
        updatedFiles++;
      }
    }
    console.log(`Updated ${updatedFiles} files.`);

    // 3. Update Forum Posts
    let updatedPosts = 0;
    const posts = await db.collection('forumposts').find({ mediaUrl: { $regex: 'supabase.co' } }).toArray();
    for (let post of posts) {
      if (!post.mediaUrl) continue;
      let newMediaUrl = post.mediaUrl;

      if (post.mediaUrl.includes(OLD_URL_PREFIX)) {
        newMediaUrl = post.mediaUrl.replace(OLD_URL_PREFIX, NEW_URL_PREFIX);
      } else if (post.mediaUrl.includes('supabase.co')) {
        const parts = post.mediaUrl.split('/public/acadshare-files/');
         if (parts.length > 1) {
           newMediaUrl = NEW_URL_PREFIX + parts[1];
         }
      }

      if (newMediaUrl !== post.mediaUrl) {
         await db.collection('forumposts').updateOne({ _id: post._id }, { $set: { mediaUrl: newMediaUrl } });
         updatedPosts++;
      }
    }
    console.log(`Updated ${updatedPosts} forum posts.`);

    console.log('Migration Complete!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

migrateDatabase();
