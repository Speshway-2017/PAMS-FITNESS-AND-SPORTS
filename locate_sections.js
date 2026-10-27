const fs = require('fs');
const content = fs.readFileSync('client/src/modules/fitness/gym/dashboards/admin/AdminDashboard.jsx', 'utf8');
const lines = content.split('\n');
console.log('Total lines:', lines.length);

lines.forEach((l, idx) => {
  if (l.includes('activeTab ===') || l.includes('AddStaff') || l.includes('selectedStaff') || l.includes('selectedMember')) {
    console.log((idx + 1) + ': ' + l.trim());
  }
});
