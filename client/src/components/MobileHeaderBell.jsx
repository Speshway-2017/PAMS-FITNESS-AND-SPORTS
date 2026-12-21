import React, { useState, useRef, useEffect } from 'react';
import { Bell } from 'lucide-react';

/**
 * Mobile-only header notification bell (hidden at md+ desktop widths) shared across Navbar & CustomerDashboard.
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
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('touchstart', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [open]);

  const hasUnread = notifications.length > 0 && !cleared;

  return (
    <div ref={containerRef} className={wrapperClassName}>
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

      {open && (
        <div className="absolute right-0 top-11 w-72 max-w-[calc(100vw-2rem)] bg-white rounded-2xl border border-slate-200 shadow-xl z-[1050] overflow-hidden text-left">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
              Notifications
            </span>
            {hasUnread && (
              <button
                type="button"
                onClick={() => setCleared(true)}
                className={`text-[11px] font-bold cursor-pointer ${
                  isSportsMode
                    ? 'text-emerald-600 hover:text-emerald-700'
                    : 'text-[#D97706] hover:text-[#B45309]'
                }`}
              >
                Mark read
              </button>
            )}
          </div>
          <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs font-medium text-slate-500">
                {emptyText}
              </div>
            ) : (
              notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setCleared(true);
                    setOpen(false);
                    if (onSelectNotification) onSelectNotification(item);
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer space-y-0.5"
                >
                  <div className="text-xs font-bold text-slate-900">{item.title}</div>
                  {item.desc && (
                    <div className="text-[11px] text-slate-500 truncate">{item.desc}</div>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MobileHeaderBell;
