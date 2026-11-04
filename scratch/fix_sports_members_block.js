const fs = require('fs');

const filePath = 'client/src/components/sports/SportsSuperAdminDashboard.jsx';
let content = fs.readFileSync(filePath, 'utf8');
content = content.replace(/\r\n/g, '\n');

const sportsSectionStart = content.indexOf('{activeNav === \'sports\' && (');
const accordionGroupStart = content.indexOf('{/* Accordion Group */}');

console.log('sportsSectionStart:', sportsSectionStart, 'accordionGroupStart:', accordionGroupStart);

if (sportsSectionStart === -1 || accordionGroupStart === -1) {
  console.error('Boundaries not found!');
  process.exit(1);
}

const properSportsAndMembersBlock = `{activeNav === 'sports' && (
            <div className="sports-subview-card">
              <div className="sports-subview-header">
                <div>
                  <h2 className="sports-subview-title">
                    <i className="fa-solid fa-trophy" style={{ color: '#10B981' }}></i>
                    All Sports Disciplines
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    Official sports academies, court capacities, operating schedules, and session rates ({filteredSports.length} active disciplines)
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
                {filteredSports.map((sp) => (
                  <div key={sp.id} style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12, padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 38, height: 38, borderRadius: 8, background: '#D1FAE5', color: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>
                          <i className={\`fa-solid \${sp.icon}\`}></i>
                        </div>
                        <div>
                          <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#0F172A' }}>{sp.name}</h4>
                          <span style={{ fontSize: '0.74rem', color: '#64748B', fontWeight: 600 }}>{sp.category}</span>
                        </div>
                      </div>
                      <span className="sports-status-chip confirmed">{sp.status}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#475569' }}>
                      <span>Courts: <strong>{sp.courts}</strong></span>
                      <span>Capacity: <strong>{sp.capacity}</strong></span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#475569' }}>
                      <span>Timings: <strong>{sp.timing}</strong></span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, paddingTop: 10, borderTop: '1px solid #E2E8F0' }}>
                      <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0F172A' }}>
                        ₹{sp.price} <small style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: 400 }}>/ session</small>
                      </span>
                      <span style={{ fontSize: '0.76rem', color: '#10B981', fontWeight: 700 }}>
                        <i className="fa-solid fa-circle-check" style={{ marginRight: 4 }}></i> Verified Arena
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================================================================
              5. SUB-VIEW: MEMBERS (WITH SUBSECTIONS: ADMIN, RECEPTIONIST, COACH, ATHLETES)
              ================================================================== */}
          {activeNav === 'members' && (
            <div className="sports-subview-card">
              <div className="sports-subview-header">
                <div>
                  <h2 className="sports-subview-title">
                    <i className="fa-solid fa-users" style={{ color: '#10B981' }}></i>
                    {membersSubView === 'admin'
                      ? 'Sports Administrators & Authority'
                      : membersSubView === 'receptionist'
                      ? 'Front Desk & Arena Receptionists'
                      : membersSubView === 'coach'
                      ? 'Sports Coaches & Instructors'
                      : 'Enrolled Sports Athletes'}
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    {membersSubView === 'admin'
                      ? 'Sports venue administrators, turf coordinators, and referee authorities'
                      : membersSubView === 'receptionist'
                      ? 'Turnstile gate verification, check-in terminal allocation, and shift duties'
                      : membersSubView === 'coach'
                      ? 'Certified academy instructors, training schedules, and athlete ratings'
                      : 'Registered academy athletes, RFID turnstile tags, and active sports passes'}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  {/* Personnel Type Pills Switcher (Admin, Receptionist, Coach, Athletes) */}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {[
                      { key: 'admin', label: \`Admin (\${adminUsers.length})\` },
                      { key: 'receptionist', label: \`Receptionist (\${receptionistsList.length})\` },
                      { key: 'coach', label: \`Coach (\${coachesList.length})\` },
                      { key: 'athletes', label: \`Athletes (\${membersList.length})\` },
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => {
                          setMembersSubView(tab.key);
                          setAccordionOpen((prev) => ({ ...prev, [tab.key]: true }));
                        }}
                        style={{
                          padding: '6px 14px',
                          borderRadius: 20,
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          border: membersSubView === tab.key ? 'none' : '1px solid #CBD5E1',
                          background: membersSubView === tab.key ? '#10B981' : '#FFFFFF',
                          color: membersSubView === tab.key ? '#FFFFFF' : '#475569',
                          transition: 'all 0.18s ease'
                        }}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* + Add Admin Button in Header */}
                  {membersSubView === 'admin' && (
                    <button
                      type="button"
                      className="sports-btn-primary"
                      onClick={() => setShowAddAdminModal(true)}
                    >
                      <i className="fa-solid fa-user-plus"></i>
                      + Add Admin
                    </button>
                  )}
                </div>
              </div>

              `;

content = content.substring(0, sportsSectionStart) + properSportsAndMembersBlock + content.substring(accordionGroupStart);
fs.writeFileSync(filePath, content, 'utf8');
console.log('Fixed sports & members blocks!');

