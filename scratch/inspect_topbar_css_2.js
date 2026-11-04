const fs = require('fs');
const content = fs.readFileSync('client/src/pages/SuperAdminDashboard.css', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(120, 180).join('\n'));

