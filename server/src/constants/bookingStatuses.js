/**
 * PAMS Fitness & Sports - Booking Lifecycle Status Constants & Helpers
 */

const BOOKING_STATUSES = Object.freeze({
  PENDING_APPROVAL: 'Pending Approval',
  APPROVED: 'Approved',
  TRAINER_ASSIGNED: 'Trainer Assigned',
  AWAITING_TRAINER_ACCEPTANCE: 'Awaiting Trainer Acceptance',
  CONFIRMED: 'Confirmed',
  RESCHEDULE_REQUESTED: 'Reschedule Requested',
  RESCHEDULED: 'Rescheduled',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
});

const ALL_BOOKING_STATUS_VALUES = Object.freeze(Object.values(BOOKING_STATUSES));

// Statuses that hold a slot / trainer time lock against double-booking
const ACTIVE_LOCKED_STATUSES = Object.freeze([
  BOOKING_STATUSES.PENDING_APPROVAL,
  BOOKING_STATUSES.APPROVED,
  BOOKING_STATUSES.TRAINER_ASSIGNED,
  BOOKING_STATUSES.AWAITING_TRAINER_ACCEPTANCE,
  BOOKING_STATUSES.CONFIRMED,
  BOOKING_STATUSES.RESCHEDULE_REQUESTED,
  BOOKING_STATUSES.RESCHEDULED,
  BOOKING_STATUSES.IN_PROGRESS,
  'pending',
  'Pending',
  'confirmed',
  'Confirmed',
]);

// Statuses where a trainer already holds a schedule lock
const TRAINER_BUSY_STATUSES = Object.freeze([
  BOOKING_STATUSES.TRAINER_ASSIGNED,
  BOOKING_STATUSES.AWAITING_TRAINER_ACCEPTANCE,
  BOOKING_STATUSES.CONFIRMED,
  BOOKING_STATUSES.RESCHEDULE_REQUESTED,
  BOOKING_STATUSES.RESCHEDULED,
  BOOKING_STATUSES.IN_PROGRESS,
  'confirmed',
  'Confirmed',
]);

/**
 * Maps canonical 11-state lifecycle bookingStatus to the legacy lowercase status
 * used by existing analytics, charts, and slot-lock queries.
 */
const toLegacyStatus = (bookingStatus) => {
  switch (bookingStatus) {
    case BOOKING_STATUSES.CONFIRMED:
    case BOOKING_STATUSES.RESCHEDULED:
    case BOOKING_STATUSES.IN_PROGRESS:
      return 'confirmed';
    case BOOKING_STATUSES.COMPLETED:
      return 'completed';
    case BOOKING_STATUSES.CANCELLED:
    case BOOKING_STATUSES.REJECTED:
      return 'cancelled';
    case BOOKING_STATUSES.PENDING_APPROVAL:
    case BOOKING_STATUSES.APPROVED:
    case BOOKING_STATUSES.TRAINER_ASSIGNED:
    case BOOKING_STATUSES.AWAITING_TRAINER_ACCEPTANCE:
    case BOOKING_STATUSES.RESCHEDULE_REQUESTED:
    default:
      return 'pending';
  }
};

/**
 * Normalizes a booking category string to 'Gym Training' or 'Sports Training'
 * alongside internal category keys ('fitness' | 'sports').
 */
const normalizeTrainingCategory = (rawCategory = '') => {
  const lower = String(rawCategory || '').toLowerCase().trim();
  if (lower.includes('sport') || lower === 'athletics') {
    return { trainingCategory: 'Sports Training', category: 'sports', discipline: 'sports' };
  }
  return { trainingCategory: 'Gym Training', category: 'fitness', discipline: 'fitness' };
};

module.exports = {
  BOOKING_STATUSES,
  ALL_BOOKING_STATUS_VALUES,
  ACTIVE_LOCKED_STATUSES,
  TRAINER_BUSY_STATUSES,
  toLegacyStatus,
  normalizeTrainingCategory,
};
