const fs = require('fs');

let css = fs.readFileSync('client/src/pages/SuperAdminDashboard.css', 'utf8');
const rule = `
.topbar-nav-link.sports-tab.active,
.topbar-nav-link.sports-tab:hover {
  color: #10B981 !important;
}
.topbar-nav-link.sports-tab.active::after,
.topbar-nav-link.sports-tab:hover::after {
  background: #10B981 !important;
  box-shadow: 0 0 8px rgba(16, 185, 129, 0.6) !important;
}
`;

if (!css.includes('topbar-nav-link.sports-tab')) {
  css += rule;
  fs.writeFileSync('client/src/pages/SuperAdminDashboard.css', css);
  console.log('SuperAdminDashboard.css patched successfully with sports-tab styles');
} else {
  console.log('Already patched');
}

