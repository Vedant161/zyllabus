const fs = require('fs');
const path = require('path');

const files = [
  path.join(__dirname, '../routes/files.js'),
  path.join(__dirname, '../routes/subjects.js'),
  path.join(__dirname, '../../frontend/src/pages/Subjects.jsx'),
  path.join(__dirname, '../../frontend/src/pages/FileDetails.jsx')
];

files.forEach(file => {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    
    content = content.replace(/\['Admin', 'super-admin', 'Super-Admin'\]/g, "['System Root', 'B2B Executive', 'Content Moderator']");
    
    fs.writeFileSync(file, content);
    console.log(`Updated advanced roles in ${file}`);
  }
});
