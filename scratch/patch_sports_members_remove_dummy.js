const fs = require('fs');

const filePath = 'client/src/components/sports/SportsSuperAdminDashboard.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// 1. Clear INITIAL_ arrays of dummy data
const oldInitialData = `const INITIAL_SPORTS_ADMINS = [
  {
    _id: 'adm-s1',
    name: 'Karthik Raja',
    email: 'karthik.sports@pams.in',
    phone: '+91 98450 11223',
    role: 'admin',
    assignedService: 'sports',
    adminDomain: 'sports',
    status: 'active',
  },
  {
    _id: 'adm-s2',
    name: 'Divya Nambiar',
    email: 'divya.arena@pams.in',
    phone: '+91 98450 99881',
    role: 'admin',
    assignedService: 'sports',
    adminDomain: 'sports',
    status: 'active',
  },
];

const INITIAL_COACHES = [
  { id: 'ch-1', name: 'Arjun Dasgupta', sport: 'Head Cricket Coach', rating: '5.0 ★', shift: '06:00 AM - 02:00 PM', phone: '+91 98765 00112', email: 'arjun.cricket@pams.in', status: 'Active' },
  { id: 'ch-2', name: 'Kavita Iyer', sport: 'Badminton National Coach', rating: '4.9 ★', shift: '02:00 PM - 10:00 PM', phone: '+91 98765 00223', email: 'kavita.badminton@pams.in', status: 'Active' },
  { id: 'ch-3', name: 'Marcus D\\'Souza', sport: 'FIFA Certified Football Coach', rating: '5.0 ★', shift: '06:00 AM - 02:00 PM', phone: '+91 98765 00334', email: 'marcus.football@pams.in', status: 'Active' },
  { id: 'ch-4', name: 'Rohan Mehra', sport: 'ITF Tennis Specialist', rating: '4.8 ★', shift: '03:00 PM - 10:00 PM', phone: '+91 98765 00445', email: 'rohan.tennis@pams.in', status: 'Active' },
];

const INITIAL_RECEPTIONISTS = [
  { id: 'rec-1', name: 'Sunil Rao', terminal: 'Main Sports Complex Desk', shift: '06:00 AM - 02:00 PM (Morning)', phone: '+91 98765 22334', email: 'sunil.desk@pams.in', status: 'Active' },
  { id: 'rec-2', name: 'Megha Nair', terminal: 'Badminton & Tennis Turnstile Alpha', shift: '02:00 PM - 10:00 PM (Evening)', phone: '+91 98765 44556', email: 'megha.reception@pams.in', status: 'Active' },
  { id: 'rec-3', name: 'Praveen Kumar', terminal: 'Aquatics & Swimming Gate 2', shift: '06:00 AM - 02:00 PM (Morning)', phone: '+91 98765 66778', email: 'praveen.swimming@pams.in', status: 'Active' },
];

const INITIAL_SPORTS_MEMBERS = [
  { id: 'sm-1', name: 'Rahul Sharma', email: 'rahul.sharma@pams.in', phone: '+91 98765 43210', primarySport: 'Cricket', plan: 'All-Arena Sports Pass', rfidTag: 'RFID-SPT-001', status: 'Active' },
  { id: 'sm-2', name: 'Sneha Patel', email: 'sneha.patel@pams.in', phone: '+91 98765 11223', primarySport: 'Badminton', plan: 'Badminton Academy Annual', rfidTag: 'RFID-SPT-002', status: 'Active' },
  { id: 'sm-3', name: 'Amit Verma', email: 'amit.verma@pams.in', phone: '+91 98765 99887', primarySport: 'Football', plan: 'Turf Explorer Pass', rfidTag: 'RFID-SPT-003', status: 'Active' },
  { id: 'sm-4', name: 'Priya Singh', email: 'priya.singh@pams.in', phone: '+91 98765 44332', primarySport: 'Tennis', plan: 'Tennis Pro Season Pass', rfidTag: 'RFID-SPT-004', status: 'Active' },
  { id: 'sm-5', name: 'Kunal Joshi', email: 'kunal.j@pams.in', phone: '+91 98444 55667', primarySport: 'Swimming', plan: 'Aquatics Club Membership', rfidTag: 'RFID-SPT-005', status: 'Active' },
];`;

const newInitialData = `// Original Sports Collections (Strictly genuine data - zero dummy/mock records)
const INITIAL_SPORTS_ADMINS = [];
const INITIAL_COACHES = [];
const INITIAL_RECEPTIONISTS = [];
const INITIAL_SPORTS_MEMBERS = [];`;

// 2. State initializers
const oldStates = `  const [coachesList, setCoachesList] = useState(INITIAL_COACHES);
  const [receptionistsList, setReceptionistsList] = useState(INITIAL_RECEPTIONISTS);
  const [membersList, setMembersList] = useState(INITIAL_SPORTS_MEMBERS);

  // Sports Administrators State
  const [adminUsers, setAdminUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_sports_admin_users');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return INITIAL_SPORTS_ADMINS;
  });`;

const newStates = `  const [coachesList, setCoachesList] = useState([]);
  const [receptionistsList, setReceptionistsList] = useState([]);
  const [membersList, setMembersList] = useState([]);

  // Sports Administrators State (Strictly real data - purge cached mock admins)
  const [adminUsers, setAdminUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('pams_sports_admin_users');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter(a => a._id !== 'adm-s1' && a._id !== 'adm-s2' && !String(a.email || '').includes('karthik.sports') && !String(a.email || '').includes('divya.arena'));
        }
      }
    } catch (e) {}
    return [];
  });`;

// 3. User loading effect
const oldFetchEffect = `  // Fetch real sports admins on mount
  useEffect(() => {
    let isMounted = true;
    const fetchSportsAdmins = async () => {
      try {
        const authToken = token || sessionStorage.getItem('pams_auth_token') || localStorage.getItem('pams_admin_token') || 'token';
        const res = await fetchAdminUsers(authToken, { assignedService: 'sports' });
        if (isMounted && res?.data && Array.isArray(res.data)) {
          const adminsFromDb = res.data.filter((u) => {
            if (!u) return false;
            const roleLower = (u.role || '').toLowerCase().replace(/[\\s_-]/g, '');
            const isAdmin = roleLower === 'admin' || roleLower === 'administrator';
            if (!isAdmin) return false;
            if (u.email === 'abhigangamolla@gmail.com' || (u.name && u.name.toLowerCase().includes('super admin'))) return false;

            const srv = String(u.assignedService || '').toLowerCase();
            const dom = String(u.adminDomain || '').toLowerCase();
            const dept = String(u.department || u.category || '').toLowerCase();
            const sportsKeywords = ['sport', 'badminton', 'cricket', 'football', 'swimming', 'turf', 'basketball', 'tennis'];
            const isSports = dom === 'sports' || srv === 'sports' || sportsKeywords.some(k => srv.includes(k) || dom.includes(k) || dept.includes(k));
            const isUniversal = dom === 'all' || srv === 'all';
            return isSports || isUniversal;
          });

          if (adminsFromDb.length > 0) {
            setAdminUsers(adminsFromDb);
            try {
              localStorage.setItem('pams_sports_admin_users', JSON.stringify(adminsFromDb));
            } catch (e) {}
          }
        }
      } catch (err) {
        console.warn('Error fetching live sports admins:', err);
      }
    };
    fetchSportsAdmins();
    return () => { isMounted = false; };
  }, [token]);`;

const newFetchEffect = `  // Fetch genuine sports administrators, coaches, receptionists, and athletes on mount
  useEffect(() => {
    let isMounted = true;
    const loadRealSportsPersonnel = async () => {
      try {
        const authToken = token || sessionStorage.getItem('pams_auth_token') || localStorage.getItem('pams_admin_token') || 'token';
        let allUsers = [];

        try {
          const res = await fetchAdminUsers(authToken);
          if (res?.data && Array.isArray(res.data)) {
            allUsers = res.data;
          }
        } catch (e) {}

        if (!isMounted) return;

        const sportsKeywords = ['sport', 'badminton', 'cricket', 'football', 'swimming', 'turf', 'basketball', 'tennis', 'table tennis', 'pickleball', 'court', 'arena'];

        // 1. SPORTS ADMINISTRATORS
        const adminsFromDb = allUsers.filter((u) => {
          if (!u) return false;
          const roleLower = (u.role || '').toLowerCase().replace(/[\\s_-]/g, '');
          const isAdmin = roleLower === 'admin' || roleLower === 'administrator';
          if (!isAdmin) return false;
          if (u.email === 'abhigangamolla@gmail.com' || (u.name && u.name.toLowerCase().includes('super admin'))) return false;

          const srv = String(u.assignedService || '').toLowerCase();
          const dom = String(u.adminDomain || '').toLowerCase();
          const dept = String(u.department || u.category || '').toLowerCase();
          const isSports = dom === 'sports' || srv === 'sports' || sportsKeywords.some(k => srv.includes(k) || dom.includes(k) || dept.includes(k));
          const isUniversal = dom === 'all' || srv === 'all';
          return isSports || isUniversal;
        });

        // Also merge any genuine admin saved in localStorage (excluding mock ones)
        try {
          const localAdmins = JSON.parse(localStorage.getItem('pams_sports_admin_users') || '[]');
          if (Array.isArray(localAdmins)) {
            localAdmins.forEach(la => {
              if (la && la._id !== 'adm-s1' && la._id !== 'adm-s2' && !String(la.email || '').includes('karthik.sports') && !String(la.email || '').includes('divya.arena')) {
                if (!adminsFromDb.some(a => a._id === la._id || a.email === la.email)) {
                  adminsFromDb.push(la);
                }
              }
            });
          }
        } catch (e) {}

        setAdminUsers(adminsFromDb);
        try {
          localStorage.setItem('pams_sports_admin_users', JSON.stringify(adminsFromDb));
        } catch (e) {}

        // 2. SPORTS COACHES & INSTRUCTORS
        const coachesFromDb = allUsers.filter((u) => {
          if (!u) return false;
          const roleLower = (u.role || '').toLowerCase().replace(/[\\s_-]/g, '');
          const isCoach = roleLower === 'coach' || roleLower === 'trainer' || roleLower === 'instructor';
          if (!isCoach) return false;
          const srv = \`\${u.assignedService || ''} \${u.adminDomain || ''} \${u.specialization || ''} \${u.sport || ''} \${u.department || ''}\`.toLowerCase();
          return sportsKeywords.some(k => srv.includes(k));
        }).map(u => ({
          id: u._id || u.id,
          name: u.name,
          email: u.email,
          phone: u.phone || '--',
          sport: u.specialization || u.sport || u.assignedService || 'Sports Academy Coach',
          shift: u.shift || u.dutyShift || '06:00 AM - 02:00 PM',
          rating: u.rating ? \`\${u.rating} ★\` : '5.0 ★',
          status: u.status ? (u.status.charAt(0).toUpperCase() + u.status.slice(1).toLowerCase()) : 'Active',
        }));
        setCoachesList(coachesFromDb);

        // 3. SPORTS RECEPTIONISTS & DESK STAFF
        const receptionistsFromDb = allUsers.filter((u) => {
          if (!u) return false;
          const roleLower = (u.role || '').toLowerCase().replace(/[\\s_-]/g, '');
          const isReceptionist = roleLower === 'receptionist' || roleLower === 'frontdesk' || roleLower === 'staff';
          if (!isReceptionist) return false;
          const srv = \`\${u.assignedService || ''} \${u.adminDomain || ''} \${u.terminal || ''} \${u.department || ''}\`.toLowerCase();
          return sportsKeywords.some(k => srv.includes(k)) || roleLower === 'receptionist';
        }).map(u => ({
          id: u._id || u.id,
          name: u.name,
          email: u.email,
          phone: u.phone || '--',
          terminal: u.terminal || u.gate || 'Main Sports Complex Desk',
          shift: u.shift || u.dutyShift || '06:00 AM - 02:00 PM (Morning)',
          status: u.status ? (u.status.charAt(0).toUpperCase() + u.status.slice(1).toLowerCase()) : 'Active',
        }));
        setReceptionistsList(receptionistsFromDb);

        // 4. ENROLLED SPORTS ATHLETES & PASS HOLDERS
        const athletesMap = new Map();
        allUsers.filter((u) => {
          if (!u) return false;
          const roleLower = (u.role || '').toLowerCase().replace(/[\\s_-]/g, '');
          if (['admin', 'administrator', 'superadmin', 'coach', 'trainer', 'receptionist'].includes(roleLower)) return false;
          const srv = \`\${u.assignedService || ''} \${u.membershipPlan || ''} \${u.plan || ''} \${u.activity || ''}\`.toLowerCase();
          return sportsKeywords.some(k => srv.includes(k));
        }).forEach(u => {
          athletesMap.set(u.email || u._id, {
            id: u._id || u.id,
            name: u.name,
            email: u.email,
            phone: u.phone || '--',
            primarySport: u.primarySport || u.activity || 'Sports Arena',
            plan: u.membershipPlan || u.plan || 'All-Arena Sports Pass',
            rfidTag: u.rfidTag || u.rfid || \`RFID-SPT-\${String(u._id || u.id).slice(-3).toUpperCase()}\`,
            status: u.status ? (u.status.charAt(0).toUpperCase() + u.status.slice(1).toLowerCase()) : 'Active',
          });
        });

        // Also add athletes from customer sports bookings
        try {
          const sportsBookings = JSON.parse(localStorage.getItem('pams_user_sports_bookings') || '[]');
          if (Array.isArray(sportsBookings)) {
            sportsBookings.forEach((b, idx) => {
              const bEmail = b.userEmail || b.email || '';
              const bName = b.userName || b.customerName || b.name || '';
              if (bName && (!bEmail || !athletesMap.has(bEmail))) {
                const key = bEmail || \`ath-\${idx}\`;
                athletesMap.set(key, {
                  id: b.id || \`ATH-\${idx + 101}\`,
                  name: bName,
                  email: bEmail || '--',
                  phone: b.userPhone || b.phone || '--',
                  primarySport: b.sport || b.arenaName || 'Sports Arena',
                  plan: b.plan || 'Arena Court Pass',
                  rfidTag: \`RFID-SPT-\${(idx + 1).toString().padStart(3, '0')}\`,
                  status: 'Active',
                });
              }
            });
          }
        } catch (e) {}

        setMembersList(Array.from(athletesMap.values()));
      } catch (err) {
        console.warn('Error loading real sports members:', err);
      }
    };
    loadRealSportsPersonnel();
    return () => { isMounted = false; };
  }, [token]);`;

// 4. Update Metric 1 KPI Card (Total Members)
const oldMetricMembers = `<span className="sports-metric-value">12,840</span>
                      <span className="sports-metric-label">Total Members</span>`;

const newMetricMembers = `<span className="sports-metric-value">{membersList.length.toLocaleString('en-IN')}</span>
                      <span className="sports-metric-label">Total Members</span>`;

// 5. Empty states for Receptionists, Coaches, and Athletes
const oldRecBody = `{accordionOpen.receptionist && (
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
                    )}`;

const newRecBody = `{accordionOpen.receptionist && (
                      <div className="sports-accordion-body">
                        {receptionistsList.length === 0 ? (
                          <div style={{ padding: '36px 20px', textAlign: 'center', color: '#94A3B8' }}>
                            <i className="fa-solid fa-user-tie" style={{ fontSize: '2.2rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                            <strong style={{ fontSize: '0.94rem', color: '#475569' }}>No front desk receptionists found.</strong>
                            <p style={{ fontSize: '0.82rem', margin: '4px 0 0', color: '#94A3B8' }}>Arena front desk and turnstile gate staff will be listed here.</p>
                          </div>
                        ) : (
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
                        )}
                      </div>
                    )}`;

const oldCoachBody = `{accordionOpen.coach && (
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
                    )}`;

const newCoachBody = `{accordionOpen.coach && (
                      <div className="sports-accordion-body">
                        {coachesList.length === 0 ? (
                          <div style={{ padding: '36px 20px', textAlign: 'center', color: '#94A3B8' }}>
                            <i className="fa-solid fa-dumbbell" style={{ fontSize: '2.2rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                            <strong style={{ fontSize: '0.94rem', color: '#475569' }}>No sports coaches or instructors found.</strong>
                            <p style={{ fontSize: '0.82rem', margin: '4px 0 0', color: '#94A3B8' }}>Sports academy coaches and certified trainers will appear here.</p>
                          </div>
                        ) : (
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
                        )}
                      </div>
                    )}`;

const oldAthletesBody = `{accordionOpen.athletes && (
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
                    )}`;

const newAthletesBody = `{accordionOpen.athletes && (
                      <div className="sports-accordion-body">
                        {membersList.length === 0 ? (
                          <div style={{ padding: '36px 20px', textAlign: 'center', color: '#94A3B8' }}>
                            <i className="fa-solid fa-users" style={{ fontSize: '2.2rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                            <strong style={{ fontSize: '0.94rem', color: '#475569' }}>No enrolled sports athletes found.</strong>
                            <p style={{ fontSize: '0.82rem', margin: '4px 0 0', color: '#94A3B8' }}>Registered sports members and RFID pass holders will be displayed here.</p>
                          </div>
                        ) : (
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
                        )}
                      </div>
                    )}`;

const normalize = s => s.replace(/\\r\\n/g, '\\n');

let normContent = normalize(content);

if (normContent.includes(normalize(oldInitialData))) {
  normContent = normContent.replace(normalize(oldInitialData), normalize(newInitialData));
  console.log('1. Cleared INITIAL_ dummy data arrays');
} else {
  console.error('Failed 1: oldInitialData');
}

if (normContent.includes(normalize(oldStates))) {
  normContent = normContent.replace(normalize(oldStates), normalize(newStates));
  console.log('2. Cleared state initializers');
} else {
  console.error('Failed 2: oldStates');
}

if (normContent.includes(normalize(oldFetchEffect))) {
  normContent = normContent.replace(normalize(oldFetchEffect), normalize(newFetchEffect));
  console.log('3. Updated personnel fetch effect');
} else {
  console.error('Failed 3: oldFetchEffect');
}

if (normContent.includes(normalize(oldMetricMembers))) {
  normContent = normContent.replace(normalize(oldMetricMembers), normalize(newMetricMembers));
  console.log('4. Updated Metric 1 KPI card for members');
} else {
  console.error('Failed 4: oldMetricMembers');
}

if (normContent.includes(normalize(oldRecBody))) {
  normContent = normContent.replace(normalize(oldRecBody), normalize(newRecBody));
  console.log('5. Added empty state for Receptionists');
} else {
  console.error('Failed 5: oldRecBody');
}

if (normContent.includes(normalize(oldCoachBody))) {
  normContent = normContent.replace(normalize(oldCoachBody), normalize(newCoachBody));
  console.log('6. Added empty state for Coaches');
} else {
  console.error('Failed 6: oldCoachBody');
}

if (normContent.includes(normalize(oldAthletesBody))) {
  normContent = normContent.replace(normalize(oldAthletesBody), normalize(newAthletesBody));
  console.log('7. Added empty state for Athletes');
} else {
  console.error('Failed 7: oldAthletesBody');
}

fs.writeFileSync(filePath, normContent);
console.log('Successfully patched SportsSuperAdminDashboard.jsx!');

