const fs = require('fs');
const path = require('path');

const targetPath = path.resolve('client/src/components/DisciplineServiceManager.jsx');
let s = fs.readFileSync(targetPath, 'utf8');

// 1. Add isPaymentForSports helper before extractAndMapStaff
const isPaymentForSportsCode = `  // Helper to determine if a payment transaction belongs to sports vs gym
  const isPaymentForSports = (p) => {
    if (!p) return false;
    const pPlan = String(p.plan || p.planOrItem || p.planName || '').toLowerCase();
    const pType = String(p.type || '').toLowerCase();
    const pCat = String(p.category || p.discipline || p.service || '').toLowerCase();
    const pNotes = String(p.notes || '').toLowerCase();

    const sportsKeywords = ['sport', 'badminton', 'cricket', 'football', 'swimming', 'turf', 'court', 'arena', 'tennis', 'basketball', 'athletics', 'box cricket', 'academy'];
    const gymKeywords = ['elite', 'biometric', 'pro access', 'pro all-access', 'gym', 'fitness', 'yoga', 'zumba', 'crossfit', 'bodybuilding', 'powerlifting', 'hypertrophy', 'weight loss', 'strength floor'];

    if (pCat === 'sports') return true;
    if (pCat === 'gym' || pCat === 'fitness') return false;

    const hasSportsKeyword = sportsKeywords.some(k => pPlan.includes(k) || pCat.includes(k) || pType.includes(k) || pNotes.includes(k));
    const hasGymKeyword = gymKeywords.some(k => pPlan.includes(k) || pCat.includes(k) || pType.includes(k) || pNotes.includes(k));

    if (hasSportsKeyword && !hasGymKeyword) return true;
    if (hasGymKeyword) return false;

    return hasSportsKeyword;
  };

  // Helper to filter and map coaches and staff per discipline`;

const oldExtractStaffHeading = `  // Helper to filter and map coaches and staff per discipline`;

// 2. Update extractAndMapUsers to strictly segregate gym vs sports members
const oldUsersFilterLogic = `        const srv = String(u.assignedService || '').toLowerCase();
        const dom = String(u.adminDomain || '').toLowerCase();
        const cat = String(u.category || u.discipline || '').toLowerCase();
        const plan = String(u.membershipPlan || u.currentPlan || u.plan || '').toLowerCase();
        const acts = (Array.isArray(u.activities) ? u.activities : []).map((a) => String(a).toLowerCase());
        const hasSportsBooking = Array.isArray(u.bookings) && u.bookings.some((b) => {
          const act = (b.activity || b.facilityCourt || '').toLowerCase();
          return act.includes('sport') || ['badminton', 'cricket', 'football', 'swimming', 'turf', 'court', 'basketball', 'tennis'].some((k) => act.includes(k));
        });

        const isExplicitSports =
          srv === 'sports' ||
          dom === 'sports' ||
          cat === 'sports' ||
          ['sports pass', 'sports arena', 'badminton', 'cricket', 'football', 'swimming', 'turf', 'basketball', 'tennis'].some((k) => plan.includes(k) || srv.includes(k) || cat.includes(k)) ||
          acts.some((a) => a.includes('sport') || ['badminton', 'cricket', 'football', 'swimming', 'turf', 'basketball', 'tennis'].some((k) => a.includes(k))) ||
          hasSportsBooking;

        const isExplicitGym =
          srv === 'gym' ||
          srv === 'fitness' ||
          dom === 'fitness' ||
          ['pro membership', 'gold membership', 'free explorer', 'fitness', 'gym', 'zumba', 'yoga', 'crossfit', 'basic monthly'].some((k) => plan.includes(k)) ||
          acts.some((a) => ['gym', 'fitness', 'yoga', 'zumba'].includes(a));

        if (isSports) {
          // In Sports: strictly require sports association and NOT gym-only
          return isExplicitSports;
        } else {
          // In Fitness: gym members, or anything not explicitly sports-only
          return isExplicitGym || !isExplicitSports;
        }`;

const newUsersFilterLogic = `        const srv = String(u.assignedService || '').toLowerCase();
        const dom = String(u.adminDomain || '').toLowerCase();
        const cat = String(u.category || u.discipline || '').toLowerCase();
        const plan = String(u.membershipPlan || u.currentPlan || u.plan || '').toLowerCase();
        const acts = (Array.isArray(u.activities) ? u.activities : []).map((a) => String(a).toLowerCase());
        const hasSportsBooking = Array.isArray(u.bookings) && u.bookings.some((b) => {
          const act = (b.activity || b.facilityCourt || '').toLowerCase();
          return act.includes('sport') || ['badminton', 'cricket', 'football', 'swimming', 'turf', 'court', 'basketball', 'tennis'].some((k) => act.includes(k));
        });

        const sportsKeywords = ['sports pass', 'sports arena', 'badminton', 'cricket', 'football', 'swimming', 'turf', 'basketball', 'tennis', 'court', 'box cricket', 'academy'];
        const gymKeywords = ['pro membership', 'gold membership', 'free explorer', 'fitness', 'gym', 'zumba', 'yoga', 'crossfit', 'basic monthly', 'elite', 'biometric', 'pro all-access', 'hypertrophy', 'strength'];

        const hasGymKeywords = gymKeywords.some((k) => plan.includes(k)) || acts.some((a) => ['gym', 'fitness', 'yoga', 'zumba'].includes(a));
        const hasSportsKeywords = sportsKeywords.some((k) => plan.includes(k) || srv.includes(k) || cat.includes(k)) || acts.some((a) => a.includes('sport') || sportsKeywords.some((sk) => a.includes(sk)));

        const isExplicitSports =
          (srv === 'sports' || dom === 'sports' || cat === 'sports' || hasSportsKeywords || hasSportsBooking) && !hasGymKeywords;

        const isExplicitGym =
          srv === 'gym' ||
          srv === 'fitness' ||
          dom === 'fitness' ||
          cat === 'fitness' ||
          cat === 'gym' ||
          hasGymKeywords;

        if (isSports) {
          // In Sports: strictly require sports association and NEVER pure gym members
          return isExplicitSports && !isExplicitGym;
        } else {
          // In Fitness: gym members, and strictly exclude sports-only members
          return isExplicitGym || (!isExplicitSports && !srv.includes('sport'));
        }`;

// 3. Update line 475: activity default
const oldBookingActivity = `activity: b.activity || (isSports ? 'Sports Arena Session' : 'Gym & Fitness Access'),
              facilityCourt: b.facilityCourt || (isSports ? 'Court 1' : 'Main Strength Floor'),`;
const newBookingActivity = `activity: b.activity || (b.facilityCourt ? 'Facility Booking' : 'General Session'),
              facilityCourt: b.facilityCourt || 'Facility Floor',`;

// 4. Update fetchAdminPayments in loadDisciplineData
const oldFetchPay = `fetchAdminPayments(token).catch(() => ({ data: [] })),`;
const newFetchPay = `fetchAdminPayments(token, { discipline: cat }).catch(() => ({ data: [] })),`;

// 5. Update livePayments filtering
const oldSetLivePayments = `          if (payRes?.data && Array.isArray(payRes.data)) {
            livePayments = payRes.data;
          }`;
const newSetLivePayments = `          if (payRes?.data && Array.isArray(payRes.data)) {
            livePayments = payRes.data.filter((p) => isSports ? isPaymentForSports(p) : !isPaymentForSports(p));
          }`;

// 6. Update setBookingsList line 614
const oldSetBookings = `setBookingsList(disciplineBookings.length > 0 ? disciplineBookings : liveBookings);`;
const newSetBookings = `setBookingsList(disciplineBookings);`;

// 7. Update payments in secondary fetch
const oldSecPayFetch = `            const payRes = await fetchAdminPayments(token);
            if (payRes?.data && Array.isArray(payRes.data)) {
              setPaymentsList(payRes.data);
            }`;
const newSecPayFetch = `            const payRes = await fetchAdminPayments(token, { discipline: cat });
            if (payRes?.data && Array.isArray(payRes.data)) {
              setPaymentsList(payRes.data.filter((p) => isSports ? isPaymentForSports(p) : !isPaymentForSports(p)));
            }`;

// 8. Update refreshPayments
const oldRefreshPayments = `  const refreshPayments = async () => {
    try {
      const token = (sessionStorage.getItem('pams_auth_token') || sessionStorage.getItem('titan_token')) || localStorage.getItem('pams_admin_token') || 'token';
      const payRes = await fetchAdminPayments(token);
      if (payRes?.data && Array.isArray(payRes.data)) {
        setPaymentsList(payRes.data);
        if (showToast) showToast('Payment records synchronized from database');
      }
    } catch (err) {
      console.error('Error refreshing payments:', err);
    }
  };`;

const newRefreshPayments = `  const refreshPayments = async () => {
    try {
      const token = (sessionStorage.getItem('pams_auth_token') || sessionStorage.getItem('titan_token')) || localStorage.getItem('pams_admin_token') || 'token';
      const cat = isSports ? 'sports' : 'fitness';
      const payRes = await fetchAdminPayments(token, { discipline: cat });
      if (payRes?.data && Array.isArray(payRes.data)) {
        setPaymentsList(payRes.data.filter((p) => isSports ? isPaymentForSports(p) : !isPaymentForSports(p)));
        if (showToast) showToast('Payment records synchronized from database');
      }
    } catch (err) {
      console.error('Error refreshing payments:', err);
    }
  };`;

// 9. Update filteredPayments in payments view
const oldFilteredPayments = `    const totalGross = paymentsList.reduce(
      (acc, p) => acc + (Number(p.amount) || 0),
      0
    );
    const avgGross = paymentsList.length > 0 ? Math.round(totalGross / paymentsList.length) : 0;

    const filteredPayments = paymentsList.filter((p) => {`;

const newFilteredPayments = `    const categoryScopedPayments = paymentsList.filter((p) => {
      if (isSports) {
        return isPaymentForSports(p);
      } else {
        return !isPaymentForSports(p);
      }
    });

    const totalGross = categoryScopedPayments.reduce(
      (acc, p) => acc + (Number(p.amount) || 0),
      0
    );
    const avgGross = categoryScopedPayments.length > 0 ? Math.round(totalGross / categoryScopedPayments.length) : 0;

    const filteredPayments = categoryScopedPayments.filter((p) => {`;

// 10. Update paymentsList.length in KPI card
const oldKpiCardPaid = `<span className="kpi-val-inline" style={{ color: '#3B82F6' }}>{paymentsList.length}</span>`;
const newKpiCardPaid = `<span className="kpi-val-inline" style={{ color: '#3B82F6' }}>{categoryScopedPayments.length}</span>`;

const normalize = str => str.replace(/\r\n/g, '\n');
s = normalize(s);

function replaceExact(oldStr, newStr, label) {
  const normOld = normalize(oldStr);
  const normNew = normalize(newStr);
  if (s.includes(normOld)) {
    s = s.replace(normOld, normNew);
    console.log(`[SUCCESS] ${label}`);
  } else {
    console.error(`[ERROR] ${label} NOT found in file`);
  }
}

replaceExact(oldExtractStaffHeading, isPaymentForSportsCode, '1. Add isPaymentForSports');
replaceExact(oldUsersFilterLogic, newUsersFilterLogic, '2. Update extractAndMapUsers');
replaceExact(oldBookingActivity, newBookingActivity, '3. Update booking activity default');
replaceExact(oldFetchPay, newFetchPay, '4. Update fetchAdminPayments call');
replaceExact(oldSetLivePayments, newSetLivePayments, '5. Update setLivePayments');
replaceExact(oldSetBookings, newSetBookings, '6. Update setBookingsList');
replaceExact(oldSecPayFetch, newSecPayFetch, '7. Update secondary pay fetch');
replaceExact(oldRefreshPayments, newRefreshPayments, '8. Update refreshPayments');
replaceExact(oldFilteredPayments, newFilteredPayments, '9. Update filteredPayments');
replaceExact(oldKpiCardPaid, newKpiCardPaid, '10. Update KPI card paid count');

fs.writeFileSync(targetPath, s, 'utf8');
console.log('Successfully saved DisciplineServiceManager.jsx');

