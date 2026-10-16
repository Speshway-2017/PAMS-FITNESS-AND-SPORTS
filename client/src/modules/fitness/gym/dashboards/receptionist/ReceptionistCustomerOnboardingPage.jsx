import React, { useState, useMemo } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Sparkles,
  UserPlus,
  RefreshCw,
  Check,
} from "lucide-react";
import api from "@/lib/api";

const PRESET_PLANS = [
  {
    id: "plan-1m-pro",
    name: "PRO MEMBERSHIP",
    duration: "Monthly",
    months: 1,
    price: 2499,
    quarterlyPrice: 6999,
    annualPrice: 24999,
    tag: "Most Popular",
    description: "All-Access gym floor, Olympic free weights bay, cardio deck & sauna.",
  },
  {
    id: "plan-3m-vip",
    name: "ELITE VIP ATHLETE STATUS",
    duration: "Quarterly",
    months: 3,
    price: 4999,
    quarterlyPrice: 12999,
    annualPrice: 49999,
    tag: "VIP Status",
    description: "Cryo-chamber access, private locker lounge, recovery spa & shake bar.",
  },
  {
    id: "plan-12m-elite",
    name: "12 Month PAMS Pass Elite Plus",
    duration: "Annual",
    months: 12,
    price: 17850,
    quarterlyPrice: 6999,
    annualPrice: 17850,
    tag: "Best Value",
    description: "Unlimited gym arena access, biometric turnstile pass & 4 free PT sessions.",
  },
  {
    id: "plan-pt-protocol",
    name: "PT VIP COACHING PROTOCOL",
    duration: "Monthly",
    months: 1,
    price: 9999,
    quarterlyPrice: 26999,
    annualPrice: 99999,
    tag: "Personal Coach",
    description: "1-on-1 certified trainer, bespoke nutrition blueprint & weekly 3D scans.",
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
  plans = [],
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Use dynamic plans if passed from CMS, else presets
  const availablePlans = useMemo(() => {
    if (plans && Array.isArray(plans) && plans.length > 0) {
      return plans.map((p, idx) => ({
        id: p.id || `plan-${idx}`,
        name: p.name,
        duration: p.duration || "Monthly",
        months:
          p.duration === "Annual"
            ? 12
            : p.duration === "Quarterly"
            ? 3
            : p.duration === "Half-Yearly"
            ? 6
            : 1,
        price: Number(p.price) || 2499,
        quarterlyPrice: p.quarterlyPrice,
        annualPrice: p.annualPrice,
        tag: p.badge || (idx === 0 ? "Popular" : undefined),
        description:
          p.perks || p.description || "Full access to gym equipment, cardio zone & locker room.",
      }));
    }
    return PRESET_PLANS;
  }, [plans]);

  // Generate next unique Member ID & RFID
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
    password: `PAMS@Pass${Math.floor(100 + Math.random() * 900)}`,
    sendEmailCredentials: true,
    // Membership
    selectedPlan: availablePlans[0]?.name || "PRO MEMBERSHIP",
    duration: "Monthly",
    startDate: new Date().toISOString().split("T")[0],
    assignedTrainer: trainers.length > 0 ? trainers[0].name : "Vikram Singh",
    // Payment
    amount: availablePlans[0]?.price || 2499,
    paymentMethod: "UPI / GPay",
    paymentStatus: "Paid",
    autoPrintReceipt: true,
  });

  // Calculate Expiry Date automatically based on Start Date and duration
  const expiryDate = useMemo(() => {
    if (!formData.startDate) return "";
    const start = new Date(formData.startDate);
    if (isNaN(start.getTime())) return "";

    const monthsToAdd =
      formData.duration === "Annual"
        ? 12
        : formData.duration === "Half-Yearly"
        ? 6
        : formData.duration === "Quarterly"
        ? 3
        : 1;

    const expiry = new Date(start);
    expiry.setMonth(expiry.getMonth() + monthsToAdd);
    return expiry.toISOString().split("T")[0];
  }, [formData.startDate, formData.duration]);

  // Recalculate price when duration or plan changes
  const updatePrice = (planName, dur) => {
    const p = availablePlans.find((item) => item.name === planName);
    if (!p) return 2499;
    if (dur === "Annual") return p.annualPrice || p.price * 10;
    if (dur === "Half-Yearly") return p.halfYearlyPrice || Math.round(p.price * 5.2);
    if (dur === "Quarterly") return p.quarterlyPrice || Math.round(p.price * 2.8);
    return p.price;
  };

  const handlePlanSelect = (plan) => {
    const newAmt = updatePrice(plan.name, formData.duration);
    setFormData((prev) => ({
      ...prev,
      selectedPlan: plan.name,
      amount: newAmt,
    }));
  };

  const handleDurationSelect = (dur) => {
    const newAmt = updatePrice(formData.selectedPlan, dur);
    setFormData((prev) => ({
      ...prev,
      duration: dur,
      amount: newAmt,
    }));
  };

  // Auto-generate random secure password
  const handleRegeneratePassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let rand = "";
    for (let i = 0; i < 4; i++) {
      rand += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const newPass = `PAMS@${rand}#${Math.floor(10 + Math.random() * 90)}`;
    setFormData((prev) => ({ ...prev, password: newPass }));
    showToast("✓ Generated new temporary password");
  };

  // Regenerate RFID Biometric Tag
  const handleRegenerateRfid = () => {
    const randTag = `RFID-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    setFormData((prev) => ({ ...prev, rfidTag: randTag }));
    showToast(`✓ Generated new RFID tag: ${randTag}`);
  };

  // Submit & Onboard Customer
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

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
    showToast(`⏳ Registering ${formData.name} & activating biometric pass...`);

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
      const emergencyContactStr = formData.emergencyContactPhone
        ? `${formData.emergencyContactName} (${formData.emergencyContactPhone})`.trim()
        : formData.emergencyContactName.trim();

      const res = await api.post("/api/users", {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        gender: formData.gender || "Female",
        dob: formData.dob || "",
        emergencyContact: emergencyContactStr,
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
      if (setInvoices) {
        setInvoices((prev) => [
          {
            id: `INV-${Date.now().toString().slice(-4)}`,
            memberId: formData.memberId,
            customerName: formData.name,
            amount: Number(formData.amount) || 0,
            date: formData.startDate,
            plan: formData.selectedPlan,
            duration: formData.duration,
            status: "Paid",
            method: formData.paymentMethod,
          },
          ...prev,
        ]);
      }

      // 4. Trigger global event syncs
      try {
        window.dispatchEvent(
          new CustomEvent("titan_payment_sync", {
            detail: { customer: formData.name, amount: formData.amount },
          })
        );
        window.dispatchEvent(
          new CustomEvent("titan_customer_sync", { detail: { customer: formData.name } })
        );
        localStorage.setItem("titan_payment_sync_timestamp", String(Date.now()));
      } catch (e) {}

      showToast(
        `✓ Onboarded ${formData.name}! Pass active & credentials ${
          isEmailSent ? "sent via SMTP" : "recorded"
        }.`
      );

      setTimeout(() => {
        onBack();
      }, 350);
    } catch (err) {
      console.warn("API registration notice (fallback local session):", err.message);

      // Fallback local persistence
      setCustomers((prev) => {
        const updated = [newCustomerObj, ...prev.filter((c) => c.email !== newCustomerObj.email)];
        try {
          localStorage.setItem("titan_reception_customers", JSON.stringify(updated));
        } catch (e) {}
        return updated;
      });

      showToast(`✓ Registered ${formData.name} with ${formData.selectedPlan}! (Local Active)`);

      setTimeout(() => {
        onBack();
      }, 350);
    } finally {
      setIsSubmitting(false);
    }
  };

  const gstAmount = Math.round(Number(formData.amount || 0) * 0.18);
  const baseAmount = Number(formData.amount || 0) - gstAmount;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16 font-sans text-slate-800">
      {/* ===================================================================
          1. TOP NAVIGATION & ACTION BAR
          =================================================================== */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
            title="Return to Dashboard"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Register New Athlete
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Fill in athlete details, assign a membership plan, and issue biometric pass.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-xl bg-[#FA2D64] hover:bg-[#E02454] text-white text-sm font-semibold transition-all shadow-xs cursor-pointer inline-flex items-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? (
              <RefreshCw size={15} className="animate-spin text-white" />
            ) : (
              <UserPlus size={15} className="text-white" />
            )}
            <span>{isSubmitting ? "Onboarding..." : "Complete Registration"}</span>
          </button>
        </div>
      </div>

      {/* ===================================================================
          2. SIMPLE, PLAIN, STRUCTURED FORM SECTIONS
          =================================================================== */}
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* CARD 1: ATHLETE PERSONAL & CONTACT INFORMATION */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              1. Athlete Personal Information
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Primary profile and contact details for identification
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Rahul Sharma"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#FA2D64] focus:ring-1 focus:ring-[#FA2D64]"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                required
                placeholder="athlete@domain.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#FA2D64] focus:ring-1 focus:ring-[#FA2D64]"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                required
                placeholder="+91 98765 43210"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#FA2D64] focus:ring-1 focus:ring-[#FA2D64]"
              />
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Gender
              </label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#FA2D64] focus:ring-1 focus:ring-[#FA2D64]"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* DOB */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Date of Birth (Optional)
              </label>
              <input
                type="date"
                value={formData.dob}
                onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#FA2D64] focus:ring-1 focus:ring-[#FA2D64]"
              />
            </div>

            {/* Emergency Contact Name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Emergency Contact Name (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Parent / Spouse Name"
                value={formData.emergencyContactName}
                onChange={(e) =>
                  setFormData({ ...formData, emergencyContactName: e.target.value })
                }
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#FA2D64] focus:ring-1 focus:ring-[#FA2D64]"
              />
            </div>

            {/* Emergency Contact Phone */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Emergency Contact Phone (Optional)
              </label>
              <input
                type="tel"
                placeholder="+91 98765 00000"
                value={formData.emergencyContactPhone}
                onChange={(e) =>
                  setFormData({ ...formData, emergencyContactPhone: e.target.value })
                }
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#FA2D64] focus:ring-1 focus:ring-[#FA2D64]"
              />
            </div>
          </div>
        </div>

        {/* CARD 2: MEMBERSHIP PLAN & DURATION */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              2. Membership Subscription & Plan
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select membership tier, duration, and assigned trainer
            </p>
          </div>

          <div className="space-y-4">
            {/* Choose Membership Tier */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Choose Membership Tier <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {availablePlans.map((plan) => {
                  const isSelected = formData.selectedPlan === plan.name;
                  return (
                    <div
                      key={plan.id}
                      onClick={() => handlePlanSelect(plan)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                        isSelected
                          ? "bg-rose-50/40 border-[#FA2D64] ring-1 ring-[#FA2D64]"
                          : "bg-white border-slate-300 hover:border-slate-400"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-slate-900">{plan.name}</span>
                        {isSelected && <Check size={16} className="text-[#FA2D64]" />}
                      </div>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-1">{plan.description}</p>
                      <div className="mt-3 text-sm font-bold text-slate-900">
                        ₹{(Number(plan.price) || 0).toLocaleString("en-IN")}
                        <span className="text-xs font-normal text-slate-500"> / month</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Choose Duration */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Membership Duration <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { id: "Monthly", label: "1 Month" },
                  { id: "Quarterly", label: "3 Months" },
                  { id: "Half-Yearly", label: "6 Months" },
                  { id: "Annual", label: "12 Months" },
                ].map((dur) => (
                  <button
                    key={dur.id}
                    type="button"
                    onClick={() => handleDurationSelect(dur.id)}
                    className={`h-11 rounded-lg text-sm font-medium border transition-colors cursor-pointer flex items-center justify-center ${
                      formData.duration === dur.id
                        ? "bg-[#FA2D64] text-white border-[#FA2D64]"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    {dur.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Dates & Assigned Trainer */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Start Date
                </label>
                <input
                  type="date"
                  required
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#FA2D64] focus:ring-1 focus:ring-[#FA2D64]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Expiry Date (Auto-calculated)
                </label>
                <input
                  type="text"
                  readOnly
                  value={expiryDate || "--"}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-200 bg-slate-50 text-sm font-medium text-slate-700 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Assigned Coach
                </label>
                <select
                  value={formData.assignedTrainer}
                  onChange={(e) => setFormData({ ...formData, assignedTrainer: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#FA2D64] focus:ring-1 focus:ring-[#FA2D64]"
                >
                  {trainers.map((t) => (
                    <option key={t.id || t.name} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                  {trainers.length === 0 && (
                    <>
                      <option value="Vikram Singh">Vikram Singh</option>
                      <option value="Marcus Vance">Marcus Vance</option>
                      <option value="Ananya Roy">Ananya Roy</option>
                    </>
                  )}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* CARD 3: LOGIN CREDENTIALS & ACCESS TAG */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              3. Login Credentials & Gate Access
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Account password, member identification ID, and biometric RFID tag
            </p>
          </div>

          <div className="space-y-4">
            {/* Account Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-slate-700">
                  Account Login Password <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleRegeneratePassword}
                  className="text-xs font-semibold text-[#FA2D64] hover:underline cursor-pointer inline-flex items-center gap-1"
                >
                  <Sparkles size={12} />
                  Auto-Generate
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Enter or generate temporary password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full h-11 pl-3.5 pr-11 rounded-lg border border-slate-300 bg-white font-mono text-sm text-slate-900 focus:outline-none focus:border-[#FA2D64] focus:ring-1 focus:ring-[#FA2D64]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                This password will be dispatched to the athlete's email address upon registration.
              </p>
            </div>

            {/* Member ID & RFID Tag */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Member ID
                </label>
                <input
                  type="text"
                  value={formData.memberId}
                  onChange={(e) => setFormData({ ...formData, memberId: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-slate-50 font-mono text-sm text-slate-900 outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-medium text-slate-700">
                    RFID Biometric Tag
                  </label>
                  <button
                    type="button"
                    onClick={handleRegenerateRfid}
                    className="text-xs font-semibold text-[#FA2D64] hover:underline cursor-pointer"
                  >
                    Generate New
                  </button>
                </div>
                <input
                  type="text"
                  value={formData.rfidTag}
                  onChange={(e) => setFormData({ ...formData, rfidTag: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-slate-50 font-mono text-sm text-slate-900 outline-none"
                />
              </div>
            </div>

            {/* Email dispatch checkbox */}
            <label className="flex items-center gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={formData.sendEmailCredentials}
                onChange={(e) =>
                  setFormData({ ...formData, sendEmailCredentials: e.target.checked })
                }
                className="rounded text-[#FA2D64] focus:ring-0 w-4 h-4 cursor-pointer accent-[#FA2D64]"
              />
              <span className="text-sm text-slate-700">
                Dispatch official welcome email with login credentials via SMTP
              </span>
            </label>
          </div>
        </div>

        {/* CARD 4: PAYMENT METHOD & SETTLEMENT */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">
              4. Payment & Fee Settlement
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Confirm registration fee, payment method, and complete enrollment
            </p>
          </div>

          <div className="space-y-4">
            {/* Payment Method Pills */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Payment Method
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {["UPI / GPay", "Credit Card", "Cash", "Net Banking"].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setFormData({ ...formData, paymentMethod: m })}
                    className={`h-11 rounded-lg text-sm font-medium border transition-colors cursor-pointer flex items-center justify-center ${
                      formData.paymentMethod === m
                        ? "bg-[#FA2D64] text-white border-[#FA2D64]"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Amount & Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                  Amount Settled (₹)
                </label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white font-bold text-sm text-slate-900 focus:outline-none focus:border-[#FA2D64] focus:ring-1 focus:ring-[#FA2D64]"
                />
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm space-y-1">
                <div className="flex justify-between text-slate-600">
                  <span>Base Subscription Fee:</span>
                  <span>₹{baseAmount.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST (18% Included):</span>
                  <span>₹{gstAmount.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200">
                  <span>Total Amount Payable:</span>
                  <span className="text-[#FA2D64]">₹{Number(formData.amount).toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Submission Buttons */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-end gap-3">
            <button
              type="button"
              onClick={onBack}
              className="w-full sm:w-auto px-5 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors cursor-pointer"
            >
              Cancel & Return
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#FA2D64] hover:bg-[#E02454] text-white text-sm font-semibold transition-all shadow-xs cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <RefreshCw size={16} className="animate-spin text-white" />
              ) : (
                <CheckCircle2 size={16} className="text-white" />
              )}
              <span>{isSubmitting ? "Onboarding Member..." : "Complete Registration & Issue Biometric Pass"}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
