const fs = require('fs');
const lines = fs.readFileSync('client/src/modules/fitness/gym/dashboards/admin/AdminDashboard.jsx', 'utf8').split('\n');

for (let i = 1170; i < 1230; i++) {
  console.log((i + 1) + ': ' + lines[i]);
}
