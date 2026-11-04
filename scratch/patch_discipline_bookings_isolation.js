const fs = require('fs');

const filePath = 'client/src/components/DisciplineServiceManager.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// 1. Add isBookingForSports and isBookingForGym helpers right after isPaymentForSports
const paymentHelperTarget = `  // Helper to determine if a payment transaction belongs to sports vs gym
  const isPaymentForSports = (p) => {`;

const bookingHelpers = `  // Helper to determine if a booking belongs to sports vs gym
  const isBookingForSports = (b) => {
    if (!b) return false;
    const cat = String(b.category || b.discipline || '').toLowerCase();
    if (cat === 'sports') return true;
    if (cat === 'fitness' || cat === 'gym') return false;

    const bkgId = String(b.bookingId || b.id || b._id || '').toUpperCase();
    if (bkgId.startsWith('BKG-SP-')) return true;
    if (
      bkgId.startsWith('BKG-GYM-') ||
      bkgId.startsWith('BKG-TR-') ||
      bkgId.startsWith('BK-TRN-') ||
      bkgId.startsWith('BK-MBR-')
    ) {
      return false;
    }

    const act = \`\${b.activity || ''} \${b.sport || ''} \${b.facilityCourt || ''} \${b.serviceName || ''}\`.toLowerCase();
    const trn = String(b.trainerAssigned || '').toLowerCase();
    if (
      act.includes('1-on-1') ||
      act.includes('personal train') ||
      act.includes('strength floor') ||
      act.includes('zumba') ||
      act.includes('yoga') ||
      act.includes('crossfit') ||
      trn.includes('rohit') ||
      trn.includes('sneha') ||
      trn.includes('vishnu')
    ) {
      return false;
    }

    const sportsKeywords = [
      'cricket',
      'football',
      'badminton',
      'tennis',
      'basketball',
      'pickleball',
      'turf',
      'court',
      'swimming',
      'table tennis',
      'arena',
    ];
    return sportsKeywords.some((kw) => act.includes(kw));
  };

  const isBookingForGym = (b) => !isBookingForSports(b);

  // Helper to determine if a payment transaction belongs to sports vs gym
  const isPaymentForSports = (p) => {`;

if (content.includes(paymentHelperTarget)) {
  content = content.replace(paymentHelperTarget, bookingHelpers);
  console.log('1. Added isBookingForSports and isBookingForGym');
} else {
  console.error('Failed to find paymentHelperTarget');
}

// 2. Update loadDisciplineData fetch to pass { category: cat } and filter properly
const oldFetchLine = `fetchAdminBookings(token).catch(() => ({ data: [] })),`;
const newFetchLine = `fetchAdminBookings(token, { category: cat }).catch(() => ({ data: [] })),`;

if (content.includes(oldFetchLine)) {
  content = content.replace(oldFetchLine, newFetchLine);
  console.log('2. Updated fetchAdminBookings call with category filter');
} else {
  console.error('Failed to find oldFetchLine');
}

// Update the mapping of liveBookings in loadDisciplineData
const oldBResMap = `          if (bRes?.data && Array.isArray(bRes.data)) {
            liveBookings = bRes.data.map(b => ({
              id: b.bookingId || b._id,
              _id: b._id,
              customerName: b.customerName || 'Member Athlete',
              customerEmail: b.customerEmail || '',
              customerPhone: b.customerPhone || '',
              activity: b.activity || (b.facilityCourt ? 'Facility Booking' : 'General Session'),
              facilityCourt: b.facilityCourt || 'Facility Floor',
              date: b.date || (b.createdAt ? new Date(b.createdAt).toISOString().split('T')[0] : 'Recent'),
              timeSlot: b.timeSlot || '06:00 AM - 07:00 AM',
              amount: b.amount ? \`₹ \${Number(b.amount).toLocaleString('en-IN')}\` : '₹ 0',
              numericAmount: Number(b.amount) || 0,
              paymentStatus: b.paymentStatus || 'paid',
              paymentMode: b.paymentMethod || 'Online / UPI',
              status: b.status || 'confirmed',
              user: b.user || b.userId || '',
            }));
          }`;

const newBResMap = `          if (bRes?.data && Array.isArray(bRes.data)) {
            const scoped = bRes.data.filter((b) => isSports ? isBookingForSports(b) : isBookingForGym(b));
            liveBookings = scoped.map(b => ({
              id: b.bookingId || b._id,
              _id: b._id,
              bookingId: b.bookingId || b._id,
              customerName: b.customerName || (isSports ? 'Athlete Member' : 'Gym Member'),
              customerEmail: b.customerEmail || '',
              customerPhone: b.customerPhone || '',
              activity: b.activity || (isSports ? 'Court Reservation' : 'Gym Training Session'),
              facilityCourt: b.facilityCourt || (isSports ? 'Court 1 / Main Arena' : 'Main Strength Floor'),
              date: b.date || (b.createdAt ? new Date(b.createdAt).toISOString().split('T')[0] : 'Recent'),
              timeSlot: b.timeSlot || '06:00 AM - 07:00 AM',
              amount: b.amount ? \`₹ \${Number(b.amount).toLocaleString('en-IN')}\` : '₹ 0',
              numericAmount: Number(b.amount) || 0,
              paymentStatus: b.paymentStatus || 'paid',
              paymentMode: b.paymentMethod || 'Online / UPI',
              status: b.status || 'confirmed',
              category: b.category || cat,
              user: b.user || b.userId || '',
              notes: b.notes || '',
            }));
          }`;

if (content.includes(oldBResMap)) {
  content = content.replace(oldBResMap, newBResMap);
  console.log('3. Updated liveBookings mapping in loadDisciplineData');
} else {
  console.error('Failed to find oldBResMap');
}

// 3. Fix line 1835: singleSection === 'payments' || singleSection === 'bookings'
const oldSinglePayments = `if (singleSection === 'payments' || singleSection === 'bookings') {`;
const newSinglePayments = `if (singleSection === 'payments') {`;

if (content.includes(oldSinglePayments)) {
  content = content.replace(oldSinglePayments, newSinglePayments);
  console.log('4. Separated singleSection payments from bookings');
} else {
  console.error('Failed to find oldSinglePayments');
}

// 4. Update handleCreateBooking to include category: cat, discipline: cat
const oldCreateBookingPayload = `    const payload = {
      customerName: bookingForm.athleteName.trim(),
      customerPhone: bookingForm.athletePhone.trim(),
      customerEmail: bookingForm.customerEmail ? bookingForm.customerEmail.trim().toLowerCase() : '',
      activity: bookingForm.program || (currentDiscipline === 'sports' ? 'Badminton Court' : 'Gym & Fitness'),
      facilityCourt: bookingForm.facilityCourt || (currentDiscipline === 'sports' ? 'Court 1 / Main Arena' : 'Main Strength Floor'),
      date: bookingForm.date || new Date().toISOString().split('T')[0],
      timeSlot: bookingForm.timeSlot || '06:00 AM - 07:00 AM',
      amount: amountVal,
      paymentMethod: bookingForm.paymentMode || 'UPI / QR Code',
      status: bookingForm.status || 'confirmed',
    };`;

const newCreateBookingPayload = `    const cat = isSports ? 'sports' : 'fitness';
    const payload = {
      customerName: bookingForm.athleteName.trim(),
      customerPhone: bookingForm.athletePhone.trim(),
      customerEmail: bookingForm.customerEmail ? bookingForm.customerEmail.trim().toLowerCase() : '',
      activity: bookingForm.program || (isSports ? 'Badminton Court' : 'Gym & Fitness Access'),
      facilityCourt: bookingForm.facilityCourt || (isSports ? 'Court 1 / Main Arena' : 'Main Strength Floor'),
      date: bookingForm.date || new Date().toISOString().split('T')[0],
      timeSlot: bookingForm.timeSlot || '06:00 AM - 07:00 AM',
      amount: amountVal,
      paymentMethod: bookingForm.paymentMode || 'UPI / QR Code',
      status: bookingForm.status || 'confirmed',
      category: cat,
      discipline: cat,
    };`;

if (content.includes(oldCreateBookingPayload)) {
  content = content.replace(oldCreateBookingPayload, newCreateBookingPayload);
  console.log('5. Updated handleCreateBooking payload with category/discipline');
} else {
  console.error('Failed to find oldCreateBookingPayload');
}

// 5. Insert dedicated singleSection === 'bookings' view before if (singleSection === 'users') {
const usersViewTarget = `  // =========================================================================
  // ISOLATED VIEW 3: USER MANAGEMENT ONLY
  // =========================================================================
  if (singleSection === 'users') {`;

const bookingsViewCode = `  // =========================================================================
  // ISOLATED VIEW: BOOKINGS & PASSES LEDGER (100% STRICTLY DISCIPLINE ISOLATED)
  // =========================================================================
  if (singleSection === 'bookings') {
    const totalBookingsCount = filteredBookings.length;
    const confirmedCount = filteredBookings.filter((b) => (b.status || '').toLowerCase() === 'confirmed').length;
    const totalBookingsRevenue = filteredBookings.reduce(
      (sum, b) => sum + (Number(b.numericAmount || String(b.amount).replace(/[^0-9.]/g, '')) || 0),
      0
    );

    return (
      <div className={\`discipline-manager-wrapper \${config.accentClass || 'gym'}\`}>
        <div className="isolated-module-card">
          {/* Header Banner */}
          <div className="isolated-header-banner">
            <div className="isolated-title-left">
              <span className="isolated-main-icon anim-icon-float">
                <i className="fa-solid fa-ticket" style={{ color: isSports ? '#10B981' : '#FF3278' }}></i>
              </span>
              <div>
                <h2>{isSports ? 'Sports Arena Bookings Ledger' : 'Gym & Fitness Bookings & Passes Ledger'}</h2>
                <p>
                  {isSports
                    ? 'Dedicated sports turf bookings, badminton & tennis court reservations, and match slots'
                    : 'Personal trainer sessions, strength floor access, and active gym member pass bookings'}
                </p>
              </div>
            </div>
            <div className="isolated-actions-right">
              <button
                type="button"
                className="btn-primary-action"
                onClick={() => setShowBookingForm(true)}
              >
                <i className="fa-solid fa-plus"></i> + Add {isSports ? 'Court Booking' : 'Gym Booking'}
              </button>
            </div>
          </div>

          {/* KPI Stat Cards */}
          <div className="isolated-kpi-row compact-single-line-row">
            <div className="isolated-kpi-box compact-kpi-card">
              <div className="kpi-left-group">
                <span className="kpi-mini-icon" style={{ color: isSports ? '#10B981' : '#FF3278' }}>
                  <i className="fa-solid fa-calendar-check"></i>
                </span>
                <span className="kpi-lbl-inline">TOTAL {isSports ? 'SPORTS' : 'GYM'} BOOKINGS:</span>
                <span className="kpi-val-inline" style={{ color: isSports ? '#10B981' : '#FF3278' }}>
                  {totalBookingsCount}
                </span>
              </div>
              <span className="kpi-sub-inline">{isSports ? 'Arena reservations' : 'Scheduled gym sessions'}</span>
            </div>

            <div className="isolated-kpi-box compact-kpi-card">
              <div className="kpi-left-group">
                <span className="kpi-mini-icon" style={{ color: '#10B981' }}>
                  <i className="fa-solid fa-circle-check"></i>
                </span>
                <span className="kpi-lbl-inline">CONFIRMED SESSIONS:</span>
                <span className="kpi-val-inline" style={{ color: '#10B981' }}>
                  {confirmedCount}
                </span>
              </div>
              <span className="kpi-sub-inline">Active & confirmed slots</span>
            </div>

            <div className="isolated-kpi-box compact-kpi-card">
              <div className="kpi-left-group">
                <span className="kpi-mini-icon" style={{ color: '#3B82F6' }}>
                  <i className="fa-solid fa-indian-rupee-sign"></i>
                </span>
                <span className="kpi-lbl-inline">BOOKINGS REVENUE:</span>
                <span className="kpi-val-inline" style={{ color: '#3B82F6' }}>
                  ₹ {totalBookingsRevenue.toLocaleString('en-IN')}
                </span>
              </div>
              <span className="kpi-sub-inline">Total booking value</span>
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="isolated-section-box">
            <div className="attendance-toolbar-header">
              <div>
                <h4 className="section-subtitle" style={{ margin: 0 }}>
                  <i className="fa-solid fa-clipboard-list" style={{ color: isSports ? '#10B981' : '#FF3278', marginRight: 8 }}></i>
                  {isSports ? 'Sports Court Bookings' : 'Gym Sessions & Trainer Bookings'} ({filteredBookings.length})
                </h4>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: '#64748B' }}>
                  {isSports
                    ? 'Strictly arena courts & turfs — 100% separated from gym passes'
                    : 'Strictly fitness & personal training sessions — 100% separated from sports courts'}
                </p>
              </div>
            </div>

            <div className="attendance-filter-bar">
              {/* Search */}
              <div className="att-search-box" style={{ minWidth: 260 }}>
                <i className="fa-solid fa-magnifying-glass"></i>
                <input
                  type="text"
                  placeholder={\`Search \${isSports ? 'court, sport, athlete...' : 'trainer, gym session, member...'}\`}
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                />
                {bookingSearch && (
                  <button type="button" className="att-search-clear" onClick={() => setBookingSearch('')}>
                    ×
                  </button>
                )}
              </div>

              {/* Status Filter */}
              <div className="att-filter-group">
                <span className="att-filter-label">Status:</span>
                <div className="att-filter-chips">
                  {['ALL', 'Confirmed', 'Pending', 'Cancelled'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      className={\`btn-att-chip \${bookingStatusFilter.toUpperCase() === st.toUpperCase() ? 'active' : ''}\`}
                      onClick={() => setBookingStatusFilter(st)}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Bookings Data Table */}
            <div className="acc-table-wrapper" style={{ marginTop: 12 }}>
              <table className="acc-data-table">
                <thead>
                  <tr>
                    <th style={{ whiteSpace: 'nowrap' }}>Booking ID & Member</th>
                    <th style={{ whiteSpace: 'nowrap' }}>{isSports ? 'Sport / Court' : 'Activity & Program'}</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Venue / Facility</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Date & Time Slot</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Amount</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Payment</th>
                    <th style={{ whiteSpace: 'nowrap' }}>Status</th>
                    <th style={{ whiteSpace: 'nowrap', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.length === 0 ? (
                    <tr>
                      <td colSpan="8" style={{ textAlign: 'center', padding: '38px 20px', color: '#94A3B8' }}>
                        <i className="fa-solid fa-calendar-xmark" style={{ fontSize: '2.2rem', color: '#CBD5E1', marginBottom: 8, display: 'block' }}></i>
                        <div style={{ fontWeight: 700, color: '#475569', fontSize: '0.94rem' }}>
                          No {isSports ? 'sports arena reservations' : 'gym or personal trainer bookings'} found
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: 4 }}>
                          {bookingSearch || bookingStatusFilter !== 'ALL'
                            ? 'No reservations match your search or status filter.'
                            : \`New \${isSports ? 'court bookings' : 'gym and personal trainer sessions'} will appear here in real-time.\`}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredBookings.map((b) => (
                      <tr key={b.id || b.bookingId || b._id}>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap' }}>
                            <div className="att-user-avatar" style={{ background: isSports ? '#D1FAE5' : '#FFE4E6', color: isSports ? '#065F46' : '#9F1239' }}>
                              {(b.customerName || b.athlete || 'M').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <strong style={{ color: '#0F172A', fontSize: '0.88rem', display: 'block' }}>
                                {b.customerName || b.athlete || 'Member'}
                              </strong>
                              <span style={{ fontSize: '0.72rem', color: '#64748B' }}>
                                {b.id || b.bookingId} {b.customerPhone ? \`• \${b.customerPhone}\` : ''}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span className="badge-plan-tier" style={{ background: isSports ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255, 50, 120, 0.1)', color: isSports ? '#059669' : '#E11D48', fontWeight: 700 }}>
                            {b.activity || b.program || (isSports ? 'Sports Arena' : 'Gym Training')}
                          </span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span style={{ fontSize: '0.82rem', color: '#475569' }}>
                            <i className="fa-solid fa-location-dot" style={{ color: '#94A3B8', marginRight: 5 }}></i>
                            {b.facilityCourt || (isSports ? 'Main Arena Court' : 'Strength Floor')}
                          </span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <div style={{ fontSize: '0.82rem', color: '#1E293B', fontWeight: 600 }}>{b.date}</div>
                          <div style={{ fontSize: '0.74rem', color: '#64748B' }}>{b.timeSlot || '06:00 AM - 07:00 AM'}</div>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <strong style={{ color: '#0F172A', fontSize: '0.92rem' }}>
                            {typeof b.amount === 'number' ? \`₹ \${b.amount.toLocaleString('en-IN')}\` : (b.amount || '₹ 0')}
                          </strong>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span style={{ fontSize: '0.78rem', color: '#475569' }}>
                            <i className="fa-solid fa-wallet" style={{ color: '#94A3B8', marginRight: 4 }}></i>
                            {b.paymentMode || b.paymentMethod || 'Online'}
                          </span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span className={\`badge-status-pill \${(b.status || 'confirmed').toLowerCase()}\`}>
                            {b.status || 'Confirmed'}
                          </span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap', textAlign: 'center' }}>
                          <button
                            type="button"
                            className="btn-table-action delete"
                            onClick={() => handleDeleteBooking(b)}
                            title="Cancel Booking"
                            aria-label="Cancel Booking"
                          >
                            <i className="fa-solid fa-trash-can"></i>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // ISOLATED VIEW 3: USER MANAGEMENT ONLY
  // =========================================================================
  if (singleSection === 'users') {`;

if (content.includes(usersViewTarget)) {
  content = content.replace(usersViewTarget, bookingsViewCode);
  console.log('6. Inserted isolated bookings view');
} else {
  console.error('Failed to find usersViewTarget');
}

fs.writeFileSync(filePath, content);
console.log('Successfully updated DisciplineServiceManager.jsx');

