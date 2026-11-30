const fs = require('fs');

const filePath = 'client/src/components/DisciplineServiceManager.jsx';
let content = fs.readFileSync(filePath, 'utf8');

const targetToRemove = `          try {
            const bRes = await fetchAdminBookings(token);
            if (bRes?.data && Array.isArray(bRes.data)) {
              const isBookingGym = (b) => {
                const cat = String(b.category || b.discipline || '').toLowerCase();
                if (cat === 'fitness' || cat === 'gym') return true;
                const act = \`\${b.activity || ''} \${b.facilityCourt || ''} \${b.trainerAssigned || ''} \${b.notes || ''}\`.toLowerCase();
                const bkgId = String(b.bookingId || b._id || '').toUpperCase();
                return (
                  act.includes('coaching') ||
                  act.includes('trainer') ||
                  act.includes('1-on-1') ||
                  act.includes('personal') ||
                  act.includes('gym') ||
                  act.includes('fitness') ||
                  act.includes('strength') ||
                  act.includes('conditioning') ||
                  act.includes('workout') ||
                  act.includes('zumba') ||
                  act.includes('yoga') ||
                  act.includes('crossfit') ||
                  bkgId.startsWith('BKG-TR-') ||
                  bkgId.startsWith('BKG-GYM-') ||
                  bkgId.startsWith('BK-TRN-') ||
                  bkgId.startsWith('BK-MBR-')
                );
              };

              const disciplineBookings = bRes.data
                .filter((b) => isSports ? !isBookingGym(b) : isBookingGym(b))
                .map((b) => {
                  let displayId = b.bookingId || b._id;
                  if (!isSports && String(displayId).startsWith('BKG-SP-') && isBookingGym(b)) {
                    displayId = String(displayId).replace('BKG-SP-', 'BKG-TR-');
                  }
                  return {
                    id: displayId,
                    _id: b._id,
                    customerName: b.customerName || 'Athlete Member',
                    customerEmail: b.customerEmail || '',
                    customerPhone: b.customerPhone || '',
                    activity: b.activity || (isSports ? 'Sports Arena Session' : 'Gym & Fitness Access'),
                    facilityCourt: b.facilityCourt || (isSports ? 'Court 1 / Main Arena' : 'Main Strength Floor'),
                    date: b.date || (b.createdAt ? new Date(b.createdAt).toISOString().split('T')[0] : 'Today'),
                    timeSlot: b.timeSlot || '06:00 AM - 07:00 AM',
                    amount: b.amount ? \`₹ \${Number(b.amount).toLocaleString('en-IN')}\` : '₹ 0',
                    numericAmount: Number(b.amount) || 0,
                    paymentStatus: b.paymentStatus || 'paid',
                    paymentMode: b.paymentMethod || 'Online / UPI',
                    status: b.status || 'confirmed',
                    notes: b.notes || '',
                  };
                });

              setBookingsList(disciplineBookings);
            }
          } catch (bErr) {
            console.error('Error fetching admin bookings:', bErr);
          }`;

const normalize = str => str.replace(/\r\n/g, '\n');

if (normalize(content).includes(normalize(targetToRemove))) {
  content = normalize(content).replace(normalize(targetToRemove), '');
  fs.writeFileSync(filePath, content);
  console.log('Successfully removed redundant second booking fetch');
} else {
  console.error('Could not find targetToRemove in DisciplineServiceManager.jsx');
}

