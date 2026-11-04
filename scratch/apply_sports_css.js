const fs = require('fs');

const cssPath = 'client/src/components/sports/SportsSuperAdminDashboard.css';
let css = fs.readFileSync(cssPath, 'utf8');

// Replace top section of CSS to include outer wrapper, modern topbar, and fixed layout
const oldRoot = `.sports-admin-root {
  display: flex;
  min-height: 100vh;
  background-color: #F8FAFC;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #0F172A;
  position: relative;
  overflow-x: hidden;
}

/* --------------------------------------------------------------------------
   1. LEFT SIDEBAR (DARK NAVY / SLATE)
   -------------------------------------------------------------------------- */
.sports-sidebar {
  width: 250px;
  background: #0B132B;
  color: #94A3B8;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  position: sticky;
  top: 0;
  height: 100vh;
  box-shadow: 4px 0 24px rgba(0, 0, 0, 0.12);
  z-index: 50;
  overflow-y: auto;
}`;

const newRoot = `/* Outer Full Height Container */
.sports-dashboard-outer {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background-color: #0B132B;
}

/* Sleek Modern Top Navigation Bar (matching Fitness Super Admin) */
.sports-dashboard-outer .pams-modern-topbar {
  height: 64px;
  min-height: 64px;
  background: #0B132B;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  z-index: 100;
  flex-shrink: 0;
}

.sports-dashboard-outer .topbar-brand-section {
  display: flex;
  align-items: center;
  gap: 20px;
}

.sports-dashboard-outer .pams-brand-badge {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  user-select: none;
}

.sports-dashboard-outer .brand-gem-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.sports-dashboard-outer .brand-text-block {
  display: flex;
  flex-direction: column;
}

.sports-dashboard-outer .brand-name {
  font-size: 1.15rem;
  font-weight: 900;
  letter-spacing: -0.3px;
  color: #FFFFFF;
}

.sports-dashboard-outer .brand-accent-dot {
  color: #10B981;
}

.sports-dashboard-outer .brand-role-tag {
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.8px;
  color: #10B981;
  text-transform: uppercase;
  margin-top: -2px;
}

.sports-dashboard-outer .topbar-center-nav {
  display: flex;
  align-items: center;
  gap: 32px;
}

.sports-dashboard-outer .topbar-nav-link {
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.78);
  font-family: inherit;
  font-size: 0.88rem;
  font-weight: 800;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  padding: 8px 14px;
  cursor: pointer;
  position: relative;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  display: inline-flex;
  align-items: center;
  border-radius: 8px;
  user-select: none;
}

.sports-dashboard-outer .topbar-nav-link:hover {
  color: #FFFFFF;
  background: rgba(255, 255, 255, 0.08);
}

.sports-dashboard-outer .topbar-nav-link.active {
  color: #10B981;
}

.sports-dashboard-outer .topbar-nav-link.active::after {
  content: '';
  position: absolute;
  bottom: 0px;
  left: 14px;
  right: 14px;
  height: 2.5px;
  background: #10B981;
  border-radius: 2px 2px 0 0;
}

.sports-dashboard-outer .topbar-actions-section {
  display: flex;
  align-items: center;
  gap: 16px;
}

.sports-dashboard-outer .topbar-user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.sports-dashboard-outer .topbar-user-avatar:hover {
  background: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.3);
}

/* --------------------------------------------------------------------------
   LAYOUT BELOW TOPBAR (FIXED SIDEBAR + SCROLLABLE CANVAS)
   -------------------------------------------------------------------------- */
.sports-admin-root {
  display: flex;
  flex: 1;
  height: calc(100vh - 64px);
  width: 100%;
  background-color: #F8FAFC;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #0F172A;
  position: relative;
  overflow: hidden;
}

/* Fixed Sidebar */
.sports-sidebar {
  width: 250px;
  background: #0B132B;
  color: #94A3B8;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  height: 100%;
  box-shadow: 4px 0 24px rgba(0, 0, 0, 0.12);
  z-index: 50;
  overflow-y: auto;
  overflow-x: hidden;
}`;

if (css.includes(oldRoot)) {
  css = css.replace(oldRoot, newRoot);
  console.log('Updated CSS root layout & fixed sidebar.');
} else {
  console.log('Could not find exact oldRoot in CSS, checking normalized...');
  const rootRegex = /\.sports-admin-root\s*\{[\s\S]*?overflow-y:\s*auto;\s*\}/;
  if (rootRegex.test(css)) {
    css = css.replace(rootRegex, newRoot);
    console.log('Updated CSS root layout & fixed sidebar via regex.');
  }
}

// Update .sports-main-content to be scrollable
const oldMainContent = `.sports-main-content {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background-color: #F8FAFC;
}`;

const newMainContent = `.sports-main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  background-color: #F8FAFC;
}`;

if (css.includes(oldMainContent)) {
  css = css.replace(oldMainContent, newMainContent);
  console.log('Updated CSS .sports-main-content.');
} else {
  const mainRegex = /\.sports-main-content\s*\{[\s\S]*?background-color:\s*#F8FAFC;\s*\}/;
  if (mainRegex.test(css)) {
    css = css.replace(mainRegex, newMainContent);
    console.log('Updated CSS .sports-main-content via regex.');
  }
}

fs.writeFileSync(cssPath, css, 'utf8');
console.log('SportsSuperAdminDashboard.css written successfully.');

