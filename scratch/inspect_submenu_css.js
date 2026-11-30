const fs = require('fs');
const content = fs.readFileSync('client/src/components/sports/SportsSuperAdminDashboard.css', 'utf8');
const lines = content.split('\n');
lines.forEach((l, i) => {
  if (l.includes('submenu')) console.log((i+1) + ': ' + l.trim());
});

