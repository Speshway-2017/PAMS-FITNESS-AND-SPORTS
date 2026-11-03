const fs = require('fs');
const content = fs.readFileSync('client/src/components/sports/SportsSuperAdminDashboard.jsx', 'utf8');
const lines = content.split('\n');
lines.forEach((l, i) => {
  if (l.includes('fetchAdminUsers') || l.includes('setAdminUsers') || l.includes('adminUsers') && l.includes('filter')) {
    console.log((i+1) + ': ' + l.trim());
  }
});

