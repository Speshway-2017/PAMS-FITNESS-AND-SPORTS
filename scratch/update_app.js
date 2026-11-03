const fs = require('fs');
const path = require('path');

const targetPath = path.resolve('client/src/App.jsx');
let s = fs.readFileSync(targetPath, 'utf8');

const oldText = `  const handleOpenSuperAdmin = (serviceKey = 'fitness', subModule = null) => {
    setAdminInitialNav({ serviceKey, subModule });
    navigateToView('superadmin-dashboard');
  };`;

const newText = `  const handleOpenSuperAdmin = (serviceKey = null, subModule = null) => {
    let saved = 'sports';
    try {
      saved = localStorage.getItem('pams_superadmin_active_category') || 'sports';
    } catch (e) {}
    const finalServiceKey = serviceKey || saved;
    setAdminInitialNav({ serviceKey: finalServiceKey, subModule });
    navigateToView('superadmin-dashboard');
  };`;

const normalize = str => str.replace(/\r\n/g, '\n');
const sNorm = normalize(s);
const oldNorm = normalize(oldText);
const newNorm = normalize(newText);

if (sNorm.includes(oldNorm)) {
  s = sNorm.replace(oldNorm, newNorm);
  fs.writeFileSync(targetPath, s, 'utf8');
  console.log('Successfully updated App.jsx');
} else {
  console.error('Failed to find oldText in App.jsx');
}

