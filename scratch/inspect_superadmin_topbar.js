const fs = require('fs');
const content = fs.readFileSync('client/src/pages/SuperAdminDashboard.jsx', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(1135, 1215).join('\n'));

