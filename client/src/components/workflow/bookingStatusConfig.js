export const BOOKING_STATUS_CONFIG = {
  'Pending Approval': {
    label: 'Pending Admin Approval',
    badgeBg: '#FEF3C7',
    badgeText: '#B45309',
    badgeBorder: '#FDE68A',
    dotColor: '#F59E0B',
  },
  Approved: {
    label: 'Approved',
    badgeBg: '#DBEAFE',
    badgeText: '#1D4ED8',
    badgeBorder: '#BFDBFE',
    dotColor: '#3B82F6',
  },
  'Trainer Assigned': {
    label: 'Trainer Assigned',
    badgeBg: '#EDE9FE',
    badgeText: '#6D28D9',
    badgeBorder: '#DDD6FE',
    dotColor: '#8B5CF6',
  },
  'Awaiting Trainer Acceptance': {
    label: 'Awaiting Trainer Acceptance',
    badgeBg: '#E0E7FF',
    badgeText: '#4338CA',
    badgeBorder: '#C7D2FE',
    dotColor: '#6366F1',
  },
  Confirmed: {
    label: 'Confirmed',
    badgeBg: '#DCFCE7',
    badgeText: '#15803D',
    badgeBorder: '#BBF7D0',
    dotColor: '#10B981',
  },
  'Reschedule Requested': {
    label: 'Reschedule Requested',
    badgeBg: '#FFEDD5',
    badgeText: '#C2410C',
    badgeBorder: '#FED7AA',
    dotColor: '#F97316',
  },
  Rescheduled: {
    label: 'Rescheduled',
    badgeBg: '#E0F2FE',
    badgeText: '#0369A1',
    badgeBorder: '#BAE6FD',
    dotColor: '#0EA5E9',
  },
  'In Progress': {
    label: 'In Progress',
    badgeBg: '#CCFBF1',
    badgeText: '#0F766E',
    badgeBorder: '#99F6E4',
    dotColor: '#14B8A6',
  },
  Completed: {
    label: 'Completed',
    badgeBg: '#D1FAE5',
    badgeText: '#047857',
    badgeBorder: '#A7F3D0',
    dotColor: '#059669',
  },
  Rejected: {
    label: 'Rejected',
    badgeBg: '#FEE2E2',
    badgeText: '#B91C1C',
    badgeBorder: '#FECACA',
    dotColor: '#EF4444',
  },
  Cancelled: {
    label: 'Cancelled',
    badgeBg: '#F1F5F9',
    badgeText: '#475569',
    badgeBorder: '#CBD5E1',
    dotColor: '#64748B',
  },
};

export const getStatusStyle = (status) => {
  if (!status) return BOOKING_STATUS_CONFIG['Pending Approval'];
  if (BOOKING_STATUS_CONFIG[status]) return BOOKING_STATUS_CONFIG[status];
  const lower = String(status).toLowerCase();
  if (lower === 'confirmed') return BOOKING_STATUS_CONFIG.Confirmed;
  if (lower === 'completed') return BOOKING_STATUS_CONFIG.Completed;
  if (lower === 'cancelled') return BOOKING_STATUS_CONFIG.Cancelled;
  if (lower === 'rejected') return BOOKING_STATUS_CONFIG.Rejected;
  if (lower === 'pending') return BOOKING_STATUS_CONFIG['Pending Approval'];
  return BOOKING_STATUS_CONFIG['Pending Approval'];
};

export const GYM_PROGRAMS = [
  'Strength & Hypertrophy Training',
  'Personal Conditioning & HIIT',
  'Powerlifting & Olympic Lifts',
  'Functional Mobility & Core',
  'Body Recomposition & Fat Loss',
  'Yoga & Recovery Flow',
  'Zumba Cardio Rhythm',
];

export const SPORTS_PROGRAMS = [
  'Badminton Singles & Footwork',
  'Cricket Net Practice & Bowling',
  'Football Turf Drills & Conditioning',
  'Basketball Shooting & Agility',
  'Swimming Stroke & Endurance',
  'Table Tennis Spin & Reflex',
  'Pickleball Court Mastery',
];

export const TRAINING_TYPES = [
  '1-on-1 Personal Training',
  'Guided Skill Coaching',
  'Small Group Session',
  'Performance Assessment',
];

export const WORKFLOW_TIME_SLOTS = [
  '06:00 AM - 07:00 AM',
  '07:00 AM - 08:00 AM',
  '08:00 AM - 09:00 AM',
  '09:00 AM - 10:00 AM',
  '10:00 AM - 11:00 AM',
  '04:00 PM - 05:00 PM',
  '05:00 PM - 06:00 PM',
  '06:00 PM - 07:00 PM',
  '07:00 PM - 08:00 PM',
  '08:00 PM - 09:00 PM',
];

