import React from 'react';
import { X, Clock, CheckCircle2, Calendar, UserCheck } from 'lucide-react';
import { getStatusStyle } from './bookingStatusConfig';

export default function BookingTimelineModal({ booking, onClose, accentColor = '#F97316' }) {
  if (!booking) return null;
  const history = Array.isArray(booking.history) ? booking.history : [];
  const currentStyle = getStatusStyle(booking.bookingStatus || booking.status);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 560,
          maxHeight: '88vh',
          background: '#FFFFFF',
          borderRadius: 20,
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.28)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#F8FAFC',
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
              Booking Status Timeline • {booking.bookingId}
            </div>
            <h3 style={{ margin: '2px 0 0', fontSize: 16, fontWeight: 800, color: '#0F172A' }}>
              {booking.trainingProgram || booking.activity}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: '1px solid #E2E8F0',
              background: '#FFFFFF',
              borderRadius: 10,
              width: 32,
              height: 32,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#475569',
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '14px 20px', background: '#FFFFFF', borderBottom: '1px solid #F1F5F9' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 12, color: '#334155', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Calendar size={14} color={accentColor} />
                <strong>{booking.date}</strong> ({booking.timeSlot})
              </span>
              {booking.trainerAssigned && booking.trainerAssigned !== 'None' && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <UserCheck size={14} color="#10B981" />
                  Coach: <strong>{booking.trainerAssigned}</strong>
                </span>
              )}
            </div>
            <span
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                fontSize: 11,
                fontWeight: 800,
                background: currentStyle.badgeBg,
                color: currentStyle.badgeText,
                border: `1px solid ${currentStyle.badgeBorder}`,
              }}
            >
              {booking.bookingStatus || booking.status}
            </span>
          </div>
        </div>

        <div style={{ padding: '18px 22px', overflowY: 'auto', flex: 1 }}>
          {history.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 28, color: '#64748B', fontSize: 13 }}>
              Created at {booking.createdAt ? new Date(booking.createdAt).toLocaleString() : 'just now'}.
            </div>
          ) : (
            <div style={{ position: 'relative', paddingLeft: 24 }}>
              <div
                style={{
                  position: 'absolute',
                  left: 7,
                  top: 6,
                  bottom: 6,
                  width: 2,
                  background: '#E2E8F0',
                }}
              />
              {history.map((h, idx) => {
                const st = getStatusStyle(h.newStatus);
                return (
                  <div key={h._id || idx} style={{ position: 'relative', marginBottom: idx === history.length - 1 ? 0 : 18 }}>
                    <div
                      style={{
                        position: 'absolute',
                        left: -24,
                        top: 2,
                        width: 16,
                        height: 16,
                        borderRadius: 999,
                        background: st.dotColor,
                        border: '3px solid #FFFFFF',
                        boxShadow: '0 0 0 1px #E2E8F0',
                      }}
                    />
                    <div
                      style={{
                        background: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        borderRadius: 12,
                        padding: '10px 12px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 12.5, fontWeight: 800, color: '#0F172A', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <CheckCircle2 size={14} color={st.dotColor} />
                          {h.newStatus}
                        </span>
                        <span style={{ fontSize: 11, color: '#64748B', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Clock size={11} />
                          {h.createdAt ? new Date(h.createdAt).toLocaleString() : ''}
                        </span>
                      </div>
                      {h.remarks && (
                        <p style={{ margin: '5px 0 3px', fontSize: 12, color: '#475569', lineHeight: 1.4 }}>
                          {h.remarks}
                        </p>
                      )}
                      <div style={{ fontSize: 10.5, color: '#94A3B8' }}>
                        Updated by: <strong>{h.updatedByName || 'System'}</strong> ({h.updatedByRole || 'system'})
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

