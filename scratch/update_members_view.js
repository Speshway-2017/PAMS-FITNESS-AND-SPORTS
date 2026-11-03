const fs = require('fs');

const filePath = 'client/src/components/sports/SportsSuperAdminDashboard.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Find the Members subview block
const startIdx = content.indexOf('{activeNav === \'members\' && (');
const endIdx = content.indexOf('{/* ==================================================================\n              6. SUB-VIEW: BOOKINGS', startIdx);

console.log('startIdx:', startIdx, 'endIdx:', endIdx);

if (startIdx === -1 || endIdx === -1) {
  console.error('Could not locate Members subview boundaries!');
  process.exit(1);
}

const currentMembersBlock = content.substring(startIdx, endIdx);

// Build the updated Members subview block
const newMembersBlock = `{activeNav === 'members' && (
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
                      : membersSubView === 'athletes'
                      ? 'Enrolled Sports Athletes'
                      : 'Sports Community & Personnel Directory'}
                  </h2>
                  <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.84rem' }}>
                    {membersSubView === 'admin'
                      ? 'Sports venue administrators, turf coordinators, and referee authorities'
                      : membersSubView === 'receptionist'
                      ? 'Turnstile gate verification, check-in terminal allocation, and shift duties'
                      : membersSubView === 'coach'
                      ? 'Certified academy instructors, training schedules, and athlete ratings'
                      : membersSubView === 'athletes'
                      ? 'Registered academy athletes, RFID turnstile tags, and active sports passes'
                      : 'Segmented by operational authority: Administrators, Receptionists, Coaches, and Athletes'}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  {/* Category Pills Switcher */}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {[
                      { key: 'all', label: \`All (\${adminUsers.length + receptionistsList.length + coachesList.length + membersList.length})\` },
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
                          if (tab.key !== 'all') {
                            setAccordionOpen((prev) => ({ ...prev, [tab.key]: true }));
                          }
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
                  {(membersSubView === 'admin' || membersSubView === 'all') && (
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

              {/* Accordion Group */}
              <div className="sports-accordion-group">
                {/* -------------------------------------------------------------
                    ACCORDION 1: ADMIN AUTHORITY (WITH + ADD ADMIN BUTTON)
                    ------------------------------------------------------------- */}
                {(membersSubView === 'all' || membersSubView === 'admin') && (
                  <div className={\`sports-accordion-card \${accordionOpen.admin ? 'open' : ''}\`}>
                    <div className="sports-accordion-header" onClick={() => toggleAccordion('admin')}>
                      <div className="sports-accordion-title-wrap">
                        <div className="sports-acc-icon emerald">
                          <i className="fa-solid fa-shield-halved"></i>
                        </div>
                        <div>
                          <h4 className="sports-acc-title">Sports Administrators</h4>
                          <span style={{ fontSize: '0.74rem', color: '#64748B' }}>
                            Sports venue administrators, turf coordinators, and referee authorities
                          </span>
                        </div>
                        <span className="sports-acc-badge">{adminUsers.length} Active</span>
                      </div>

                      <div className="sports-accordion-actions">
                        <button
                          type="button"
                          className="sports-btn-primary"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowAddAdminModal(true);
                          }}
                        >
                          <i className="fa-solid fa-user-plus"></i>
                          + Add Admin
                        </button>
                        <i className={\`fa-solid fa-chevron-down sports-acc-caret \${accordionOpen.admin ? 'open' : ''}\`}></i>
                      </div>
                    </div>

                    {accordionOpen.admin && (
                      <div className="sports-accordion-body">
                        {adminUsers.length === 0 ? (
                          <div style={{ padding: '30px', textAlign: 'center', color: '#94A3B8' }}>
                            <i className="fa-solid fa-shield-halved" style={{ fontSize: '2rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                            <strong>No sports administrators configured yet.</strong>
                            <p style={{ fontSize: '0.82rem', margin: '4px 0 14px' }}>Click "+ Add Admin" above to assign an administrator to Sports Arenas.</p>
                            <button
                              type="button"
                              className="sports-btn-primary"
                              onClick={() => setShowAddAdminModal(true)}
                            >
                              + Add Admin
                            </button>
                          </div>
                        ) : (
                          <div className="sports-table-wrapper">
                            <table className="sports-data-table">
                              <thead>
                                <tr>
                                  <th>Administrator Profile</th>
                                  <th>Email & Contact</th>
                                  <th>Role</th>
                                  <th>Assigned Service</th>
                                  <th>Status</th>
                                  <th style={{ textAlign: 'center' }}>Actions</th>
                                </tr>
                              </thead>
                              <tbody>
                                {adminUsers.map((adm) => (
                                  <tr key={adm._id || adm.id}>
                                    <td>
                                      <div className="sports-member-cell">
                                        <div className="sports-member-thumb" style={{ background: '#D1FAE5', color: '#065F46' }}>
                                          {adm.name?.charAt(0).toUpperCase() || 'A'}
                                        </div>
                                        <strong>{adm.name}</strong>
                                      </div>
                                    </td>
                                    <td>
                                      <div style={{ fontWeight: 600, color: '#0F172A' }}>{adm.email}</div>
                                      <div style={{ fontSize: '0.74rem', color: '#64748B' }}>{adm.phone || '--'}</div>
                                    </td>
                                    <td>
                                      <span style={{ background: '#EDE9FE', color: '#5B21B6', padding: '3px 8px', borderRadius: 8, fontSize: '0.72rem', fontWeight: 700 }}>
                                        ADMIN
                                      </span>
                                    </td>
                                    <td>
                                      <span style={{ background: '#DCFCE7', color: '#15803D', padding: '3px 8px', borderRadius: 8, fontSize: '0.72rem', fontWeight: 700 }}>
                                        Sports Arenas
                                      </span>
                                    </td>
                                    <td>
                                      <span className="sports-status-chip confirmed">
                                        {adm.status?.toUpperCase() || 'ACTIVE'}
                                      </span>
                                    </td>
                                    <td style={{ textAlign: 'center' }}>
                                      <div style={{ display: 'inline-flex', gap: 6 }}>
                                        <button
                                          type="button"
                                          onClick={() => handleResendCredentials(adm)}
                                          title="Resend Credentials via Email"
                                          style={{ background: '#F1F5F9', border: '1px solid #CBD5E1', borderRadius: 6, width: 30, height: 30, cursor: 'pointer', color: '#334155' }}
                                        >
                                          <i className="fa-solid fa-key" style={{ fontSize: '0.78rem' }}></i>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteAdmin(adm)}
                                          title="Remove Administrator"
                                          style={{ background: '#FEE2E2', border: '1px solid #FECACA', borderRadius: 6, width: 30, height: 30, cursor: 'pointer', color: '#DC2626' }}
                                        >
                                          <i className="fa-solid fa-trash-can" style={{ fontSize: '0.78rem' }}></i>
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* -------------------------------------------------------------
                    ACCORDION 2: RECEPTIONIST SUBSECTION
                    ------------------------------------------------------------- */}
                {(membersSubView === 'all' || membersSubView === 'receptionist') && (
                  <div className={\`sports-accordion-card \${accordionOpen.receptionist ? 'open' : ''}\`}>
                    <div className="sports-accordion-header" onClick={() => toggleAccordion('receptionist')}>
                      <div className="sports-accordion-title-wrap">
                        <div className="sports-acc-icon blue">
                          <i className="fa-solid fa-user-tie"></i>
                        </div>
                        <div>
                          <h4 className="sports-acc-title">Front Desk & Arena Receptionists</h4>
                          <span style={{ fontSize: '0.74rem', color: '#64748B' }}>
                            Turnstile gate verification, check-in terminal allocation, and shift duties
                          </span>
                        </div>
                        <span className="sports-acc-badge">{receptionistsList.length} Receptionists</span>
                      </div>

                      <div className="sports-accordion-actions">
                        <i className={\`fa-solid fa-chevron-down sports-acc-caret \${accordionOpen.receptionist ? 'open' : ''}\`}></i>
                      </div>
                    </div>

                    {accordionOpen.receptionist && (
                      <div className="sports-accordion-body">
                        <div className="sports-table-wrapper">
                          <table className="sports-data-table">
                            <thead>
                              <tr>
                                <th>Staff Profile</th>
                                <th>Terminal / Gate Allocation</th>
                                <th>Duty Shift</th>
                                <th>Phone</th>
                                <th>Email</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {receptionistsList.map((r) => (
                                <tr key={r.id}>
                                  <td>
                                    <div className="sports-member-cell">
                                      <div className="sports-member-thumb" style={{ background: '#DBEAFE', color: '#1D4ED8' }}>
                                        {r.name.charAt(0)}
                                      </div>
                                      <strong>{r.name}</strong>
                                    </div>
                                  </td>
                                  <td><strong>{r.terminal}</strong></td>
                                  <td>{r.shift}</td>
                                  <td>{r.phone}</td>
                                  <td>{r.email}</td>
                                  <td><span className="sports-status-chip confirmed">{r.status}</span></td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* -------------------------------------------------------------
                    ACCORDION 3: COACH SUBSECTION
                    ------------------------------------------------------------- */}
                {(membersSubView === 'all' || membersSubView === 'coach') && (
                  <div className={\`sports-accordion-card \${accordionOpen.coach ? 'open' : ''}\`}>
                    <div className="sports-accordion-header" onClick={() => toggleAccordion('coach')}>
                      <div className="sports-accordion-title-wrap">
                        <div className="sports-acc-icon purple">
                          <i className="fa-solid fa-dumbbell"></i>
                        </div>
                        <div>
                          <h4 className="sports-acc-title">Sports Coaches & Trainers</h4>
                          <span style={{ fontSize: '0.74rem', color: '#64748B' }}>
                            Certified academy instructors, training schedules, and athlete ratings
                          </span>
                        </div>
                        <span className="sports-acc-badge">{coachesList.length} Coaches</span>
                      </div>

                      <div className="sports-accordion-actions">
                        <i className={\`fa-solid fa-chevron-down sports-acc-caret \${accordionOpen.coach ? 'open' : ''}\`}></i>
                      </div>
                    </div>

                    {accordionOpen.coach && (
                      <div className="sports-accordion-body">
                        <div className="sports-table-wrapper">
                          <table className="sports-data-table">
                            <thead>
                              <tr>
                                <th>Coach Profile</th>
                                <th>Specialization</th>
                                <th>Duty Shift</th>
                                <th>Athlete Rating</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {coachesList.map((c) => (
                                <tr key={c.id}>
                                  <td>
                                    <div className="sports-member-cell">
                                      <div className="sports-member-thumb" style={{ background: '#EDE9FE', color: '#5B21B6' }}>
                                        {c.name.charAt(0)}
                                      </div>
                                      <strong>{c.name}</strong>
                                    </div>
                                  </td>
                                  <td><span style={{ color: '#8B5CF6', fontWeight: 700 }}>{c.sport}</span></td>
                                  <td>{c.shift}</td>
                                  <td><span style={{ color: '#F59E0B', fontWeight: 800 }}>{c.rating}</span></td>
                                  <td>{c.email}</td>
                                  <td>{c.phone}</td>
                                  <td><span className="sports-status-chip confirmed">{c.status}</span></td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* -------------------------------------------------------------
                    ACCORDION 4: ENROLLED ATHLETES & MEMBERS
                    ------------------------------------------------------------- */}
                {(membersSubView === 'all' || membersSubView === 'athletes') && (
                  <div className={\`sports-accordion-card \${accordionOpen.athletes ? 'open' : ''}\`}>
                    <div className="sports-accordion-header" onClick={() => toggleAccordion('athletes')}>
                      <div className="sports-accordion-title-wrap">
                        <div className="sports-acc-icon amber">
                          <i className="fa-solid fa-users"></i>
                        </div>
                        <div>
                          <h4 className="sports-acc-title">Enrolled Sports Athletes</h4>
                          <span style={{ fontSize: '0.74rem', color: '#64748B' }}>
                            Registered academy athletes, RFID turnstile tags, and active sports passes
                          </span>
                        </div>
                        <span className="sports-acc-badge">{membersList.length} Athletes</span>
                      </div>

                      <div className="sports-accordion-actions">
                        <i className={\`fa-solid fa-chevron-down sports-acc-caret \${accordionOpen.athletes ? 'open' : ''}\`}></i>
                      </div>
                    </div>

                    {accordionOpen.athletes && (
                      <div className="sports-accordion-body">
                        <div className="sports-table-wrapper">
                          <table className="sports-data-table">
                            <thead>
                              <tr>
                                <th>Athlete Profile</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Primary Sport</th>
                                <th>Subscription Pass</th>
                                <th>RFID Tag</th>
                                <th>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {membersList.map((m) => (
                                <tr key={m.id}>
                                  <td>
                                    <div className="sports-member-cell">
                                      <div className="sports-member-thumb" style={{ background: '#FEF3C7', color: '#B45309' }}>
                                        {m.name.charAt(0)}
                                      </div>
                                      <strong>{m.name}</strong>
                                    </div>
                                  </td>
                                  <td>{m.email}</td>
                                  <td>{m.phone}</td>
                                  <td><span className="sports-status-chip confirmed">{m.primarySport}</span></td>
                                  <td><strong>{m.plan}</strong></td>
                                  <td><code>{m.rfidTag}</code></td>
                                  <td><span className="sports-status-chip confirmed">{m.status}</span></td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          `;

content = content.substring(0, startIdx) + newMembersBlock + content.substring(endIdx);
fs.writeFileSync(filePath, content, 'utf8');
console.log('Successfully updated Members subview block!');

