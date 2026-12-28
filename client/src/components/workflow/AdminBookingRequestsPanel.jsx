import React, { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle2,
  XCircle,
  UserPlus,
  Calendar,
  Clock,
  Eye,
  RefreshCw,
  Search,
  Star,
  Phone,
  Mail,
  ShieldAlert,
  History,
} from 'lucide-react';
import api from '../../lib/api';
import { getSocket } from '../../services/socket';
import { WORKFLOW_TIME_SLOTS, getStatusStyle } from './bookingStatusConfig';
import BookingTimelineModal from './BookingTimelineModal';

export default function AdminBookingRequestsPanel({
  defaultCategory = 'all', // 'all' | 'gym' | 'sports'
  accentColor = '#F97316',
  title = 'Booking Requests & Trainer Assignment',
}) {
  const todayIso = new Date().toISOString().split('T')[0];

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState(defaultCategory);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState({ type: '', text: '' });
  const [busyId, setBusyId] = useState('');

  // Detail & Timeline Modal
  const [detailBooking, setDetailBooking] = useState(null);
  const [timelineBooking, setTimelineBooking] = useState(null);

  // Assign Trainer Modal
  const [assignModalBooking, setAssignModalBooking] = useState(null);
  const [availableTrainers, setAvailableTrainers] = useState([]);
  const [trainersLoading, setTrainersLoading] = useState(false);
  const [selectedTrainerId, setSelectedTrainerId] = useState('');

  // Reject / Reschedule Modals
  const [rejectModalBooking, setRejectModalBooking] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rescheduleModalBooking, setRescheduleModalBooking] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ date: todayIso, timeSlot: WORKFLOW_TIME_SLOTS[0], reason: '' });

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/bookings/all', {
        params: {
          ...(categoryFilter !== 'all' ? { category: categoryFilter } : {}),
          ...(statusFilter !== 'all' ? { status: statusFilter } : {}),
        },
      });
      if (res.data?.success) {
        setBookings(res.data.data || []);
      }
    } catch (err) {
      // Keep UI clean
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, statusFilter]);

  useEffect(() => {
    fetchBookings();

    const socket = getSocket();
    const syncBookings = () => fetchBookings();
    const events = [
      'booking:new',
      'booking:created',
      'bookingCreated',
      'booking:updated',
      'bookingConfirmed',
      'booking:cancelled',
      'bookingCancelled',
      'booking:statusUpdated',
      'trainer:assigned',
    ];
    events.forEach((evt) => socket.on(evt, syncBookings));
    window.addEventListener('pams:workflow_booking_updated', syncBookings);

    return () => {
      events.forEach((evt) => socket.off(evt, syncBookings));
      window.removeEventListener('pams:workflow_booking_updated', syncBookings);
    };
  }, [fetchBookings]);

  const showNotice = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast({ type: '', text: '' }), 4500);
  };

  const handleApprove = async (booking) => {
    try {
      setBusyId(booking._id);
      const res = await api.put(`/api/bookings/${booking._id}/approve`, { remarks: 'Approved by Admin.' });
      if (res.data?.success) {
        showNotice('success', `Booking ${booking.bookingId} approved! You can now assign a trainer.`);
        await fetchBookings();
      }
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to approve booking.');
    } finally {
      setBusyId('');
    }
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectModalBooking) return;
    try {
      setBusyId(rejectModalBooking._id);
      const res = await api.put(`/api/bookings/${rejectModalBooking._id}/reject`, {
        reason: rejectReason.trim() || 'Booking declined by Admin.',
      });
      if (res.data?.success) {
        showNotice('success', `Booking ${rejectModalBooking.bookingId} rejected.`);
        setRejectModalBooking(null);
        setRejectReason('');
        await fetchBookings();
      }
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to reject booking.');
    } finally {
      setBusyId('');
    }
  };

  const handleConfirmReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleModalBooking) return;
    try {
      setBusyId(rescheduleModalBooking._id);
      const res = await api.put(`/api/bookings/${rescheduleModalBooking._id}/reschedule`, {
        bookingDate: rescheduleForm.date,
        timeSlot: rescheduleForm.timeSlot,
        reason: rescheduleForm.reason,
      });
      if (res.data?.success) {
        showNotice('success', `Booking ${rescheduleModalBooking.bookingId} rescheduled to ${rescheduleForm.date} (${rescheduleForm.timeSlot}).`);
        setRescheduleModalBooking(null);
        await fetchBookings();
      }
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to reschedule booking.');
    } finally {
      setBusyId('');
    }
  };

  const openAssignTrainerModal = async (booking) => {
    setAssignModalBooking(booking);
    setSelectedTrainerId(String(booking.preferredTrainerId || booking.trainerId?._id || booking.trainerId || ''));
    setAvailableTrainers([]);
    try {
      setTrainersLoading(true);
      const isSports =
        booking.category === 'sports' ||
        String(booking.trainingCategory || '').toLowerCase().includes('sport');
      const res = await api.get('/api/trainers/available', {
        params: {
          category: isSports ? 'sports' : 'gym',
          date: booking.date,
          timeSlot: booking.timeSlot,
        },
      });
      if (res.data?.success) {
        setAvailableTrainers(res.data.data || []);
      }
    } catch (err) {
      showNotice('error', 'Failed to fetch available trainers.');
    } finally {
      setTrainersLoading(false);
    }
  };

  const handleAssignTrainerSubmit = async () => {
    if (!assignModalBooking || !selectedTrainerId) return;
    try {
      setBusyId(assignModalBooking._id);
      const res = await api.put(`/api/bookings/${assignModalBooking._id}/assign-trainer`, {
        trainerId: selectedTrainerId,
      });
      if (res.data?.success) {
        showNotice('success', res.data.message || 'Trainer assigned successfully!');
        setAssignModalBooking(null);
        await fetchBookings();
      }
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to assign trainer.');
    } finally {
      setBusyId('');
    }
  };

  const visibleBookings = bookings.filter((b) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      String(b.bookingId || '').toLowerCase().includes(q) ||
      String(b.customerName || '').toLowerCase().includes(q) ||
      String(b.customerEmail || '').toLowerCase().includes(q) ||
      String(b.customerPhone || '').toLowerCase().includes(q) ||
      String(b.trainingProgram || b.activity || '').toLowerCase().includes(q) ||
      String(b.trainerAssigned || '').toLowerCase().includes(q)
    );
  });

  const pendingCount = bookings.filter((b) => b.bookingStatus === 'Pending Approval').length;

  return (
    <div
      data-testid="admin-booking-requests-panel"
      style={{
        background: '#FFFFFF',
        borderRadius: 18,
        border: '1px solid #E2E8F0',
        padding: 20,
        boxShadow: '0 4px 16px rgba(15, 23, 42, 0.04)',
        marginBottom: 20,
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#0F172A' }}>{title}</h3>
            {pendingCount > 0 && (
              <span style={{ padding: '2px 9px', borderRadius: 999, background: '#FEF3C7', color: '#B45309', fontSize: 11, fontWeight: 800 }}>
                {pendingCount} Pending Approval
              </span>
            )}
          </div>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: '#64748B' }}>
            Real-time user slot requests • Approve, reschedule, or assign category-matched trainers (private chat stays restricted)
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 11, color: '#94A3B8' }} />
            <input
              type="text"
              placeholder="Search ID, user, program..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ height: 36, paddingLeft: 30, paddingRight: 10, borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 12, width: 200 }}
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{ height: 36, borderRadius: 10, border: '1px solid #CBD5E1', padding: '0 10px', fontSize: 12 }}
          >
            <option value="all">All Categories (Gym & Sports)</option>
            <option value="gym">Gym Training</option>
            <option value="sports">Sports Training</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ height: 36, borderRadius: 10, border: '1px solid #CBD5E1', padding: '0 10px', fontSize: 12 }}
          >
            <option value="all">All Statuses</option>
            <option value="Pending Approval">Pending Approval</option>
            <option value="Approved">Approved</option>
            <option value="Trainer Assigned">Trainer Assigned</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Reschedule Requested">Reschedule Requested</option>
            <option value="Rescheduled">Rescheduled</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Rejected">Rejected</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <button
            type="button"
            onClick={fetchBookings}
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

      {/* Table */}
      <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid #E2E8F0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: 980 }}>
          <thead>
            <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>
              <th style={{ padding: '11px 12px' }}>Booking ID</th>
              <th style={{ padding: '11px 12px' }}>User & Contact</th>
              <th style={{ padding: '11px 12px' }}>Category & Program</th>
              <th style={{ padding: '11px 12px' }}>Date & Time Slot</th>
              <th style={{ padding: '11px 12px' }}>Requirements</th>
              <th style={{ padding: '11px 12px' }}>Status & Trainer</th>
              <th style={{ padding: '11px 12px', textAlign: 'right' }}>Admin Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && visibleBookings.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: 28, textAlign: 'center', fontSize: 13, color: '#64748B' }}>
                  Loading booking requests...
                </td>
              </tr>
            ) : visibleBookings.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: 28, textAlign: 'center', fontSize: 13, color: '#64748B' }}>
                  No booking requests found for the current filters.
                </td>
              </tr>
            ) : (
              visibleBookings.map((b) => {
                const st = getStatusStyle(b.bookingStatus || b.status);
                const userAvatar = b.userId?.profileImage || b.userId?.avatar || b.user?.avatar || '';
                const userName = b.userId?.name || b.customerName || 'Member';
                const userEmail = b.userId?.email || b.customerEmail || '--';
                const userPhone = b.userId?.phone || b.customerPhone || '--';
                const isSports = b.category === 'sports' || String(b.trainingCategory || '').toLowerCase().includes('sport');
                const isClosed = ['Completed', 'Cancelled', 'Rejected'].includes(b.bookingStatus);
                const canApprove = b.bookingStatus === 'Pending Approval';
                const canAssign = !isClosed;

                return (
                  <tr key={b._id || b.bookingId} style={{ borderBottom: '1px solid #F1F5F9', fontSize: 12.5, verticalAlign: 'middle' }}>
                    <td style={{ padding: '11px 12px', fontFamily: 'monospace', fontWeight: 800, color: accentColor, whiteSpace: 'nowrap' }}>
                      {b.bookingId}
                    </td>

                    <td style={{ padding: '11px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <div
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 999,
                            background: isSports ? '#10B981' : accentColor,
                            color: '#FFFFFF',
                            fontWeight: 800,
                            fontSize: 12,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            overflow: 'hidden',
                            flexShrink: 0,
                          }}
                        >
                          {userAvatar ? (
                            <img src={userAvatar} alt={userName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            userName.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, color: '#0F172A' }}>{userName}</div>
                          <div style={{ fontSize: 11, color: '#64748B' }}>{userEmail}</div>
                          {userPhone && userPhone !== '--' && (
                            <div style={{ fontSize: 10.5, color: '#94A3B8' }}>{userPhone}</div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: '11px 12px' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '2px 8px',
                          borderRadius: 999,
                          fontSize: 10,
                          fontWeight: 800,
                          background: isSports ? '#ECFDF5' : '#FFF7ED',
                          color: isSports ? '#047857' : '#C2410C',
                          marginBottom: 4,
                        }}
                      >
                        {b.trainingCategory || (isSports ? 'Sports Training' : 'Gym Training')}
                      </span>
                      <div style={{ fontWeight: 700, color: '#1E293B' }}>{b.trainingProgram || b.activity}</div>
                      {b.trainingType && <div style={{ fontSize: 11, color: '#64748B' }}>{b.trainingType}</div>}
                    </td>

                    <td style={{ padding: '11px 12px', whiteSpace: 'nowrap' }}>
                      <div style={{ fontWeight: 700, color: '#0F172A', display: 'flex', alignItems: 'center', gap: 5 }}>
                        <Calendar size={12} color="#64748B" />
                        <span>{b.date}</span>
                      </div>
                      <div style={{ fontSize: 11.5, color: '#475569', display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
                        <Clock size={12} color="#64748B" />
                        <span>{b.timeSlot}</span>
                      </div>
                    </td>

                    <td style={{ padding: '11px 12px', maxWidth: 190 }}>
                      <div style={{ fontSize: 11.5, color: '#475569', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                        {b.requirements || b.notes || <span style={{ color: '#94A3B8' }}>None specified</span>}
                      </div>
                    </td>

                    <td style={{ padding: '11px 12px' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          padding: '4px 9px',
                          borderRadius: 999,
                          fontSize: 11,
                          fontWeight: 800,
                          background: st.badgeBg,
                          color: st.badgeText,
                          border: `1px solid ${st.badgeBorder}`,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <span style={{ width: 6, height: 6, borderRadius: 999, background: st.dotColor }} />
                        {st.label || b.bookingStatus}
                      </span>
                      {b.trainerAssigned && b.trainerAssigned !== 'None' && (
                        <div style={{ fontSize: 11, fontWeight: 700, color: '#0F172A', marginTop: 4 }}>
                          Coach: {b.trainerAssigned}
                        </div>
                      )}
                    </td>

                    <td style={{ padding: '11px 12px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={() => setDetailBooking(b)}
                          title="View Booking Details"
                          style={{ padding: '5px 8px', borderRadius: 8, border: '1px solid #E2E8F0', background: '#FFFFFF', fontSize: 11, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                        >
                          <Eye size={12} />
                          <span>View</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setTimelineBooking(b)}
                          title="Status Timeline"
                          style={{ padding: '5px 8px', borderRadius: 8, border: '1px solid #E2E8F0', background: '#F8FAFC', fontSize: 11, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                        >
                          <History size={12} />
                        </button>

                        {canApprove && (
                          <button
                            type="button"
                            disabled={busyId === b._id}
                            onClick={() => handleApprove(b)}
                            style={{ padding: '5px 9px', borderRadius: 8, border: 'none', background: '#10B981', color: '#FFFFFF', fontSize: 11, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                          >
                            <CheckCircle2 size={12} />
                            <span>Approve</span>
                          </button>
                        )}

                        {canAssign && (
                          <button
                            type="button"
                            onClick={() => openAssignTrainerModal(b)}
                            style={{ padding: '5px 9px', borderRadius: 8, border: 'none', background: accentColor, color: '#FFFFFF', fontSize: 11, fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                          >
                            <UserPlus size={12} />
                            <span>{b.trainerId ? 'Reassign' : 'Assign Trainer'}</span>
                          </button>
                        )}

                        {!isClosed && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setRescheduleModalBooking(b);
                                setRescheduleForm({
                                  date: b.rescheduleProposal?.proposedDate || b.date || todayIso,
                                  timeSlot: b.rescheduleProposal?.proposedTimeSlot || b.timeSlot || WORKFLOW_TIME_SLOTS[0],
                                  reason: '',
                                });
                              }}
                              style={{ padding: '5px 8px', borderRadius: 8, border: '1px solid #BAE6FD', background: '#E0F2FE', color: '#0369A1', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                            >
                              Reschedule
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setRejectModalBooking(b);
                                setRejectReason('');
                              }}
                              style={{ padding: '5px 8px', borderRadius: 8, border: '1px solid #FECACA', background: '#FEF2F2', color: '#B91C1C', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* VIEW BOOKING DETAILS MODAL */}
      {detailBooking && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15,23,42,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={() => setDetailBooking(null)}>
          <div style={{ width: '100%', maxWidth: 500, background: '#FFFFFF', borderRadius: 18, padding: 20, boxShadow: '0 25px 50px rgba(0,0,0,0.25)' }} onClick={(e) => e.stopPropagation()}>
            <h4 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 800, color: '#0F172A' }}>
              Booking Details • {detailBooking.bookingId}
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 12.5, background: '#F8FAFC', padding: 14, borderRadius: 12, border: '1px solid #E2E8F0' }}>
              <div><strong>Customer:</strong> {detailBooking.customerName}</div>
              <div><strong>Phone:</strong> {detailBooking.customerPhone || '--'}</div>
              <div><strong>Email:</strong> {detailBooking.customerEmail}</div>
              <div><strong>Category:</strong> {detailBooking.trainingCategory}</div>
              <div><strong>Program:</strong> {detailBooking.trainingProgram || detailBooking.activity}</div>
              <div><strong>Training Type:</strong> {detailBooking.trainingType || '--'}</div>
              <div><strong>Date:</strong> {detailBooking.date}</div>
              <div><strong>Slot:</strong> {detailBooking.timeSlot}</div>
              <div><strong>Status:</strong> {detailBooking.bookingStatus}</div>
              <div><strong>Assigned Coach:</strong> {detailBooking.trainerAssigned || 'Unassigned'}</div>
              <div style={{ gridColumn: '1 / -1' }}><strong>Requirements:</strong> {detailBooking.requirements || detailBooking.notes || 'None'}</div>
            </div>
            <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 11, color: '#64748B', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <ShieldAlert size={13} />
                Private user-trainer chat is hidden from Admin.
              </span>
              <button type="button" onClick={() => setDetailBooking(null)} style={{ padding: '7px 16px', borderRadius: 10, border: 'none', background: accentColor, color: '#FFFFFF', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ASSIGN TRAINER MODAL */}
      {assignModalBooking && (
        <div
          data-testid="assign-trainer-modal"
          style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15,23,42,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
          onClick={() => setAssignModalBooking(null)}
        >
          <div style={{ width: '100%', maxWidth: 640, maxHeight: '88vh', background: '#FFFFFF', borderRadius: 20, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 25px 50px rgba(0,0,0,0.3)' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: accentColor, textTransform: 'uppercase' }}>
                {assignModalBooking.trainingCategory} • {assignModalBooking.date} ({assignModalBooking.timeSlot})
              </div>
              <h4 style={{ margin: '3px 0 0', fontSize: 16, fontWeight: 800, color: '#0F172A' }}>
                Assign Available Trainer for {assignModalBooking.customerName}
              </h4>
            </div>

            <div style={{ padding: 18, overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {trainersLoading ? (
                <div style={{ textAlign: 'center', padding: 28, fontSize: 13, color: '#64748B' }}>
                  Checking trainer availability and category match...
                </div>
              ) : availableTrainers.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 28, fontSize: 13, color: '#B91C1C', background: '#FEF2F2', borderRadius: 12 }}>
                  No registered {String(assignModalBooking.trainingCategory || '').toLowerCase().includes('sport') ? 'Sports' : 'Gym'} trainers found. Please add a trainer first in Staff & Trainers.
                </div>
              ) : (
                availableTrainers.map((t) => {
                  const selected = String(selectedTrainerId) === String(t.userId);
                  const disabled = !t.isAvailableForSlot;
                  return (
                    <label
                      key={t.userId}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        padding: 12,
                        borderRadius: 14,
                        border: selected ? `2px solid ${accentColor}` : '1px solid #E2E8F0',
                        background: disabled ? '#F8FAFC' : selected ? '#FFF7ED' : '#FFFFFF',
                        opacity: disabled ? 0.65 : 1,
                        cursor: disabled ? 'not-allowed' : 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                        <input
                          type="radio"
                          name="assignTrainerRadio"
                          disabled={disabled}
                          checked={selected}
                          onChange={() => setSelectedTrainerId(t.userId)}
                          style={{ accentColor }}
                        />
                        <div style={{ width: 46, height: 46, borderRadius: 12, background: accentColor, color: '#FFFFFF', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                          {t.profileImage || t.avatar ? (
                            <img src={t.profileImage || t.avatar} alt={t.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            t.name.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 13.5, fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                            <span>{t.name}</span>
                            <span style={{ fontSize: 11, fontWeight: 700, color: '#F59E0B', display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                              <Star size={11} fill="#F59E0B" /> {t.rating}
                            </span>
                          </div>
                          <div style={{ fontSize: 11.5, color: '#475569' }}>
                            {t.specialization} • {t.experience}
                          </div>
                          <div style={{ fontSize: 11, color: '#64748B', display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 2 }}>
                            <span>Shift: {t.shift || t.availability?.shift}</span>
                            {t.phone && t.phone !== 'N/A' && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                                <Phone size={10} /> {t.phone}
                              </span>
                            )}
                            {t.email && (
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                                <Mail size={10} /> {t.email}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <span
                        style={{
                          padding: '4px 9px',
                          borderRadius: 999,
                          fontSize: 10.5,
                          fontWeight: 800,
                          flexShrink: 0,
                          background: disabled ? '#FEE2E2' : '#DCFCE7',
                          color: disabled ? '#B91C1C' : '#15803D',
                        }}
                      >
                        {disabled ? `Booked (${t.conflictingBookingId || 'Slot'})` : 'Available'}
                      </span>
                    </label>
                  );
                })
              )}
            </div>

            <div style={{ padding: '14px 20px', borderTop: '1px solid #E2E8F0', background: '#F8FAFC', display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                onClick={() => setAssignModalBooking(null)}
                style={{ padding: '8px 16px', borderRadius: 10, border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!selectedTrainerId || busyId === assignModalBooking._id}
                onClick={handleAssignTrainerSubmit}
                data-testid="confirm-assign-trainer-btn"
                style={{
                  padding: '8px 18px',
                  borderRadius: 10,
                  border: 'none',
                  background: accentColor,
                  color: '#FFFFFF',
                  fontSize: 12.5,
                  fontWeight: 800,
                  cursor: !selectedTrainerId ? 'not-allowed' : 'pointer',
                  opacity: !selectedTrainerId ? 0.5 : 1,
                }}
              >
                {busyId === assignModalBooking._id ? 'Assigning...' : 'Assign Trainer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REJECT MODAL */}
      {rejectModalBooking && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15,23,42,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={() => setRejectModalBooking(null)}>
          <div style={{ width: '100%', maxWidth: 420, background: '#FFFFFF', borderRadius: 18, padding: 20 }} onClick={(e) => e.stopPropagation()}>
            <h4 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
              Reject Booking • {rejectModalBooking.bookingId}
            </h4>
            <form onSubmit={handleConfirmReject} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <textarea
                rows={3}
                placeholder="Reason for rejecting this booking request..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                required
                style={{ width: '100%', borderRadius: 10, border: '1px solid #CBD5E1', padding: 10, fontSize: 12.5 }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" onClick={() => setRejectModalBooking(null)} style={{ padding: '7px 14px', borderRadius: 9, border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ padding: '7px 14px', borderRadius: 9, border: 'none', background: '#EF4444', color: '#FFFFFF', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Confirm Reject</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RESCHEDULE MODAL */}
      {rescheduleModalBooking && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15,23,42,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={() => setRescheduleModalBooking(null)}>
          <div style={{ width: '100%', maxWidth: 420, background: '#FFFFFF', borderRadius: 18, padding: 20 }} onClick={(e) => e.stopPropagation()}>
            <h4 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 800, color: '#0F172A' }}>
              Reschedule Booking • {rescheduleModalBooking.bookingId}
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
                placeholder="Reschedule remarks..."
                value={rescheduleForm.reason}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, reason: e.target.value })}
                style={{ width: '100%', borderRadius: 9, border: '1px solid #CBD5E1', padding: 8, fontSize: 12.5 }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" onClick={() => setRescheduleModalBooking(null)} style={{ padding: '7px 14px', borderRadius: 9, border: '1px solid #CBD5E1', background: '#FFFFFF', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ padding: '7px 14px', borderRadius: 9, border: 'none', background: '#0284C7', color: '#FFFFFF', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Save Reschedule</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TIMELINE MODAL */}
      {timelineBooking && (
        <BookingTimelineModal
          booking={timelineBooking}
          onClose={() => setTimelineBooking(null)}
          accentColor={accentColor}
        />
      )}
    </div>
  );
}

