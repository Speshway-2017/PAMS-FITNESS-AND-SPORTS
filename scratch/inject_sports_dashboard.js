const fs = require('fs');
const path = require('path');

const targetPath = path.resolve('client/src/pages/SuperAdminDashboard.jsx');
let s = fs.readFileSync(targetPath, 'utf8');

// 1. Add import SportsSuperAdminDashboard
if (!s.includes("import SportsSuperAdminDashboard")) {
  s = s.replace(
    "import DisciplineServiceManager from '../components/DisciplineServiceManager';",
    "import DisciplineServiceManager from '../components/DisciplineServiceManager';\nimport SportsSuperAdminDashboard from '../components/sports/SportsSuperAdminDashboard';"
  );
  console.log('Added import SportsSuperAdminDashboard');
} else {
  console.log('import SportsSuperAdminDashboard already present');
}

// 2. Add the if (activeCategory === 'sports') condition before return
const targetReturn = `  return (
    <div className={\`pams-modern-superadmin \${activeCategory === 'sports' ? 'sports-mode' : 'fitness-mode'}\`}>`;

const replacement = `  // Dedicated Sports Super Admin Dashboard (matching reference design)
  if (activeCategory === 'sports') {
    return (
      <SportsSuperAdminDashboard
        currentUser={currentUser}
        onLogout={onLogout}
        onSwitchCategory={handleSelectCategory}
        onBackToHome={onBackToHome}
        token={token}
        showToast={showToast}
      />
    );
  }

  return (
    <div className={\`pams-modern-superadmin \${activeCategory === 'sports' ? 'sports-mode' : 'fitness-mode'}\`}>`;

const normalize = str => str.replace(/\r\n/g, '\n');
const sNorm = normalize(s);
const targetNorm = normalize(targetReturn);
const replNorm = normalize(replacement);

if (sNorm.includes(targetNorm)) {
  s = sNorm.replace(targetNorm, replNorm);
  console.log('Replaced return with activeCategory === sports check');
} else {
  console.error('Target return not found in SuperAdminDashboard.jsx');
}

fs.writeFileSync(targetPath, s, 'utf8');
console.log('Saved SuperAdminDashboard.jsx successfully');

