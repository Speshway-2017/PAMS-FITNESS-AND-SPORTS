const fs = require('fs');
const content = fs.readFileSync('client/src/components/sports/SportsSuperAdminDashboard.css', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(145, 220).join('\n'));

