const fs = require('fs');
const content = fs.readFileSync('client/src/services/sportsConfigService.js', 'utf8');
const lines = content.split('\n');
console.log(lines.slice(0, 100).join('\n'));

