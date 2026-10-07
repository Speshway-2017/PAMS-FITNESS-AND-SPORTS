import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Calendar({
  mode = "single",
  selected = new Date(),
  onSelect,
  className,
  ...props
}) {
  const [currentDate, setCurrentDate] = useState(selected || new Date());
  const [selectedDate, setSelectedDate] = useState(selected || new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const daysOfWeek = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  // Days calculation
  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleDayClick = (day) => {
    const newSelected = new Date(year, month, day);
    setSelectedDate(newSelected);
    if (onSelect) onSelect(newSelected);
  };

  const isSelected = (day) => {
    return (
      selectedDate &&
      selectedDate.getDate() === day &&
      selectedDate.getMonth() === month &&
      selectedDate.getFullYear() === year
    );
  };

  const isToday = (day) => {
    const today = new Date();
    return (
      today.getDate() === day &&
      today.getMonth() === month &&
      today.getFullYear() === year
    );
  };

  return (
    <div
      className={cn(
        "p-4 bg-white border border-[#E2E8F0] rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.04)] w-full max-w-[280px]",
        className
      )}
      {...props}
    >
      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-3 px-1">
        <span className="text-xs font-bold text-[#0F172A] tracking-wide">
          {monthNames[month]} {year}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="w-6 h-6 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors pointer-events-auto"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            className="w-6 h-6 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors pointer-events-auto"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
        {daysOfWeek.map((d, i) => (
          <span key={i} className="text-[10px] font-bold text-[#94A3B8] uppercase">
            {d}
          </span>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {/* Empty padding days */}
        {Array.from({ length: firstDayIndex }).map((_, i) => (
          <div key={`empty-${i}`} className="w-7 h-7" />
        ))}

        {/* Days of month */}
        {Array.from({ length: totalDaysInMonth }).map((_, i) => {
          const day = i + 1;
          const active = isSelected(day);
          const today = isToday(day);

          return (
            <button
              key={day}
              type="button"
              onClick={() => handleDayClick(day)}
              className={cn(
                "w-7 h-7 rounded-lg text-[11px] font-semibold flex items-center justify-center transition-all cursor-pointer pointer-events-auto relative",
                active
                  ? "bg-[#FF3278] text-white font-extrabold shadow-[0_2px_8px_rgba(255,50,120,0.35)]"
                  : today
                  ? "border border-[#FF3278]/40 text-[#FF3278] bg-[#FFF0F5]"
                  : "text-[#334155] hover:bg-slate-100 hover:text-[#0F172A]"
              )}
            >
              {day}
              {/* Event indicator dot */}
              {[4, 11, 18, 25].includes(day) && !active && (
                <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-[#FF3278]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default Calendar;
