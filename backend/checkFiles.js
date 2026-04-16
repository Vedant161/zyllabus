const mongoose = require('mongoose');
const File = require('./models/File');

mongoose.connect('mongodb://127.0.0.1:27017/auravault').then(async () => {
  const files = await File.find({});
  console.log(JSON.stringify(files, null, 2));
  process.exit(0);
});
