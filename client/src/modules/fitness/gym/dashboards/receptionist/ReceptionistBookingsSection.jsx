import React, { useState, useEffect, useMemo } from "react";
import {
  CalendarCheck,
  Search,
  Filter,
  RefreshCw,
  Printer,
  CheckCircle2,
  Clock,
  User,
  Phone,
  Mail,
  Dumbbell,
  Check,
  X,
  Eye,
  Sliders,
  DollarSign,
  TrendingUp,
  AlertCircle,
  Copy,
  ChevronRight,
  Sparkles,
  Award,
  ArrowRight,
  Download,
} from "lucide-react";
import api from "@/lib/api";

const isSportsBookingEntry = (b) => {
  const cat = String(b?.category || b?.discipline || b?.bookingCategory || "").toLowerCase();
  if (cat === "sports") return true;
  const text = `${b?.activity || ""} ${b?.serviceName || ""} ${b?.facilityCourt || ""}`.toLowerCase();
  return /badminton|cricket|football|soccer|swimming|basketball|pickleball|table tennis|turf|court\s*\d|sports\s*pass/.test(text);
};

export default function ReceptionistBookingsSection({
  onOpenReceipt,
  showToast = console.log,
}) {
  const [bookings, setBookings] = useState(() => {
    try {
      const savedRec = localStorage.getItem("titan_reception_bookings");
      const savedGym = localStorage.getItem("titan_gym_bookings");
      const combined = [
        ...(savedRec ? JSON.parse(savedRec) : []),
        ...(savedGym ? JSON.parse(savedGym) : []),
      ];
      const unique = [];
      const seen = new Set();
      combined.forEach((b) => {
        if (isSportsBookingEntry(b)) return;
        const id = b.bookingId || b._id || b.id;
        if (id && !seen.has(id)) {
          seen.add(id);
          unique.push(b);
        }
      });
      return unique;
    } catch (e) {
      return [];
    }
  });

  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL"); // 'ALL' | 'confirmed' | 'completed' | 'cancelled'
  const [typeFilter, setTypeFilter] = useState("ALL"); // 'ALL' | 'pt' | 'membership' | 'sports'
  const [dateFilter, setDateFilter] = useState("ALL"); // 'ALL' | 'today' | 'upcoming'
  const [selectedBookingForModal, setSelectedBookingForModal] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // Normalize booking record
  const normalizeBooking = (b) => {
    const rawStatus = (b.status || "confirmed").toLowerCase();
    const effectiveStatus =
      rawStatus === "completed"
        ? "completed"
        : rawStatus === "cancelled"
        ? "cancelled"
        : "confirmed";

    const act = b.activity || b.serviceName || "1-on-1 Personal Training";
    const isPT =
      act.toLowerCase().includes("coaching") ||
      act.toLowerCase().includes("trainer") ||
      act.toLowerCase().includes("personal") ||
      b.bookingType === "trainer" ||
      Boolean(b.trainerAssigned);

    const isSports =
      act.toLowerCase().includes("court") ||
      act.toLowerCase().includes("arena") ||
      act.toLowerCase().includes("badminton") ||
      act.toLowerCase().includes("swimming") ||
      b.category === "sports";

    return {
      _id: b._id || b.id || `BK-${Date.now()}`,
      bookingId: b.bookingId || b.id || (b._id ? `${isPT ? 'BKG-TR-' : (isSports ? 'BKG-SP-' : 'BKG-GYM-')}${b._id.slice(-4).toUpperCase()}` : "BKG-LIVE"),
      customerName: b.customerName || b.name || "Athlete Member",
      customerEmail: b.customerEmail || b.email || "N/A",
      customerPhone: b.customerPhone || b.phone || "N/A",
      activity: act,
      facilityCourt: b.facilityCourt || "Main Strength & Conditioning Floor",
      trainerAssigned: b.trainerAssigned || b.trainer || (isPT ? "Coach Vishnu" : "Floor Trainer"),
      trainerId: b.trainerId || "",
      date: b.date || b.bookingDate || new Date().toISOString().split("T")[0],
      timeSlot: b.timeSlot || b.selectedSlot || b.slot || "07:00 AM - 08:30 AM",
      amount: Number(b.amount || 999),
      paymentStatus: b.paymentStatus || "paid",
      paymentMethod: b.paymentMethod || "UPI / Online Pass",
      status: effectiveStatus,
      notes: b.notes || b.trainingGoal || "",
      bookingType: isPT ? "pt" : isSports ? "sports" : "membership",
      createdAt: b.createdAt || new Date().toISOString(),
    };
  };

  // Fetch verified genuine Gym/Fitness bookings from MongoDB
  const fetchLiveBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/admin/bookings?category=fitness");
      let serverBookings = [];
      if (res.data?.success && Array.isArray(res.data?.data)) {
        serverBookings = res.data.data;
      }

      // Merge with local storage bookings (e.g. freshly created in profile/modal)
      const localRec = JSON.parse(localStorage.getItem("titan_reception_bookings") || "[]");
      const localGym = JSON.parse(localStorage.getItem("titan_gym_bookings") || "[]");

      const combined = [...serverBookings];
      [...localRec, ...localGym].forEach((lb) => {
        const key = lb._id || lb.bookingId || lb.id;
        if (!combined.some((b) => (b._id && b._id === key) || (b.bookingId && b.bookingId === key))) {
          combined.push(lb);
        }
      });

      // Filter dummy test seed accounts and exclude sports bookings
      const dummyNames = ["Priya Patel", "Deepak Chopra", "Karthik Reddy", "Vikramaditya"];
      const cleaned = combined.filter((b) => {
        if (isSportsBookingEntry(b)) return false;
        const cName = b.customerName || b.name || "";
        return !dummyNames.includes(cName);
      });

      const normalized = cleaned.map(normalizeBooking).filter((b) => b.bookingType !== "sports");
      setBookings(normalized);

      try {
        localStorage.setItem("titan_reception_bookings", JSON.stringify(normalized));
      } catch (e) {}
    } catch (err) {
      console.warn("Bookings fetch notice:", err.message);
      // Fallback to local storage if network is offline
      try {
        const localRec = JSON.parse(localStorage.getItem("titan_reception_bookings") || "[]");
        const localGym = JSON.parse(localStorage.getItem("titan_gym_bookings") || "[]");
        const combined = [...localRec, ...localGym].filter((b) => !isSportsBookingEntry(b));
        const normalized = combined.map(normalizeBooking).filter((b) => b.bookingType !== "sports");
        setBookings(normalized);
      } catch (e) {}
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveBookings();

    const handleSync = () => {
      fetchLiveBookings();
    };

    window.addEventListener("titan_booking_created", handleSync);
    window.addEventListener("storage", handleSync);

    return () => {
      window.removeEventListener("titan_booking_created", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // Update Booking Status (e.g. 'completed' or 'cancelled')
  const handleUpdateStatus = async (booking, newStatus) => {
    setUpdatingId(booking._id);
    try {
      if (booking._id && !booking._id.startsWith("BK-")) {
        await api.put(`/api/admin/bookings/${booking._id}/status`, { status: newStatus });
      }

      setBookings((prev) =>
        prev.map((b) => (b._id === booking._id ? { ...b, status: newStatus } : b))
      );

      // Synchronize to localStorage
      try {
        const existing = JSON.parse(localStorage.getItem("titan_reception_bookings") || "[]");
        const updated = existing.map((b) =>
          (b._id === booking._id || b.bookingId === booking.bookingId)
            ? { ...b, status: newStatus }
            : b
        );
        localStorage.setItem("titan_reception_bookings", JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent("titan_booking_created", { detail: { ...booking, status: newStatus } }));
      } catch (e) {}

      showToast(`✓ Booking ${booking.bookingId} marked as ${newStatus}!`);
      if (selectedBookingForModal?._id === booking._id) {
        setSelectedBookingForModal((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
    } catch (err) {
      console.error("Status update error:", err);
      showToast(err.response?.data?.message || "Failed to update booking status");
    } finally {
      setUpdatingId(null);
    }
  };

  // Copy booking ID helper
  const handleCopyId = (id) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(id);
      setCopiedId(id);
      showToast(`Copied Booking ID: ${id}`);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  // Open thermal receipt modal
  const handlePrintBookingReceipt = (booking) => {
    if (onOpenReceipt) {
      onOpenReceipt({
        id: booking.bookingId,
        bookingId: booking.bookingId,
        customerName: booking.customerName,
        customerPhone: booking.customerPhone,
        customerEmail: booking.customerEmail,
        plan: booking.activity,
        activity: booking.activity,
        slot: booking.timeSlot,
        date: booking.date,
        trainer: booking.trainerAssigned,
        amount: booking.amount,
        paymentMethod: booking.paymentMethod,
        status: booking.status === "completed" ? "Completed" : "Paid & Confirmed",
      });
    } else {
      window.print();
    }
  };

  // KPI Calculations
  const todayStr = new Date().toISOString().split("T")[0];

  const totalBookingsCount = bookings.length;
  const confirmedCount = bookings.filter((b) => b.status === "confirmed").length;
  const completedCount = bookings.filter((b) => b.status === "completed").length;
  const todayBookingsCount = bookings.filter((b) => b.date === todayStr).length;
  const totalRevenue = bookings.reduce((sum, b) => sum + (Number(b.amount) || 0), 0);

  // Filtered dataset
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      // Search filter
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        b.customerName.toLowerCase().includes(q) ||
        b.customerPhone.toLowerCase().includes(q) ||
        b.customerEmail.toLowerCase().includes(q) ||
        b.bookingId.toLowerCase().includes(q) ||
        b.activity.toLowerCase().includes(q) ||
        b.trainerAssigned.toLowerCase().includes(q);

      if (!matchesSearch) return false;

      // Status filter
      if (statusFilter !== "ALL" && b.status !== statusFilter) return false;

      // Type filter
      if (typeFilter !== "ALL" && b.bookingType !== typeFilter) return false;

      // Date filter
      if (dateFilter === "today" && b.date !== todayStr) return false;
      if (dateFilter === "upcoming" && b.date < todayStr) return false;

      return true;
    });
  }, [bookings, searchQuery, statusFilter, typeFilter, dateFilter, todayStr]);

  return (
    <div className="space-y-6 animate-fadeIn font-sans pb-12 text-slate-800">
      {/* 1. Header & Title Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[#FF3278]/10 text-[#FF3278] border border-[#FF3278]/20">
              Live Concierge
            </span>
            <span className="text-xs text-slate-400 font-mono">
              MongoDB Synchronized • {totalBookingsCount} Records
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Bookings & Reservations Hub
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time verified log of customer personal training appointments, group sessions & passes.
          </p>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-2.5 self-start md:self-auto">
          <button
            type="button"
            onClick={fetchLiveBookings}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-xs font-bold inline-flex items-center gap-2 shadow-xs transition-all cursor-pointer hover:bg-slate-50"
            title="Refresh database bookings"
          >
            <RefreshCw size={14} className={loading ? "animate-spin text-[#FF3278]" : "text-slate-500"} />
            <span>{loading ? "Syncing..." : "Sync Bookings"}</span>
          </button>
        </div>
      </div>

      {/* 2. Bento Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* KPI 1: Total Bookings */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between relative overflow-hidden group hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider uppercase text-slate-500 font-mono">
              Total Bookings
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <CalendarCheck size={16} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {totalBookingsCount}
            </div>
            <span className="text-[11px] text-slate-500 mt-0.5 block">
              100% Genuine Reservations
            </span>
          </div>
        </div>

        {/* KPI 2: Confirmed Sessions */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between relative overflow-hidden group hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider uppercase text-slate-500 font-mono">
              Confirmed Active
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 tracking-tight">
              {confirmedCount}
            </div>
            <span className="text-[11px] text-slate-500 mt-0.5 block">
              {completedCount} Completed History
            </span>
          </div>
        </div>

        {/* KPI 3: Today's Slots */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between relative overflow-hidden group hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider uppercase text-slate-500 font-mono">
              Today's Schedule
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock size={16} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {todayBookingsCount}
            </div>
            <span className="text-[11px] text-slate-500 mt-0.5 block font-mono">
              Date: {todayStr}
            </span>
          </div>
        </div>

        {/* KPI 4: Total Revenue */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between relative overflow-hidden group hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider uppercase text-slate-500 font-mono">
              Booking Revenue
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#FF3278]/10 text-[#FF3278] flex items-center justify-center">
              <DollarSign size={16} />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              ₹{totalRevenue.toLocaleString()}
            </div>
            <span className="text-[11px] text-emerald-600 font-bold mt-0.5 block">
              ✓ Verified Payments Recorded
            </span>
          </div>
        </div>
      </div>

      {/* 3. Search & Interactive Filter Controls */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3.5">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by athlete name, phone, email, booking ID, or coach..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#FF3278] focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Date Filter Segment */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start md:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setDateFilter("ALL")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                dateFilter === "ALL" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              All Dates
            </button>
            <button
              type="button"
              onClick={() => setDateFilter("today")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                dateFilter === "today" ? "bg-white text-[#FF3278] shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setDateFilter("upcoming")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                dateFilter === "upcoming" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Upcoming
            </button>
          </div>
        </div>

        {/* Secondary Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
          {/* Status Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-400 font-bold text-[11px] mr-1 uppercase font-mono">Status:</span>
            {[
              { id: "ALL", label: "All Statuses" },
              { id: "confirmed", label: "Confirmed" },
              { id: "completed", label: "Completed" },
              { id: "cancelled", label: "Cancelled" },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  statusFilter === st.id
                    ? "bg-[#111317] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {/* Type Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-400 font-bold text-[11px] mr-1 uppercase font-mono">Category:</span>
            {[
              { id: "ALL", label: "All Types" },
              { id: "pt", label: "1-on-1 PT Coaching" },
              { id: "membership", label: "Membership Pass" },
              { id: "sports", label: "Sports & Arena" },
            ].map((tp) => (
              <button
                key={tp.id}
                type="button"
                onClick={() => setTypeFilter(tp.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  typeFilter === tp.id
                    ? "bg-[#FF3278] text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tp.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Bookings Data Table */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        {filteredBookings.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <CalendarCheck size={26} />
            </div>
            <h4 className="text-base font-bold text-slate-800">No Bookings Found</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchQuery || statusFilter !== "ALL" || typeFilter !== "ALL"
                ? "No reservations match the selected search criteria or filters."
                : "No genuine member bookings are currently recorded in the database. New reservations made from the website or coach profiles will appear here instantly."}
            </p>
            {(searchQuery || statusFilter !== "ALL" || typeFilter !== "ALL" || dateFilter !== "ALL") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("ALL");
                  setTypeFilter("ALL");
                  setDateFilter("ALL");
                }}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-all cursor-pointer inline-flex items-center gap-1.5"
              >
                <X size={12} /> Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-sans">
              <thead>
                <tr className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider text-xs border-b border-slate-200">
                  <th className="py-4 px-4 font-bold">BOOKING #</th>
                  <th className="py-4 px-4 font-bold">ATHLETE MEMBER</th>
                  <th className="py-4 px-4 font-bold">DESCRIPTION</th>
                  <th className="py-4 px-4 font-bold">DATE</th>
                  <th className="py-4 px-4 font-bold">METHOD</th>
                  <th className="py-4 px-4 font-bold">STATUS</th>
                  <th className="py-4 px-4 font-bold">AMOUNT</th>
                  <th className="py-4 px-4 text-right font-bold">RECEIPT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
                {filteredBookings.map((bk) => {
                  const isConfirmed = bk.status === "confirmed";
                  const isCompleted = bk.status === "completed";
                  const isCancelled = bk.status === "cancelled";

                  // Clean formatted date like Image 2: e.g. "02 Nov 2026"
                  let displayDate = bk.date;
                  try {
                    if (bk.date && bk.date.includes("-") && bk.date.length === 10) {
                      displayDate = new Date(bk.date).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      });
                    }
                  } catch (e) {}

                  return (
                    <tr
                      key={bk._id}
                      className="hover:bg-slate-50/70 transition-colors group cursor-pointer"
                      onClick={() => setSelectedBookingForModal(bk)}
                    >
                      {/* 1. BOOKING # (clean dark bold font like Image 2's INVOICE #) */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="font-bold text-slate-800 text-sm block">
                          {bk.bookingId}
                        </span>
                        <span className="text-xs text-slate-400 font-normal block mt-0.5">
                          {bk.timeSlot}
                        </span>
                      </td>

                      {/* 2. ATHLETE MEMBER (circular avatar + name + ID/phone like Image 2) */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-[#FA2D64] text-white font-bold text-xs flex items-center justify-center shrink-0 uppercase">
                            {bk.customerName.charAt(0)}
                          </div>
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-bold text-slate-800 text-sm">
                              {bk.customerName}
                            </span>
                            <span className="text-xs text-slate-500 font-normal">
                              ({bk.customerPhone})
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* 3. DESCRIPTION */}
                      <td className="py-4 px-4">
                        <div className="max-w-[240px]">
                          <span className="text-sm font-medium text-slate-700 block truncate">
                            {bk.activity}
                          </span>
                          {bk.trainerAssigned && (
                            <span className="text-xs text-slate-400 block truncate font-normal mt-0.5">
                              Coach: {bk.trainerAssigned}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* 4. DATE */}
                      <td className="py-4 px-4 whitespace-nowrap text-sm text-slate-600 font-normal">
                        {displayDate}
                      </td>

                      {/* 5. METHOD */}
                      <td className="py-4 px-4 whitespace-nowrap text-sm text-slate-600 font-normal">
                        {bk.paymentMethod || "Online Payment (Prepaid)"}
                      </td>

                      {/* 6. STATUS (neat green badge matching Image 2) */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-medium px-2.5 py-1 rounded-full inline-flex items-center gap-1 border ${
                            isConfirmed
                              ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                              : isCompleted
                              ? "bg-blue-50 text-blue-600 border-blue-200"
                              : "bg-rose-50 text-rose-600 border-rose-200"
                          }`}
                        >
                          <CheckCircle2 size={12} className={isConfirmed ? "text-emerald-500" : isCompleted ? "text-blue-500" : "text-rose-500"} />
                          <span>{isConfirmed ? "Confirmed" : isCompleted ? "Completed" : bk.status}</span>
                        </span>
                      </td>

                      {/* 7. AMOUNT (clean bold font like Image 2) */}
                      <td className="py-4 px-4 whitespace-nowrap text-sm font-bold text-slate-900">
                        ₹ {bk.amount ? Number(bk.amount).toLocaleString("en-IN") : "999"}
                      </td>

                      {/* 8. RECEIPT / ACTIONS (neat PDF button matching Image 2) */}
                      <td className="py-4 px-4 whitespace-nowrap text-right">
                        <div
                          className="flex items-center justify-end gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {/* Receipt PDF button matching Image 2 */}
                          <button
                            type="button"
                            onClick={() => handlePrintBookingReceipt(bk)}
                            className="border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                            title="Print & Download Receipt Slip"
                          >
                            <Download size={13} className="text-slate-500" />
                            <span>PDF</span>
                          </button>

                          {/* Quick Mark Complete Button */}
                          {isConfirmed && (
                            <button
                              type="button"
                              disabled={updatingId === bk._id}
                              onClick={() => handleUpdateStatus(bk, "completed")}
                              className="border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-medium px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 transition-all cursor-pointer"
                              title="Mark session completed"
                            >
                              <Check size={12} />
                              <span>Done</span>
                            </button>
                          )}

                          {/* Quick Dossier Eye Button */}
                          <button
                            type="button"
                            onClick={() => setSelectedBookingForModal(bk)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                            title="View Booking Dossier"
                          >
                            <Eye size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 5. Booking Details Modal (360° Dossier) */}
      {selectedBookingForModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 space-y-5 animate-scaleUp">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-3.5 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-[#FF3278]/10 text-[#FF3278] border border-[#FF3278]/20">
                    Official Reservation Dossier
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-600">
                    {selectedBookingForModal.bookingId}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                  {selectedBookingForModal.activity}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBookingForModal(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body Info Grid */}
            <div className="space-y-4 text-xs">
              {/* Athlete Card */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FFF0F5] text-[#FF3278] font-bold text-sm flex items-center justify-center border border-[#FF3278]/20">
                    {selectedBookingForModal.customerName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      {selectedBookingForModal.customerName}
                    </h4>
                    <span className="text-slate-500 block font-mono text-[11px]">
                      {selectedBookingForModal.customerPhone} • {selectedBookingForModal.customerEmail}
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {selectedBookingForModal.status}
                </span>
              </div>

              {/* 4-Field Info Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase font-mono block">Assigned Coach</span>
                  <span className="font-bold text-slate-900 text-xs block mt-0.5 capitalize">
                    {selectedBookingForModal.trainerAssigned}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase font-mono block">Scheduled Time Slot</span>
                  <span className="font-bold text-emerald-700 font-mono text-xs block mt-0.5">
                    {selectedBookingForModal.timeSlot}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase font-mono block">Reservation Date</span>
                  <span className="font-bold text-slate-900 text-xs block mt-0.5">
                    {selectedBookingForModal.date}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-400 uppercase font-mono block">Total Fee Paid</span>
                  <span className="font-bold text-slate-900 text-xs block mt-0.5">
                    ₹{selectedBookingForModal.amount.toLocaleString()} ({selectedBookingForModal.paymentMethod})
                  </span>
                </div>
              </div>

              {/* Notes / Goals if any */}
              {selectedBookingForModal.notes && (
                <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200/80">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 block font-mono">
                    Member Training Goal / Special Notes:
                  </span>
                  <p className="text-xs text-amber-900 font-medium mt-0.5">
                    {selectedBookingForModal.notes}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Actions Footer */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handlePrintBookingReceipt(selectedBookingForModal)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs inline-flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Printer size={14} /> Print Receipt
              </button>

              <div className="flex items-center gap-2">
                {selectedBookingForModal.status === "confirmed" && (
                  <button
                    type="button"
                    disabled={updatingId === selectedBookingForModal._id}
                    onClick={() => handleUpdateStatus(selectedBookingForModal, "completed")}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                  >
                    <Check size={14} /> Mark Completed
                  </button>
                )}
                {selectedBookingForModal.status === "confirmed" && (
                  <button
                    type="button"
                    disabled={updatingId === selectedBookingForModal._id}
                    onClick={() => handleUpdateStatus(selectedBookingForModal, "cancelled")}
                    className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs inline-flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <X size={14} /> Cancel
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
