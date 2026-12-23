import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Bell, ArrowLeft, ChevronRight, CheckCheck, Trash2 } from 'lucide-react';

const SWIPE_REMOVE_THRESHOLD = 80;

const SwipeableNotificationCard = ({ item, onSelect, onDismiss }) => {
  const [offsetX, setOffsetX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [removing, setRemoving] = useState(false);
  const startRef = useRef({ x: 0, y: 0, active: false, moved: false, lastOffset: 0, source: null });

  const beginSwipe = (clientX, clientY, source) => {
    if (removing || startRef.current.active) return;
    startRef.current = { x: clientX, y: clientY, active: true, moved: false, lastOffset: 0, source };
    setDragging(true);
  };

  const moveSwipe = (clientX, clientY, source) => {
    if (!startRef.current.active || removing || startRef.current.source !== source) return;
    const dx = clientX - startRef.current.x;
    const dy = clientY - startRef.current.y;
    if (!startRef.current.moved && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
      startRef.current.active = false;
      startRef.current.lastOffset = 0;
      setDragging(false);
      setOffsetX(0);
      return;
    }
    if (dx > 4) {
      startRef.current.moved = true;
    }
    const clamped = Math.max(0, dx);
    startRef.current.lastOffset = clamped;
    setOffsetX(clamped);
  };

  const endSwipe = (source) => {
    if (!startRef.current.active || removing || startRef.current.source !== source) return;
    const finalOffset = startRef.current.lastOffset;
    startRef.current.active = false;
    setDragging(false);
    if (finalOffset >= SWIPE_REMOVE_THRESHOLD) {
      setRemoving(true);
      setOffsetX(420);
      setTimeout(() => {
        onDismiss(item.id);
      }, 180);
    } else {
      startRef.current.lastOffset = 0;
      setOffsetX(0);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl">
      {/* Subtle Remove Backdrop Revealed on Right Swipe */}
      <div
        className={`absolute inset-0 bg-rose-50 border border-rose-200/80 rounded-2xl flex items-center px-4 text-rose-600 text-xs font-extrabold gap-1.5 transition-opacity ${
          offsetX > 10 ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <Trash2 size={14} />
        <span>Remove</span>
      </div>

      <button
        type="button"
        onPointerDown={(e) => {
          try { e.currentTarget.setPointerCapture?.(e.pointerId); } catch {}
          beginSwipe(e.clientX, e.clientY, 'pointer');
        }}
        onPointerMove={(e) => moveSwipe(e.clientX, e.clientY, 'pointer')}
        onPointerUp={() => endSwipe('pointer')}
        onPointerCancel={() => endSwipe('pointer')}
        onTouchStart={(e) => {
          if (e.touches[0]) beginSwipe(e.touches[0].clientX, e.touches[0].clientY, 'touch');
        }}
        onTouchMove={(e) => {
          if (e.touches[0]) moveSwipe(e.touches[0].clientX, e.touches[0].clientY, 'touch');
        }}
        onTouchEnd={() => endSwipe('touch')}
        onTouchCancel={() => endSwipe('touch')}
        onClick={() => {
          if (startRef.current.moved || removing) {
            startRef.current.moved = false;
            return;
          }
          onSelect(item);
        }}
        style={{
          transform: `translateX(${offsetX}px)`,
          opacity: removing ? 0 : Math.max(0.35, 1 - offsetX / 260),
          transition: dragging ? 'none' : 'transform 180ms ease-out, opacity 180ms ease-out',
          touchAction: 'pan-y',
        }}
        className="relative w-full text-left bg-white rounded-2xl border border-slate-200/85 p-4 shadow-xs hover:bg-slate-50 cursor-pointer flex items-center justify-between gap-3 select-none"
      >
        <div className="min-w-0">
          <div className="text-sm font-extrabold text-slate-900 leading-snug">
            {item.title}
          </div>
          {item.desc && (
            <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              {item.desc}
            </div>
          )}
        </div>
        <ChevronRight size={16} className="text-slate-300 shrink-0" />
      </button>
    </div>
  );
};

/**
 * Mobile-only header notification bell (hidden at md+ desktop widths) with a full-screen notifications sheet.
 */
const MobileHeaderBell = ({
  isSportsMode = false,
  notifications = [],
  emptyText = 'No new notifications',
  onSelectNotification,
  wrapperClassName = 'relative md:hidden',
}) => {
  const [open, setOpen] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [dismissedIds, setDismissedIds] = useState([]);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const visibleNotifications = useMemo(
    () => notifications.filter((item) => !dismissedIds.includes(item.id)),
    [notifications, dismissedIds]
  );

  const hasUnread = visibleNotifications.length > 0 && !cleared;

  const fullScreenOverlay = open && typeof document !== 'undefined'
    ? createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Notifications"
          className="fixed inset-0 z-[1200] md:hidden bg-[#F8FAFC] text-slate-900 flex flex-col animate-fadeIn"
        >
          {/* Top Full-Screen Notification Header */}
          <div className="bg-white border-b border-slate-200 px-4 h-16 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                aria-label="Close notifications"
                onClick={() => setOpen(false)}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              >
                <ArrowLeft size={18} />
              </button>
              <div className="flex items-center gap-2 min-w-0">
                <h2 className="text-base font-extrabold text-slate-900 tracking-tight truncate">
                  Notifications
                </h2>
                {hasUnread && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                      isSportsMode
                        ? 'bg-emerald-100 text-[#059669]'
                        : 'bg-amber-100 text-[#D97706]'
                    }`}
                  >
                    {visibleNotifications.length}
                  </span>
                )}
              </div>
            </div>

            {visibleNotifications.length > 0 && (
              <div className="flex items-center gap-2 shrink-0">
                {hasUnread && (
                  <button
                    type="button"
                    onClick={() => setCleared(true)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                      isSportsMode
                        ? 'bg-emerald-50 border-emerald-200 text-[#059669] hover:bg-emerald-100'
                        : 'bg-amber-50 border-amber-200 text-[#D97706] hover:bg-amber-100'
                    }`}
                  >
                    <CheckCheck size={14} />
                    <span>Mark read</span>
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Delete all notifications"
                  title="Delete all notifications"
                  onClick={() => {
                    setDismissedIds(notifications.map((n) => n.id));
                    setCleared(true);
                  }}
                  className="w-9 h-9 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200/80 text-rose-600 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            )}
          </div>

          {/* Full-Screen Notification List Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
            {visibleNotifications.length === 0 ? (
              <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center px-6 space-y-3">
                <div
                  className={`w-14 h-14 rounded-2xl border flex items-center justify-center ${
                    isSportsMode
                      ? 'bg-emerald-50 border-emerald-100 text-emerald-600'
                      : 'bg-amber-50 border-amber-100 text-[#D97706]'
                  }`}
                >
                  <Bell size={24} />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-slate-900">All Caught Up</div>
                  <p className="text-xs text-slate-500 mt-1">{emptyText}</p>
                </div>
              </div>
            ) : (
              visibleNotifications.map((item) => (
                <SwipeableNotificationCard
                  key={item.id}
                  item={item}
                  onDismiss={(id) => setDismissedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))}
                  onSelect={(selected) => {
                    setCleared(true);
                    setOpen(false);
                    if (onSelectNotification) onSelectNotification(selected);
                  }}
                />
              ))
            )}
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <div className={wrapperClassName}>
      <button
        type="button"
        aria-label="Notifications"
        onClick={() => setOpen((prev) => !prev)}
        className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer relative ${
          isSportsMode
            ? 'bg-emerald-50/80 border-emerald-200/80 text-emerald-700 hover:bg-emerald-100/70'
            : 'bg-amber-50/80 border-amber-200/80 text-[#D97706] hover:bg-amber-100/70'
        }`}
      >
        <Bell size={17} />
        {hasUnread && (
          <span
            className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ring-2 ring-white ${
              isSportsMode ? 'bg-emerald-500' : 'bg-[#F59E0B]'
            }`}
          />
        )}
      </button>
      {fullScreenOverlay}
    </div>
  );
};

export default MobileHeaderBell;
