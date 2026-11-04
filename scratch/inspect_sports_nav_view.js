const fs = require('fs');
const content = fs.readFileSync('client/src/components/sports/SportsSuperAdminDashboard.jsx', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(1025, 1110).join('\n'));

