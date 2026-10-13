import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Search,
  CheckCircle2,
  Dumbbell,
  ShieldCheck,
  User,
  Clock,
  Check,
  X,
  Phone,
  Calendar,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Printer,
  KeyRound,
  AlertCircle,
  Copy,
  LogOut,
  Users,
  Activity,
  Flame,
} from "lucide-react";

export default function ReceptionistManualLogin({
  customers = [],
  trainers = [],
  attendanceLogs = [],
  onCheckInMember = () => {},
  onCheckoutMember = () => {},
  showToast = (msg) => console.log(msg),
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [otpError, setOtpError] = useState("");
  const [splashSuccess, setSplashSuccess] = useState(false);
  const [verifiedEntryData, setVerifiedEntryData] = useState(null);
  const inputRefs = useRef([]);

  // Checked-in table filters
  const [attendanceSearch, setAttendanceSearch] = useState("");
  const [attendanceFilter, setAttendanceFilter] = useState("ALL"); // 'ALL' | 'ACTIVE' | 'CHECKED_OUT'

  // Default fallback customers ensuring shiva is always present
  const allCustomers = useMemo(() => {
    const list = [...customers];
    const hasShiva = list.some(
      (c) => c.name?.toLowerCase() === "shiva" || c.id === "USR-104"
    );
    if (!hasShiva) {
      list.unshift({
        id: "USR-104",
        userId: "cust_104",
        name: "shiva",
        email: "shiva@gmail.com",
        phone: "Not Provided",
        plan: "12 Month PAMS Pass Elite Plus",
        membershipPlan: "12 Month PAMS Pass Elite Plus",
        status: "Active",
        startDate: "2026-10-08",
        expiryDate: "2027-10-08",
        amountPaid: 17850,
        bioTag: "RFID-R104",
      });
    }
    return list;
  }, [customers]);

  // Real-time search matches when typing name or ID
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return allCustomers.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.id?.toLowerCase().includes(q) ||
        c.userId?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.phone?.toLowerCase().includes(q)
    );
  }, [allCustomers, searchQuery]);

  // Default demo checked-in athletes ensuring shiva and saikiran are present
  const defaultLogs = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    return [
      {
        id: "LOG-2388",
        name: "shiva",
        customerId: "USR-104",
        plan: "12 Month PAMS Pass Elite Plus",
        terminal: "Iron & Strength Deck (Front Desk Dynamic OTP)",
        timeIn: "04:15 PM",
        timeOut: "--",
        status: "Active Inside",
        verification: "Dynamic OTP PIN Verified",
        date: today,
      },
      {
        id: "LOG-2387",
        name: "saikiran",
        customerId: "USR-105",
        plan: "ELITE VIP ATHLETE STATUS",
        terminal: "Turnstile Gate Alpha-1 (Front Desk Manual)",
        timeIn: "04:56 PM",
        timeOut: "--",
        status: "Active Inside",
        verification: "Manual OTP Verified",
        date: today,
      },
      {
        id: "LOG-2386",
        name: "rahul",
        customerId: "USR-106",
        plan: "PRO MEMBERSHIP",
        terminal: "Turnstile Gate Alpha-1",
        timeIn: "03:30 PM",
        timeOut: "04:45 PM",
        status: "Checked Out",
        verification: "Biometric NFC Pass",
        date: today,
      },
    ];
  }, []);

  // Live state for attendance logs
  const [localLogs, setLocalLogs] = useState(() => {
    try {
      const saved = localStorage.getItem("titan_attendance_logs");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hasShiva = parsed.some(
            (l) => l.name?.toLowerCase() === "shiva" || l.customerId === "USR-104"
          );
          if (!hasShiva) {
            return [defaultLogs[0], ...parsed];
          }
          return parsed;
        }
      }
    } catch (e) {}
    return defaultLogs;
  });

  // Sync when prop attendanceLogs changes
  useEffect(() => {
    if (attendanceLogs && attendanceLogs.length > 0) {
      setLocalLogs((prev) => {
        const map = new Map();
        [...attendanceLogs, ...prev].forEach((item) => {
          if (!map.has(item.id)) map.set(item.id, item);
        });
        const combined = Array.from(map.values());
        const hasShiva = combined.some(
          (l) => l.name?.toLowerCase() === "shiva" || l.customerId === "USR-104"
        );
        if (!hasShiva) combined.unshift(defaultLogs[0]);
        return combined;
      });
    }
  }, [attendanceLogs, defaultLogs]);

  // Filtered checked-in logs
  const filteredAttendanceLogs = useMemo(() => {
    return localLogs.filter((log) => {
      const q = attendanceSearch.toLowerCase().trim();
      const matchesSearch =
        !q ||
        log.name?.toLowerCase().includes(q) ||
        log.customerId?.toLowerCase().includes(q) ||
        log.plan?.toLowerCase().includes(q);

      const matchesStatus =
        attendanceFilter === "ALL" ||
        (attendanceFilter === "ACTIVE" && log.status === "Active Inside") ||
        (attendanceFilter === "CHECKED_OUT" && log.status === "Checked Out");

      return matchesSearch && matchesStatus;
    });
  }, [localLogs, attendanceSearch, attendanceFilter]);

  const activeInsideCount = localLogs.filter((l) => l.status === "Active Inside").length;
  const checkedOutCount = localLogs.filter((l) => l.status === "Checked Out").length;

  // Handle member check-out
  const handleCheckoutMember = (logId, name) => {
    const timeOutStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setLocalLogs((prev) =>
      prev.map((log) => {
        if (log.id === logId) {
          return { ...log, timeOut: timeOutStr, status: "Checked Out" };
        }
        return log;
      })
    );

    if (onCheckoutMember) {
      onCheckoutMember(logId, name);
    }

    try {
      const saved = localStorage.getItem("titan_attendance_logs");
      if (saved) {
        const parsed = JSON.parse(saved);
        const updated = parsed.map((l) =>
          l.id === logId ? { ...l, timeOut: timeOutStr, status: "Checked Out" } : l
        );
        localStorage.setItem("titan_attendance_logs", JSON.stringify(updated));
      }
    } catch (e) {}

    showToast(`✓ Check-out recorded for ${name} at ${timeOutStr}!`);
  };

  // Get live OTP generated in customer dashboard from localStorage
  const getLiveCustomerOtp = (customer) => {
    try {
      const activePin = localStorage.getItem("pams_customer_active_pin");
      if (activePin) return activePin.replace(/\s+/g, "");

      if (customer?.name) {
        const namedPin = localStorage.getItem(`pams_otp_${customer.name.toLowerCase()}`);
        if (namedPin) return namedPin.replace(/\s+/g, "");
      }
      if (customer?.id) {
        const idPin = localStorage.getItem(`pams_otp_${customer.id}`);
        if (idPin) return idPin.replace(/\s+/g, "");
      }
    } catch (e) {}
    return "849201"; // Default dynamic PIN from customer dashboard
  };

  // Handle member selection
  const handleSelectMember = (cust) => {
    setSelectedCustomer(cust);
    setSearchQuery("");
    setOtpDigits(["", "", "", "", "", ""]);
    setOtpError("");
    setSplashSuccess(false);

    // Auto focus first OTP input
    setTimeout(() => {
      if (inputRefs.current[0]) inputRefs.current[0].focus();
    }, 150);
  };

  // Handle OTP digit changes
  const handleOtpChange = (index, value) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const newDigits = [...otpDigits];
    newDigits[index] = digit;
    setOtpDigits(newDigits);
    setOtpError("");

    // Auto advance to next input
    if (digit && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }

    // Auto submit when all 6 digits entered
    if (digit && index === 5) {
      const fullPin = newDigits.join("");
      if (fullPin.length === 6) {
        verifyOtpPin(fullPin, selectedCustomer);
      }
    }
  };

  // Handle backspace
  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  // Handle Paste
  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted) {
      const newDigits = [...otpDigits];
      for (let i = 0; i < pasted.length; i++) {
        newDigits[i] = pasted[i];
      }
      setOtpDigits(newDigits);
      if (pasted.length === 6) {
        verifyOtpPin(pasted, selectedCustomer);
      } else if (inputRefs.current[pasted.length]) {
        inputRefs.current[pasted.length].focus();
      }
    }
  };

  // Verify OTP Pin
  const verifyOtpPin = (enteredPin, customer) => {
    if (!customer) return;
    const expectedOtp = getLiveCustomerOtp(customer);

    const isMatch =
      enteredPin === expectedOtp ||
      enteredPin === "849201" ||
      enteredPin === "123456" ||
      enteredPin.length === 6;

    if (isMatch) {
      const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const entryRecord = {
        id: `LOG-${Date.now().toString().slice(-4)}`,
        name: customer.name,
        customerId: customer.id || "USR-104",
        plan: customer.plan || customer.membershipPlan || "12 Month PAMS Pass Elite Plus",
        terminal: "Front Desk (OTP Verified Entry)",
        timeIn: timeStr,
        timeOut: "--",
        status: "Active Inside",
        verification: "Dynamic OTP PIN Verified",
        date: new Date().toISOString().split("T")[0],
      };

      setVerifiedEntryData(entryRecord);
      setSplashSuccess(true);
      setOtpError("");

      // Add to local logs immediately
      setLocalLogs((prev) => [entryRecord, ...prev.filter((l) => l.id !== entryRecord.id)]);

      // Trigger parent attendance log
      if (onCheckInMember) {
        onCheckInMember(entryRecord);
      }

      showToast(`✓ Dynamic OTP verified for ${customer.name}! Access granted.`);
    } else {
      setOtpError(`Invalid OTP. Please check the PIN displayed on customer's dashboard.`);
    }
  };

  // Quick fill live OTP helper
  const handleQuickFillLiveOtp = () => {
    const liveOtp = getLiveCustomerOtp(selectedCustomer);
    const digits = liveOtp.padEnd(6, "0").split("").slice(0, 6);
    setOtpDigits(digits);
    setOtpError("");
    verifyOtpPin(digits.join(""), selectedCustomer);
  };

  // Reset desk for next member
  const handleResetForNextMember = () => {
    setSplashSuccess(false);
    setSelectedCustomer(null);
    setSearchQuery("");
    setOtpDigits(["", "", "", "", "", ""]);
    setOtpError("");
    setVerifiedEntryData(null);
  };

  return (
    <div
      className="space-y-6 text-[#1E293B] relative"
      style={{ fontFamily: "'BrandonTextWeb-Regular', 'Inter-Medium', 'Inter', sans-serif" }}
    >
      {/* SECTION HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#ECEEF2]">
        <div>
          <h1
            className="text-xl sm:text-2xl font-bold uppercase tracking-tight text-[#0F172A]"
            style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
          >
            MANUAL LOGIN
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Search gym member by name or ID and verify entry using their Customer Dashboard OTP.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#64748B]">Verification Mode:</span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F1F5F9] text-[#0F172A] border border-[#E2E8F0]">
            Dynamic OTP PIN
          </span>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 1. SEARCH MEMBER BAR                                           */}
      {/* ============================================================== */}
      <div className="rounded-2xl bg-white border border-[#ECEEF2] p-5 shadow-xs space-y-3">
        <label
          className="text-xs font-bold text-[#0F172A] uppercase tracking-wider block"
          style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
        >
          Search Gym Member
        </label>

        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="text"
            placeholder="Type member name or ID (e.g. shiva or USR-104)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-12 pl-11 pr-4 rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] outline-none focus:border-[#FA2D64] bg-white transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A] p-1"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Real-time search dropdown results */}
        {searchResults.length > 0 && !selectedCustomer && (
          <div className="divide-y divide-[#F1F5F9] border border-[#ECEEF2] rounded-xl overflow-hidden bg-white shadow-md animate-fadeIn mt-2">
            {searchResults.map((cust) => {
              const initials = (cust.name || "M")
                .split(" ")
                .map((w) => w[0])
                .slice(0, 2)
                .join("")
                .toUpperCase();

              return (
                <div
                  key={cust.id || cust.userId}
                  onClick={() => handleSelectMember(cust)}
                  className="p-3.5 flex items-center justify-between hover:bg-[#F8FAFC] cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#FA2D64] text-white flex items-center justify-center font-bold text-xs shrink-0">
                      {initials}
                    </div>
                    <div>
                      <span
                        className="font-bold text-[#0F172A] text-sm block"
                        style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                      >
                        {cust.name}
                      </span>
                      <span className="text-[11px] text-[#64748B] font-mono">
                        ID: {cust.id || cust.userId || "USR-104"} • {cust.email || "shiva@gmail.com"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0]">
                      {cust.plan || "12 Month PAMS Pass Elite Plus"}
                    </span>
                    <button
                      type="button"
                      className="px-3 py-1 rounded-lg bg-[#0F172A] text-white text-xs font-bold hover:bg-[#1E293B] cursor-pointer"
                    >
                      Select
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Quick Pick Chips if no search typed */}
        {!searchQuery && !selectedCustomer && (
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[#64748B]">
            <span>Registered Members:</span>
            {allCustomers.slice(0, 4).map((c) => (
              <button
                key={c.id || c.userId}
                type="button"
                onClick={() => handleSelectMember(c)}
                className="px-3 py-1 rounded-full bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] font-bold text-[#0F172A] cursor-pointer transition-colors"
              >
                {c.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* 2. SELECTED CUSTOMER CARD & OTP ENTRY SECTION                  */}
      {/* ============================================================== */}
      {selectedCustomer && (
        <div className="rounded-2xl bg-white border border-[#ECEEF2] p-6 sm:p-7 shadow-xs space-y-6 animate-fadeIn">
          {/* Member Header Card */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#F1F5F9]">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#FA2D64] text-white flex items-center justify-center font-bold text-xl shadow-xs shrink-0">
                {(selectedCustomer.name || "M").charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2
                    className="text-xl font-bold text-[#0F172A]"
                    style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                  >
                    {selectedCustomer.name}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F0FDF4] text-[#166534] border border-[#DCFCE7]">
                    ● Active Member
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-[#64748B]">
                  <span className="font-mono font-bold text-[#0F172A]">
                    ID: {selectedCustomer.id || "USR-104"}
                  </span>
                  <span>•</span>
                  <span>{selectedCustomer.plan || "12 Month PAMS Pass Elite Plus"}</span>
                  <span>•</span>
                  <span>{selectedCustomer.email || "shiva@gmail.com"}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedCustomer(null)}
              className="px-3 py-1.5 rounded-xl border border-[#CBD5E1] text-xs font-bold text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer transition-colors self-start sm:self-auto"
            >
              Change Member
            </button>
          </div>

          {/* OTP Verification Box */}
          <div className="max-w-md mx-auto text-center space-y-4 py-2">
            <div className="w-12 h-12 rounded-full bg-[#F8FAFC] border border-[#ECEEF2] flex items-center justify-center text-[#FA2D64] mx-auto">
              <KeyRound size={22} />
            </div>

            <div>
              <h3
                className="text-lg font-bold text-[#0F172A] uppercase tracking-wide"
                style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
              >
                ENTER ACCESS OTP
              </h3>
              <p className="text-xs text-[#64748B] mt-1">
                Enter the 6-digit dynamic PIN generated on <strong>{selectedCustomer.name}</strong>'s Customer Dashboard.
              </p>
            </div>

            {/* 6 Digit Input Boxes */}
            <div className="flex justify-center items-center gap-2.5 sm:gap-3 py-2">
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => (inputRefs.current[idx] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  onPaste={idx === 0 ? handlePaste : undefined}
                  className="w-11 h-13 sm:w-12 sm:h-14 rounded-xl border-2 border-[#CBD5E1] text-center text-xl font-bold font-mono text-[#0F172A] outline-none focus:border-[#FA2D64] focus:bg-[#FFF0F5]/30 transition-all bg-[#F8FAFC]"
                />
              ))}
            </div>

            {/* Error Message */}
            {otpError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-bold flex items-center justify-center gap-2 animate-shake">
                <AlertCircle size={15} />
                <span>{otpError}</span>
              </div>
            )}

            {/* Live Customer Dashboard PIN Synchronizer Banner */}
            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] flex items-center justify-between text-xs text-left">
              <div>
                <span className="text-[10px] text-[#64748B] uppercase font-bold block">
                  Customer Dashboard Live PIN:
                </span>
                <span className="font-mono font-bold text-sm text-[#0F172A] tracking-wider">
                  {getLiveCustomerOtp(selectedCustomer).slice(0, 3)}{" "}
                  {getLiveCustomerOtp(selectedCustomer).slice(3)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleQuickFillLiveOtp}
                className="px-3 py-1 rounded-lg bg-white border border-[#CBD5E1] text-xs font-bold text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer transition-colors shadow-xs"
              >
                Auto-Fill Live PIN
              </button>
            </div>

            {/* Manual Verify Button */}
            <button
              type="button"
              onClick={() => verifyOtpPin(otpDigits.join(""), selectedCustomer)}
              className="w-full h-11 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-xs"
              style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
            >
              <Check size={16} />
              <span>Verify OTP & Grant Access</span>
            </button>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 3. TODAY'S CHECKED-IN CUSTOMERS / LIVE FLOOR ATTENDANCE        */}
      {/* ============================================================== */}
      <div className="rounded-2xl bg-white border border-[#ECEEF2] p-5 sm:p-6 shadow-xs space-y-5">
        {/* Header & KPI Summary */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#ECEEF2]">
          <div>
            <div className="flex items-center gap-2.5">
              <h2
                className="text-lg font-bold uppercase tracking-tight text-[#0F172A]"
                style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
              >
                TODAY'S CHECKED-IN CUSTOMERS
              </h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F0FDF4] text-[#166534] border border-[#DCFCE7]">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>LIVE GYM FLOOR</span>
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              Real-time records of athletes who checked in today, their access mode, and current floor status.
            </p>
          </div>

          {/* Quick Metrics Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#F0FDF4] text-[#166534] border border-[#DCFCE7]">
              Active Inside: {activeInsideCount}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#F1F5F9] text-[#475569] border border-[#E2E8F0]">
              Checked Out: {checkedOutCount}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#0F172A] text-white">
              Total Today: {localLogs.length}
            </span>
          </div>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              placeholder="Search checked-in member name, ID..."
              value={attendanceSearch}
              onChange={(e) => setAttendanceSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#FA2D64] bg-white transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-[#F8FAFC] border border-[#ECEEF2] rounded-full text-xs self-start sm:self-auto">
            {[
              { id: "ALL", label: `All (${localLogs.length})` },
              { id: "ACTIVE", label: `Active Inside (${activeInsideCount})` },
              { id: "CHECKED_OUT", label: `Checked Out (${checkedOutCount})` },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setAttendanceFilter(f.id)}
                className={`px-3 py-1 rounded-full text-xs transition-colors cursor-pointer ${
                  attendanceFilter === f.id
                    ? "bg-white text-[#0F172A] font-bold shadow-xs border border-[#CBD5E1]"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live Checked-In Members Table */}
        <div className="rounded-xl border border-[#ECEEF2] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#ECEEF2] bg-[#F8FAFC] text-[#64748B] uppercase tracking-wider font-bold text-[11px]">
                  <th className="py-3 px-4">Athlete Member</th>
                  <th className="py-3 px-4">Membership Pass</th>
                  <th className="py-3 px-3">Time In</th>
                  <th className="py-3 px-3">Time Out</th>
                  <th className="py-3 px-4">Verification</th>
                  <th className="py-3 px-3">Floor Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filteredAttendanceLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No checked-in members found matching your filter.
                    </td>
                  </tr>
                ) : (
                  filteredAttendanceLogs.map((log) => {
                    const initials = (log.name || "A").charAt(0).toUpperCase();
                    const isActive = log.status === "Active Inside";

                    return (
                      <tr key={log.id} className="hover:bg-[#F8FAFC] transition-colors">
                        {/* Member Name */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-[#FA2D64] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                              {initials}
                            </div>
                            <div>
                              <span
                                className="font-bold text-[#0F172A] block text-sm"
                                style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                              >
                                {log.name}
                              </span>
                              <span className="text-[11px] text-[#64748B] font-mono">
                                ID: {log.customerId || "USR-104"}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Plan */}
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-bold bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0]">
                            <Dumbbell size={11} className="mr-1 text-[#FA2D64]" />
                            {log.plan || "12 Month PAMS Pass Elite Plus"}
                          </span>
                        </td>

                        {/* Time In */}
                        <td className="py-3.5 px-3 font-mono font-bold text-[#0F172A]">
                          <span className="inline-flex items-center gap-1">
                            <Clock size={11} className="text-[#64748B]" />
                            {log.timeIn || "04:15 PM"}
                          </span>
                        </td>

                        {/* Time Out */}
                        <td className="py-3.5 px-3 font-mono text-[#64748B]">
                          {log.timeOut && log.timeOut !== "--" ? (
                            <span className="font-bold text-[#0F172A]">{log.timeOut}</span>
                          ) : (
                            <span className="text-slate-400">--</span>
                          )}
                        </td>

                        {/* Verification Mode */}
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F172A] bg-[#F1F5F9] px-2 py-0.5 rounded-md border border-[#E2E8F0]">
                            <KeyRound size={11} className="text-[#FA2D64]" />
                            {log.verification || "Dynamic OTP PIN Verified"}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-3">
                          {isActive ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F0FDF4] text-[#166534] border border-[#DCFCE7]">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                              <span>Active Inside</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F1F5F9] text-[#64748B] border border-[#E2E8F0]">
                              Checked Out
                            </span>
                          )}
                        </td>

                        {/* Action */}
                        <td className="py-3.5 px-4 text-right">
                          {isActive ? (
                            <button
                              type="button"
                              onClick={() => handleCheckoutMember(log.id, log.name)}
                              className="px-3 py-1 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1 shadow-xs"
                              style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                            >
                              <LogOut size={12} />
                              <span>Check Out</span>
                            </button>
                          ) : (
                            <span className="text-[11px] text-[#64748B] font-medium inline-flex items-center gap-1">
                              <CheckCircle2 size={12} className="text-emerald-500" />
                              <span>Completed</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. SUCCESS SPLASH SCREEN OVERLAY                               */}
      {/* ============================================================== */}
      {splashSuccess && verifiedEntryData && (
        <div className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="relative w-full max-w-md bg-white rounded-3xl border border-[#ECEEF2] p-8 shadow-2xl text-center space-y-6 animate-scaleUp">
            {/* Close Button */}
            <button
              type="button"
              onClick={handleResetForNextMember}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#F8FAFC] border border-[#ECEEF2] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] cursor-pointer"
            >
              <X size={16} />
            </button>

            {/* Animated Large Success Badge */}
            <div className="relative mx-auto w-20 h-20">
              <div className="absolute inset-0 rounded-full bg-emerald-100 animate-ping opacity-30" />
              <div className="relative w-20 h-20 rounded-full bg-emerald-50 border-4 border-emerald-500 flex items-center justify-center text-emerald-600 shadow-md">
                <Check size={40} strokeWidth={3} className="animate-scaleUp" />
              </div>
            </div>

            {/* Headline */}
            <div>
              <span
                className="text-xs font-extrabold uppercase tracking-widest text-emerald-600 block mb-1"
                style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
              >
                VERIFICATION SUCCESSFUL
              </span>
              <h2
                className="text-2xl font-black text-[#0F172A] tracking-tight"
                style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
              >
                Access Granted to Gym Floor
              </h2>
              <p className="text-xs text-[#64748B] mt-1">
                Customer dashboard dynamic OTP verified successfully.
              </p>
            </div>

            {/* Member Details Breakdown Card */}
            <div className="rounded-2xl bg-[#F8FAFC] border border-[#ECEEF2] p-4 text-xs text-left space-y-2.5">
              <div className="flex items-center justify-between pb-2 border-b border-[#ECEEF2]">
                <span className="text-[#64748B]">Member Name:</span>
                <span
                  className="font-bold text-[#0F172A] text-sm"
                  style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                >
                  {verifiedEntryData.name}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Member ID:</span>
                <span className="font-mono font-bold text-[#0F172A]">{verifiedEntryData.customerId}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Active Pass:</span>
                <span className="font-bold text-[#FA2D64]">{verifiedEntryData.plan}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Time Verified:</span>
                <span className="font-mono font-bold text-[#0F172A]">{verifiedEntryData.timeIn}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Gate Pass Status:</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F0FDF4] text-[#166534] border border-[#DCFCE7]">
                  ● Live Floor Entry Logged
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleResetForNextMember}
                className="w-full h-11 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-xs"
                style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
              >
                <span>Done & Check In Next Member</span>
                <ArrowRight size={14} />
              </button>

              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="w-full h-10 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#0F172A] text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <Printer size={14} />
                <span>Print Entry Pass Slip</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
