const fs = require('fs');
const content = fs.readFileSync('client/src/modules/sports/dashboards/admin/SportsAdminDashboard.jsx', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(229, 280).join('\n'));

