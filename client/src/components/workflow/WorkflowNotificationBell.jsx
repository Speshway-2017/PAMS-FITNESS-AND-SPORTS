import React, { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Bell, CheckCheck, Clock, X, MessageSquare, CalendarCheck, ArrowLeft, Trash2 } from 'lucide-react';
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
  const mobileOverlayRef = useRef(null);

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
    const handleCleared = () => {
      setNotifications([]);
      setUnreadCount(0);
    };
    const handleDeleted = (payload) => {
      const delId = payload?.notificationId;
      if (!delId) return;
      setNotifications((prev) => {
        const next = prev.filter((n) => String(n._id) !== String(delId));
        setUnreadCount(next.filter((n) => !n.isRead).length);
        return next;
      });
    };

    socket.on('notification:new', handleNewNotif);
    socket.on('notificationUpdated', handleNewNotif);
    socket.on('notification:readAll', handleReadAll);
    socket.on('notification:cleared', handleCleared);
    socket.on('notification:deleted', handleDeleted);
    window.addEventListener('pams:realtime_notification', handleNewNotif);
    window.addEventListener('pams:realtime_reconnect_sync', fetchNotifications);

    return () => {
      socket.off('notification:new', handleNewNotif);
      socket.off('notificationUpdated', handleNewNotif);
      socket.off('notification:readAll', handleReadAll);
      socket.off('notification:cleared', handleCleared);
      socket.off('notification:deleted', handleDeleted);
      window.removeEventListener('pams:realtime_notification', handleNewNotif);
      window.removeEventListener('pams:realtime_reconnect_sync', fetchNotifications);
    };
  }, [fetchNotifications]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target) &&
        !(mobileOverlayRef.current && mobileOverlayRef.current.contains(e.target))
      ) {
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
      setOpen(false);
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

  const handleDeleteAll = async () => {
    setNotifications([]);
    setUnreadCount(0);
    try {
      await api.delete('/api/notifications');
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
          data-testid="workflow-notif-dropdown"
          className="hidden md:flex md:flex-col md:absolute md:right-0 md:top-[calc(100%+8px)] md:w-[350px] md:max-w-[92vw] bg-white rounded-2xl border border-slate-200 shadow-[0_20px_45px_rgba(15,23,42,0.16)] z-[9999] overflow-hidden text-left"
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
              {notifications.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    disabled={unreadCount === 0}
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: unreadCount > 0 ? accentColor : '#94A3B8',
                      background: 'transparent',
                      border: 'none',
                      cursor: unreadCount > 0 ? 'pointer' : 'default',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <CheckCheck size={13} />
                    Mark all read
                  </button>
                  <button
                    type="button"
                    aria-label="Delete all notifications"
                    title="Delete all notifications"
                    onClick={handleDeleteAll}
                    style={{
                      background: '#FEF2F2',
                      border: '1px solid #FECACA',
                      color: '#DC2626',
                      cursor: 'pointer',
                      padding: 5,
                      borderRadius: 8,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </>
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

          <div className="flex-1 sm:flex-none" style={{ maxHeight: 360, overflowY: 'auto' }}>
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

      {open && typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={mobileOverlayRef}
            data-testid="workflow-notif-mobile-fullscreen"
            role="dialog"
            aria-modal="true"
            aria-label="Live Notifications"
            className="fixed inset-0 z-[1300] md:hidden bg-[#F8FAFC] text-slate-900 flex flex-col animate-fadeIn"
          >
            {/* Full-Screen Mobile Notification Header */}
            <div className="bg-white border-b border-slate-200 px-3 h-16 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  aria-label="Close notifications"
                  onClick={() => setOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
                >
                  <ArrowLeft size={17} />
                </button>
                <div className="flex items-center gap-1.5 min-w-0">
                  <h2 className="text-[15px] font-extrabold text-slate-900 tracking-tight whitespace-nowrap">
                    Notifications
                  </h2>
                  {unreadCount > 0 && (
                    <span
                      className="px-2 py-0.5 rounded-full text-[11px] font-extrabold text-white shrink-0"
                      style={{ background: accentColor }}
                    >
                      {unreadCount}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  disabled={unreadCount === 0}
                  data-testid="mobile-notif-mark-all-read"
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold border transition-colors ${
                    unreadCount > 0
                      ? 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 cursor-pointer'
                      : 'border-slate-200/70 bg-slate-50 text-slate-400 cursor-default'
                  }`}
                >
                  <CheckCheck size={13} style={{ color: unreadCount > 0 ? accentColor : '#94A3B8' }} />
                  <span>Mark all read</span>
                </button>
                <button
                  type="button"
                  aria-label="Delete all notifications"
                  title="Delete all notifications"
                  onClick={handleDeleteAll}
                  disabled={notifications.length === 0}
                  data-testid="mobile-notif-delete-all"
                  className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                    notifications.length > 0
                      ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600 cursor-pointer'
                      : 'bg-slate-50 border-slate-200/70 text-slate-300 cursor-default'
                  }`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            {/* Full-Screen Scrollable Notifications Body */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 pb-8">
              {loading && notifications.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  Loading notifications...
                </div>
              ) : notifications.length === 0 ? (
                <div className="py-16 text-center bg-white rounded-2xl border border-slate-200/80 px-6">
                  <Bell size={28} className="text-slate-300 mx-auto mb-2.5" />
                  <div className="text-sm font-bold text-slate-700">No notifications yet</div>
                  <div className="text-xs text-slate-400 mt-1">
                    Real-time booking &amp; chat alerts appear here.
                  </div>
                </div>
              ) : (
                notifications.map((n) => (
                  <button
                    key={n._id}
                    type="button"
                    onClick={() => handleMarkRead(n)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                      n.isRead
                        ? 'bg-white border-slate-200/80'
                        : 'bg-[#FFF7ED] border-amber-200/80 shadow-2xs'
                    }`}
                  >
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        background: n.notificationType === 'new_message' ? '#EFF6FF' : '#FEF3C7',
                        color: n.notificationType === 'new_message' ? '#2563EB' : accentColor,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {n.notificationType === 'new_message' ? <MessageSquare size={16} /> : <CalendarCheck size={16} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-bold text-slate-900 leading-snug">{n.title}</span>
                        {!n.isRead && (
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ background: accentColor }}
                          />
                        )}
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed mt-1">
                        {n.description}
                      </p>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-1.5">
                        <Clock size={11} />
                        <span>{formatTime(n.createdAt)}</span>
                        {n.bookingCode && <span>• {n.bookingCode}</span>}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

