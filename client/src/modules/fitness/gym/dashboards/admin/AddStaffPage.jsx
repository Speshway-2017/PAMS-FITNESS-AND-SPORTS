import React, { useState, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Dumbbell,
  ShieldCheck,
  Clock,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Building2,
  Award,
  IdCard,
  Copy,
  Check,
} from "lucide-react";
import api from "@/lib/api";

export default function AddStaffPage({
  initialCategory = "trainer",
  onBack,
  onStaffCreated,
}) {
  const [category, setCategory] = useState(initialCategory || "trainer"); // 'trainer' | 'receptionist'
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successResult, setSuccessResult] = useState(null);
  const [copiedField, setCopiedField] = useState(null);

  // Common Form Fields
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    // Trainer Specific
    spec: "Hypertrophy & Powerlifting",
    trainerShift: "Morning (06:00 AM - 02:00 PM)",
    trainerArena: "Main Strength & Conditioning Arena",
    bio: "",
    // Receptionist Specific
    deskStation: "Front Desk Concierge Alpha",
    receptionistShift: "Morning (08:00 AM - 04:00 PM)",
  });

  useEffect(() => {
    if (initialCategory) {
      setCategory(initialCategory);
    }
  }, [initialCategory]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrorMsg("");
  };

  const handleGeneratePassword = () => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const prefix = category === "trainer" ? "PamsCoach" : "PamsDesk";
    const generated = `${prefix}@${randomNum}`;
    setFormData((prev) => ({ ...prev, password: generated }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) {
      setErrorMsg("Please provide both full name and email address.");
      return;
    }

    // Basic email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setErrorMsg("Please provide a valid email address.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setSuccessResult(null);

    try {
      const isTrainer = category === "trainer";
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        password: formData.password.trim() || undefined,
        role: isTrainer ? "trainer" : "receptionist",
        spec: isTrainer ? formData.spec : "Front Desk Operations",
        shift: isTrainer ? formData.trainerShift : formData.receptionistShift,
        assignedRoom: isTrainer ? formData.trainerArena : formData.deskStation,
        terminal: isTrainer ? formData.trainerArena : formData.deskStation,
        activities: ["GYM"],
      };

      const res = await api.post("/api/users", payload);

      setLoading(false);

      if (res.data?.status === "success" && res.data?.data) {
        const createdUser = res.data.data;
        const tempPass = res.data.temporaryPassword || formData.password || "Auto-generated";
        const emailSent = res.data.emailSent || false;

        setSuccessResult({
          user: createdUser,
          category,
          password: tempPass,
          emailSent,
          email: formData.email.trim(),
          name: formData.name.trim(),
        });

        if (onStaffCreated) {
          onStaffCreated(createdUser, isTrainer ? "trainer" : "receptionist", tempPass, emailSent);
        }

        // Reset form
        setFormData({
          name: "",
          email: "",
          phone: "",
          password: "",
          spec: "Hypertrophy & Powerlifting",
          trainerShift: "Morning (06:00 AM - 02:00 PM)",
          trainerArena: "Main Strength & Conditioning Arena",
          bio: "",
          deskStation: "Front Desk Concierge Alpha",
          receptionistShift: "Morning (08:00 AM - 04:00 PM)",
        });
      } else {
        setErrorMsg(res.data?.message || "Failed to register staff member.");
      }
    } catch (err) {
      setLoading(false);
      console.error("Staff creation error:", err);
      setErrorMsg(
        err.response?.data?.message ||
          "Failed to connect to backend server. Please verify network and try again."
      );
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto pb-12 font-['Outfit',sans-serif]">
      {/* Top Header & Back Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-white border border-[#E2E8F0] shadow-sm">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:text-black hover:bg-slate-100 hover:border-slate-300 transition-all cursor-pointer flex items-center gap-2 text-xs font-semibold shadow-xs"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          <div className="h-6 w-[1px] bg-slate-200 hidden sm:block" />
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-[#0F172A] tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF3278] animate-pulse" />
              Staff Registration & Onboarding
            </h1>
            <p className="text-xs text-[#64748B] mt-0.5 font-medium">
              Create fitness coaches and receptionists. Login credentials will be automatically emailed to them.
            </p>
          </div>
        </div>
      </div>

      {/* Success Banner */}
      {successResult && (
        <div className="p-6 rounded-3xl bg-emerald-50/90 border border-emerald-200 text-emerald-950 space-y-4 shadow-sm animate-fadeIn font-['Outfit',sans-serif]">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-md shadow-emerald-600/20 shrink-0">
                <CheckCircle2 size={24} className="text-white" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-emerald-950 tracking-tight font-['Outfit',sans-serif]">
                  {successResult.name} registered successfully as{" "}
                  <span className="capitalize text-emerald-700 font-black">{successResult.category}</span>!
                </h3>
                <p className="text-xs text-emerald-800 font-medium mt-0.5 font-['Outfit',sans-serif]">
                  {successResult.emailSent
                    ? `✓ Official credentials email dispatched via SMTP to ${successResult.email}`
                    : `⚠️ Staff created in MongoDB. (Credentials sent: ${successResult.email})`}
                </p>
              </div>
            </div>
            <button
              onClick={() => setSuccessResult(null)}
              className="text-xs text-emerald-700 hover:text-emerald-950 font-bold px-3 py-1.5 rounded-xl hover:bg-emerald-100/80 transition-colors cursor-pointer font-['Outfit',sans-serif]"
            >
              Dismiss
            </button>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-emerald-200/80 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-['Outfit',sans-serif]">
            <div className="space-y-1">
              <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider font-['Outfit',sans-serif]">
                Login Email
              </span>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-xs sm:text-sm font-['Outfit',sans-serif] tracking-tight truncate select-all">
                  {successResult.email}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(successResult.email);
                    setCopiedField("email");
                    setTimeout(() => setCopiedField(null), 2000);
                  }}
                  className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors cursor-pointer shrink-0"
                  title="Copy email"
                >
                  {copiedField === "email" ? (
                    <Check size={13} className="text-emerald-600 font-bold" />
                  ) : (
                    <Copy size={13} />
                  )}
                </button>
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider font-['Outfit',sans-serif]">
                Temporary Password
              </span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="font-black text-[#FF3278] text-xs sm:text-sm bg-pink-50/90 px-2.5 py-0.5 rounded-lg border border-pink-200/90 tracking-wide font-['Outfit',sans-serif] select-all shadow-2xs">
                  {successResult.password}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(successResult.password);
                    setCopiedField("password");
                    setTimeout(() => setCopiedField(null), 2000);
                  }}
                  className="p-1 text-slate-400 hover:text-[#FF3278] hover:bg-pink-50 rounded-md transition-colors cursor-pointer shrink-0"
                  title="Copy password"
                >
                  {copiedField === "password" ? (
                    <Check size={13} className="text-emerald-600 font-bold" />
                  ) : (
                    <Copy size={13} />
                  )}
                </button>
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider font-['Outfit',sans-serif]">
                Account Role
              </span>
              <div className="flex items-center gap-1.5 mt-1 font-['Outfit',sans-serif]">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-bold text-emerald-800 capitalize text-xs sm:text-sm tracking-wide font-['Outfit',sans-serif]">
                  {successResult.category}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => setSuccessResult(null)}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs font-bold transition-all shadow-sm shadow-emerald-600/25 cursor-pointer flex items-center gap-2 font-['Outfit',sans-serif]"
            >
              <Sparkles size={14} /> Register Another Staff Member
            </button>
            <button
              onClick={onBack}
              className="px-5 py-2.5 rounded-xl bg-white border border-emerald-300 text-emerald-950 hover:bg-emerald-50 hover:border-emerald-400 active:scale-[0.98] text-xs font-bold transition-all cursor-pointer font-['Outfit',sans-serif] shadow-2xs"
            >
              Return to Staff Roster
            </button>
          </div>
        </div>
      )}

      {/* Category Selection Tabs (2 Categories: Trainer vs Receptionist) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Category 1: Trainer */}
        <button
          type="button"
          onClick={() => {
            setCategory("trainer");
            setErrorMsg("");
          }}
          className={`p-5 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-4 ${
            category === "trainer"
              ? "bg-white border-[#FF3278] shadow-[0_4px_20px_rgba(255,50,120,0.12)] ring-2 ring-[#FF3278]/20"
              : "bg-white/80 border-[#E2E8F0] hover:border-slate-300 hover:bg-white text-slate-600 shadow-xs"
          }`}
        >
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-all ${
              category === "trainer"
                ? "bg-[#FFF0F5] text-[#FF3278] border border-[#FF3278]/30 shadow-xs scale-105"
                : "bg-slate-100 text-slate-500 border border-slate-200"
            }`}
          >
            <Dumbbell size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-base font-extrabold ${category === "trainer" ? "text-[#0F172A]" : "text-slate-700"}`}>
                Fitness Trainer / Coach
              </h3>
              {category === "trainer" && (
                <span className="px-2 py-0.5 rounded-full bg-[#FF3278] text-white text-[10px] font-extrabold">
                  SELECTED
                </span>
              )}
            </div>
            <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
              Personal training, customized workout programming, body telemetry, and athlete coaching.
            </p>
          </div>
        </button>

        {/* Category 2: Receptionist */}
        <button
          type="button"
          onClick={() => {
            setCategory("receptionist");
            setErrorMsg("");
          }}
          className={`p-5 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-4 ${
            category === "receptionist"
              ? "bg-white border-[#FF3278] shadow-[0_4px_20px_rgba(255,50,120,0.12)] ring-2 ring-[#FF3278]/20"
              : "bg-white/80 border-[#E2E8F0] hover:border-slate-300 hover:bg-white text-slate-600 shadow-xs"
          }`}
        >
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-all ${
              category === "receptionist"
                ? "bg-[#FFF0F5] text-[#FF3278] border border-[#FF3278]/30 shadow-xs scale-105"
                : "bg-slate-100 text-slate-500 border border-slate-200"
            }`}
          >
            <IdCard size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-base font-extrabold ${category === "receptionist" ? "text-[#0F172A]" : "text-slate-700"}`}>
                Front Desk Receptionist
              </h3>
              {category === "receptionist" && (
                <span className="px-2 py-0.5 rounded-full bg-[#FF3278] text-white text-[10px] font-extrabold">
                  SELECTED
                </span>
              )}
            </div>
            <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
              Visitor check-in, RFID biometric turnstile control, membership enquiry logging, and pass billing.
            </p>
          </div>
        </button>
      </div>

      {/* Main Form Box */}
      <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E2E8F0] shadow-sm space-y-6">
        {/* Error Alert */}
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5 animate-fadeIn font-medium">
            <AlertCircle size={16} className="text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Section 1: Basic Identity & Contact Information */}
        <div className="space-y-4">
          <div className="border-b border-slate-100 pb-2.5">
            <h2 className="text-sm font-extrabold text-[#0F172A] uppercase tracking-wide flex items-center gap-2">
              <User size={16} className="text-[#FF3278]" />
              1. Basic Staff Identity & Login Info
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Personal name, contact phone, and official login email.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                Full Name <span className="text-[#FF3278]">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={category === "trainer" ? "e.g. Arjun Sharma" : "e.g. Priya Patel"}
                  required
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 text-xs font-medium outline-none focus:border-[#FF3278] focus:bg-white transition-all"
                />
                <User size={15} className="absolute left-3 top-3 text-slate-400" />
              </div>
            </div>

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                Official Email Address <span className="text-[#FF3278]">*</span>
              </label>
              <div className="relative">
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={category === "trainer" ? "e.g. arjun.coach@gmail.com" : "e.g. priya.desk@gmail.com"}
                  required
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 text-xs font-medium outline-none focus:border-[#FF3278] focus:bg-white transition-all"
                />
                <Mail size={15} className="absolute left-3 top-3 text-slate-400" />
              </div>
              <span className="text-[10px] text-slate-500 flex items-center gap-1">
                <Mail size={11} className="text-[#FF3278]" />
                Credentials will be sent to this email via SMTP
              </span>
            </div>

            {/* Phone Number */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Phone Number (Optional)</label>
              <div className="relative">
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="e.g. +91 98765 43210"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 text-xs font-medium outline-none focus:border-[#FF3278] focus:bg-white transition-all"
                />
                <Phone size={15} className="absolute left-3 top-3 text-slate-400" />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">Account Password</label>
                <button
                  type="button"
                  onClick={handleGeneratePassword}
                  className="text-[11px] font-bold text-[#FF3278] hover:text-[#D81B60] flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw size={11} /> Auto-Generate
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Leave blank for secure auto-generation"
                  className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 text-xs font-mono font-semibold outline-none focus:border-[#FF3278] focus:bg-white transition-all"
                />
                <Lock size={15} className="absolute left-3 top-3 text-slate-400" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              <span className="text-[10px] text-slate-500">
                {formData.password ? "Password set. Will be emailed." : "If empty, a random secure password will be generated and emailed."}
              </span>
            </div>
          </div>
        </div>

        {/* Section 2: Category-Specific Operational Details */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="border-b border-slate-100 pb-2.5">
            <h2 className="text-sm font-extrabold text-[#0F172A] uppercase tracking-wide flex items-center gap-2">
              {category === "trainer" ? (
                <>
                  <Award size={16} className="text-[#FF3278]" />
                  2. Coaching Discipline & Arena Shift
                </>
              ) : (
                <>
                  <Building2 size={16} className="text-[#FF3278]" />
                  2. Gate Station & Duty Timings
                </>
              )}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {category === "trainer"
                ? "Assign the coach's fitness specialty, floor shift, and workout arena."
                : "Assign the receptionist's desk station, shift hours, and gate access."}
            </p>
          </div>

          {/* Trainer Fields */}
          {category === "trainer" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Specialization */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Fitness Specialization</label>
                <select
                  name="spec"
                  value={formData.spec}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 text-xs font-semibold outline-none focus:border-[#FF3278] focus:bg-white transition-all cursor-pointer"
                >
                  <option value="Hypertrophy & Powerlifting">Hypertrophy & Powerlifting</option>
                  <option value="CrossFit & Functional Conditioning">CrossFit & Functional Conditioning</option>
                  <option value="Strength & Olympic Weightlifting">Strength & Olympic Weightlifting</option>
                  <option value="Yoga, Mobility & Flexibility">Yoga, Mobility & Flexibility</option>
                  <option value="Calisthenics & Bodyweight Athlete">Calisthenics & Bodyweight Athlete</option>
                  <option value="Boxing & Combat Conditioning">Boxing & Combat Conditioning</option>
                  <option value="Cardio & Weight Management">Cardio & Weight Management</option>
                  <option value="Rehabilitation & Kinetic Posture">Rehabilitation & Kinetic Posture</option>
                </select>
              </div>

              {/* Shift Timings */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Shift Timings Window</label>
                <select
                  name="trainerShift"
                  value={formData.trainerShift}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 text-xs font-semibold outline-none focus:border-[#FF3278] focus:bg-white transition-all cursor-pointer"
                >
                  <option value="Morning (06:00 AM - 02:00 PM)">Morning (06:00 AM - 02:00 PM)</option>
                  <option value="Evening (02:00 PM - 10:00 PM)">Evening (02:00 PM - 10:00 PM)</option>
                  <option value="General (09:00 AM - 06:00 PM)">General (09:00 AM - 06:00 PM)</option>
                  <option value="Night (10:00 PM - 06:00 AM)">Night (10:00 PM - 06:00 AM)</option>
                </select>
              </div>

              {/* Floor / Arena */}
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-bold text-slate-700">Assigned Floor / Arena Zone</label>
                <select
                  name="trainerArena"
                  value={formData.trainerArena}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 text-xs font-semibold outline-none focus:border-[#FF3278] focus:bg-white transition-all cursor-pointer"
                >
                  <option value="Main Strength & Conditioning Arena">Main Strength & Conditioning Arena</option>
                  <option value="Olympic Free Weights Zone">Olympic Free Weights Zone</option>
                  <option value="Calisthenics & Functional Studio">Calisthenics & Functional Studio</option>
                  <option value="HIIT & Sprint Track">HIIT & Sprint Track</option>
                  <option value="Recovery Lounge & Cryo Suite">Recovery Lounge & Cryo Suite</option>
                </select>
              </div>
            </div>
          )}

          {/* Receptionist Fields */}
          {category === "receptionist" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Gate Station */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Desk Station & Biometric Gate</label>
                <select
                  name="deskStation"
                  value={formData.deskStation}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 text-xs font-semibold outline-none focus:border-[#FF3278] focus:bg-white transition-all cursor-pointer"
                >
                  <option value="Front Desk Concierge Alpha">Front Desk Concierge Alpha (Main Turnstile)</option>
                  <option value="VIP Express Turnstile Gate A1">VIP Express Turnstile Gate A1</option>
                  <option value="Front Desk Concierge Bravo">Front Desk Concierge Bravo (West Wing)</option>
                  <option value="Night Access & Security Hub">Night Access & Security Hub</option>
                </select>
              </div>

              {/* Shift Timings */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Shift Timings Window</label>
                <select
                  name="receptionistShift"
                  value={formData.receptionistShift}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 text-xs font-semibold outline-none focus:border-[#FF3278] focus:bg-white transition-all cursor-pointer"
                >
                  <option value="Morning (08:00 AM - 04:00 PM)">Morning (08:00 AM - 04:00 PM)</option>
                  <option value="Evening (02:00 PM - 10:00 PM)">Evening (02:00 PM - 10:00 PM)</option>
                  <option value="General (09:00 AM - 06:00 PM)">General (09:00 AM - 06:00 PM)</option>
                  <option value="Night (10:00 PM - 06:00 AM)">Night (10:00 PM - 06:00 AM)</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-6 border-t border-slate-100">
          <button
            type="button"
            onClick={onBack}
            disabled={loading}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FF3278] to-[#E6004C] hover:brightness-110 text-white font-extrabold text-xs shadow-[0_4px_16px_rgba(255,50,120,0.35)] transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                Registering & Dispatching Email...
              </>
            ) : (
              <>
                <Mail size={15} />
                Create {category === "trainer" ? "Trainer" : "Receptionist"} & Email Credentials
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
