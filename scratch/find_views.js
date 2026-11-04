const fs = require('fs');
const content = fs.readFileSync('client/src/components/sports/SportsSuperAdminDashboard.jsx', 'utf8');
const lines = content.split(/\r?\n/);
lines.forEach((l, i) => {
  if (l.includes("activeNav === 'sports'") || l.includes("activeNav === 'members'")) {
    console.log((i+1) + ': ' + l);
  }
});

