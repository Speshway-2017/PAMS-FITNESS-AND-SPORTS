import React, { useState, useEffect } from 'react';
import './DisciplineServiceManager.css';

// Discipline Configurations
const DISCIPLINE_CONFIGS = {
  gym: {
    id: 'gym',
    name: 'Gym & Fitness Arena',
    shortName: 'Gym',
    icon: '🏋️',
    color: '#FF202B',
    accentClass: 'gym',
    tagline: 'Hypertrophy, Powerlifting & Strength Conditioning',
    defaultDayPassPrice: 299,
    defaultPrograms: ['Strength & Powerlifting', 'Hypertrophy Muscle Sculpt', 'HIIT Shred', 'Functional Mobility'],
  },
  yoga: {
    id: 'yoga',
    name: 'Yoga & Mindfulness Sanctuary',
    shortName: 'Yoga',
    icon: '🧘',
    color: '#8B5CF6',
    accentClass: 'yoga',
    tagline: 'Vinyasa Flow, Hatha Alignment & Breathwork Pranayama',
    defaultDayPassPrice: 349,
    defaultPrograms: ['Hatha Alignment', 'Power Vinyasa Flow', 'Yin Restorative', 'Mindfulness & Meditation'],
  },
  zumba: {
    id: 'zumba',
    name: 'Zumba & Dance Cardio Studio',
    shortName: 'Zumba',
    icon: '💃',
    color: '#EC4899',
    accentClass: 'zumba',
    tagline: 'Latin Rhythm, Dance Cardio Party & Zumba Toning',
    defaultDayPassPrice: 399,
    defaultPrograms: ['Zumba Dance Party', 'Latin Cardio Rhythm', 'Zumba Toning & Sculpt', 'Aqua Zumba Splash'],
  },
};

export default function DisciplineServiceManager({
  discipline = 'gym',
  initialDiscipline = 'gym',
  initialAccordion = 'users',
  onSwitchDiscipline,
  showToast,
}) {
  const currentDiscipline = discipline || initialDiscipline || 'gym';
  const config = DISCIPLINE_CONFIGS[currentDiscipline] || DISCIPLINE_CONFIGS.gym;

  // Active accordion section (users, staff, book, bookings, memberships, daypass, attendance)
  const [activeAccordion, setActiveAccordion] = useState(initialAccordion || 'users');

  useEffect(() => {
    if (initialAccordion) {
      setActiveAccordion(initialAccordion);
    }
  }, [initialAccordion, currentDiscipline]);

  // Local storage keys per discipline
  const USERS_KEY = `pams_${discipline}_users`;
  const STAFF_KEY = `pams_${discipline}_staff`;
  const BOOKINGS_KEY = `pams_${discipline}_bookings`;
  const ATTENDANCE_KEY = `pams_${discipline}_attendance`;

  // 1. User Management State
  const [usersList, setUsersList] = useState(() => {
    try {
      const stored = localStorage.getItem(USERS_KEY);
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return [
      { id: 'u1', name: 'Aarav Mehta', phone: '+91 98765 11223', email: 'aarav@example.com', plan: 'Standard 3-Month', status: 'Active', joinDate: '2026-08-10' },
      { id: 'u2', name: 'Pooja Sharma', phone: '+91 98765 22334', email: 'pooja@example.com', plan: 'Premium Annual', status: 'Active', joinDate: '2026-07-15' },
      { id: 'u3', name: 'Karan Patel', phone: '+91 98765 33445', email: 'karan@example.com', plan: 'Basic Monthly', status: 'Active', joinDate: '2026-09-01' },
      { id: 'u4', name: 'Rhea Sen', phone: '+91 98765 44556', email: 'rhea@example.com', plan: 'Day Pass Member', status: 'Expiring', joinDate: '2026-09-17' },
    ];
  });

  const [userSearch, setUserSearch] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPlan, setNewUserPlan] = useState('Standard Monthly');

  // 2. Staff Management State
  const [staffList, setStaffList] = useState(() => {
    try {
      const stored = localStorage.getItem(STAFF_KEY);
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    if (discipline === 'gym') {
      return [
        { id: 's1', name: 'Rohit Sharma', role: 'Head Strength Coach', shift: '06:00 AM - 02:00 PM', phone: '+91 98111 22334', rating: '4.9 ★' },
        { id: 's2', name: 'Vikram Malhotra', role: 'Powerlifting Specialist', shift: '02:00 PM - 10:00 PM', phone: '+91 98222 33445', rating: '4.8 ★' },
      ];
    } else if (discipline === 'yoga') {
      return [
        { id: 's1', name: 'Sneha Verma', role: 'Lead Yoga Master (RYT 500)', shift: '06:00 AM - 12:00 PM', phone: '+91 98333 44556', rating: '4.9 ★' },
        { id: 's2', name: 'Aditi Rao', role: 'Vinyasa & Breathwork Coach', shift: '04:00 PM - 09:00 PM', phone: '+91 98444 55667', rating: '4.8 ★' },
      ];
    } else {
      return [
        { id: 's1', name: 'Natasha Fernandez', role: 'Lead Zumba Specialist', shift: '07:00 AM - 01:00 PM', phone: '+91 98555 66778', rating: '4.9 ★' },
        { id: 's2', name: 'Carlos D’Silva', role: 'Latin Dance Cardio Trainer', shift: '05:00 PM - 09:30 PM', phone: '+91 98666 77889', rating: '4.8 ★' },
      ];
    }
  });

  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('');
  const [newStaffShift, setNewStaffShift] = useState('06:00 AM - 02:00 PM');
  const [newStaffPhone, setNewStaffPhone] = useState('');

  // 3. Instant Booking State
  const [bookingForm, setBookingForm] = useState({
    athleteName: '',
    athletePhone: '',
    program: config.defaultPrograms[0],
    date: new Date().toISOString().split('T')[0],
    timeSlot: '06:30 AM - 07:30 AM',
    paymentMode: 'UPI / QR Code',
    amount: '₹499',
  });

  // 4. Bookings Roster State
  const [bookingsList, setBookingsList] = useState(() => {
    try {
      const stored = localStorage.getItem(BOOKINGS_KEY);
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return [
      { id: 'B-101', athlete: 'Aarav Mehta', program: config.defaultPrograms[0], date: '2026-09-18', time: '06:30 AM - 07:30 AM', status: 'Confirmed', paid: '₹499' },
      { id: 'B-102', athlete: 'Pooja Sharma', program: config.defaultPrograms[1], date: '2026-09-18', time: '08:00 AM - 09:00 AM', status: 'Confirmed', paid: '₹499' },
      { id: 'B-103', athlete: 'Karan Patel', program: config.defaultPrograms[2], date: '2026-09-18', time: '05:30 PM - 06:30 PM', status: 'Confirmed', paid: '₹499' },
    ];
  });

  // 5. Day Pass State
  const [dayPassForm, setDayPassForm] = useState({
    athleteName: '',
    athletePhone: '',
    date: new Date().toISOString().split('T')[0],
    price: config.defaultDayPassPrice,
    paymentMethod: 'UPI',
  });
  const [issuedDayPasses, setIssuedDayPasses] = useState([
    { id: 'DP-901', name: 'Rohan Gupta', phone: '+91 99887 76655', date: '2026-09-18', price: `₹${config.defaultDayPassPrice}`, status: 'Valid Today' },
    { id: 'DP-902', name: 'Meera Iyer', phone: '+91 99112 23344', date: '2026-09-18', price: `₹${config.defaultDayPassPrice}`, status: 'Valid Today' },
  ]);

  // 6. Attendance Ledger State
  const [attendanceLog, setAttendanceLog] = useState(() => {
    try {
      const stored = localStorage.getItem(ATTENDANCE_KEY);
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return [
      { id: 'att-1', name: 'Aarav Mehta', plan: 'Standard Member', time: '06:14 AM', method: 'Fingerprint / RFID' },
      { id: 'att-2', name: 'Rohan Gupta', plan: 'Day Pass Ticket', time: '06:45 AM', method: 'QR Scan' },
      { id: 'att-3', name: 'Pooja Sharma', plan: 'Premium Member', time: '07:55 AM', method: 'Manual Check-in' },
    ];
  });
  const [checkInName, setCheckInName] = useState('');

  // Sync state on discipline change
  useEffect(() => {
    if (initialAccordion) {
      setActiveAccordion(initialAccordion);
    }
  }, [initialAccordion, discipline]);

  // Save changes helpers
  const saveUsers = (newList) => {
    setUsersList(newList);
    localStorage.setItem(USERS_KEY, JSON.stringify(newList));
  };
  const saveStaff = (newList) => {
    setStaffList(newList);
    localStorage.setItem(STAFF_KEY, JSON.stringify(newList));
  };
  const saveBookings = (newList) => {
    setBookingsList(newList);
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(newList));
  };
  const saveAttendance = (newList) => {
    setAttendanceLog(newList);
    localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(newList));
  };

  // 1. User Handlers
  const handleAddUser = (e) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserPhone.trim()) {
      if (showToast) showToast('Please enter member name and contact phone', 'error');
      return;
    }
    const newUser = {
      id: `u-${Date.now()}`,
      name: newUserName.trim(),
      phone: newUserPhone.trim(),
      email: newUserEmail.trim() || 'member@pamsfitness.com',
      plan: newUserPlan,
      status: 'Active',
      joinDate: new Date().toISOString().split('T')[0],
    };
    saveUsers([newUser, ...usersList]);
    setNewUserName('');
    setNewUserPhone('');
    setNewUserEmail('');
    if (showToast) showToast(`Member ${newUser.name} registered successfully in ${config.shortName}!`);
  };

  const handleDeleteUser = (id) => {
    saveUsers(usersList.filter((u) => u.id !== id));
    if (showToast) showToast('Member removed from roster.');
  };

  // 2. Staff Handlers
  const handleAddStaff = (e) => {
    e.preventDefault();
    if (!newStaffName.trim() || !newStaffRole.trim()) {
      if (showToast) showToast('Please enter staff name and coaching role', 'error');
      return;
    }
    const newStaff = {
      id: `s-${Date.now()}`,
      name: newStaffName.trim(),
      role: newStaffRole.trim(),
      shift: newStaffShift,
      phone: newStaffPhone.trim() || '+91 98765 00000',
      rating: '5.0 ★',
    };
    saveStaff([...staffList, newStaff]);
    setNewStaffName('');
    setNewStaffRole('');
    setNewStaffPhone('');
    if (showToast) showToast(`Coach ${newStaff.name} added to ${config.shortName} staff!`);
  };

  const handleDeleteStaff = (id) => {
    saveStaff(staffList.filter((s) => s.id !== id));
    if (showToast) showToast('Staff member removed.');
  };

  // 3. Book Session Handlers
  const handleCreateBooking = (e) => {
    e.preventDefault();
    if (!bookingForm.athleteName.trim() || !bookingForm.athletePhone.trim()) {
      if (showToast) showToast('Please provide athlete name and phone number', 'error');
      return;
    }
    const newBooking = {
      id: `B-${Math.floor(100 + Math.random() * 900)}`,
      athlete: bookingForm.athleteName.trim(),
      program: bookingForm.program,
      date: bookingForm.date,
      time: bookingForm.timeSlot,
      status: 'Confirmed',
      paid: bookingForm.amount,
    };
    saveBookings([newBooking, ...bookingsList]);
    setBookingForm({
      ...bookingForm,
      athleteName: '',
      athletePhone: '',
    });
    if (showToast) showToast(`Session booked for ${newBooking.athlete}! Booking ID: ${newBooking.id}`);
  };

  // 4. Day Pass Handlers
  const handleIssueDayPass = (e) => {
    e.preventDefault();
    if (!dayPassForm.athleteName.trim() || !dayPassForm.athletePhone.trim()) {
      if (showToast) showToast('Please enter athlete name and contact number for day pass', 'error');
      return;
    }
    const newPass = {
      id: `DP-${Math.floor(100 + Math.random() * 900)}`,
      name: dayPassForm.athleteName.trim(),
      phone: dayPassForm.athletePhone.trim(),
      date: dayPassForm.date,
      price: `₹${dayPassForm.price}`,
      status: 'Valid Today',
    };
    setIssuedDayPasses([newPass, ...issuedDayPasses]);
    setDayPassForm({
      ...dayPassForm,
      athleteName: '',
      athletePhone: '',
    });
    if (showToast) showToast(`1-Day Pass (${newPass.id}) issued for ${newPass.name}!`);
  };

  // 5. Attendance Handlers
  const handleCheckIn = (nameToCheckIn) => {
    const targetName = nameToCheckIn || checkInName;
    if (!targetName.trim()) {
      if (showToast) showToast('Please enter athlete name to check in', 'error');
      return;
    }
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newEntry = {
      id: `att-${Date.now()}`,
      name: targetName.trim(),
      plan: 'Verified Check-in',
      time: timeStr,
      method: 'Manual Check-in',
    };
    saveAttendance([newEntry, ...attendanceLog]);
    setCheckInName('');
    if (showToast) showToast(`✓ ${targetName} checked in at ${timeStr}`);
  };

  const filteredUsers = usersList.filter(
    (u) =>
      u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.phone.includes(userSearch) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="discipline-manager-wrapper">
      {/* DISCIPLINE TOP HERO BANNER */}
      <div className={`discipline-header-card ${config.accentClass}`}>
        <div className="discipline-title-group">
          <span className="discipline-main-icon">{config.icon}</span>
          <div>
            <h2>{config.name} Management Hub</h2>
            <p>{config.tagline}</p>
          </div>
        </div>

        {/* QUICK DISCIPLINE SWITCHER PILLS */}
        <div className="discipline-switch-buttons">
          {Object.values(DISCIPLINE_CONFIGS).map((d) => (
            <button
              key={d.id}
              type="button"
              className={`discipline-switch-pill ${discipline === d.id ? 'active' : ''} ${d.id}`}
              onClick={() => onSwitchDiscipline && onSwitchDiscipline(d.id)}
            >
              <span>{d.icon}</span> {d.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* 7 ACCORDION SUB-MODULES CONTROLS */}
      <div className="discipline-accordions-container">
        {/* =========================================================
            ACCORDION 1: USER MANAGEMENT
            ========================================================= */}
        <div className={`accordion-card ${activeAccordion === 'users' ? 'expanded' : ''}`}>
          <div
            className="accordion-header"
            onClick={() => setActiveAccordion(activeAccordion === 'users' ? '' : 'users')}
          >
            <div className="accordion-title-row">
              <span className="acc-icon">👥</span>
              <div>
                <h3>User & Athlete Management</h3>
                <small>{usersList.length} active registered member(s) in {config.shortName}</small>
              </div>
            </div>
            <span className="acc-expand-icon">{activeAccordion === 'users' ? '−' : '＋'}</span>
          </div>

          {activeAccordion === 'users' && (
            <div className="accordion-body">
              {/* Add User Bar */}
              <form className="acc-quick-form-bar" onSubmit={handleAddUser}>
                <input
                  type="text"
                  placeholder="Athlete Full Name *"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  required
                />
                <input
                  type="text"
                  placeholder="Phone Number *"
                  value={newUserPhone}
                  onChange={(e) => setNewUserPhone(e.target.value)}
                  required
                />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                />
                <select value={newUserPlan} onChange={(e) => setNewUserPlan(e.target.value)}>
                  <option value="Basic Monthly">Basic Monthly</option>
                  <option value="Standard Monthly">Standard Monthly</option>
                  <option value="Premium Annual">Premium Annual</option>
                  <option value="Day Pass Member">Day Pass Member</option>
                </select>
                <button type="submit" className="btn-acc-primary">
                  ＋ Register Member
                </button>
              </form>

              {/* Search filter */}
              <div className="acc-search-row">
                <input
                  type="text"
                  placeholder="Search members by name, phone, or email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="acc-search-input"
                />
              </div>

              {/* Users Table */}
              <div className="acc-table-wrapper">
                <table className="acc-data-table">
                  <thead>
                    <tr>
                      <th>Athlete Name</th>
                      <th>Contact Info</th>
                      <th>Subscription Tier</th>
                      <th>Join Date</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <strong>{u.name}</strong>
                        </td>
                        <td>
                          <div>{u.phone}</div>
                          <small style={{ color: '#94A3B8' }}>{u.email}</small>
                        </td>
                        <td>
                          <span className="badge-plan-tier">{u.plan}</span>
                        </td>
                        <td>{u.joinDate}</td>
                        <td>
                          <span className={`badge-status-pill ${u.status.toLowerCase()}`}>{u.status}</span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-acc-danger-sm"
                            onClick={() => handleDeleteUser(u.id)}
                            title="Remove Member"
                          >
                            ✕
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* =========================================================
            ACCORDION 2: STAFF & COACHES
            ========================================================= */}
        <div className={`accordion-card ${activeAccordion === 'staff' ? 'expanded' : ''}`}>
          <div
            className="accordion-header"
            onClick={() => setActiveAccordion(activeAccordion === 'staff' ? '' : 'staff')}
          >
            <div className="accordion-title-row">
              <span className="acc-icon">👔</span>
              <div>
                <h3>Staff & Assigned Coaches</h3>
                <small>{staffList.length} professional instructor(s) on duty</small>
              </div>
            </div>
            <span className="acc-expand-icon">{activeAccordion === 'staff' ? '−' : '＋'}</span>
          </div>

          {activeAccordion === 'staff' && (
            <div className="accordion-body">
              <form className="acc-quick-form-bar" onSubmit={handleAddStaff}>
                <input
                  type="text"
                  placeholder="Staff / Coach Name *"
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  required
                />
                <input
                  type="text"
                  placeholder="Specialty / Role *"
                  value={newStaffRole}
                  onChange={(e) => setNewStaffRole(e.target.value)}
                  required
                />
                <input
                  type="text"
                  placeholder="Contact Phone"
                  value={newStaffPhone}
                  onChange={(e) => setNewStaffPhone(e.target.value)}
                />
                <select value={newStaffShift} onChange={(e) => setNewStaffShift(e.target.value)}>
                  <option value="06:00 AM - 02:00 PM">Morning (06:00 AM - 02:00 PM)</option>
                  <option value="02:00 PM - 10:00 PM">Evening (02:00 PM - 10:00 PM)</option>
                  <option value="Full Day On-Call">Full Day On-Call</option>
                </select>
                <button type="submit" className="btn-acc-primary">
                  ＋ Add Staff
                </button>
              </form>

              <div className="staff-cards-grid">
                {staffList.map((s) => (
                  <div key={s.id} className="staff-roster-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="staff-badge">{s.role}</span>
                      <button
                        type="button"
                        className="btn-acc-danger-sm"
                        onClick={() => handleDeleteStaff(s.id)}
                      >
                        ✕
                      </button>
                    </div>
                    <h4>{s.name}</h4>
                    <p style={{ margin: '4px 0', fontSize: '0.8rem', color: '#94A3B8' }}>🕒 Shift: {s.shift}</p>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#94A3B8' }}>📞 Phone: {s.phone}</p>
                    <div style={{ marginTop: 8, fontSize: '0.8rem', color: '#F59E0B', fontWeight: 700 }}>
                      Rating: {s.rating}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* =========================================================
            ACCORDION 3: BOOK (NEW INSTANT RESERVATION)
            ========================================================= */}
        <div className={`accordion-card ${activeAccordion === 'book' ? 'expanded' : ''}`}>
          <div
            className="accordion-header"
            onClick={() => setActiveAccordion(activeAccordion === 'book' ? '' : 'book')}
          >
            <div className="accordion-title-row">
              <span className="acc-icon">⚡</span>
              <div>
                <h3>Book / Walk-In Reservation</h3>
                <small>Instant session booking & slot reservation</small>
              </div>
            </div>
            <span className="acc-expand-icon">{activeAccordion === 'book' ? '−' : '＋'}</span>
          </div>

          {activeAccordion === 'book' && (
            <div className="accordion-body">
              <form className="acc-booking-form-grid" onSubmit={handleCreateBooking}>
                <div className="form-group">
                  <label>Athlete Name *</label>
                  <input
                    type="text"
                    placeholder="Enter athlete full name"
                    value={bookingForm.athleteName}
                    onChange={(e) => setBookingForm({ ...bookingForm, athleteName: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Phone Number *</label>
                  <input
                    type="text"
                    placeholder="+91 98765 00000"
                    value={bookingForm.athletePhone}
                    onChange={(e) => setBookingForm({ ...bookingForm, athletePhone: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Program / Class</label>
                  <select
                    value={bookingForm.program}
                    onChange={(e) => setBookingForm({ ...bookingForm, program: e.target.value })}
                  >
                    {config.defaultPrograms.map((prog, idx) => (
                      <option key={idx} value={prog}>{prog}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Session Date</label>
                  <input
                    type="date"
                    value={bookingForm.date}
                    onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Time Slot</label>
                  <select
                    value={bookingForm.timeSlot}
                    onChange={(e) => setBookingForm({ ...bookingForm, timeSlot: e.target.value })}
                  >
                    <option value="06:30 AM - 07:30 AM">06:30 AM - 07:30 AM</option>
                    <option value="08:00 AM - 09:00 AM">08:00 AM - 09:00 AM</option>
                    <option value="05:30 PM - 06:30 PM">05:30 PM - 06:30 PM</option>
                    <option value="07:00 PM - 08:00 PM">07:00 PM - 08:00 PM</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Payment Mode</label>
                  <select
                    value={bookingForm.paymentMode}
                    onChange={(e) => setBookingForm({ ...bookingForm, paymentMode: e.target.value })}
                  >
                    <option value="UPI / QR Code">UPI / QR Code</option>
                    <option value="Credit / Debit Card">Credit / Debit Card</option>
                    <option value="Cash at Reception">Cash at Reception</option>
                    <option value="Active Membership Pass">Active Membership Pass (₹0)</option>
                  </select>
                </div>

                <div className="form-group full-width">
                  <button type="submit" className="btn-acc-primary large">
                    ✓ Confirm & Issue Booking Pass
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* =========================================================
            ACCORDION 4: BOOKINGS ROSTER
            ========================================================= */}
        <div className={`accordion-card ${activeAccordion === 'bookings' ? 'expanded' : ''}`}>
          <div
            className="accordion-header"
            onClick={() => setActiveAccordion(activeAccordion === 'bookings' ? '' : 'bookings')}
          >
            <div className="accordion-title-row">
              <span className="acc-icon">📋</span>
              <div>
                <h3>Bookings & Session Schedule</h3>
                <small>{bookingsList.length} scheduled session(s)</small>
              </div>
            </div>
            <span className="acc-expand-icon">{activeAccordion === 'bookings' ? '−' : '＋'}</span>
          </div>

          {activeAccordion === 'bookings' && (
            <div className="accordion-body">
              <div className="acc-table-wrapper">
                <table className="acc-data-table">
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Athlete Name</th>
                      <th>Program Title</th>
                      <th>Date</th>
                      <th>Time Slot</th>
                      <th>Paid</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookingsList.map((b) => (
                      <tr key={b.id}>
                        <td><code>{b.id}</code></td>
                        <td><strong>{b.athlete}</strong></td>
                        <td>{b.program}</td>
                        <td>{b.date}</td>
                        <td>{b.time}</td>
                        <td><span style={{ color: '#10B981', fontWeight: 700 }}>{b.paid}</span></td>
                        <td>
                          <span className="badge-status-pill active">{b.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* =========================================================
            ACCORDION 5: MEMBERSHIP PLANS
            ========================================================= */}
        <div className={`accordion-card ${activeAccordion === 'memberships' ? 'expanded' : ''}`}>
          <div
            className="accordion-header"
            onClick={() => setActiveAccordion(activeAccordion === 'memberships' ? '' : 'memberships')}
          >
            <div className="accordion-title-row">
              <span className="acc-icon">💎</span>
              <div>
                <h3>Membership Plans & Subscriptions</h3>
                <small>Tier rates & inclusions for {config.shortName}</small>
              </div>
            </div>
            <span className="acc-expand-icon">{activeAccordion === 'memberships' ? '−' : '＋'}</span>
          </div>

          {activeAccordion === 'memberships' && (
            <div className="accordion-body">
              <div className="acc-membership-grid">
                <div className="acc-plan-box">
                  <div className="plan-badge">Starter</div>
                  <h4>Basic Access</h4>
                  <div className="plan-price">₹1,499 <span>/ month</span></div>
                  <ul>
                    <li>✓ Floor access & equipment</li>
                    <li>✓ General trainer guidance</li>
                    <li>✓ Locker room facility</li>
                  </ul>
                </div>

                <div className="acc-plan-box popular">
                  <div className="plan-badge highlight">Most Popular</div>
                  <h4>Standard All-Access</h4>
                  <div className="plan-price">₹2,499 <span>/ month</span></div>
                  <ul>
                    <li>✓ Unlimited floor & zone access</li>
                    <li>✓ Group classes included</li>
                    <li>✓ Diet consultation session</li>
                    <li>✓ Mobile app bio-tracking</li>
                  </ul>
                </div>

                <div className="acc-plan-box">
                  <div className="plan-badge">Pro Athlete</div>
                  <h4>VIP Elite Tier</h4>
                  <div className="plan-price">₹3,999 <span>/ month</span></div>
                  <ul>
                    <li>✓ 1-on-1 Personal Trainer (4 hrs/mo)</li>
                    <li>✓ Recovery lounge & sauna</li>
                    <li>✓ Full sports arena access</li>
                    <li>✓ Complimentary guest passes</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* =========================================================
            ACCORDION 6: DAY PASS TICKETING
            ========================================================= */}
        <div className={`accordion-card ${activeAccordion === 'daypass' ? 'expanded' : ''}`}>
          <div
            className="accordion-header"
            onClick={() => setActiveAccordion(activeAccordion === 'daypass' ? '' : 'daypass')}
          >
            <div className="accordion-title-row">
              <span className="acc-icon">🎟️</span>
              <div>
                <h3>Day Pass & Single Session Access</h3>
                <small>Issue single-day entry passes (₹{config.defaultDayPassPrice}/day)</small>
              </div>
            </div>
            <span className="acc-expand-icon">{activeAccordion === 'daypass' ? '−' : '＋'}</span>
          </div>

          {activeAccordion === 'daypass' && (
            <div className="accordion-body">
              <form className="acc-quick-form-bar" onSubmit={handleIssueDayPass}>
                <input
                  type="text"
                  placeholder="Visitor Athlete Name *"
                  value={dayPassForm.athleteName}
                  onChange={(e) => setDayPassForm({ ...dayPassForm, athleteName: e.target.value })}
                  required
                />
                <input
                  type="text"
                  placeholder="Phone Number *"
                  value={dayPassForm.athletePhone}
                  onChange={(e) => setDayPassForm({ ...dayPassForm, athletePhone: e.target.value })}
                  required
                />
                <input
                  type="date"
                  value={dayPassForm.date}
                  onChange={(e) => setDayPassForm({ ...dayPassForm, date: e.target.value })}
                />
                <button type="submit" className="btn-acc-primary">
                  🎟️ Issue 1-Day Pass (₹{dayPassForm.price})
                </button>
              </form>

              <h4 style={{ margin: '18px 0 10px 0', fontSize: '0.9rem', color: '#CBD5E1' }}>Today's Issued Passes</h4>
              <div className="acc-table-wrapper">
                <table className="acc-data-table">
                  <thead>
                    <tr>
                      <th>Pass ID</th>
                      <th>Visitor Name</th>
                      <th>Contact Phone</th>
                      <th>Valid Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {issuedDayPasses.map((p) => (
                      <tr key={p.id}>
                        <td><code>{p.id}</code></td>
                        <td><strong>{p.name}</strong></td>
                        <td>{p.phone}</td>
                        <td>{p.date}</td>
                        <td>{p.price}</td>
                        <td><span className="badge-status-pill active">{p.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* =========================================================
            ACCORDION 7: ATTENDANCE LEDGER
            ========================================================= */}
        <div className={`accordion-card ${activeAccordion === 'attendance' ? 'expanded' : ''}`}>
          <div
            className="accordion-header"
            onClick={() => setActiveAccordion(activeAccordion === 'attendance' ? '' : 'attendance')}
          >
            <div className="accordion-title-row">
              <span className="acc-icon">⏱️</span>
              <div>
                <h3>Attendance & Digital Check-In Ledger</h3>
                <small>{attendanceLog.length} check-in(s) recorded today</small>
              </div>
            </div>
            <span className="acc-expand-icon">{activeAccordion === 'attendance' ? '−' : '＋'}</span>
          </div>

          {activeAccordion === 'attendance' && (
            <div className="accordion-body">
              {/* Quick Check-in Bar */}
              <div className="acc-quick-form-bar">
                <input
                  type="text"
                  placeholder="Enter Athlete Name or Scan RFID/QR..."
                  value={checkInName}
                  onChange={(e) => setCheckInName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCheckIn();
                  }}
                />
                <button type="button" className="btn-acc-primary" onClick={() => handleCheckIn()}>
                  ⏱️ Check-In Athlete
                </button>
              </div>

              {/* Quick check-in buttons from members */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '12px 0 16px 0', flexWrap: 'wrap' }}>
                <small style={{ color: '#94A3B8' }}>Quick check-in member:</small>
                {usersList.slice(0, 4).map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    className="btn-acc-chip"
                    onClick={() => handleCheckIn(u.name)}
                  >
                    ＋ {u.name}
                  </button>
                ))}
              </div>

              <div className="acc-table-wrapper">
                <table className="acc-data-table">
                  <thead>
                    <tr>
                      <th>Athlete</th>
                      <th>Plan Type</th>
                      <th>Check-in Timestamp</th>
                      <th>Verification Method</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceLog.map((a) => (
                      <tr key={a.id}>
                        <td><strong>{a.name}</strong></td>
                        <td><span className="badge-plan-tier">{a.plan}</span></td>
                        <td><code style={{ color: '#34D399' }}>{a.time}</code></td>
                        <td>{a.method}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
