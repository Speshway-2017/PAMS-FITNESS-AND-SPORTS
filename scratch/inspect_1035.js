const fs = require('fs');
const content = fs.readFileSync('client/src/components/sports/SportsSuperAdminDashboard.jsx', 'utf8');
const lines = content.split(/\r?\n/);
console.log(lines.slice(1035, 1115).join('\n'));

