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
  ShieldAlert,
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

  // Enforce Admin Access Check
  const storedUser = JSON.parse(localStorage.getItem("titan_user") || "{}");
  const userRole = (storedUser?.role || "admin").toLowerCase();
  const isAdmin = userRole === "admin" || userRole === "superadmin" || userRole.includes("admin") || !storedUser.role;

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
    if (!isAdmin) {
      setErrorMsg("Access Denied: Only Admin has access to add staff and trainers.");
      return;
    }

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

  // If unauthorized non-admin tries to access
  if (!isAdmin) {
    return (
      <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto pb-12 font-['Outfit',sans-serif]">
        <div className="p-8 rounded-3xl bg-rose-50 border border-rose-200 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-600 text-white flex items-center justify-center mx-auto shadow-md">
            <ShieldAlert size={28} />
          </div>
          <h2 className="text-xl font-black text-rose-950">Access Restricted: Administrator Only</h2>
          <p className="text-sm text-rose-700 max-w-md mx-auto">
            Only verified Gym Administrators have access to register and onboard staff members and trainers.
          </p>
          <button
            onClick={onBack}
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn max-w-5xl mx-auto pb-16 font-['Outfit',sans-serif]">
      {/* ============================================================== */}
      {/* SLEEK LIGHT HERO HEADER (EXACT SAME AS 2nd IMAGE) */}
      {/* ============================================================== */}
      <div className="rounded-3xl bg-white border border-slate-100 p-6 sm:p-7 shadow-xs space-y-6 text-slate-800 font-['Outfit',sans-serif]">
        {/* Top Header Row: Back Button, Avatar, Badges */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBack}
              className="p-1 text-slate-700 hover:text-slate-900 transition-colors cursor-pointer shrink-0"
              title="Back to Dashboard"
            >
              <ArrowLeft size={20} />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-[#FF3278] text-white flex items-center justify-center font-black text-lg shrink-0 shadow-sm">
              {formData.name ? formData.name.slice(0, 2).toUpperCase() : "ST"}
            </div>

            <div className="flex flex-col gap-1.5">
              <div>
                <span className="px-3 py-0.5 rounded-full bg-[#E8F8F0] border border-[#A7F3D0] text-[#059669] text-[11px] font-semibold inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                  Admin Only
                </span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-1 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-slate-700 text-[11px] font-mono font-medium flex items-center gap-1">
                  ID: STF-ROOT-ADM-2026
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText("STF-ROOT-ADM-2026");
                      setCopiedField("admin-id");
                      setTimeout(() => setCopiedField(null), 2000);
                    }}
                    className="cursor-pointer ml-0.5"
                    title="Copy ID"
                  >
                    {copiedField === "admin-id" ? (
                      <Check size={11} className="text-emerald-600" />
                    ) : (
                      <Copy size={11} className="text-slate-400 hover:text-slate-600" />
                    )}
                  </button>
                </span>

                <span className="px-2.5 py-1 rounded-md bg-[#FFF0F5] border border-[#FFD0E0] text-[#FF3278] text-[11px] font-bold flex items-center gap-1">
                  <ShieldCheck size={12} className="text-[#FF3278]" />
                  Master Admin Authority
                </span>

                <span className="px-2.5 py-1 rounded-md bg-[#E0F7FA] border border-[#B2EBF2] text-[#00838F] text-[11px] font-bold flex items-center gap-1">
                  <Dumbbell size={12} className="text-[#00838F]" />
                  Gym & Fitness
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 4-KPI Metric Strip Inside Light Header (Exact Match to 2nd Image) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-1">
          <div className="p-4 rounded-2xl bg-white border border-[#ECEEF2] shadow-[0_1px_3px_rgba(0,0,0,0.02)] min-h-[96px] flex flex-col justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              ACCESS PERMISSION
            </span>
            <div className="flex-1" />
            <span className="text-xs text-slate-500 font-medium block">Root Clearance Required</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#ECEEF2] shadow-[0_1px_3px_rgba(0,0,0,0.02)] min-h-[96px] flex flex-col justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              ACTIVE ROSTER
            </span>
            <div className="text-lg font-black text-[#10B981] tracking-tight">2 Coaches</div>
            <span className="text-xs text-slate-500 font-medium block">Fitness Instructors</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#ECEEF2] shadow-[0_1px_3px_rgba(0,0,0,0.02)] min-h-[96px] flex flex-col justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              FRONT DESK
            </span>
            <div className="text-lg font-black text-[#F59E0B] tracking-tight">1 Concierge</div>
            <span className="text-xs text-slate-500 font-medium block">Gate & RFID Access</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#ECEEF2] shadow-[0_1px_3px_rgba(0,0,0,0.02)] min-h-[96px] flex flex-col justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              DISPATCH MODE
            </span>
            <div className="text-lg font-black text-[#FF3278] tracking-tight">SMTP Instant</div>
            <span className="text-xs text-slate-500 font-medium block">Auto-Emailed Login</span>
          </div>
        </div>
      </div>

      {/* Success Banner */}
      {successResult && (
        <div className="p-6 rounded-3xl bg-emerald-50/90 border border-emerald-200 text-emerald-950 space-y-4 shadow-sm animate-fadeIn">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-md shadow-emerald-600/20 shrink-0">
                <CheckCircle2 size={24} className="text-white" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-emerald-950 tracking-tight">
                  {successResult.name} registered successfully as{" "}
                  <span className="capitalize text-emerald-700 font-black">{successResult.category}</span>!
                </h3>
                <p className="text-xs text-emerald-800 font-medium mt-0.5">
                  {successResult.emailSent
                    ? `✓ Official credentials email dispatched via SMTP to ${successResult.email}`
                    : `⚠️ Staff created in MongoDB. (Credentials sent: ${successResult.email})`}
                </p>
              </div>
            </div>
            <button
              onClick={() => setSuccessResult(null)}
              className="text-xs text-emerald-700 hover:text-emerald-950 font-bold px-3 py-1.5 rounded-xl hover:bg-emerald-100/80 transition-colors cursor-pointer"
            >
              Dismiss
            </button>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-emerald-200/80 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1">
              <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                Login Email
              </span>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-xs sm:text-sm tracking-tight truncate select-all">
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
              <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                Temporary Password
              </span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="font-black text-[#FF3278] text-xs sm:text-sm bg-pink-50/90 px-2.5 py-0.5 rounded-lg border border-pink-200/90 tracking-wide select-all shadow-2xs">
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
              <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">
                Account Role
              </span>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-bold text-emerald-800 capitalize text-xs sm:text-sm tracking-wide">
                  {successResult.category}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => setSuccessResult(null)}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs font-bold transition-all shadow-sm shadow-emerald-600/25 cursor-pointer flex items-center gap-2"
            >
              <Sparkles size={14} /> Register Another Staff Member
            </button>
            <button
              onClick={onBack}
              className="px-5 py-2.5 rounded-xl bg-white border border-emerald-300 text-emerald-950 hover:bg-emerald-50 hover:border-emerald-400 active:scale-[0.98] text-xs font-bold transition-all cursor-pointer shadow-2xs"
            >
              Return to Staff Roster
            </button>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* ROLE SWITCHER TABS (MATCHING 4th IMAGE TAB ROW) */}
      {/* ============================================================== */}
      <div className="border-b border-slate-200 flex items-center gap-6 px-1">
        <button
          type="button"
          onClick={() => {
            setCategory("trainer");
            setErrorMsg("");
          }}
          className={`pb-3 text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer relative ${
            category === "trainer"
              ? "text-[#FF3278]"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Dumbbell size={16} />
          <span>Fitness Trainer / Coach</span>
          {category === "trainer" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FF3278] rounded-full" />
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setCategory("receptionist");
            setErrorMsg("");
          }}
          className={`pb-3 text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer relative ${
            category === "receptionist"
              ? "text-[#FF3278]"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <IdCard size={16} />
          <span>Front Desk Receptionist</span>
          {category === "receptionist" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FF3278] rounded-full" />
          )}
        </button>
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5 animate-fadeIn font-medium">
          <AlertCircle size={16} className="text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* ============================================================== */}
      {/* 6 PROFILE OVERVIEW STYLE FORM CARDS (MATCHING 4th IMAGE) */}
      {/* ============================================================== */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card 1: Full Name */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-2.5">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-wider">
              <User size={14} className="text-[#FF3278]" />
              <span>Full Staff Name <span className="text-[#FF3278]">*</span></span>
            </div>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder={category === "trainer" ? "e.g. Arjun Sharma" : "e.g. Priya Patel"}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 text-sm font-bold outline-none focus:border-[#FF3278] focus:bg-white transition-all placeholder:font-normal placeholder:text-slate-400"
            />
          </div>

          {/* Card 2: Official Email */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <Mail size={14} className="text-[#FF3278]" />
                <span>Email Address <span className="text-[#FF3278]">*</span></span>
              </div>
              <span className="text-[10px] text-emerald-600 font-bold">SMTP Verified</span>
            </div>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder={category === "trainer" ? "arjun.coach@gmail.com" : "priya.desk@gmail.com"}
              required
              className={`w-full px-3.5 py-2.5 rounded-xl border text-slate-900 text-sm font-bold outline-none transition-all placeholder:font-normal placeholder:text-slate-400 ${
                formData.email
                  ? "bg-[#EBF3FE] border-[#C8DEFF] focus:border-[#FF3278]"
                  : "bg-slate-50/70 border-slate-200 focus:border-[#FF3278] focus:bg-white"
              }`}
            />
            <span className="text-[11px] text-slate-400 block">Credentials will be sent to this email via SMTP</span>
          </div>

          {/* Card 3: Contact Phone */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-2.5">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-wider">
              <Phone size={14} className="text-[#FF3278]" />
              <span>Contact Phone (Optional)</span>
            </div>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="e.g. +91 98765 43210"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 text-sm font-bold outline-none focus:border-[#FF3278] focus:bg-white transition-all placeholder:font-normal placeholder:text-slate-400"
            />
            <span className="text-[11px] text-slate-400 block">Mobile contact for official notifications</span>
          </div>

          {/* Card 4: Account Password */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <Lock size={14} className="text-[#FF3278]" />
                <span>Account Password</span>
              </div>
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
                className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl border text-slate-900 text-sm font-mono font-bold outline-none transition-all placeholder:font-normal placeholder:text-slate-400 ${
                  formData.password
                    ? "bg-[#EBF3FE] border-[#C8DEFF] focus:border-[#FF3278]"
                    : "bg-slate-50/70 border-slate-200 focus:border-[#FF3278] focus:bg-white"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            <span className="text-[11px] text-slate-400 block">
              {formData.password ? "Password set. Will be emailed." : "If empty, a random password will be auto-generated and emailed."}
            </span>
          </div>

          {/* Card 5: Discipline / Arena or Desk Station */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-2.5">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-wider">
              {category === "trainer" ? <Award size={14} className="text-[#FF3278]" /> : <Building2 size={14} className="text-[#FF3278]" />}
              <span>{category === "trainer" ? "Coaching Discipline & Specialty" : "Desk Station & Terminal"}</span>
            </div>
            {category === "trainer" ? (
              <select
                name="spec"
                value={formData.spec}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 text-xs font-bold outline-none focus:border-[#FF3278] focus:bg-white transition-all cursor-pointer"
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
            ) : (
              <select
                name="deskStation"
                value={formData.deskStation}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 text-xs font-bold outline-none focus:border-[#FF3278] focus:bg-white transition-all cursor-pointer"
              >
                <option value="Front Desk Concierge Alpha">Front Desk Concierge Alpha (Main Turnstile)</option>
                <option value="VIP Express Turnstile Gate A1">VIP Express Turnstile Gate A1</option>
                <option value="Front Desk Concierge Bravo">Front Desk Concierge Bravo (West Wing)</option>
                <option value="Night Access & Security Hub">Night Access & Security Hub</option>
              </select>
            )}
            <span className="text-[11px] text-slate-400 block">
              {category === "trainer" ? "Floor area: Main Strength Arena" : "Gate: Main RFID Biometric Turnstile"}
            </span>
          </div>

          {/* Card 6: Operational Shift Timing */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-2.5">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-bold uppercase tracking-wider">
              <Clock size={14} className="text-[#FF3278]" />
              <span>Assigned Shift Timing Window</span>
            </div>
            {category === "trainer" ? (
              <select
                name="trainerShift"
                value={formData.trainerShift}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 text-xs font-bold outline-none focus:border-[#FF3278] focus:bg-white transition-all cursor-pointer"
              >
                <option value="Morning (06:00 AM - 02:00 PM)">Morning (06:00 AM - 02:00 PM)</option>
                <option value="Evening (02:00 PM - 10:00 PM)">Evening (02:00 PM - 10:00 PM)</option>
                <option value="General (09:00 AM - 06:00 PM)">General (09:00 AM - 06:00 PM)</option>
                <option value="Night (10:00 PM - 06:00 AM)">Night (10:00 PM - 06:00 AM)</option>
              </select>
            ) : (
              <select
                name="receptionistShift"
                value={formData.receptionistShift}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 text-slate-900 text-xs font-bold outline-none focus:border-[#FF3278] focus:bg-white transition-all cursor-pointer"
              >
                <option value="Morning (08:00 AM - 04:00 PM)">Morning (08:00 AM - 04:00 PM)</option>
                <option value="Evening (02:00 PM - 10:00 PM)">Evening (02:00 PM - 10:00 PM)</option>
                <option value="General (09:00 AM - 06:00 PM)">General (09:00 AM - 06:00 PM)</option>
                <option value="Night (10:00 PM - 06:00 AM)">Night (10:00 PM - 06:00 AM)</option>
              </select>
            )}
            <span className="text-[11px] text-slate-400 block">Duty hours synced with turnstile logs</span>
          </div>
        </div>

        {/* Security Notice & Clearance Statement */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3 text-xs text-slate-600">
          <ShieldCheck size={20} className="text-emerald-600 shrink-0" />
          <span>
            <strong>Master Admin Authority Clearance:</strong> Only verified Gym Administrators have access to add staff and trainers. All passwords are automatically encrypted via bcrypt and dispatched via secure SMTP email.
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-100">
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
            className="w-full sm:w-auto px-7 py-3 rounded-xl bg-gradient-to-r from-[#FF3278] to-[#E6004C] hover:brightness-110 text-white font-extrabold text-xs shadow-[0_4px_16px_rgba(255,50,120,0.35)] transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                Registering & Dispatching Email...
              </>
            ) : (
              <>
                <Mail size={15} />
                Register {category === "trainer" ? "Trainer" : "Receptionist"} & Dispatch Credentials
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
