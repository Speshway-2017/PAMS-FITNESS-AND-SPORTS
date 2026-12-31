import React, { useState, useEffect, useCallback } from 'react';
import {
  Calendar,
  Clock,
  Dumbbell,
  Trophy,
  UserCheck,
  MessageSquare,
  History,
  XCircle,
  RefreshCw,
  CheckCircle2,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import api from '../../lib/api';
import { getSocket } from '../../services/socket';
import {
  GYM_PROGRAMS,
  SPORTS_PROGRAMS,
  TRAINING_TYPES,
  WORKFLOW_TIME_SLOTS,
  getStatusStyle,
} from './bookingStatusConfig';
import BookingTimelineModal from './BookingTimelineModal';
import BookingPrivateChatModal from './BookingPrivateChatModal';

export default function UserSlotBookingPanel({
  user,
  defaultCategory = 'Gym Training',
  accentColor = '#F97316',
  onBookingCountChange = null,
}) {
  const todayIso = new Date().toISOString().split('T')[0];

  // Form state
  const [trainingCategory, setTrainingCategory] = useState(
    String(defaultCategory).toLowerCase().includes('sport') ? 'Sports Training' : 'Gym Training'
  );
  const [trainingProgram, setTrainingProgram] = useState(
    String(defaultCategory).toLowerCase().includes('sport') ? SPORTS_PROGRAMS[0] : GYM_PROGRAMS[0]
  );
  const [bookingDate, setBookingDate] = useState(todayIso);
  const [timeSlot, setTimeSlot] = useState(WORKFLOW_TIME_SLOTS[0]);
  const [trainingType, setTrainingType] = useState(TRAINING_TYPES[0]);
  const [preferredTrainerId, setPreferredTrainerId] = useState('');
  const [requirements, setRequirements] = useState('');

  const [availableTrainers, setAvailableTrainers] = useState([]);
  const [lockedSlots, setLockedSlots] = useState({ byProgram: [], byTrainer: [], mine: [] });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // My bookings state
  const [myBookings, setMyBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals
  const [timelineBooking, setTimelineBooking] = useState(null);
  const [chatBooking, setChatBooking] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ date: todayIso, timeSlot: WORKFLOW_TIME_SLOTS[1], reason: '' });
  const [actionBusyId, setActionBusyId] = useState('');

  const isSports = trainingCategory === 'Sports Training';
  const programOptions = isSports ? SPORTS_PROGRAMS : GYM_PROGRAMS;
  const catParam = isSports ? 'sports' : 'gym';

  useEffect(() => {
    setTrainingProgram(isSports ? SPORTS_PROGRAMS[0] : GYM_PROGRAMS[0]);
    setPreferredTrainerId('');
  }, [isSports]);

  const fetchSlotsAndTrainers = useCallback(async () => {
    try {
      const [slotsRes, trRes] = await Promise.all([
        api.get('/api/bookings/slots-status', {
          params: {
            date: bookingDate,
            category: catParam,
            program: trainingProgram,
            ...(preferredTrainerId ? { trainerId: preferredTrainerId } : {}),
          },
        }),
        api.get('/api/trainers/available', {
          params: {
            category: catParam,
            date: bookingDate,
            timeSlot,
          },
        }),
      ]);

      if (slotsRes.data?.success && slotsRes.data?.data) {
        setLockedSlots({
          byProgram: slotsRes.data.data.lockedSlotsByProgram || [],
          byTrainer: slotsRes.data.data.lockedSlotsByTrainer || [],
          mine: slotsRes.data.data.myBookedSlots || [],
        });
      }
      if (trRes.data?.success) {
        setAvailableTrainers(trRes.data.data || []);
      }
    } catch (err) {
      // Non-fatal
    }
  }, [bookingDate, catParam, trainingProgram, preferredTrainerId, timeSlot]);

  const fetchMyBookings = useCallback(async () => {
    try {
      setLoadingBookings(true);
      const res = await api.get('/api/bookings/my-bookings');
      if (res.data?.success) {
        const list = res.data.data || [];
        setMyBookings(list);
        if (typeof onBookingCountChange === 'function') {
          onBookingCountChange(list.length);
        }
      }
    } catch (err) {
      // Keep UI clean
    } finally {
      setLoadingBookings(false);
    }
  }, [onBookingCountChange]);

  useEffect(() => {
    fetchSlotsAndTrainers();
  }, [fetchSlotsAndTrainers]);

  useEffect(() => {
    fetchMyBookings();

    const socket = getSocket();
    const syncAll = () => {
      fetchMyBookings();
      fetchSlotsAndTrainers();
    };

    const events = [
      'booking:created',
      'booking:updated',
      'booking:confirmed',
      'booking:cancelled',
      'booking:statusUpdated',
      'trainer:assigned',
      'chat:message',
      'message:read',
    ];
    events.forEach((evt) => socket.on(evt, syncAll));
    window.addEventListener('pams:workflow_booking_updated', syncAll);
    window.addEventListener('pams:realtime_reconnect_sync', syncAll);

    return () => {
      events.forEach((evt) => socket.off(evt, syncAll));
      window.removeEventListener('pams:workflow_booking_updated', syncAll);
      window.removeEventListener('pams:realtime_reconnect_sync', syncAll);
    };
  }, [fetchMyBookings, fetchSlotsAndTrainers]);

  const isSlotBlocked = (slotLabel) => {
    const norm = slotLabel.replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim().toLowerCase();
    return (
      lockedSlots.mine.includes(norm) ||
      lockedSlots.byTrainer.includes(norm) ||
      (isSports && lockedSlots.byProgram.includes(norm))
    );
  };

  const handleBookSlot = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setFeedback({ type: '', text: '' });

    if (isSlotBlocked(timeSlot)) {
      setFeedback({ type: 'error', text: 'This time slot is unavailable or already booked by you. Please select another slot.' });
      return;
    }

    try {
      setSubmitting(true);
      const selectedTrainerObj = availableTrainers.find((t) => String(t.userId || t._id) === String(preferredTrainerId));
      const res = await api.post('/api/bookings', {
        trainingCategory,
        category: isSports ? 'sports' : 'fitness',
        trainingProgram,
        bookingDate,
        date: bookingDate,
        timeSlot,
        trainingType,
        preferredTrainerId: preferredTrainerId || null,
        preferredTrainerName: selectedTrainerObj?.name || '',
        requirements,
      });

      if (res.data?.success) {
        setFeedback({
          type: 'success',
          text: `Booking ${res.data.data?.bookingId || ''} submitted! Status: Pending Admin Approval.`,
        });
        setRequirements('');
        await fetchMyBookings();
        await fetchSlotsAndTrainers();
        window.dispatchEvent(new CustomEvent('pams:workflow_booking_updated', { detail: res.data.data }));
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Unable to create slot booking. Please check your selection.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBooking = async (booking) => {
    try {
      setActionBusyId(booking._id);
      await api.put(`/api/bookings/${booking._id}/cancel`, { reason: 'Cancelled by member from dashboard.' });
      setFeedback({ type: 'success', text: `Booking ${booking.bookingId} cancelled.` });
      await fetchMyBookings();
      await fetchSlotsAndTrainers();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to cancel booking.' });
    } finally {
      setActionBusyId('');
    }
  };

  const handleSubmitReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    try {
      setActionBusyId(rescheduleTarget._id);
      await api.put(`/api/bookings/${rescheduleTarget._id}/reschedule`, {
        bookingDate: rescheduleForm.date,
        timeSlot: rescheduleForm.timeSlot,
        reason: rescheduleForm.reason,
      });
      setRescheduleTarget(null);
      setFeedback({ type: 'success', text: 'Reschedule request submitted for admin approval.' });
      await fetchMyBookings();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Failed to submit reschedule request.' });
    } finally {
      setActionBusyId('');
    }
  };

  const filteredBookings = myBookings.filter((b) => {
    if (statusFilter === 'all') return true;
    return String(b.bookingStatus || '').toLowerCase() === statusFilter.toLowerCase();
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* 1. SLOT BOOKING FORM */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 18,
          border: '1px solid #E2E8F0',
          padding: 20,
          boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={18} color={accentColor} />
              <span>Book Training Slot</span>
            </h3>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: '#64748B' }}>
              Choose your training discipline, preferred slot, and trainer. Sent directly for Admin Approval.
            </p>
          </div>
          <div style={{ display: 'inline-flex', background: '#F1F5F9', borderRadius: 12, padding: 4, gap: 4 }}>
            {['Gym Training', 'Sports Training'].map((cat) => {
              const active = trainingCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTrainingCategory(cat)}
                  style={{
                    padding: '7px 14px',
                    borderRadius: 9,
                    border: 'none',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    background: active ? (cat === 'Sports Training' ? '#10B981' : '#F97316') : 'transparent',
                    color: active ? '#FFFFFF' : '#475569',
                  }}
                >
                  {cat === 'Sports Training' ? <Trophy size={14} /> : <Dumbbell size={14} />}
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {feedback.text && (
          <div
            style={{
              marginBottom: 14,
              padding: '10px 14px',
              borderRadius: 12,
              fontSize: 12.5,
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: feedback.type === 'error' ? '#FEF2F2' : '#ECFDF5',
              color: feedback.type === 'error' ? '#B91C1C' : '#047857',
              border: `1px solid ${feedback.type === 'error' ? '#FECACA' : '#A7F3D0'}`,
            }}
          >
            {feedback.type === 'error' ? <AlertCircle size={15} /> : <CheckCircle2 size={15} />}
            <span>{feedback.text}</span>
          </div>
        )}

        <form onSubmit={handleBookSlot} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
              Training Program
            </label>
            <select
              value={trainingProgram}
              onChange={(e) => setTrainingProgram(e.target.value)}
              style={{ width: '100%', height: 40, borderRadius: 10, border: '1px solid #CBD5E1', padding: '0 10px', fontSize: 12.5, background: '#FFFFFF' }}
            >
              {programOptions.map((prog) => (
                <option key={prog} value={prog}>{prog}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
              Training Date
            </label>
            <input
              type="date"
              min={todayIso}
              value={bookingDate}
              onChange={(e) => setBookingDate(e.target.value)}
              required
              style={{ width: '100%', height: 40, borderRadius: 10, border: '1px solid #CBD5E1', padding: '0 10px', fontSize: 12.5, background: '#FFFFFF' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
              Training Type
            </label>
            <select
              value={trainingType}
              onChange={(e) => setTrainingType(e.target.value)}
              style={{ width: '100%', height: 40, borderRadius: 10, border: '1px solid #CBD5E1', padding: '0 10px', fontSize: 12.5, background: '#FFFFFF' }}
            >
              {TRAINING_TYPES.map((tp) => (
                <option key={tp} value={tp}>{tp}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
              Preferred Trainer (Optional)
            </label>
            <select
              value={preferredTrainerId}
              onChange={(e) => setPreferredTrainerId(e.target.value)}
              style={{ width: '100%', height: 40, borderRadius: 10, border: '1px solid #CBD5E1', padding: '0 10px', fontSize: 12.5, background: '#FFFFFF' }}
            >
              <option value="">Any Available {isSports ? 'Sports' : 'Gym'} Trainer</option>
              {availableTrainers.map((t) => (
                <option key={t.userId} value={t.userId} disabled={!t.isAvailableForSlot}>
                  {t.name} ({t.specialization}) {t.isAvailableForSlot ? '' : '• Busy at selected slot'}
                </option>
              ))}
            </select>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#334155', marginBottom: 7 }}>
              Available Time Slots
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8 }}>
              {WORKFLOW_TIME_SLOTS.map((slot) => {
                const blocked = isSlotBlocked(slot);
                const selected = timeSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={blocked}
                    onClick={() => setTimeSlot(slot)}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 10,
                      fontSize: 11.5,
                      fontWeight: 700,
                      border: selected ? `2px solid ${isSports ? '#10B981' : '#F97316'}` : '1px solid #CBD5E1',
                      background: blocked ? '#F1F5F9' : selected ? (isSports ? '#ECFDF5' : '#FFF7ED') : '#FFFFFF',
                      color: blocked ? '#94A3B8' : selected ? (isSports ? '#047857' : '#C2410C') : '#334155',
                      cursor: blocked ? 'not-allowed' : 'pointer',
                      textDecoration: blocked ? 'line-through' : 'none',
                    }}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#334155', marginBottom: 5 }}>
              Additional Requirements / Goals
            </label>
            <textarea
              rows={2}
              placeholder="e.g., Focus on knee-safe squats, beginner smash footwork drills, or diet guidance..."
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              style={{ width: '100%', borderRadius: 10, border: '1px solid #CBD5E1', padding: '8px 10px', fontSize: 12.5, resize: 'vertical' }}
            />
          </div>

          <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="submit"
              disabled={submitting}
              data-testid="book-slot-submit-btn"
              style={{
                padding: '10px 22px',
                borderRadius: 12,
                border: 'none',
                background: isSports ? '#10B981' : '#F97316',
                color: '#FFFFFF',
                fontSize: 13,
                fontWeight: 800,
                cursor: submitting ? 'wait' : 'pointer',
                boxShadow: '0 6px 16px rgba(15, 23, 42, 0.12)',
              }}
            >
              {submitting ? 'Submitting Booking...' : 'Book Slot'}
            </button>
          </div>
        </form>
      </div>

      {/* 2. MY BOOKINGS & TRACKING */}
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: 18,
          border: '1px solid #E2E8F0',
          padding: 20,
          boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 800, color: '#0F172A' }}>
              My Slot Bookings & Live Status ({filteredBookings.length})
            </h3>
            <p style={{ margin: '2px 0 0', fontSize: 11.5, color: '#64748B' }}>
              Real-time status tracking, booking timeline, and private trainer chat
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ height: 34, borderRadius: 10, border: '1px solid #CBD5E1', padding: '0 10px', fontSize: 12 }}
            >
              <option value="all">All Statuses</option>
              <option value="Pending Approval">Pending Approval</option>
              <option value="Approved">Approved</option>
              <option value="Trainer Assigned">Trainer Assigned</option>
              <option value="Confirmed">Confirmed</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Reschedule Requested">Reschedule Requested</option>
              <option value="Rescheduled">Rescheduled</option>
              <option value="Rejected">Rejected</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            <button
              type="button"
              onClick={fetchMyBookings}
              style={{ height: 34, padding: '0 10px', borderRadius: 10, border: '1px solid #E2E8F0', background: '#F8FAFC', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5 }}
            >
              <RefreshCw size={13} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {loadingBookings && myBookings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 32, color: '#64748B', fontSize: 13 }}>Loading your bookings...</div>
        ) : filteredBookings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 32, color: '#64748B', fontSize: 13, background: '#F8FAFC', borderRadius: 14, border: '1px dashed #CBD5E1' }}>
            No slot bookings match this filter yet. Book a training slot above to get started!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredBookings.map((b) => {
              const st = getStatusStyle(b.bookingStatus || b.status);
              const hasTrainer = Boolean(b.trainerId?._id || b.trainerId);
              const trainerName = b.trainerId?.name || (b.trainerAssigned && b.trainerAssigned !== 'None' ? b.trainerAssigned : '');
              const isFinalized = ['Completed', 'Cancelled', 'Rejected'].includes(b.bookingStatus);

              return (
                <div
                  key={b._id || b.bookingId}
                  style={{
                    border: '1px solid #E2E8F0',
                    borderRadius: 14,
                    padding: 14,
                    background: '#FFFFFF',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 11, fontWeight: 800, fontFamily: 'monospace', color: '#64748B' }}>
                          {b.bookingId}
                        </span>
                        <span
                          style={{
                            padding: '2px 8px',
                            borderRadius: 999,
                            fontSize: 10.5,
                            fontWeight: 700,
                            background: String(b.trainingCategory || '').toLowerCase().includes('sport') ? '#ECFDF5' : '#FFF7ED',
                            color: String(b.trainingCategory || '').toLowerCase().includes('sport') ? '#047857' : '#C2410C',
                          }}
                        >
                          {b.trainingCategory || (b.category === 'sports' ? 'Sports Training' : 'Gym Training')}
                        </span>
                      </div>
                      <h4 style={{ margin: '4px 0 2px', fontSize: 14.5, fontWeight: 800, color: '#0F172A' }}>
                        {b.trainingProgram || b.activity}
                      </h4>
                      <div style={{ fontSize: 12, color: '#475569', display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Calendar size={13} color="#64748B" />
                          {b.date}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Clock size={13} color="#64748B" />
                          {b.timeSlot}
                        </span>
                        {b.trainingType && <span>• {b.trainingType}</span>}
                      </div>
                      {(b.requirements || b.notes) && (
                        <div style={{ marginTop: 4, fontSize: 11.5, color: '#64748B' }}>
                          Requirements: {b.requirements || b.notes}
                        </div>
                      )}
                    </div>

                    <span
                      style={{
                        padding: '5px 11px',
                        borderRadius: 999,
                        fontSize: 11,
                        fontWeight: 800,
                        background: st.badgeBg,
                        color: st.badgeText,
                        border: `1px solid ${st.badgeBorder}`,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <span style={{ width: 7, height: 7, borderRadius: 999, background: st.dotColor }} />
                      {st.label || b.bookingStatus}
                    </span>
                  </div>

                  {trainerName && (
                    <div
                      style={{
                        background: '#F8FAFC',
                        borderRadius: 10,
                        padding: '8px 12px',
                        border: '1px solid #E2E8F0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 8,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                        <UserCheck size={15} color="#10B981" />
                        <span>
                          Assigned Coach: <strong>{trainerName}</strong>
                          {b.trainerId?.specialization ? ` • ${b.trainerId.specialization}` : ''}
                          {b.trainerId?.rating ? ` • ★ ${b.trainerId.rating}` : ''}
                        </span>
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', paddingTop: 4 }}>
                    <button
                      type="button"
                      onClick={() => setTimelineBooking(b)}
                      style={{
                        padding: '6px 11px',
                        borderRadius: 9,
                        border: '1px solid #CBD5E1',
                        background: '#FFFFFF',
                        color: '#334155',
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <History size={13} />
                      <span>Timeline ({(b.history || []).length})</span>
                    </button>

                    {hasTrainer && (
                      <button
                        type="button"
                        onClick={() => setChatBooking(b)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 9,
                          border: 'none',
                          background: '#10B981',
                          color: '#FFFFFF',
                          fontSize: 11.5,
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <MessageSquare size={13} />
                        <span>Chat with Trainer</span>
                        {b.unreadMessageCount > 0 && (
                          <span style={{ background: '#EF4444', color: '#FFFFFF', borderRadius: 999, padding: '0 6px', fontSize: 10, fontWeight: 800 }}>
                            {b.unreadMessageCount}
                          </span>
                        )}
                      </button>
                    )}

                    {!isFinalized && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setRescheduleTarget(b);
                            setRescheduleForm({ date: b.date || todayIso, timeSlot: b.timeSlot || WORKFLOW_TIME_SLOTS[0], reason: '' });
                          }}
                          style={{
                            padding: '6px 11px',
                            borderRadius: 9,
                            border: '1px solid #FED7AA',
                            background: '#FFF7ED',
                            color: '#C2410C',
                            fontSize: 11.5,
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                          }}
                        >
                          <RefreshCw size={13} />
                          <span>Reschedule</span>
                        </button>

                        <button
                          type="button"
                          disabled={actionBusyId === b._id}
                          onClick={() => handleCancelBooking(b)}
                          style={{
                            padding: '6px 11px',
                            borderRadius: 9,
                            border: '1px solid #FECACA',
                            background: '#FEF2F2',
                            color: '#B91C1C',
                            fontSize: 11.5,
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                          }}
                        >
                          <XCircle size={13} />
                          <span>Cancel</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modals */}
      {timelineBooking && (
        <BookingTimelineModal
          booking={timelineBooking}
          onClose={() => setTimelineBooking(null)}
          accentColor={accentColor}
        />
      )}

      {chatBooking && (
        <BookingPrivateChatModal
          booking={chatBooking}
          currentUser={user}
          onClose={() => {
            setChatBooking(null);
            fetchMyBookings();
          }}
          accentColor={accentColor}
        />
      )}

      {rescheduleTarget && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(15, 23, 42, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
          }}
          onClick={() => setRescheduleTarget(null)}
        >
          <div
            style={{ width: '100%', maxWidth: 420, background: '#FFFFFF', borderRadius: 18, padding: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h4 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
              Request Reschedule • {rescheduleTarget.bookingId}
            </h4>
            <form onSubmit={handleSubmitReschedule} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>New Date</label>
                <input
                  type="date"
                  min={todayIso}
                  value={rescheduleForm.date}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, date: e.target.value })}
                  required
                  style={{ width: '100%', height: 38, borderRadius: 9, border: '1px solid #CBD5E1', padding: '0 10px', fontSize: 12.5 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>New Time Slot</label>
                <select
                  value={rescheduleForm.timeSlot}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, timeSlot: e.target.value })}
                  style={{ width: '100%', height: 38, borderRadius: 9, border: '1px solid #CBD5E1', padding: '0 10px', fontSize: 12.5 }}
                >
                  {WORKFLOW_TIME_SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: '#334155', display: 'block', marginBottom: 4 }}>Reason</label>
                <textarea
                  rows={2}
                  value={rescheduleForm.reason}
                  onChange={(e) => setRescheduleForm({ ...rescheduleForm, reason: e.target.value })}
                  placeholder="Optional note for Admin & Trainer"
                  style={{ width: '100%', borderRadius: 9, border: '1px solid #CBD5E1', padding: 8, fontSize: 12.5 }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => setRescheduleTarget(null)}
                  style={{ padding: '8px 14px', borderRadius: 9, border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 14px', borderRadius: 9, border: 'none', background: accentColor, color: '#FFFFFF', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

