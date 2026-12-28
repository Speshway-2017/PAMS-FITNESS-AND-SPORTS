import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Bell, CheckCheck, Clock, X, MessageSquare, CalendarCheck } from 'lucide-react';
import api from '../../lib/api';
import { getSocket } from '../../services/socket';

/**
 * Real-time DB-backed Notification Bell shared across User, Admin, Gym Trainer & Sports Trainer portals.
 */
export default function WorkflowNotificationBell({
  accentColor = '#F97316',
  onNotificationSelect = null,
  compact = false,
  darkTrigger = false,
}) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef(null);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/notifications');
      if (res.data?.success) {
        const list = res.data.data || [];
        setNotifications(list);
        setUnreadCount(typeof res.data.unreadCount === 'number' ? res.data.unreadCount : list.filter((n) => !n.isRead).length);
      }
    } catch (err) {
      // Ignore silent background polling failure when unauthenticated
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();

    const socket = getSocket();
    const handleNewNotif = (payload) => {
      const incoming = payload?.notification || payload;
      if (incoming && incoming._id) {
        setNotifications((prev) => {
          if (prev.some((n) => n._id === incoming._id)) return prev;
          return [incoming, ...prev];
        });
        setUnreadCount((c) => c + 1);
      } else {
        fetchNotifications();
      }
    };
    const handleReadAll = () => {
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    };

    socket.on('notification:new', handleNewNotif);
    socket.on('notificationUpdated', handleNewNotif);
    socket.on('notification:readAll', handleReadAll);
    window.addEventListener('pams:realtime_notification', handleNewNotif);

    return () => {
      socket.off('notification:new', handleNewNotif);
      socket.off('notificationUpdated', handleNewNotif);
      socket.off('notification:readAll', handleReadAll);
      window.removeEventListener('pams:realtime_notification', handleNewNotif);
    };
  }, [fetchNotifications]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const handleMarkRead = async (notif) => {
    if (!notif?._id) return;
    if (!notif.isRead) {
      setNotifications((prev) => prev.map((n) => (n._id === notif._id ? { ...n, isRead: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
      try {
        await api.put(`/api/notifications/${notif._id}/read`);
      } catch (e) {}
    }
    if (typeof onNotificationSelect === 'function') {
      onNotificationSelect(notif);
    }
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    try {
      await api.put('/api/notifications/read-all');
    } catch (e) {}
  };

  const formatTime = (iso) => {
    if (!iso) return 'Just now';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return 'Just now';
    return d.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) fetchNotifications();
        }}
        title="Notifications"
        aria-label="Workflow Notifications"
        style={{
          position: 'relative',
          width: compact ? 36 : 40,
          height: compact ? 36 : 40,
          borderRadius: 12,
          border: darkTrigger ? '1px solid rgba(255,255,255,0.16)' : '1px solid #E2E8F0',
          background: darkTrigger ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
          color: darkTrigger ? '#FFFFFF' : '#334155',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
        }}
      >
        <Bell size={compact ? 17 : 18} />
        {unreadCount > 0 && (
          <span
            data-testid="workflow-notif-badge"
            style={{
              position: 'absolute',
              top: -5,
              right: -5,
              minWidth: 18,
              height: 18,
              padding: '0 5px',
              borderRadius: 999,
              background: accentColor,
              color: '#FFFFFF',
              fontSize: 10,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
            }}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 'calc(100% + 8px)',
            width: 350,
            maxWidth: '92vw',
            background: '#FFFFFF',
            borderRadius: 16,
            border: '1px solid #E2E8F0',
            boxShadow: '0 20px 45px rgba(15, 23, 42, 0.16)',
            zIndex: 9999,
            overflow: 'hidden',
            textAlign: 'left',
          }}
        >
          <div
            style={{
              padding: '12px 14px',
              borderBottom: '1px solid #F1F5F9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#F8FAFC',
            }}
          >
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#0F172A' }}>
                Live Notifications
              </div>
              <div style={{ fontSize: 11, color: '#64748B' }}>
                {unreadCount} unread alert{unreadCount === 1 ? '' : 's'}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: accentColor,
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <CheckCheck size={13} />
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#64748B',
                  cursor: 'pointer',
                  padding: 4,
                }}
              >
                <X size={15} />
              </button>
            </div>
          </div>

          <div style={{ maxHeight: 360, overflowY: 'auto' }}>
            {loading && notifications.length === 0 ? (
              <div style={{ padding: 28, textAlign: 'center', fontSize: 12, color: '#64748B' }}>
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div style={{ padding: 30, textAlign: 'center' }}>
                <Bell size={24} style={{ color: '#CBD5E1', margin: '0 auto 8px' }} />
                <div style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>No notifications yet</div>
                <div style={{ fontSize: 11, color: '#94A3B8', marginTop: 2 }}>
                  Real-time booking & chat alerts appear here.
                </div>
              </div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n._id}
                  type="button"
                  onClick={() => handleMarkRead(n)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '11px 14px',
                    border: 'none',
                    borderBottom: '1px solid #F1F5F9',
                    background: n.isRead ? '#FFFFFF' : '#FFF7ED',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      background: n.notificationType === 'new_message' ? '#EFF6FF' : '#FEF3C7',
                      color: n.notificationType === 'new_message' ? '#2563EB' : accentColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: 2,
                    }}
                  >
                    {n.notificationType === 'new_message' ? <MessageSquare size={14} /> : <CalendarCheck size={14} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#0F172A' }}>{n.title}</span>
                      {!n.isRead && (
                        <span
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: 999,
                            background: accentColor,
                            flexShrink: 0,
                          }}
                        />
                      )}
                    </div>
                    <p style={{ margin: '3px 0 4px', fontSize: 11.5, color: '#475569', lineHeight: 1.4 }}>
                      {n.description}
                    </p>
                    <div style={{ fontSize: 10, color: '#94A3B8', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={10} />
                      <span>{formatTime(n.createdAt)}</span>
                      {n.bookingCode && <span>• {n.bookingCode}</span>}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

