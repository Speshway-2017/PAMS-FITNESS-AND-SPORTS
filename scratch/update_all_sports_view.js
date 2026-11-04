const fs = require('fs');

const filePath = 'client/src/components/sports/SportsSuperAdminDashboard.jsx';
let content = fs.readFileSync(filePath, 'utf8');
content = content.replace(/\r\n/g, '\n');

// 1. Add imports for tennis, table tennis, pickleball and services
const oldImports = `import React, { useState, useEffect, useMemo } from 'react';
import { fetchAdminUsers, createAdminUser, resendAdminUserCredentials, deleteAdminUser } from '../../services/api';
import './SportsSuperAdminDashboard.css';

// Import available local assets for facilities and athletes
import cricketImg from '../../assets/cricket_action.jpg';
import footballImg from '../../assets/football_slide_exact.jpg';
import badmintonImg from '../../assets/badminton_smash_exact.jpg';
import basketballImg from '../../assets/basketball_action.jpg';
import swimmingImg from '../../assets/swimming_action.jpg';
import rahulAvatar from '../../assets/pams_member_rahul.jpg';
import ananyaAvatar from '../../assets/pams_member_ananya.jpg';
import coachWoman from '../../assets/coach_chat_woman.jpg';
import coachShuttle from '../../assets/coach_shuttle.jpg';`;

const newImports = `import React, { useState, useEffect, useMemo } from 'react';
import {
  fetchAdminUsers,
  createAdminUser,
  resendAdminUserCredentials,
  deleteAdminUser,
  fetchAdminServices
} from '../../services/api';
import { fetchSportsArenas } from '../../services/sportsConfigService';
import './SportsSuperAdminDashboard.css';

// Import available local assets for facilities and athletes
import cricketImg from '../../assets/cricket_action.jpg';
import footballImg from '../../assets/football_action.jpg';
import badmintonImg from '../../assets/badminton_smash_exact.jpg';
import basketballImg from '../../assets/basketball_action.jpg';
import swimmingImg from '../../assets/swimming_action.jpg';
import tennisImg from '../../assets/bento_sports_court.jpg';
import tableTennisImg from '../../assets/bento_table_tennis.jpg';
import pickleballImg from '../../assets/pickleball_action.jpg';
import rahulAvatar from '../../assets/pams_member_rahul.jpg';
import ananyaAvatar from '../../assets/pams_member_ananya.jpg';
import coachWoman from '../../assets/coach_chat_woman.jpg';
import coachShuttle from '../../assets/coach_shuttle.jpg';`;

if (content.includes(oldImports)) {
  content = content.replace(oldImports, newImports);
  console.log('1. Replaced imports successfully.');
} else {
  console.warn('1. Could not find oldImports!');
}

// 2. Add resolveSportImage helper & BASELINE_SPORTS
const oldInitialSports = `const INITIAL_SPORTS_LIST = [
  { id: 'sp-1', name: 'Cricket Turf & Nets', category: 'Outdoor Arena', icon: 'fa-baseball-bat-ball', courts: 4, timing: '05:30 AM - 10:30 PM', price: 1400, status: 'Active', capacity: 32 },
  { id: 'sp-2', name: 'Football Arena & Turf', category: 'Outdoor Arena', icon: 'fa-futbol', courts: 2, timing: '06:00 AM - 11:00 PM', price: 1200, status: 'Active', capacity: 28 },
  { id: 'sp-3', name: 'Badminton Courts', category: 'Indoor Arena', icon: 'fa-feather', courts: 6, timing: '05:00 AM - 11:00 PM', price: 800, status: 'Active', capacity: 24 },
  { id: 'sp-4', name: 'Tennis Courts', category: 'Outdoor Arena', icon: 'fa-table-tennis-paddle-ball', courts: 3, timing: '06:00 AM - 10:00 PM', price: 1000, status: 'Active', capacity: 16 },
  { id: 'sp-5', name: 'Olympic Swimming Pool', category: 'Aquatics', icon: 'fa-person-swimming', courts: 8, timing: '06:00 AM - 09:30 PM', price: 950, status: 'Active', capacity: 40 },
  { id: 'sp-6', name: 'Basketball Arena', category: 'Indoor Arena', icon: 'fa-basketball', courts: 2, timing: '06:00 AM - 10:00 PM', price: 900, status: 'Active', capacity: 20 },
];`;

const newInitialSports = `// Helper to map sport to corresponding high-res background image
function resolveSportImage(sport) {
  if (sport?.image && typeof sport.image === 'string' && (sport.image.startsWith('http') || sport.image.startsWith('data:') || sport.image.startsWith('/assets') || sport.image.startsWith('blob:'))) {
    return sport.image;
  }
  if (sport?.img && typeof sport.img === 'string' && (sport.img.startsWith('http') || sport.img.startsWith('data:') || sport.img.startsWith('/assets') || sport.img.startsWith('blob:'))) {
    return sport.img;
  }
  const name = \`\${sport?.name || ''} \${sport?.sport || ''} \${sport?.category || ''}\`.toLowerCase();
  if (name.includes('cricket')) return cricketImg;
  if (name.includes('foot') || name.includes('soccer')) return footballImg;
  if (name.includes('badminton') || name.includes('shuttle')) return badmintonImg;
  if (name.includes('table tennis') || name.includes('ping pong')) return tableTennisImg;
  if (name.includes('tennis')) return tennisImg;
  if (name.includes('basketball')) return basketballImg;
  if (name.includes('swim') || name.includes('pool') || name.includes('aquatic')) return swimmingImg;
  if (name.includes('pickle')) return pickleballImg;
  return tennisImg;
}

const BASELINE_SPORTS = [
  { id: 'sp-cricket', name: 'Cricket', sport: 'Cricket', facilities: 12, courts: 12, status: 'Active', image: cricketImg },
  { id: 'sp-football', name: 'Football', sport: 'Football', facilities: 8, courts: 8, status: 'Active', image: footballImg },
  { id: 'sp-badminton', name: 'Badminton', sport: 'Badminton', facilities: 6, courts: 6, status: 'Active', image: badmintonImg },
  { id: 'sp-tennis', name: 'Tennis', sport: 'Tennis', facilities: 4, courts: 4, status: 'Active', image: tennisImg },
  { id: 'sp-basketball', name: 'Basketball', sport: 'Basketball', facilities: 4, courts: 4, status: 'Active', image: basketballImg },
  { id: 'sp-tabletennis', name: 'Table Tennis', sport: 'Table Tennis', facilities: 3, courts: 3, status: 'Active', image: tableTennisImg },
  { id: 'sp-swimming', name: 'Swimming', sport: 'Swimming', facilities: 8, courts: 8, status: 'Active', image: swimmingImg },
  { id: 'sp-pickleball', name: 'Pickleball', sport: 'Pickleball', facilities: 4, courts: 4, status: 'Active', image: pickleballImg },
];`;

if (content.includes(oldInitialSports)) {
  content = content.replace(oldInitialSports, newInitialSports);
  console.log('2. Replaced INITIAL_SPORTS_LIST with BASELINE_SPORTS.');
} else {
  console.warn('2. Could not find oldInitialSports!');
}

// 3. Update sportsList state initialization
content = content.replace(
  'const [sportsList, setSportsList] = useState(INITIAL_SPORTS_LIST);',
  'const [sportsList, setSportsList] = useState(BASELINE_SPORTS);'
);

// 4. In useEffect, add dynamic loading of admin-added sports
const oldAdminUsersEffect = `  // Fetch real sports admins on mount
  useEffect(() => {
    let isMounted = true;
    const fetchSportsAdmins = async () => {`;

const newSportsAndAdminsEffect = `  // Synchronize Live Sports added by Administrators
  useEffect(() => {
    let isMounted = true;
    const loadLiveAdminSports = async () => {
      try {
        let adminAdded = [];

        // 1. Fetch from backend services API (/api/services?category=sports)
        try {
          const res = await fetchAdminServices(token, 'sports');
          if (res?.data && Array.isArray(res.data)) {
            adminAdded = [...adminAdded, ...res.data];
          }
        } catch (e) {}

        // 2. Fetch from sportsConfigService
        try {
          const liveArenas = await fetchSportsArenas();
          if (liveArenas && Array.isArray(liveArenas)) {
            adminAdded = [...adminAdded, ...liveArenas];
          }
        } catch (e) {}

        // 3. Fetch from cached localStorage
        try {
          const cached1 = JSON.parse(localStorage.getItem('pams_sports_arenas_data') || '[]');
          const cached2 = JSON.parse(localStorage.getItem('pams_sports_services') || '[]');
          adminAdded = [...adminAdded, ...cached1, ...cached2];
        } catch (e) {}

        if (isMounted) {
          // Merge unique sports by name
          const mergedMap = new Map();

          // Seed baseline reference sports
          BASELINE_SPORTS.forEach((s) => {
            mergedMap.set(s.name.toLowerCase().trim(), s);
          });

          // Overlay any sports created by admin
          adminAdded.forEach((s) => {
            if (!s || (!s.name && !s.sport)) return;
            const sName = (s.sport || s.name || '').trim();
            const key = sName.toLowerCase();
            const existing = mergedMap.get(key);
            const resolvedImg = resolveSportImage(s);

            mergedMap.set(key, {
              id: s._id || s.id || \`sp-\${Date.now()}-\${Math.random()}\`,
              name: sName,
              sport: sName,
              status: s.status || 'Active',
              facilities: s.facilities || s.courts || (existing ? existing.facilities : 4),
              courts: s.courts || s.facilities || (existing ? existing.courts : 4),
              image: resolvedImg || (existing ? existing.image : tennisImg),
              timings: s.timings || s.timing || '06:00 AM - 10:00 PM',
              price: s.price || s.pricePerHour || 800,
            });
          });

          const finalList = Array.from(mergedMap.values());
          if (finalList.length > 0) {
            setSportsList(finalList);
          }
        }
      } catch (err) {
        console.warn('Error synchronizing admin sports:', err);
      }
    };

    loadLiveAdminSports();

    const handleSync = () => loadLiveAdminSports();
    window.addEventListener('pams:sports_data_updated', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      isMounted = false;
      window.removeEventListener('pams:sports_data_updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [token]);

  // Fetch real sports admins on mount
  useEffect(() => {
    let isMounted = true;
    const fetchSportsAdmins = async () => {`;

if (content.includes(oldAdminUsersEffect)) {
  content = content.replace(oldAdminUsersEffect, newSportsAndAdminsEffect);
  console.log('4. Added sports synchronization effect.');
} else {
  console.warn('4. Could not find oldAdminUsersEffect!');
}

// 5. Replace activeNav === 'sports' sub-view with the exact showcase grid
const sportsViewStart = content.indexOf('{activeNav === \'sports\' && (');
const membersViewStart = content.indexOf('{activeNav === \'members\' && (', sportsViewStart);

console.log('sportsViewStart:', sportsViewStart, 'membersViewStart:', membersViewStart);

if (sportsViewStart !== -1 && membersViewStart !== -1) {
  const newSportsViewJSX = `{activeNav === 'sports' && (
            <div className="sports-subview-card">
              <div className="sports-subview-header" style={{ marginBottom: 20 }}>
                <div>
                  <h2 className="sports-subview-title" style={{ fontSize: '1.6rem', fontWeight: 900, color: '#0F172A', letterSpacing: '-0.3px' }}>
                    All Sports
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.88rem' }}>
                    Manage all sports available at PAMS. ({filteredSports.length} disciplines)
                  </p>
                </div>
                {/* Note: Super Admin does NOT have an Add Sport button - only sports admins add sports */}
              </div>

              {filteredSports.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', color: '#94A3B8' }}>
                  <i className="fa-solid fa-trophy" style={{ fontSize: '2.5rem', color: '#CBD5E1', marginBottom: 12, display: 'block' }}></i>
                  <strong>No sports disciplines configured yet.</strong>
                  <p style={{ fontSize: '0.84rem', margin: '6px 0 0' }}>Sports added by Sports Administrators will automatically appear here.</p>
                </div>
              ) : (
                <div className="sports-grid-showcase">
                  {filteredSports.map((sp) => {
                    const bgImg = resolveSportImage(sp);
                    const facilitiesCount = sp.facilities || sp.courts || 4;
                    const statusText = sp.status || 'Active';

                    return (
                      <div key={sp.id || sp._id || sp.name} className="sport-showcase-card">
                        {/* Background Photo */}
                        <img
                          src={bgImg}
                          alt={sp.name}
                          className="sport-card-bg-img"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = tennisImg;
                          }}
                        />

                        {/* Dark Gradient Overlay */}
                        <div className="sport-card-gradient" />

                        {/* Top-Right 3-Dots Options Menu */}
                        <div className="sport-card-top-action" title="Options">
                          <i className="fa-solid fa-ellipsis-vertical"></i>
                        </div>

                        {/* Bottom Card Information */}
                        <div className="sport-card-content">
                          <div className="sport-card-title-row">
                            <h3 className="sport-card-name">{sp.name}</h3>
                            <span className="sport-card-badge">{statusText}</span>
                          </div>

                          <div className="sport-card-facilities-row">
                            <span className="sport-facility-pin">
                              <i className="fa-solid fa-location-dot"></i>
                            </span>
                            <span>{facilitiesCount} Facilities</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          `;

  content = content.substring(0, sportsViewStart) + newSportsViewJSX + content.substring(membersViewStart);
  console.log('5. Replaced activeNav === "sports" with showcase grid.');
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('SportsSuperAdminDashboard.jsx updated successfully!');

