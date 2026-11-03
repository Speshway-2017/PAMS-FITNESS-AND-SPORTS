const fs = require('fs');
const content = fs.readFileSync('server/src/controllers/adminController.js', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(100, 160).join('\n'));

