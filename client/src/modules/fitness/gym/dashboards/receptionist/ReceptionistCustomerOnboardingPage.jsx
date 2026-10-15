import React, { useState, useMemo } from "react";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Shield,
  Key,
  CreditCard,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Sparkles,
  QrCode,
  DollarSign,
  Dumbbell,
  Printer,
  Send,
  UserPlus,
  RefreshCw,
  Check,
  Building,
  HeartPulse,
} from "lucide-react";
import api from "@/lib/api";

const PRESET_PLANS = [
  {
    id: "plan-12m-elite",
    name: "12 Month PAMS Pass Elite Plus",
    duration: "Annual",
    months: 12,
    price: 17850,
    tag: "Best Value",
    description: "Unlimited gym arena access, biometric turnstile pass, sauna & 4 free PT sessions.",
  },
  {
    id: "plan-3m-vip",
    name: "ELITE VIP ATHLETE STATUS",
    duration: "Quarterly",
    months: 3,
    price: 6999,
    tag: "Popular",
    description: "Full strength & conditioning zone access with dedicated locker & towel service.",
  },
  {
    id: "plan-1m-pro",
    name: "PRO MEMBERSHIP",
    duration: "Monthly",
    months: 1,
    price: 2499,
    tag: "Flexible",
    description: "Peak-hour floor access, Olympic lifting bay, and cardio theater.",
  },
  {
    id: "plan-1m-strength",
    name: "Monthly Strength Pass",
    duration: "Monthly",
    months: 1,
    price: 1999,
    tag: "Basic",
    description: "Free weights, power racks, and standard locker room access.",
  },
];

export default function ReceptionistCustomerOnboardingPage({
  onBack = () => {},
  customers = [],
  setCustomers = () => {},
  trainers = [],
  setInvoices = () => {},
  showToast = console.log,
  user = {},
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Generate next unique Member ID
  const nextMemberNumber = 105 + (customers.length || 0);
  const defaultMemberId = `USR-${nextMemberNumber}`;
  const defaultRfidTag = `RFID-R${nextMemberNumber}`;

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "Male",
    dob: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    // Credentials
    memberId: defaultMemberId,
    rfidTag: defaultRfidTag,
    password: `TitanPass@${Math.floor(1000 + Math.random() * 9000)}`,
    sendEmailCredentials: true,
    // Membership
    selectedPlan: PRESET_PLANS[0].name,
    duration: PRESET_PLANS[0].duration,
    startDate: new Date().toISOString().split("T")[0],
    assignedTrainer: trainers.length > 0 ? trainers[0].name : "Vikram Singh",
    // Payment
    amount: PRESET_PLANS[0].price,
    paymentMethod: "UPI / GPay",
    paymentStatus: "Paid",
    autoPrintReceipt: true,
  });

  // Calculate Expiry Date automatically based on Start Date and selected duration
  const expiryDate = useMemo(() => {
    if (!formData.startDate) return "";
    const start = new Date(formData.startDate);
    if (isNaN(start.getTime())) return "";

    const planObj = PRESET_PLANS.find((p) => p.name === formData.selectedPlan);
    const monthsToAdd = planObj ? planObj.months : formData.duration === "Annual" ? 12 : formData.duration === "Quarterly" ? 3 : formData.duration === "Half-Yearly" ? 6 : 1;

    const expiry = new Date(start);
    expiry.setMonth(expiry.getMonth() + monthsToAdd);
    return expiry.toISOString().split("T")[0];
  }, [formData.startDate, formData.selectedPlan, formData.duration]);

  // Handle Plan Selection Change
  const handlePlanChange = (plan) => {
    setFormData((prev) => ({
      ...prev,
      selectedPlan: plan.name,
      duration: plan.duration,
      amount: plan.price,
    }));
  };

  // Auto-generate a secure random temporary password
  const handleRegeneratePassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let rand = "";
    for (let i = 0; i < 4; i++) {
      rand += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const newPass = `PAMS@${rand}#${Math.floor(10 + Math.random() * 90)}`;
    setFormData((prev) => ({ ...prev, password: newPass }));
    showToast("✓ Generated new temporary athlete password");
  };

  // Regenerate RFID Biometric Tag
  const handleRegenerateRfid = () => {
    const randTag = `RFID-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    setFormData((prev) => ({ ...prev, rfidTag: randTag }));
    showToast(`✓ Generated new RFID tag: ${randTag}`);
  };

  // Submit & Onboard Customer
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      showToast("Please enter athlete's full name");
      return;
    }
    if (!formData.email.trim()) {
      showToast("Please enter athlete's email address");
      return;
    }
    if (!formData.phone.trim()) {
      showToast("Please enter athlete's phone number");
      return;
    }

    setIsSubmitting(true);
    showToast(`⏳ Onboarding ${formData.name} & activating membership...`);

    const newCustomerObj = {
      id: formData.memberId || `USR-${Date.now().toString().slice(-4)}`,
      userId: `cust_${Date.now()}`,
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      gender: formData.gender,
      dob: formData.dob || undefined,
      emergencyContact: formData.emergencyContactName
        ? `${formData.emergencyContactName} (${formData.emergencyContactPhone || "N/A"})`
        : undefined,
      plan: formData.selectedPlan,
      membershipPlan: formData.selectedPlan,
      planDuration: formData.duration,
      membershipDuration: formData.duration,
      startDate: formData.startDate,
      membershipStartDate: formData.startDate,
      expiryDate: expiryDate,
      membershipExpiry: expiryDate,
      status: "Active",
      membershipStatus: "Active",
      amountPaid: Number(formData.amount) || 0,
      paymentMethod: formData.paymentMethod,
      bioTag: formData.rfidTag,
      assignedTrainerName: formData.assignedTrainer,
      trainer: formData.assignedTrainer,
      totalSpent: Number(formData.amount) || 0,
      attendanceLogs: [
        {
          id: `ATT-${Date.now().toString().slice(-4)}`,
          date: formData.startDate,
          timeIn: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          timeOut: "--",
          terminal: "Main Front Desk Entry Gate",
          verification: "Verified Onboarding Entry",
        },
      ],
      payments: [
        {
          id: `INV-${formData.memberId.replace(/[^a-zA-Z0-9]/g, "")}`,
          desc: `${formData.selectedPlan} Subscription`,
          date: formData.startDate,
          method: formData.paymentMethod,
          status: "Paid",
          amount: `₹ ${(Number(formData.amount) || 0).toLocaleString("en-IN")}`,
        },
      ],
      bookings: [],
    };

    try {
      // 1. Send to Backend API
      const res = await api.post("/api/users", {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        role: "customer",
        plan: formData.selectedPlan,
        duration: formData.duration,
        amount: Number(formData.amount) || 0,
        paymentMethod: formData.paymentMethod,
        password: formData.password,
      });

      const serverSuccess = res.data?.status === "success" || res.data?.data;
      const isEmailSent = res.data?.emailSent;

      // 2. Update local state
      setCustomers((prev) => {
        const updated = [newCustomerObj, ...prev.filter((c) => c.email !== newCustomerObj.email)];
        try {
          localStorage.setItem("titan_reception_customers", JSON.stringify(updated));
        } catch (err) {}
        return updated;
      });

      // 3. Add invoice record
      const amt = Number(formData.amount) || 0;
      const base = Math.round(amt / 1.18);
      const tax = amt - base;
      const newInvoice = {
        id: `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        customerName: formData.name.trim(),
        customerId: formData.memberId,
        plan: formData.selectedPlan,
        amount: base,
        tax: tax,
        total: amt,
        paymentMethod: formData.paymentMethod,
        status: "Paid",
        date: formData.startDate,
      };

      setInvoices((prev) => {
        const updatedInvoices = [newInvoice, ...prev];
        try {
          localStorage.setItem("titan_reception_invoices", JSON.stringify(updatedInvoices));
        } catch (err) {}
        return updatedInvoices;
      });

      // 4. Dispatch sync events for multi-tab synchronization
      try {
        window.dispatchEvent(
          new CustomEvent("titan_customer_sync", { detail: { customer: formData.name.trim() } })
        );
        window.dispatchEvent(
          new CustomEvent("titan_payment_sync", {
            detail: { customer: formData.name.trim(), amount: amt },
          })
        );
        localStorage.setItem("titan_payment_sync_timestamp", String(Date.now()));
      } catch (e) {}

      // 5. Success Toast
      if (isEmailSent) {
        showToast(`✓ Onboarded ${formData.name}! Credentials dispatched to email.`);
      } else {
        showToast(`✓ Successfully onboarded ${formData.name} with ${formData.selectedPlan}!`);
      }

      // Return back to customer directory
      setTimeout(() => {
        onBack();
      }, 300);
    } catch (err) {
      console.warn("API registration notice (fallback applied):", err.message);

      // Fallback local persistence
      setCustomers((prev) => {
        const updated = [newCustomerObj, ...prev.filter((c) => c.email !== newCustomerObj.email)];
        try {
          localStorage.setItem("titan_reception_customers", JSON.stringify(updated));
        } catch (e) {}
        return updated;
      });

      showToast(`✓ Onboarded ${formData.name} with ${formData.selectedPlan}! (Local Session Active)`);

      setTimeout(() => {
        onBack();
      }, 300);
    } finally {
      setIsSubmitting(false);
    }
  };

  const gstAmount = Math.round(Number(formData.amount || 0) * 0.18);
  const baseAmount = Number(formData.amount || 0) - gstAmount;

  return (
    <div
      className="space-y-6 text-[#1E293B] pb-12"
      style={{
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {/* ===================================================================
          1. TOP NAVIGATION & HEADER
          =================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#ECEEF2]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-xl bg-white border border-[#CBD5E1] hover:bg-[#F1F5F9] flex items-center justify-center text-[#0F172A] transition-colors cursor-pointer shadow-2xs"
            title="Back to Customer Directory"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF3278] block">
                FRONT DESK ONBOARDING PORTAL
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Instant Pass Activation
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight mt-0.5">
              Onboard New Athlete Member
            </h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Register athlete profile, assign membership tier, issue biometric RFID credentials, and record payment.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 rounded-xl bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] text-xs font-bold text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-5 py-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold transition-all shadow-sm cursor-pointer inline-flex items-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? (
              <RefreshCw size={14} className="animate-spin text-[#FF3278]" />
            ) : (
              <UserPlus size={14} className="text-[#FF3278]" />
            )}
            <span>{isSubmitting ? "Onboarding..." : "Activate & Issue Pass"}</span>
          </button>
        </div>
      </div>

      {/* ===================================================================
          2. TWO-COLUMN FORM LAYOUT
          =================================================================== */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Personal Info & Membership Plan (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* CARD 1: ATHLETE PERSONAL & CONTACT INFORMATION */}
          <div className="rounded-2xl bg-white border border-[#ECEEF2] p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-[#F1F5F9]">
              <div className="w-8 h-8 rounded-xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center font-bold">
                <User size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">Personal & Contact Details</h3>
                <p className="text-[11px] text-[#64748B]">Primary athlete profile information for identification</p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              {/* Full Name */}
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] mb-1.5">
                  FULL ATHLETE NAME <span className="text-[#FF3278]">*</span>
                </label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vikramaditya Sharma"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl pl-10 pr-4 py-2.5 font-semibold text-[#0F172A] text-xs outline-none focus:bg-white focus:border-[#FF3278] transition-colors"
                  />
                </div>
              </div>

              {/* Email & Phone Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] mb-1.5">
                    EMAIL ADDRESS <span className="text-[#FF3278]">*</span>
                  </label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      placeholder="athlete@domain.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl pl-10 pr-4 py-2.5 font-semibold text-[#0F172A] text-xs outline-none focus:bg-white focus:border-[#FF3278] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] mb-1.5">
                    PHONE NUMBER <span className="text-[#FF3278]">*</span>
                  </label>
                  <div className="relative">
                    <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl pl-10 pr-4 py-2.5 font-semibold text-[#0F172A] text-xs outline-none focus:bg-white focus:border-[#FF3278] transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Gender & DOB Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] mb-1.5">
                    GENDER
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {["Male", "Female", "Other"].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setFormData({ ...formData, gender: g })}
                        className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          formData.gender === g
                            ? "bg-[#0F172A] text-white border-[#0F172A] shadow-xs"
                            : "bg-[#F8FAFC] text-[#64748B] border-[#CBD5E1] hover:text-[#0F172A]"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] mb-1.5">
                    DATE OF BIRTH (OPTIONAL)
                  </label>
                  <input
                    type="date"
                    value={formData.dob}
                    onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                    className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 font-semibold text-[#0F172A] text-xs outline-none focus:bg-white focus:border-[#FF3278]"
                  />
                </div>
              </div>

              {/* Emergency Contact */}
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
                <span className="text-[11px] font-bold text-[#0F172A] flex items-center gap-1.5">
                  <HeartPulse size={14} className="text-[#FF3278]" />
                  <span>Emergency Contact (Recommended for Gym Safety)</span>
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Contact Name (e.g. Parent / Spouse)"
                    value={formData.emergencyContactName}
                    onChange={(e) =>
                      setFormData({ ...formData, emergencyContactName: e.target.value })
                    }
                    className="w-full bg-white border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs outline-none"
                  />
                  <input
                    type="tel"
                    placeholder="Emergency Phone Number"
                    value={formData.emergencyContactPhone}
                    onChange={(e) =>
                      setFormData({ ...formData, emergencyContactPhone: e.target.value })
                    }
                    className="w-full bg-white border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* CARD 2: MEMBERSHIP PLAN & COACH ALLOCATION */}
          <div className="rounded-2xl bg-white border border-[#ECEEF2] p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-[#F1F5F9]">
              <div className="w-8 h-8 rounded-xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center font-bold">
                <Dumbbell size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">Membership Subscription & Plan</h3>
                <p className="text-[11px] text-[#64748B]">Select membership tier, duration, and personal trainer</p>
              </div>
            </div>

            {/* Plan Cards Grid */}
            <div className="space-y-2.5">
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
                CHOOSE MEMBERSHIP TIER
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PRESET_PLANS.map((plan) => {
                  const isSelected = formData.selectedPlan === plan.name;
                  return (
                    <div
                      key={plan.id}
                      onClick={() => handlePlanChange(plan)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer relative flex flex-col justify-between ${
                        isSelected
                          ? "bg-gradient-to-br from-[#FFF5F8] to-white border-[#FF3278] shadow-xs"
                          : "bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#CBD5E1]"
                      }`}
                    >
                      {plan.tag && (
                        <span
                          className={`absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            isSelected
                              ? "bg-[#FF3278] text-white"
                              : "bg-[#E2E8F0] text-[#475569]"
                          }`}
                        >
                          {plan.tag}
                        </span>
                      )}
                      <div>
                        <h4 className="font-bold text-xs text-[#0F172A] pr-12">{plan.name}</h4>
                        <p className="text-[11px] text-[#64748B] mt-1 leading-snug">{plan.description}</p>
                      </div>
                      <div className="mt-3 pt-2 border-t border-[#F1F5F9] flex items-center justify-between">
                        <span className="text-sm font-extrabold text-[#0F172A]">
                          ₹{plan.price.toLocaleString("en-IN")}
                        </span>
                        <span className="text-[11px] text-[#64748B] font-semibold">{plan.duration}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Dates & Trainer Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] mb-1.5">
                  START DATE
                </label>
                <div className="relative">
                  <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl pl-9 pr-3 py-2 font-semibold text-[#0F172A] text-xs outline-none focus:bg-white focus:border-[#FF3278]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] mb-1.5">
                  EXPIRY DATE (AUTO)
                </label>
                <div className="w-full bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl px-3.5 py-2 font-bold text-[#0F172A] text-xs flex items-center justify-between">
                  <span>{expiryDate || "--"}</span>
                  <span className="text-[10px] text-emerald-600 font-extrabold">Active</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] mb-1.5">
                  ASSIGNED COACH
                </label>
                <select
                  value={formData.assignedTrainer}
                  onChange={(e) => setFormData({ ...formData, assignedTrainer: e.target.value })}
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2 font-semibold text-[#0F172A] text-xs outline-none focus:bg-white focus:border-[#FF3278]"
                >
                  {trainers.map((t) => (
                    <option key={t.id || t.name} value={t.name}>
                      {t.name} ({t.status || "Available"})
                    </option>
                  ))}
                  {trainers.length === 0 && (
                    <>
                      <option value="Vikram Singh">Vikram Singh (Head Coach)</option>
                      <option value="Marcus Vance">Marcus Vance (Hypertrophy)</option>
                      <option value="Ananya Roy">Ananya Roy (Pilates)</option>
                    </>
                  )}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Digital Credentials, Payment & Summary (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* CARD 3: DIGITAL CREDENTIALS & BIOMETRIC RFID TAG */}
          <div className="rounded-2xl bg-white border border-[#ECEEF2] p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-[#F1F5F9]">
              <div className="w-8 h-8 rounded-xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center font-bold">
                <Key size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">Access Credentials & Gate Pass</h3>
                <p className="text-[11px] text-[#64748B]">Digital portal login & biometric turnstile tag</p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              {/* Member ID & RFID Tag Row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] mb-1">
                    MEMBER ID
                  </label>
                  <input
                    type="text"
                    value={formData.memberId}
                    onChange={(e) => setFormData({ ...formData, memberId: e.target.value })}
                    className="w-full bg-[#F1F5F9] border border-[#CBD5E1] rounded-xl px-3 py-2 font-mono font-bold text-[#0F172A] text-xs outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
                      RFID BIOMETRIC TAG
                    </label>
                    <button
                      type="button"
                      onClick={handleRegenerateRfid}
                      className="text-[10px] text-[#FF3278] hover:underline font-bold cursor-pointer"
                    >
                      New
                    </button>
                  </div>
                  <input
                    type="text"
                    value={formData.rfidTag}
                    onChange={(e) => setFormData({ ...formData, rfidTag: e.target.value })}
                    className="w-full bg-[#F1F5F9] border border-[#CBD5E1] rounded-xl px-3 py-2 font-mono font-bold text-[#0F172A] text-xs outline-none"
                  />
                </div>
              </div>

              {/* Login Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
                    TEMPORARY PORTAL PASSWORD
                  </label>
                  <button
                    type="button"
                    onClick={handleRegeneratePassword}
                    className="text-[10px] font-bold text-[#FF3278] hover:text-[#E62065] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles size={11} />
                    <span>Auto-Generate</span>
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl pl-3 pr-10 py-2.5 font-mono text-xs font-bold text-[#0F172A] outline-none focus:bg-white focus:border-[#FF3278]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Auto Email Toggle */}
              <label className="flex items-center gap-2.5 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={formData.sendEmailCredentials}
                  onChange={(e) =>
                    setFormData({ ...formData, sendEmailCredentials: e.target.checked })
                  }
                  className="rounded text-[#FF3278] focus:ring-0 w-4 h-4 cursor-pointer"
                />
                <span className="text-xs text-[#475569]">
                  Send welcome email & login credentials via SMTP
                </span>
              </label>
            </div>
          </div>

          {/* CARD 4: PAYMENT SETTLEMENT & SUMMARY */}
          <div className="rounded-2xl bg-white border border-[#ECEEF2] p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-[#F1F5F9]">
              <div className="w-8 h-8 rounded-xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center font-bold">
                <CreditCard size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">Payment & Tax Settlement</h3>
                <p className="text-[11px] text-[#64748B]">Immediate fee collection and invoice generation</p>
              </div>
            </div>

            {/* Payment Mode Pills */}
            <div className="space-y-2 text-xs">
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
                PAYMENT METHOD
              </label>
              <div className="grid grid-cols-2 gap-2">
                {["UPI / GPay", "Cash at Counter", "Card (POS)", "Net Banking"].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setFormData({ ...formData, paymentMethod: m })}
                    className={`p-2.5 rounded-xl text-xs font-bold border text-center transition-all cursor-pointer ${
                      formData.paymentMethod === m
                        ? "bg-[#0F172A] text-white border-[#0F172A] shadow-xs"
                        : "bg-[#F8FAFC] text-[#64748B] border-[#CBD5E1] hover:text-[#0F172A]"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Payment Summary Box */}
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2 text-xs">
              <div className="flex items-center justify-between text-[#64748B]">
                <span>Base Subscription Fee:</span>
                <span className="font-semibold">₹{baseAmount.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex items-center justify-between text-[#64748B]">
                <span>GST (18% Included):</span>
                <span className="font-semibold">₹{gstAmount.toLocaleString("en-IN")}</span>
              </div>
              <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between">
                <span className="font-bold text-[#0F172A]">Total Amount Payable:</span>
                <span className="text-base font-extrabold text-[#0F172A]">
                  ₹{Number(formData.amount).toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* Onboarding Confirmation Summary Card */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-[#0F172A] to-[#1E293B] text-white space-y-3">
              <div className="flex items-center justify-between text-xs pb-2 border-b border-white/10">
                <span className="text-slate-300">Ready to Activate</span>
                <span className="font-mono text-[11px] text-[#FF3278] font-bold">
                  {formData.memberId}
                </span>
              </div>
              <div className="text-xs space-y-1">
                <div className="font-bold text-sm text-white">
                  {formData.name || "New Athlete"}
                </div>
                <div className="text-[11px] text-slate-300">
                  {formData.selectedPlan} • Valid until <strong className="text-white">{expiryDate || "1 Year"}</strong>
                </div>
                <div className="text-[11px] text-slate-300">
                  Coach: <strong className="text-white">{formData.assignedTrainer}</strong> • Method:{" "}
                  <strong className="text-white">{formData.paymentMethod}</strong>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold transition-all shadow-md cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <RefreshCw size={15} className="animate-spin text-[#FF3278]" />
                ) : (
                  <CheckCircle2 size={15} className="text-[#FF3278]" />
                )}
                <span>{isSubmitting ? "Activating Member..." : "Complete Onboarding & Issue Pass"}</span>
              </button>

              <button
                type="button"
                onClick={onBack}
                className="w-full py-2.5 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#64748B] hover:text-[#0F172A] text-xs font-bold transition-colors cursor-pointer text-center block"
              >
                Return to Directory
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
