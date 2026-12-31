import React, { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle2,
  XCircle,
  MessageSquare,
  Calendar,
  Clock,
  RefreshCw,
  History,
  PlayCircle,
  Award,
  Circle,
  Phone,
  Mail,
} from 'lucide-react';
import api from '../../lib/api';
import { getSocket } from '../../services/socket';
import { WORKFLOW_TIME_SLOTS, getStatusStyle } from './bookingStatusConfig';
import BookingTimelineModal from './BookingTimelineModal';
import BookingPrivateChatModal from './BookingPrivateChatModal';

export default function TrainerAssignedBookingsPanel({
  user,
  accentColor = '#F97316',
  title = 'Assigned Slot Bookings',
  onCountChange = null,
}) {
  const todayIso = new Date().toISOString().split('T')[0];

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [toast, setToast] = useState({ type: '', text: '' });
  const [busyId, setBusyId] = useState('');

  // Modals
  const [timelineBooking, setTimelineBooking] = useState(null);
  const [chatBooking, setChatBooking] = useState(null);
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rescheduleModal, setRescheduleModal] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ date: todayIso, timeSlot: WORKFLOW_TIME_SLOTS[0], reason: '' });

  const fetchAssignedBookings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/trainers/my-bookings');
      if (res.data?.success) {
        const list = res.data.data || [];
        setBookings(list);
        if (typeof onCountChange === 'function') {
          onCountChange(list.filter((b) => ['Trainer Assigned', 'Awaiting Trainer Acceptance'].includes(b.bookingStatus)).length);
        }
      }
    } catch (err) {
      // Non-fatal
    } finally {
      setLoading(false);
    }
  }, [onCountChange]);

  useEffect(() => {
    fetchAssignedBookings();

    const socket = getSocket();
    const sync = () => fetchAssignedBookings();
    const events = [
      'trainer:assigned',
      'booking:updated',
      'bookingConfirmed',
      'booking:cancelled',
      'booking:statusUpdated',
      'chat:message',
      'message:read',
      'user:online',
      'user:offline',
    ];
    events.forEach((evt) => socket.on(evt, sync));
    window.addEventListener('pams:workflow_booking_updated', sync);
    window.addEventListener('pams:realtime_reconnect_sync', sync);

    return () => {
      events.forEach((evt) => socket.off(evt, sync));
      window.removeEventListener('pams:workflow_booking_updated', sync);
      window.removeEventListener('pams:realtime_reconnect_sync', sync);
    };
  }, [fetchAssignedBookings]);

  const showNotice = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast({ type: '', text: '' }), 4500);
  };

  const handleAccept = async (booking) => {
    try {
      setBusyId(booking._id);
      const res = await api.put(`/api/bookings/${booking._id}/accept`, { remarks: 'Confirmed by Trainer.' });
      if (res.data?.success) {
        showNotice('success', `Booking ${booking.bookingId} Confirmed! Customer notified.`);
        await fetchAssignedBookings();
      }
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to accept booking.');
    } finally {
      setBusyId('');
    }
  };

  const handleStart = async (booking) => {
    try {
      setBusyId(booking._id);
      const res = await api.put(`/api/bookings/${booking._id}/start`);
      if (res.data?.success) {
        showNotice('success', `Session ${booking.bookingId} is now In Progress.`);
        await fetchAssignedBookings();
      }
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to start session.');
    } finally {
      setBusyId('');
    }
  };

  const handleComplete = async (booking) => {
    try {
      setBusyId(booking._id);
      const res = await api.put(`/api/bookings/${booking._id}/complete`, { remarks: 'Session completed by trainer.' });
      if (res.data?.success) {
        showNotice('success', `Session ${booking.bookingId} marked as Completed! User notified.`);
        await fetchAssignedBookings();
      }
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to complete session.');
    } finally {
      setBusyId('');
    }
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectModal || !rejectReason.trim()) return;
    try {
      setBusyId(rejectModal._id);
      const res = await api.put(`/api/bookings/${rejectModal._id}/reject`, { reason: rejectReason.trim() });
      if (res.data?.success) {
        showNotice('success', `Booking ${rejectModal.bookingId} rejected. User & Admin notified.`);
        setRejectModal(null);
        setRejectReason('');
        await fetchAssignedBookings();
      }
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to reject booking.');
    } finally {
      setBusyId('');
    }
  };

  const handleConfirmReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleModal) return;
    try {
      setBusyId(rescheduleModal._id);
      const res = await api.put(`/api/bookings/${rescheduleModal._id}/reschedule`, {
        bookingDate: rescheduleForm.date,
        timeSlot: rescheduleForm.timeSlot,
        reason: rescheduleForm.reason || 'Trainer requested reschedule.',
      });
      if (res.data?.success) {
        showNotice('success', `Reschedule request sent to Customer & Admin.`);
        setRescheduleModal(null);
        await fetchAssignedBookings();
      }
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to request reschedule.');
    } finally {
      setBusyId('');
    }
  };

  const filtered = bookings.filter((b) => {
    if (statusFilter === 'all') return true;
    return String(b.bookingStatus || '').toLowerCase() === statusFilter.toLowerCase();
  });

  const awaitingCount = bookings.filter((b) =>
    ['Trainer Assigned', 'Awaiting Trainer Acceptance', 'Rescheduled'].includes(b.bookingStatus)
  ).length;

  return (
    <div
      data-testid="trainer-assigned-bookings-panel"
      style={{
        background: '#FFFFFF',
        borderRadius: 18,
        border: '1px solid #E2E8F0',
        padding: 20,
        boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)',
        marginBottom: 20,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0F172A' }}>{title} ({filtered.length})</h3>
            {awaitingCount > 0 && (
              <span style={{ padding: '2px 9px', borderRadius: 999, background: '#EDE9FE', color: '#6D28D9', fontSize: 11, fontWeight: 800 }}>
                {awaitingCount} Action Required
              </span>
            )}
          </div>
          <p style={{ margin: '2px 0 0', fontSize: 12, color: '#64748B' }}>
            Only bookings assigned to you • Accept, reject with reason, reschedule, chat privately, or complete sessions
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ height: 36, borderRadius: 10, border: '1px solid #CBD5E1', padding: '0 10px', fontSize: 12 }}
          >
            <option value="all">All Assigned</option>
            <option value="Trainer Assigned">Trainer Assigned</option>
            <option value="Confirmed">Confirmed</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Reschedule Requested">Reschedule Requested</option>
            <option value="Rejected">Rejected</option>
          </select>
          <button
            type="button"
            onClick={fetchAssignedBookings}
            style={{ height: 36, padding: '0 12px', borderRadius: 10, border: '1px solid #E2E8F0', background: '#F8FAFC', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5 }}
          >
            <RefreshCw size={13} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {toast.text && (
        <div
          style={{
            marginBottom: 12,
            padding: '9px 13px',
            borderRadius: 10,
            fontSize: 12.5,
            fontWeight: 600,
            background: toast.type === 'error' ? '#FEF2F2' : '#ECFDF5',
            color: toast.type === 'error' ? '#B91C1C' : '#047857',
            border: `1px solid ${toast.type === 'error' ? '#FECACA' : '#A7F3D0'}`,
          }}
        >
          {toast.text}
        </div>
      )}

      {loading && bookings.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 30, fontSize: 13, color: '#64748B' }}>
          Loading assigned bookings...
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 32, fontSize: 13, color: '#64748B', background: '#F8FAFC', borderRadius: 14, border: '1px dashed #CBD5E1' }}>
          No assigned bookings in this filter yet. When Admin assigns a client to you, it will appear here in real time.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((b) => {
            const st = getStatusStyle(b.bookingStatus || b.status);
            const customerObj = b.userId || b.user || {};
            const cName = customerObj.name || b.customerName || 'Customer';
            const cAvatar = customerObj.profileImage || customerObj.avatar || '';
            const cPhone = customerObj.phone || b.customerPhone || '';
            const cEmail = customerObj.email || b.customerEmail || '';

            const canAccept = ['Trainer Assigned', 'Awaiting Trainer Acceptance', 'Rescheduled'].includes(b.bookingStatus);
            const canReject = ['Trainer Assigned', 'Awaiting Trainer Acceptance', 'Confirmed', 'Rescheduled'].includes(b.bookingStatus);
            const canStart = ['Confirmed', 'Rescheduled'].includes(b.bookingStatus);
            const canComplete = ['Confirmed', 'Rescheduled', 'In Progress'].includes(b.bookingStatus);
            const canReschedule = !['Completed', 'Cancelled', 'Rejected'].includes(b.bookingStatus);

            return (
              <div
                key={b._id || b.bookingId}
                style={{
                  border: '1px solid #E2E8F0',
                  borderRadius: 14,
                  padding: 15,
                  background: '#FFFFFF',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 999,
                        background: accentColor,
                        color: '#FFFFFF',
                        fontWeight: 800,
                        fontSize: 15,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                        flexShrink: 0,
                      }}
                    >
                      {cAvatar ? (
                        <img src={cAvatar} alt={cName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        cName.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 14.5, fontWeight: 800, color: '#0F172A' }}>{cName}</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10.5, fontWeight: 700, color: b.customerOnline ? '#059669' : '#64748B' }}>
                          <Circle size={8} fill={b.customerOnline ? '#10B981' : '#94A3B8'} color={b.customerOnline ? '#10B981' : '#94A3B8'} />
                          {b.customerOnline ? 'Online' : 'Offline'}
                        </span>
                        <span style={{ fontSize: 11, fontFamily: 'monospace', color: '#64748B' }}>• {b.bookingId}</span>
                      </div>
                      <div style={{ fontSize: 12, color: '#334155', fontWeight: 700, marginTop: 2 }}>
                        {b.trainingCategory} — {b.trainingProgram || b.activity}
                      </div>
                      <div style={{ fontSize: 11.5, color: '#64748B', display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 3 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Calendar size={12} /> {b.date}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Clock size={12} /> {b.timeSlot}
                        </span>
                        {cPhone && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Phone size={12} /> {cPhone}
                          </span>
                        )}
                        {cEmail && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Mail size={12} /> {cEmail}
                          </span>
                        )}
                      </div>
                    </div>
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
                      gap: 5,
                    }}
                  >
                    <span style={{ width: 6, height: 6, borderRadius: 999, background: st.dotColor }} />
                    {st.label || b.bookingStatus}
                  </span>
                </div>

                {(b.requirements || b.notes) && (
                  <div style={{ background: '#F8FAFC', borderRadius: 10, padding: '8px 12px', fontSize: 12, color: '#475569', border: '1px solid #E2E8F0' }}>
                    <strong>Customer Requirements:</strong> {b.requirements || b.notes}
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  {canAccept && (
                    <button
                      type="button"
                      disabled={busyId === b._id}
                      onClick={() => handleAccept(b)}
                      data-testid={`trainer-accept-${b.bookingId}`}
                      style={{ padding: '7px 13px', borderRadius: 9, border: 'none', background: '#10B981', color: '#FFFFFF', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                    >
                      <CheckCircle2 size={14} />
                      <span>Accept Booking</span>
                    </button>
                  )}

                  {canReject && (
                    <button
                      type="button"
                      onClick={() => {
                        setRejectModal(b);
                        setRejectReason('');
                      }}
                      style={{ padding: '7px 12px', borderRadius: 9, border: '1px solid #FECACA', background: '#FEF2F2', color: '#B91C1C', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                    >
                      <XCircle size={14} />
                      <span>Reject with Reason</span>
                    </button>
                  )}

                  {canStart && (
                    <button
                      type="button"
                      disabled={busyId === b._id}
                      onClick={() => handleStart(b)}
                      style={{ padding: '7px 12px', borderRadius: 9, border: '1px solid #99F6E4', background: '#CCFBF1', color: '#0F766E', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                    >
                      <PlayCircle size={14} />
                      <span>Start Session</span>
                    </button>
                  )}

                  {canComplete && (
                    <button
                      type="button"
                      disabled={busyId === b._id}
                      onClick={() => handleComplete(b)}
                      data-testid={`trainer-complete-${b.bookingId}`}
                      style={{ padding: '7px 13px', borderRadius: 9, border: 'none', background: '#059669', color: '#FFFFFF', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                    >
                      <Award size={14} />
                      <span>Mark Session Completed</span>
                    </button>
                  )}

                  {canReschedule && (
                    <button
                      type="button"
                      onClick={() => {
                        setRescheduleModal(b);
                        setRescheduleForm({ date: b.date || todayIso, timeSlot: b.timeSlot || WORKFLOW_TIME_SLOTS[0], reason: '' });
                      }}
                      style={{ padding: '7px 11px', borderRadius: 9, border: '1px solid #FED7AA', background: '#FFF7ED', color: '#C2410C', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                    >
                      <RefreshCw size={13} />
                      <span>Request Reschedule</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setChatBooking(b)}
                    data-testid={`trainer-chat-${b.bookingId}`}
                    style={{ padding: '7px 12px', borderRadius: 9, border: 'none', background: accentColor, color: '#FFFFFF', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  >
                    <MessageSquare size={14} />
                    <span>Contact User</span>
                    {b.unreadMessageCount > 0 && (
                      <span style={{ background: '#EF4444', color: '#FFFFFF', borderRadius: 999, padding: '0 6px', fontSize: 10, fontWeight: 800 }}>
                        {b.unreadMessageCount}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setTimelineBooking(b)}
                    style={{ padding: '7px 10px', borderRadius: 9, border: '1px solid #CBD5E1', background: '#FFFFFF', color: '#334155', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >
                    <History size={13} />
                    <span>Timeline</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      {chatBooking && (
        <BookingPrivateChatModal
          booking={chatBooking}
          currentUser={user}
          onClose={() => {
            setChatBooking(null);
            fetchAssignedBookings();
          }}
          accentColor={accentColor}
        />
      )}

      {timelineBooking && (
        <BookingTimelineModal
          booking={timelineBooking}
          onClose={() => setTimelineBooking(null)}
          accentColor={accentColor}
        />
      )}

      {rejectModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15,23,42,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={() => setRejectModal(null)}>
          <div style={{ width: '100%', maxWidth: 420, background: '#FFFFFF', borderRadius: 18, padding: 20 }} onClick={(e) => e.stopPropagation()}>
            <h4 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
              Reject Assignment • {rejectModal.bookingId}
            </h4>
            <form onSubmit={handleConfirmReject} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <textarea
                rows={3}
                placeholder="Reason for rejecting (e.g., Prior personal training commitment)..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                required
                style={{ width: '100%', borderRadius: 10, border: '1px solid #CBD5E1', padding: 10, fontSize: 12.5 }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" onClick={() => setRejectModal(null)} style={{ padding: '7px 14px', borderRadius: 9, border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ padding: '7px 14px', borderRadius: 9, border: 'none', background: '#EF4444', color: '#FFFFFF', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Reject Booking</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {rescheduleModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15,23,42,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={() => setRescheduleModal(null)}>
          <div style={{ width: '100%', maxWidth: 420, background: '#FFFFFF', borderRadius: 18, padding: 20 }} onClick={(e) => e.stopPropagation()}>
            <h4 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
              Request Reschedule • {rescheduleModal.bookingId}
            </h4>
            <form onSubmit={handleConfirmReschedule} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input
                type="date"
                min={todayIso}
                value={rescheduleForm.date}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, date: e.target.value })}
                required
                style={{ width: '100%', height: 38, borderRadius: 9, border: '1px solid #CBD5E1', padding: '0 10px', fontSize: 12.5 }}
              />
              <select
                value={rescheduleForm.timeSlot}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, timeSlot: e.target.value })}
                style={{ width: '100%', height: 38, borderRadius: 9, border: '1px solid #CBD5E1', padding: '0 10px', fontSize: 12.5 }}
              >
                {WORKFLOW_TIME_SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <textarea
                rows={2}
                placeholder="Reason / suggested adjustment..."
                value={rescheduleForm.reason}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, reason: e.target.value })}
                style={{ width: '100%', borderRadius: 9, border: '1px solid #CBD5E1', padding: 8, fontSize: 12.5 }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" onClick={() => setRescheduleModal(null)} style={{ padding: '7px 14px', borderRadius: 9, border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ padding: '7px 14px', borderRadius: 9, border: 'none', background: accentColor, color: '#FFFFFF', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Send Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

