const fs = require('fs');
const content = fs.readFileSync('client/src/services/api.js', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(555, 630).join('\n'));

