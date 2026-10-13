import React, { useState, useMemo } from "react";
import {
  Search,
  RotateCcw,
  CheckCircle2,
  Calendar,
  Clock,
  Dumbbell,
  ShieldCheck,
  CreditCard,
  FileText,
  User,
  ArrowRight,
  ArrowLeft,
  Check,
  X,
  Sparkles,
  Printer,
  Copy,
  Sliders,
  DollarSign,
  AlertCircle,
  Crown,
  Edit3,
  Ticket,
  Activity,
  Layers,
  Phone,
  Mail,
  Zap,
} from "lucide-react";
import RenewalSuccessSplashModal from "@/components/RenewalSuccessSplashModal";

export default function ReceptionistMembershipRenewals({
  customers = [],
  onUpdateCustomer = () => {},
  showToast = (msg) => console.log(msg),
}) {
  const [selectedMember, setSelectedMember] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [activeTab, setActiveTab] = useState("renewal"); // 'renewal' | 'overview' | 'payments' | 'attendance' | 'bookings'
  const [copiedId, setCopiedId] = useState(false);

  // Renewal form state
  const [renewalPeriod, setRenewalPeriod] = useState("12_MONTHS"); // '1_MONTH' | '3_MONTHS' | '6_MONTHS' | '12_MONTHS'
  const [paymentMode, setPaymentMode] = useState("UPI / GPay (Instant Verification)");
  const [renewalSplashOpen, setRenewalSplashOpen] = useState(false);
  const [renewalSuccessData, setRenewalSuccessData] = useState(null);

  // Fallback demo list ensuring shiva is always present
  const allMembers = useMemo(() => {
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
        membershipStartDate: "2026-10-08",
        membershipExpiry: "2027-10-08",
        amountPaid: 17850,
        totalSpent: 17850,
        bioTag: "RFID-R104",
        attendanceCount: 3,
        payments: [
          {
            id: "INV-MEM-104",
            desc: "12 Month PAMS Pass Elite Plus",
            date: "2026-10-08",
            method: "UPI / GPay",
            status: "Paid",
            amount: "₹ 17,850",
          },
        ],
        attendanceHistory: [
          { id: "ATT-1", date: "2026-10-08", time: "06:30 AM - 08:00 AM", arena: "Main Strength & Conditioning Deck", verification: "Verified Entry" },
          { id: "ATT-2", date: "2026-10-10", time: "05:15 PM - 06:45 PM", arena: "Cardio & HIIT Endurance Deck", verification: "Verified Entry" },
          { id: "ATT-3", date: "2026-10-13", time: "04:15 PM - Present", arena: "Iron Strength Floor", verification: "Dynamic OTP PIN Entry" },
        ],
      });
    }
    return list;
  }, [customers]);

  // Filtered members list
  const filteredMembers = useMemo(() => {
    return allMembers.filter((m) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        m.name?.toLowerCase().includes(q) ||
        m.id?.toLowerCase().includes(q) ||
        m.email?.toLowerCase().includes(q) ||
        m.plan?.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && (m.status === "Active" || m.membershipStatus === "Active")) ||
        (statusFilter === "DUE" && (m.status === "Due Soon" || m.status === "Expiring Soon")) ||
        (statusFilter === "EXPIRED" && m.status === "Expired");

      return matchesSearch && matchesStatus;
    });
  }, [allMembers, searchQuery, statusFilter]);

  // Renewal pricing packages
  const RENEWAL_PACKAGES = [
    {
      id: "1_MONTH",
      label: "+1 Month Extension",
      months: 1,
      price: 2499,
      tag: "Standard Monthly",
    },
    {
      id: "3_MONTHS",
      label: "+3 Months Extension",
      months: 3,
      price: 6499,
      tag: "Quarterly Pass",
    },
    {
      id: "6_MONTHS",
      label: "+6 Months Extension",
      months: 6,
      price: 11546,
      tag: "Half-Yearly Pro",
    },
    {
      id: "12_MONTHS",
      label: "+12 Months Extension",
      months: 12,
      price: 17850,
      tag: "Annual Elite (Best Value)",
    },
  ];

  const selectedPackage =
    RENEWAL_PACKAGES.find((p) => p.id === renewalPeriod) || RENEWAL_PACKAGES[3];

  // Calculate new extended ending date
  const calculateNewExpiryDate = (currentExpiry, monthsToAdd) => {
    try {
      const baseDate = currentExpiry && currentExpiry !== "--" ? new Date(currentExpiry) : new Date();
      if (isNaN(baseDate.getTime())) return "2028-10-08";
      const extended = new Date(baseDate);
      extended.setMonth(extended.getMonth() + monthsToAdd);
      return extended.toISOString().split("T")[0];
    } catch (e) {
      return "2028-10-08";
    }
  };

  const handleCopyId = () => {
    if (selectedMember && navigator.clipboard) {
      navigator.clipboard.writeText(selectedMember.id || "USR-104");
      setCopiedId(true);
      showToast(`Copied ID ${selectedMember.id || "USR-104"} to clipboard!`);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  // Process Renewal
  const handleProcessRenewal = (e) => {
    if (e) e.preventDefault();
    if (!selectedMember) return;

    const currentExpiry = selectedMember.expiryDate || selectedMember.membershipExpiry || "2027-10-08";
    const newExpiry = calculateNewExpiryDate(currentExpiry, selectedPackage.months);
    const invoiceId = `INV-REN-${Date.now().toString().slice(-4)}`;

    const newPayment = {
      id: invoiceId,
      desc: `${selectedMember.plan || "Gym Pass"} — ${selectedPackage.label}`,
      date: new Date().toISOString().split("T")[0],
      method: paymentMode,
      status: "Paid",
      amount: `₹ ${selectedPackage.price.toLocaleString("en-IN")}`,
    };

    const updatedMember = {
      ...selectedMember,
      expiryDate: newExpiry,
      membershipExpiry: newExpiry,
      status: "Active",
      membershipStatus: "Active",
      amountPaid: (Number(selectedMember.amountPaid) || 0) + selectedPackage.price,
      totalSpent: (Number(selectedMember.totalSpent) || 0) + selectedPackage.price,
      payments: [newPayment, ...(selectedMember.payments || [])],
    };

    // Update parent and localStorage
    if (onUpdateCustomer) {
      onUpdateCustomer(updatedMember);
    }
    try {
      const saved = localStorage.getItem("titan_reception_customers");
      if (saved) {
        const parsed = JSON.parse(saved);
        const updatedList = parsed.map((c) =>
          c.id === updatedMember.id || c.name === updatedMember.name ? updatedMember : c
        );
        localStorage.setItem("titan_reception_customers", JSON.stringify(updatedList));
      }
    } catch (err) {}

    const renewalPayload = {
      member: updatedMember,
      package: selectedPackage,
      newExpiry,
      startDate,
      invoiceId,
      paidAmount: `₹ ${selectedPackage.price.toLocaleString("en-IN")}`,
      paymentMode,
      date: new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    };

    setRenewalSuccessData(renewalPayload);
    setRenewalSplashOpen(true);

    setSelectedMember(updatedMember);
    showToast(`✓ Successfully renewed membership for ${updatedMember.name} until ${newExpiry}!`);
  };

  // =========================================================================
  // VIEW 2: DEDICATED RENEWAL DOSSIER PAGE (EXACT DESIGN MATCH TO IMAGE 2)
  // =========================================================================
  if (selectedMember) {
    const initials = (selectedMember.name || "S").charAt(0).toUpperCase();
    const currentExpiry = selectedMember.expiryDate || selectedMember.membershipExpiry || "2027-10-08";
    const startDate = selectedMember.startDate || selectedMember.membershipStartDate || "2026-10-08";
    const newCalculatedExpiry = calculateNewExpiryDate(currentExpiry, selectedPackage.months);

    return (
      <div
        className="space-y-6 text-[#1E293B] animate-fadeIn"
        style={{ fontFamily: "'BrandonTextWeb-Regular', 'Inter-Medium', 'Inter', sans-serif" }}
      >
        {/* 1. TOP BREADCRUMBS & ACTION BAR */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#ECEEF2]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedMember(null);
                setRenewalSuccessData(null);
              }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-[#CBD5E1] bg-white text-xs font-bold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Back to Members</span>
            </button>

            <div className="flex items-center gap-2 text-xs text-[#64748B]">
              <span>Gym & Strength Operations</span>
              <span>/</span>
              <span>Athletes & Members</span>
              <span>/</span>
              <span className="font-bold text-[#0F172A]">{selectedMember.name}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-xl border border-[#CBD5E1] bg-white text-xs font-bold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
            >
              <FileText size={13} />
              <span>Export Dossier</span>
            </button>

            <button
              type="button"
              onClick={() => showToast(`Opening profile editor for ${selectedMember.name}`)}
              className="px-3.5 py-1.5 rounded-xl border border-[#FA2D64]/30 bg-[#FFF0F5] text-xs font-bold text-[#FA2D64] hover:bg-[#FFE4EC] transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
            >
              <Edit3 size={13} />
              <span>Edit Profile</span>
            </button>
          </div>
        </div>

        {/* 2. HERO BANNER HEADER (EXACT REPLICA OF IMAGE 2 DARK HERO CARD) */}
        <div className="rounded-2xl bg-[#0F172A] text-white p-6 sm:p-7 shadow-lg relative space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {/* Pink Avatar Box */}
              <div className="w-16 h-16 rounded-2xl bg-[#FA2D64] text-white flex items-center justify-center text-3xl font-black shrink-0 shadow-md">
                {initials}
              </div>

              <div>
                <div className="flex items-center gap-2.5">
                  <h2
                    className="text-2xl font-black text-white tracking-tight"
                    style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                  >
                    {selectedMember.name}
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#10B981]/20 text-[#34D399] border border-[#10B981]/30">
                    ● Active
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-2 text-xs">
                  {/* ID Pill */}
                  <span
                    onClick={handleCopyId}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-slate-300 font-mono text-[11px] cursor-pointer transition-colors"
                  >
                    <span>ID: {selectedMember.id || "USR-104"}</span>
                    {copiedId ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                  </span>

                  {/* Plan Pill */}
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FA2D64]/20 text-[#FB7185] border border-[#FA2D64]/30 font-bold text-[11px]">
                    <Crown size={12} />
                    <span>{selectedMember.plan || "12 Month PAMS Pass Elite Plus"}</span>
                  </span>

                  {/* Discipline Pill */}
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 text-slate-300 text-[11px]">
                    <Dumbbell size={12} />
                    <span>Gym & Fitness</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Action buttons at top right of hero banner */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => showToast(`✓ Check-in entry logged for ${selectedMember.name}`)}
                className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <Clock size={13} />
                <span>Log Check-in</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedMember(null);
                  setRenewalSuccessData(null);
                }}
                className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* 4 KPI METRICS STRIP (MATCHING IMAGE 2 EXACTLY) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                MEMBERSHIP TIER
              </span>
              <span
                className="text-sm sm:text-base font-bold text-white block mt-1"
                style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
              >
                {selectedMember.plan || "12 Month PAMS Pass Elite Plus"}
              </span>
              <span className="text-[11px] text-slate-400 block mt-0.5">Active Membership</span>
            </div>

            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                TOTAL SPENT
              </span>
              <span
                className="text-sm sm:text-base font-bold text-white block mt-1"
                style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
              >
                ₹ {(selectedMember.totalSpent || selectedMember.amountPaid || 17850).toLocaleString("en-IN")}
              </span>
              <span className="text-[11px] text-slate-400 block mt-0.5">Invoices Settled</span>
            </div>

            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                ATTENDANCE
              </span>
              <span
                className="text-sm sm:text-base font-mono font-bold text-white block mt-1"
                style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
              >
                {selectedMember.attendanceCount || 3} Sessions
              </span>
              <span className="text-[11px] text-slate-400 block mt-0.5">3 Verified Entries</span>
            </div>

            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                BOOKED PASSES
              </span>
              <span
                className="text-sm sm:text-base font-bold text-white block mt-1"
                style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
              >
                0 Passes
              </span>
              <span className="text-[11px] text-slate-400 block mt-0.5">No bookings</span>
            </div>
          </div>
        </div>

        {/* 3. TABS BAR (BODY METRICS REMOVED, RENEWAL ADDED) */}
        <div className="flex items-center gap-6 border-b border-[#ECEEF2] text-xs font-bold px-2 overflow-x-auto">
          {[
            { id: "overview", label: "Profile Overview", icon: User },
            { id: "renewal", label: "Renewal", icon: RotateCcw },
            { id: "payments", label: "Payments", count: 1, icon: CreditCard },
            { id: "attendance", label: "Attendance", count: 3, icon: Calendar },
            { id: "bookings", label: "Bookings", count: 0, icon: Ticket },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? "text-[#FA2D64] border-b-2 border-[#FA2D64]"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
                style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
              >
                <Icon size={14} className={isActive ? "text-[#FA2D64]" : "text-[#64748B]"} />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      isActive ? "bg-[#FFF0F5] text-[#FA2D64]" : "bg-[#F1F5F9] text-[#64748B]"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: RENEW MEMBERSHIP PASS CONTENT */}
        {activeTab === "renewal" && (
          <div className="space-y-6">
            {/* SUCCESS BANNER IF RENEWED */}
            {renewalSuccessData && (
              <div className="rounded-2xl bg-[#F0FDF4] border border-[#DCFCE7] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fadeIn">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                    <Check size={20} strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="font-bold text-emerald-900 text-sm">
                      Membership Pass Successfully Extended!
                    </h3>
                    <p className="text-xs text-emerald-700 mt-0.5">
                      {selectedMember.name}'s pass extended by {renewalSuccessData.package.label} until{" "}
                      <strong>{renewalSuccessData.newExpiry}</strong>. Paid: {renewalSuccessData.paidAmount}.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl bg-white border border-[#CBD5E1] text-xs font-bold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto shadow-xs"
                >
                  <Printer size={13} />
                  <span>Print Renewal Receipt</span>
                </button>
              </div>
            )}

            {/* RENEWAL EXTENSION FORM CARD */}
            <div className="rounded-2xl bg-white border border-[#ECEEF2] p-6 sm:p-7 shadow-xs space-y-6">
              <div>
                <h3
                  className="text-lg font-bold text-[#0F172A]"
                  style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                >
                  Select Renewal Extension Package
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Choose the duration to extend {selectedMember.name}'s gym membership.
                </p>
              </div>

              {/* 4 Package Selection Cards (Exact Replica of Image 2) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {RENEWAL_PACKAGES.map((pkg) => {
                  const isSelected = pkg.id === renewalPeriod;
                  return (
                    <div
                      key={pkg.id}
                      onClick={() => setRenewalPeriod(pkg.id)}
                      className={`rounded-2xl p-4.5 border-2 transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? "border-[#FA2D64] bg-[#FFF0F5]/40 shadow-xs"
                          : "border-[#ECEEF2] bg-[#F8FAFC] hover:border-[#CBD5E1]"
                      }`}
                    >
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                          {pkg.tag}
                        </span>
                        <h4
                          className="text-sm font-bold text-[#0F172A] mt-1"
                          style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                        >
                          {pkg.label}
                        </h4>
                      </div>

                      <div className="pt-4 mt-2 border-t border-[#ECEEF2]/60 flex items-center justify-between">
                        <span className="text-lg font-black text-[#0F172A]">
                          ₹ {pkg.price.toLocaleString("en-IN")}
                        </span>
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center ${
                            isSelected ? "bg-[#FA2D64] text-white" : "border-2 border-[#CBD5E1] bg-white"
                          }`}
                        >
                          {isSelected && <Check size={12} strokeWidth={3} />}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* DATES REVISION BREAKDOWN STRIP (MATCHING IMAGE 2) */}
              <div className="rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] p-4.5 text-xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-[#ECEEF2]">
                  <span className="text-[#64748B]">Starting Registration Date</span>
                  <span className="font-mono font-bold text-[#0F172A]">{startDate}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-[#ECEEF2]">
                  <span className="text-[#64748B]">Current Expiry Date</span>
                  <span className="font-mono font-bold text-[#D97706]">{currentExpiry}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                  <span className="font-bold text-[#0F172A]">New Extended Ending Date</span>
                  <span
                    className="font-mono font-black text-[#10B981] text-base"
                    style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                  >
                    {newCalculatedExpiry}
                  </span>
                </div>
              </div>

              {/* PAYMENT & SUBMIT ROW (MATCHING IMAGE 2) */}
              <div className="space-y-4 max-w-md">
                <div>
                  <label className="text-xs font-bold text-[#475569] block mb-1.5">
                    Payment Method
                  </label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#FA2D64] bg-white cursor-pointer shadow-xs"
                  >
                    <option value="UPI / GPay (Instant Verification)">UPI / GPay (Instant Verification)</option>
                    <option value="Credit / Debit Card POS">Credit / Debit Card POS</option>
                    <option value="Cash at Front Desk">Cash at Front Desk</option>
                    <option value="Net Banking">Net Banking Transfer</option>
                  </select>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={handleProcessRenewal}
                    className="btn-confirm-renewal w-full h-12 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md"
                    style={{
                      backgroundColor: "#0F172A",
                      color: "#FFFFFF",
                      border: "1px solid #1E293B",
                      fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#1E293B";
                      e.currentTarget.style.borderColor = "#334155";
                      e.currentTarget.style.color = "#FFFFFF";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#0F172A";
                      e.currentTarget.style.borderColor = "#1E293B";
                      e.currentTarget.style.color = "#FFFFFF";
                    }}
                  >
                    <Check size={16} color="#FFFFFF" />
                    <span style={{ color: "#FFFFFF" }}>
                      Confirm & Process Renewal (₹ {selectedPackage.price.toLocaleString("en-IN")})
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PROFILE OVERVIEW (EXACT MATCH TO BOTTOM SECTION OF IMAGE 2) */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fadeIn">
            <div className="rounded-2xl bg-white border border-[#ECEEF2] p-5 space-y-2">
              <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
                CONTACT PHONE
              </span>
              <span className="text-sm font-bold text-[#0F172A] block">
                {selectedMember.phone && selectedMember.phone !== "N/A" ? selectedMember.phone : "Not Provided"}
              </span>
              <span className="text-xs text-[#64748B]">Mobile Contact</span>
            </div>

            <div className="rounded-2xl bg-white border border-[#ECEEF2] p-5 space-y-2">
              <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
                EMAIL ADDRESS
              </span>
              <span className="text-sm font-bold text-[#0F172A] block">{selectedMember.email || "shiva@gmail.com"}</span>
              <span className="text-xs text-[#64748B]">Primary Dispatch & Invoices</span>
            </div>

            <div className="rounded-2xl bg-white border border-[#ECEEF2] p-5 space-y-2">
              <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
                MEMBERSHIP START DATE
              </span>
              <span className="text-sm font-bold font-mono text-[#0F172A] block">{startDate}</span>
              <span className="text-xs text-[#64748B]">Initial Enrolled Date</span>
            </div>

            <div className="rounded-2xl bg-white border border-[#ECEEF2] p-5 space-y-2">
              <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
                MEMBERSHIP ENDING DATE
              </span>
              <span className="text-sm font-bold font-mono text-emerald-600 block">{currentExpiry}</span>
              <span className="text-xs text-[#64748B]">Valid Till</span>
            </div>

            <div className="rounded-2xl bg-white border border-[#ECEEF2] p-5 space-y-2">
              <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
                BIOMETRIC RFID TAG
              </span>
              <span className="text-sm font-bold font-mono text-[#0F172A] block">
                {selectedMember.bioTag || "RFID-R104"}
              </span>
              <span className="text-xs text-[#64748B]">Gate Turnstile RFID</span>
            </div>

            <div className="rounded-2xl bg-white border border-[#ECEEF2] p-5 space-y-2">
              <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
                EMERGENCY CONTACT
              </span>
              <span className="text-sm font-bold text-[#0F172A] block">+91 98765 00000</span>
              <span className="text-xs text-[#64748B]">On-file Emergency Contact</span>
            </div>
          </div>
        )}

        {/* TAB 3: PAYMENTS HISTORY */}
        {activeTab === "payments" && (
          <div className="rounded-2xl bg-white border border-[#ECEEF2] p-5 space-y-4 animate-fadeIn">
            <h3
              className="text-base font-bold text-[#0F172A]"
              style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
            >
              Subscription Invoices & Receipts
            </h3>

            <div className="divide-y divide-[#F1F5F9] text-xs">
              {(selectedMember.payments || []).map((pay) => (
                <div key={pay.id} className="py-3.5 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#0F172A] block">{pay.desc}</span>
                    <span className="text-[11px] text-[#64748B] font-mono">
                      {pay.id} • {pay.date} • {pay.method}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-[#0F172A] block">{pay.amount}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F0FDF4] text-[#166534]">
                      Paid
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: ATTENDANCE HISTORY */}
        {activeTab === "attendance" && (
          <div className="rounded-2xl bg-white border border-[#ECEEF2] p-5 space-y-4 animate-fadeIn">
            <h3
              className="text-base font-bold text-[#0F172A]"
              style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
            >
              Verified Gym Attendance Logs ({selectedMember.attendanceHistory?.length || 3})
            </h3>

            <div className="divide-y divide-[#F1F5F9] text-xs">
              {(selectedMember.attendanceHistory || []).map((att) => (
                <div key={att.id} className="py-3.5 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#0F172A] block">{att.arena}</span>
                    <span className="text-[11px] text-[#64748B] font-mono">
                      {att.date} • {att.time}
                    </span>
                  </div>
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F0FDF4] text-[#166534] border border-[#DCFCE7]">
                      ● {att.verification}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: BOOKINGS */}
        {activeTab === "bookings" && (
          <div className="rounded-2xl bg-white border border-[#ECEEF2] p-8 text-center space-y-2 animate-fadeIn">
            <Ticket size={32} className="mx-auto text-slate-400" />
            <h4 className="font-bold text-sm text-[#0F172A]">No Active Class Bookings</h4>
            <p className="text-xs text-[#64748B]">Member has not reserved any group fitness or personal coaching sessions today.</p>
          </div>
        )}

        {/* RENEWAL SUCCESS SPLASH SCREEN MODAL (COMBINING IMAGE 3 & IMAGE 4) */}
        <RenewalSuccessSplashModal
          isOpen={renewalSplashOpen}
          onClose={() => setRenewalSplashOpen(false)}
          renewalData={renewalSuccessData}
        />
      </div>
    );
  }

  // =========================================================================
  // VIEW 1: MEMBERSHIP RENEWALS DIRECTORY LIST
  // =========================================================================
  return (
    <div
      className="space-y-6 text-[#1E293B]"
      style={{ fontFamily: "'BrandonTextWeb-Regular', 'Inter-Medium', 'Inter', sans-serif" }}
    >
      {/* SECTION HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#ECEEF2]">
        <div>
          <h1
            className="text-xl sm:text-2xl font-bold uppercase tracking-tight text-[#0F172A]"
            style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
          >
            MEMBERSHIP RENEWALS
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Monitor member starting & ending dates, track expiry cycles, and process plan extensions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#64748B]">Active Subscriptions:</span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F1F5F9] text-[#0F172A] border border-[#E2E8F0]">
            {allMembers.length} Members
          </span>
        </div>
      </div>

      {/* SEARCH AND FILTER BAR */}
      <div className="rounded-2xl bg-white border border-[#ECEEF2] p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="text"
            placeholder="Search by member name, ID (e.g. shiva), plan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#FA2D64] bg-white transition-colors"
          />
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 p-1 bg-[#F8FAFC] border border-[#ECEEF2] rounded-full text-xs self-start sm:self-auto">
          {[
            { id: "ALL", label: "All Passes" },
            { id: "ACTIVE", label: "Active" },
            { id: "DUE", label: "Due Soon" },
            { id: "EXPIRED", label: "Expired" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`px-3 py-1 rounded-full text-xs transition-colors cursor-pointer ${
                statusFilter === f.id
                  ? "bg-white text-[#0F172A] font-bold shadow-xs border border-[#CBD5E1]"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* RENEWALS DIRECTORY TABLE */}
      <div className="rounded-2xl bg-white border border-[#ECEEF2] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#ECEEF2] bg-[#F8FAFC] text-[#64748B] uppercase tracking-wider font-bold text-[11px]">
                <th className="py-3.5 px-5">Member Name</th>
                <th className="py-3.5 px-4">Membership Pass</th>
                <th className="py-3.5 px-4">Starting Date</th>
                <th className="py-3.5 px-4">Ending / Expiry Date</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No matching membership passes found.
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => {
                  const initials = (member.name || "S").charAt(0).toUpperCase();
                  const startDate = member.startDate || member.membershipStartDate || "2026-10-08";
                  const expiryDate = member.expiryDate || member.membershipExpiry || "2027-10-08";

                  return (
                    <tr
                      key={member.id || member.userId}
                      onClick={() => {
                        setSelectedMember(member);
                        setActiveTab("renewal");
                      }}
                      className="hover:bg-[#F8FAFC] cursor-pointer transition-colors group"
                    >
                      {/* Member Name */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#FA2D64] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                            {initials}
                          </div>
                          <div>
                            <span
                              className="font-bold text-[#0F172A] block text-sm group-hover:text-[#FA2D64] transition-colors"
                              style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                            >
                              {member.name}
                            </span>
                            <span className="text-[11px] text-[#64748B] font-mono">
                              ID: {member.id || "USR-104"}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Pass Name */}
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0]">
                          <Dumbbell size={12} className="mr-1.5 text-[#FA2D64]" />
                          {member.plan || "12 Month PAMS Pass Elite Plus"}
                        </span>
                      </td>

                      {/* Starting Date */}
                      <td className="py-4 px-4 font-mono font-bold text-[#0F172A]">
                        {startDate}
                      </td>

                      {/* Ending Date */}
                      <td className="py-4 px-4 font-mono font-bold text-emerald-700">
                        {expiryDate}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                            member.status === "Active" || member.membershipStatus === "Active"
                              ? "bg-[#F0FDF4] text-[#166534] border-[#DCFCE7]"
                              : member.status === "Due Soon"
                              ? "bg-[#FEFCE8] text-[#854D0E] border-[#FEF08A]"
                              : "bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0]"
                          }`}
                        >
                          ● {member.status || "Active"}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="py-4 px-5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMember(member);
                            setActiveTab("renewal");
                          }}
                          className="px-3.5 py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-xs"
                          style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                        >
                          <RotateCcw size={12} />
                          <span>Renew Plan →</span>
                        </button>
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
  );
}
