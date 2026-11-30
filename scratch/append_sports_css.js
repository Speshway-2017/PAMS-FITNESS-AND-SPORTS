const fs = require('fs');

const cssPath = 'client/src/components/sports/SportsSuperAdminDashboard.css';
let css = fs.readFileSync(cssPath, 'utf8');

const sportsCardCSS = `
/* ==========================================================================
   ALL SPORTS SHOWCASE GRID & CARDS (PIXEL-PERFECT MATCH TO REFERENCE IMAGE)
   ========================================================================== */
.sports-grid-showcase {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 22px;
  margin-top: 8px;
}

@media (min-width: 1200px) {
  .sports-grid-showcase {
    grid-template-columns: repeat(3, 1fr);
  }
}

.sport-showcase-card {
  position: relative;
  height: 250px;
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.08);
  border: 1px solid #E2E8F0;
  transition: transform 0.22s ease, box-shadow 0.22s ease;
  background-color: #0F172A;
  cursor: pointer;
}

.sport-showcase-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.16);
}

.sport-card-bg-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.sport-showcase-card:hover .sport-card-bg-img {
  transform: scale(1.04);
}

.sport-card-gradient {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.04) 0%, rgba(0, 0, 0, 0.22) 40%, rgba(11, 19, 43, 0.94) 100%);
}

.sport-card-top-action {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(6px);
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.95rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  z-index: 2;
  transition: background 0.18s ease;
}

.sport-card-top-action:hover {
  background: rgba(0, 0, 0, 0.6);
}

.sport-card-content {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px 20px;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.sport-card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sport-card-name {
  color: #FFFFFF;
  font-size: 1.3rem;
  font-weight: 800;
  margin: 0;
  letter-spacing: -0.2px;
  text-shadow: 0 2px 8px rgba(0,0,0,0.4);
}

.sport-card-badge {
  background: #10B981;
  color: #FFFFFF;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 3px 11px;
  border-radius: 14px;
  letter-spacing: 0.3px;
  box-shadow: 0 2px 8px rgba(16, 185, 129, 0.4);
}

.sport-card-facilities-row {
  display: flex;
  align-items: center;
  gap: 7px;
  color: rgba(255, 255, 255, 0.85);
  font-size: 0.84rem;
  font-weight: 600;
}

.sport-facility-pin {
  width: 17px;
  height: 17px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.22);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.65rem;
  color: #FFFFFF;
}
`;

if (!css.includes('.sports-grid-showcase')) {
  css += '\n' + sportsCardCSS;
  fs.writeFileSync(cssPath, css, 'utf8');
  console.log('Appended sportsCardCSS to SportsSuperAdminDashboard.css');
} else {
  console.log('sportsCardCSS already present in CSS.');
}

