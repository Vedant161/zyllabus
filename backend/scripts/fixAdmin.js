const fs = require('fs');
const path = require('path');

const files = [
  path.join(__dirname, '../routes/files.js'),
  path.join(__dirname, '../routes/subjects.js'),
  path.join(__dirname, '../../frontend/src/pages/Subjects.jsx'),
  path.join(__dirname, '../../frontend/src/pages/FileDetails.jsx'),
  path.join(__dirname, '../../frontend/src/pages/AdminUserManagement.jsx'),
  path.join(__dirname, '../../frontend/src/pages/ExecutiveDashboard.jsx')
];

files.forEach(file => {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    
    // Replace all instances of user.role === 'Admin'
    content = content.replace(/req\.user\.role === 'Admin'/g, "['Admin', 'super-admin', 'Super-Admin'].includes(req.user.role)");
    content = content.replace(/req\.user\.role !== 'Admin'/g, "!['Admin', 'super-admin', 'Super-Admin'].includes(req.user.role)");
    
    content = content.replace(/user\.role === 'Admin'/g, "['Admin', 'super-admin', 'Super-Admin'].includes(user.role)");
    content = content.replace(/user\.role !== 'Admin'/g, "!['Admin', 'super-admin', 'Super-Admin'].includes(user.role)");
    
    // Fix specific UI logic arrays
    if (file.includes('AdminUserManagement')) {
      content = content.replace(/'Admin'\];/g, "'Admin', 'super-admin', 'Super-Admin'];");
      content = content.replace(/u\.role === 'Admin'/g, "['Admin', 'super-admin', 'Super-Admin'].includes(u.role)");
    }

    fs.writeFileSync(file, content);
    console.log(`Updated ${file}`);
  }
});
