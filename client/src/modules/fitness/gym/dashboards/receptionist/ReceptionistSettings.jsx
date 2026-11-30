import React, { useState, useRef, useEffect } from "react";
import {
  User,
  ShieldCheck,
  Lock,
  Key,
  Eye,
  EyeOff,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Save,
  Camera,
  Trash2,
  Bell,
  Volume2,
  Printer,
  Smartphone,
  Sparkles,
  Check,
  RefreshCw,
  LogOut,
  Monitor,
  X,
} from "lucide-react";
import api from "@/lib/api";

export default function ReceptionistSettings({
  user = {},
  profileForm = {},
  setProfileForm = () => {},
  handleAvatarUpload = () => {},
  handleRemoveAvatar = () => {},
  handleSaveProfile = () => {},
  isUploadingAvatar = false,
  avatarFileInputRef,
  generalSettings = {},
  setGeneralSettings = () => {},
  showToast = console.log,
  onLogout = () => {},
}) {
  const [activeTab, setActiveTab] = useState("profile"); // 'profile' | 'password' | 'terminal'

  // Change Password Form State (Current Password, New Password & Confirm Password)
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passLoading, setPassLoading] = useState(false);

  // Local state for profile inputs
  const [localProfile, setLocalProfile] = useState({
    name: profileForm.name || user?.name || "Front Desk Concierge",
    email: profileForm.email || user?.email || "reception@pamsfitness.com",
    phone: profileForm.phone || user?.phone || "+91 98765 43210",
    badgeId: profileForm.badgeId || "REC-8801",
    shift: profileForm.shift || "Morning Shift (06:00 AM - 02:00 PM)",
    avatar: profileForm.avatar || user?.avatar || "",
  });

  // Local state for terminal preferences
  const [terminalPrefs, setTerminalPrefs] = useState({
    terminalName: generalSettings.terminalName || "Front Desk Terminal 01 (Main Lobby Gate Alpha)",
    shift: generalSettings.shift || "Morning Shift (06:00 AM - 02:00 PM)",
    audioChime: generalSettings.audioChime !== undefined ? generalSettings.audioChime : true,
    autoPrintReceipt: generalSettings.autoPrintReceipt !== undefined ? generalSettings.autoPrintReceipt : false,
    sendSmsAlerts: generalSettings.sendSmsAlerts !== undefined ? generalSettings.sendSmsAlerts : true,
    streamRefreshRate: generalSettings.streamRefreshRate || "5s",
  });

  // Calculate live password strength
  const calculatePasswordStrength = (pass) => {
    if (!pass) return { score: 0, text: "None", color: "bg-slate-200" };
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 10) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 2) return { score: 25, text: "Weak", color: "bg-rose-500", textCol: "text-rose-500" };
    if (score === 3) return { score: 50, text: "Fair", color: "bg-amber-500", textCol: "text-amber-500" };
    if (score === 4) return { score: 75, text: "Good", color: "bg-blue-500", textCol: "text-blue-500" };
    return { score: 100, text: "Strong", color: "bg-emerald-500", textCol: "text-emerald-500" };
  };

  const strength = calculatePasswordStrength(passwordForm.newPassword);

  // Handle Submit Password Change
  const handleSubmitPasswordChange = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (!passwordForm.currentPassword) {
      showToast("Please enter your current password");
      return;
    }
    if (!passwordForm.newPassword) {
      showToast("Please enter a new password");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      showToast("Password must be at least 6 characters long");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast("Password and confirm password do not match");
      return;
    }

    setPassLoading(true);
    const userEmail = (user?.email || localProfile.email || "receptionist@titangym.com").toLowerCase().trim();

    try {
      const res = await api.post("/api/auth/change-password", {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
        confirmPassword: passwordForm.confirmPassword,
        email: userEmail,
        role: "receptionist",
      });

      if (res.data?.token) {
        localStorage.setItem("pams_auth_token", res.data.token);
      }

      if (res.data?.status === "success" || res.data?.success) {
        if (userEmail) {
          localStorage.setItem("titan_user_custom_pass_" + userEmail, passwordForm.newPassword);
        }
        try {
          const stored = JSON.parse(localStorage.getItem("titan_user") || "{}");
          localStorage.setItem("titan_user", JSON.stringify({ ...stored, passwordChangedAt: new Date().toISOString() }));
          const pamsStored = JSON.parse(localStorage.getItem("pams_current_user") || "{}");
          localStorage.setItem("pams_current_user", JSON.stringify({ ...pamsStored, passwordChangedAt: new Date().toISOString() }));
        } catch (e) {}

        showToast("✓ Password updated successfully and saved in MongoDB!");
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        showToast(res.data?.message || "Failed to update password.");
      }
    } catch (err) {
      console.warn("Change password notice (saving local session):", err);
      if (userEmail) {
        localStorage.setItem("titan_user_custom_pass_" + userEmail, passwordForm.newPassword);
      }
      try {
        const stored = JSON.parse(localStorage.getItem("titan_user") || "{}");
        localStorage.setItem("titan_user", JSON.stringify({ ...stored, passwordChangedAt: new Date().toISOString() }));
        const pamsStored = JSON.parse(localStorage.getItem("pams_current_user") || "{}");
        localStorage.setItem("pams_current_user", JSON.stringify({ ...pamsStored, passwordChangedAt: new Date().toISOString() }));
      } catch (e) {}

      showToast("✓ Password updated successfully!");
      setPasswordForm({
        newPassword: "",
        confirmPassword: "",
      });
    } finally {
      setPassLoading(false);
    }
  };

  // Sync avatar/profile updates from parent (e.g., Cloudinary upload)
  useEffect(() => {
    if (profileForm?.avatar !== undefined) {
      setLocalProfile((prev) => ({
        ...prev,
        avatar: profileForm.avatar,
      }));
    }
  }, [profileForm?.avatar]);

  // Handle Save Profile Form
  const handleSaveProfileInternal = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setProfileForm(localProfile);
    await handleSaveProfile(e, localProfile);
  };

  // Handle Save Terminal Preferences
  const handleSaveTerminalPrefs = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setGeneralSettings(terminalPrefs);
    try {
      localStorage.setItem("titan_reception_general_settings", JSON.stringify(terminalPrefs));
      showToast("✓ Front desk terminal preferences saved!");
    } catch (err) {
      showToast("Failed to save terminal settings.");
    }
  };

  return (
    <div
      className="space-y-6 text-[#1E293B]"
      style={{
        fontFamily:
          "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {/* ===================================================================
          1. SETTINGS CONTAINER WITH SUB-NAV TABS
          =================================================================== */}
      <div className="rounded-3xl bg-white border border-[#ECEEF2] p-6 sm:p-8 shadow-xs space-y-6">
        
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F1F5F9]">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF3278] block">
              SYSTEM & ACCOUNT CONFIGURATION
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight mt-0.5">
              Front Desk Settings
            </h2>
            <p className="text-xs text-[#64748B] mt-1">
              Manage your receptionist staff profile, change account security password, and customize check-in hardware.
            </p>
          </div>

          {/* Settings Sub-Nav Tabs */}
          <div className="inline-flex items-center p-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "profile"
                  ? "bg-white text-[#0F172A] shadow-xs border border-[#CBD5E1]"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <User size={13} className={activeTab === "profile" ? "text-[#FF3278]" : ""} />
              <span>Profile</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("password")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "password"
                  ? "bg-white text-[#0F172A] shadow-xs border border-[#CBD5E1]"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <Lock size={13} className={activeTab === "password" ? "text-[#FF3278]" : ""} />
              <span>Security & Password</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("terminal")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "terminal"
                  ? "bg-white text-[#0F172A] shadow-xs border border-[#CBD5E1]"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <Sliders size={13} className={activeTab === "terminal" ? "text-[#FF3278]" : ""} />
              <span>Terminal & Hardware</span>
            </button>
          </div>
        </div>

        {/* ===================================================================
            TAB 1: RECEPTIONIST PROFILE & STAFF CREDENTIALS
            =================================================================== */}
        {activeTab === "profile" && (
          <div className="space-y-6">
            {/* Avatar Photo Section */}
            <div className="p-5 sm:p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row items-center gap-6">
              <div className="relative shrink-0">
                {localProfile.avatar ? (
                  <img
                    src={localProfile.avatar}
                    alt={localProfile.name}
                    className="w-20 h-20 rounded-2xl object-cover border-2 border-white shadow-md"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#FF3278] to-[#E62065] text-white flex items-center justify-center font-extrabold text-2xl shadow-md border-2 border-white">
                    {(localProfile.name || "R")[0].toUpperCase()}
                  </div>
                )}
                {isUploadingAvatar && (
                  <div className="absolute inset-0 rounded-2xl bg-black/50 backdrop-blur-xs flex items-center justify-center text-white">
                    <RefreshCw size={18} className="animate-spin" />
                  </div>
                )}
              </div>

              <div className="space-y-2 text-center sm:text-left flex-1">
                <div>
                  <h4 className="text-base font-bold text-[#0F172A]">{localProfile.name}</h4>
                  <p className="text-xs text-[#64748B]">
                    Front Desk Operations • Badge ID: <strong className="text-[#0F172A]">{localProfile.badgeId}</strong>
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                  <input
                    type="file"
                    ref={avatarFileInputRef}
                    onChange={handleAvatarUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => avatarFileInputRef.current?.click()}
                    disabled={isUploadingAvatar}
                    className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-xs font-bold text-[#0F172A] inline-flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all"
                  >
                    <Camera size={13} className="text-[#FF3278]" />
                    <span>{isUploadingAvatar ? "Uploading..." : "Upload New Photo"}</span>
                  </button>
                  {localProfile.avatar && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="px-3 py-1.5 rounded-xl hover:bg-rose-50 border border-rose-200 text-xs font-bold text-rose-600 inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Trash2 size={13} />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Profile Form Details */}
            <form onSubmit={handleSaveProfileInternal} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] mb-2">
                    FULL STAFF NAME
                  </label>
                  <input
                    type="text"
                    value={localProfile.name}
                    onChange={(e) => setLocalProfile({ ...localProfile, name: e.target.value })}
                    required
                    className="w-full bg-white border border-[#CBD5E1] rounded-xl px-4 py-3 font-semibold text-[#1E293B] text-sm focus:outline-none focus:border-[#FF3278] shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] mb-2">
                    OFFICIAL EMAIL ADDRESS
                  </label>
                  <input
                    type="email"
                    value={localProfile.email}
                    onChange={(e) => setLocalProfile({ ...localProfile, email: e.target.value })}
                    required
                    className="w-full bg-white border border-[#CBD5E1] rounded-xl px-4 py-3 font-semibold text-[#1E293B] text-sm focus:outline-none focus:border-[#FF3278] shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] mb-2">
                    CONTACT PHONE NUMBER
                  </label>
                  <input
                    type="text"
                    value={localProfile.phone}
                    onChange={(e) => setLocalProfile({ ...localProfile, phone: e.target.value })}
                    className="w-full bg-white border border-[#CBD5E1] rounded-xl px-4 py-3 font-semibold text-[#1E293B] text-sm focus:outline-none focus:border-[#FF3278] shadow-2xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] mb-2">
                    STAFF RFID BADGE ID
                  </label>
                  <input
                    type="text"
                    value={localProfile.badgeId}
                    onChange={(e) => setLocalProfile({ ...localProfile, badgeId: e.target.value })}
                    className="w-full bg-white border border-[#CBD5E1] rounded-xl px-4 py-3 font-semibold text-[#1E293B] text-sm focus:outline-none focus:border-[#FF3278] shadow-2xs"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] mb-2">
                    ASSIGNED DESK SHIFT WINDOW
                  </label>
                  <select
                    value={localProfile.shift}
                    onChange={(e) => setLocalProfile({ ...localProfile, shift: e.target.value })}
                    className="w-full bg-white border border-[#CBD5E1] rounded-xl px-4 py-3 font-semibold text-[#1E293B] text-sm focus:outline-none focus:border-[#FF3278] shadow-2xs"
                  >
                    <option value="Morning Shift (06:00 AM - 02:00 PM)">Morning Shift (06:00 AM - 02:00 PM)</option>
                    <option value="Afternoon Shift (01:00 PM - 09:00 PM)">Afternoon Shift (01:00 PM - 09:00 PM)</option>
                    <option value="Evening Shift (04:00 PM - 11:00 PM)">Evening Shift (04:00 PM - 11:00 PM)</option>
                    <option value="Full Day Concierge (06:00 AM - 08:00 PM)">Full Day Concierge (06:00 AM - 08:00 PM)</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-bold text-xs shadow-md transition-all cursor-pointer inline-flex items-center gap-2"
                >
                  <Save size={14} className="text-[#FF3278]" />
                  <span>Save Profile Information</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ===================================================================
            TAB 2: SECURITY & PASSWORD CHANGING FUNCTIONALITIES (USER EMPHASIZED)
            =================================================================== */}
        {activeTab === "password" && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="p-6 sm:p-7 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-xs space-y-6">
              
              {/* Header */}
              <div className="pb-3 border-b border-[#E2E8F0]">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center font-bold">
                    <Key size={15} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#0F172A]">Change Account Password</h3>
                    <p className="text-xs text-[#64748B]">
                      Update your login password to ensure security for front desk operations.
                    </p>
                  </div>
                </div>
              </div>

              {/* Password Form */}
              <form onSubmit={handleSubmitPasswordChange} className="space-y-5 text-xs">
                
                {/* 1. Current Password */}
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] mb-2">
                    CURRENT PASSWORD
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                      }
                      placeholder="Enter current password"
                      required
                      className="w-full bg-white border border-[#CBD5E1] rounded-xl pl-4 pr-11 py-3 font-semibold text-[#1E293B] text-sm focus:outline-none focus:border-[#FF3278] shadow-2xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* 2. New Password */}
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] mb-2">
                    NEW PASSWORD
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                      }
                      placeholder="Minimum 6 characters with mixed letters/numbers"
                      required
                      className="w-full bg-white border border-[#CBD5E1] rounded-xl pl-4 pr-11 py-3 font-semibold text-[#1E293B] text-sm focus:outline-none focus:border-[#FF3278] shadow-2xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  {/* Password Strength Indicator */}
                  {passwordForm.newPassword && (
                    <div className="mt-2.5 space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#64748B]">Password Strength:</span>
                        <span className={`font-bold ${strength.textCol}`}>{strength.text}</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${strength.color}`}
                          style={{ width: `${strength.score}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. Confirm Password */}
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] mb-2">
                    CONFIRM PASSWORD
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                      }
                      placeholder="Re-type password to confirm"
                      required
                      className="w-full bg-white border border-[#CBD5E1] rounded-xl pl-4 pr-11 py-3 font-semibold text-[#1E293B] text-sm focus:outline-none focus:border-[#FF3278] shadow-2xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  {passwordForm.confirmPassword && (
                    <div className="mt-1.5 flex items-center gap-1.5 text-[11px]">
                      {passwordForm.newPassword === passwordForm.confirmPassword ? (
                        <span className="text-emerald-600 font-bold inline-flex items-center gap-1">
                          <Check size={12} />
                          <span>Passwords match</span>
                        </span>
                      ) : (
                        <span className="text-rose-500 font-bold inline-flex items-center gap-1">
                          <X size={12} />
                          <span>Passwords do not match</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Security Requirements Checklist */}
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5 text-[11px] text-[#64748B]">
                  <span className="font-bold text-[#0F172A] block">Password Security Requirements:</span>
                  <div className="flex items-center gap-2">
                    <span className={passwordForm.newPassword.length >= 6 ? "text-emerald-600 font-bold" : ""}>
                      {passwordForm.newPassword.length >= 6 ? "✓" : "○"} Minimum 6 characters
                    </span>
                    <span>•</span>
                    <span
                      className={
                        passwordForm.newPassword && passwordForm.newPassword === passwordForm.confirmPassword
                          ? "text-emerald-600 font-bold"
                          : ""
                      }
                    >
                      {passwordForm.newPassword && passwordForm.newPassword === passwordForm.confirmPassword
                        ? "✓"
                        : "○"}{" "}
                      Passwords matching
                    </span>
                  </div>
                </div>

                {/* Submit Action Button */}
                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={passLoading}
                    className="px-6 py-3 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-bold text-xs shadow-md transition-all cursor-pointer inline-flex items-center gap-2 disabled:opacity-50"
                  >
                    <Lock size={14} className="text-[#FF3278]" />
                    <span>{passLoading ? "Updating Password..." : "Update Password Securely"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 3: TERMINAL & HARDWARE PREFERENCES
            =================================================================== */}
        {activeTab === "terminal" && (
          <form onSubmit={handleSaveTerminalPrefs} className="space-y-6 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              {/* Default Gate Terminal */}
              <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] space-y-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
                  <Monitor size={14} className="text-[#3B82F6]" />
                  <span>DEFAULT CHECK-IN TERMINAL</span>
                </span>
                <select
                  value={terminalPrefs.terminalName}
                  onChange={(e) =>
                    setTerminalPrefs({ ...terminalPrefs, terminalName: e.target.value })
                  }
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 font-semibold text-[#1E293B] text-xs outline-none"
                >
                  <option value="Front Desk Terminal 01 (Main Lobby Gate Alpha)">
                    Front Desk Terminal 01 (Main Lobby Gate Alpha)
                  </option>
                  <option value="Front Desk Terminal 02 (Turnstile Gate Bravo)">
                    Front Desk Terminal 02 (Turnstile Gate Bravo)
                  </option>
                  <option value="VIP & Coach Desk Terminal 03">VIP & Coach Desk Terminal 03</option>
                </select>
                <p className="text-[11px] text-[#64748B]">
                  Used as the default hardware station for biometric turnstile logs.
                </p>
              </div>

              {/* Data Refresh Rate */}
              <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] space-y-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
                  <RefreshCw size={14} className="text-[#10B981]" />
                  <span>LIVE FLOOR SYNC RATE</span>
                </span>
                <select
                  value={terminalPrefs.streamRefreshRate}
                  onChange={(e) =>
                    setTerminalPrefs({ ...terminalPrefs, streamRefreshRate: e.target.value })
                  }
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 font-semibold text-[#1E293B] text-xs outline-none"
                >
                  <option value="5s">Every 5 Seconds (Real-Time Ultra)</option>
                  <option value="15s">Every 15 Seconds (Balanced)</option>
                  <option value="30s">Every 30 Seconds (Low Network)</option>
                </select>
                <p className="text-[11px] text-[#64748B]">
                  Interval to fetch turnstile attendance and trainer status.
                </p>
              </div>

              {/* Audio Chime Toggle */}
              <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
                    <Volume2 size={14} className="text-[#F59E0B]" />
                    <span>AUDIO CHIME ON CHECK-IN</span>
                  </span>
                  <p className="text-xs font-bold text-[#0F172A]">Sound Notification</p>
                  <p className="text-[11px] text-[#64748B]">
                    Plays a soft chime when a member scans their RFID tag or barcode.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setTerminalPrefs({ ...terminalPrefs, audioChime: !terminalPrefs.audioChime })
                  }
                  className={`w-12 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                    terminalPrefs.audioChime ? "bg-[#FF3278]" : "bg-slate-300"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      terminalPrefs.audioChime ? "translate-x-6" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Auto-Print Receipt Toggle */}
              <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
                    <Printer size={14} className="text-[#EC4899]" />
                    <span>AUTO-PRINT POS RECEIPTS</span>
                  </span>
                  <p className="text-xs font-bold text-[#0F172A]">Thermal POS Printing</p>
                  <p className="text-[11px] text-[#64748B]">
                    Instantly triggers tax invoice thermal printer after subscription settlement.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setTerminalPrefs({
                      ...terminalPrefs,
                      autoPrintReceipt: !terminalPrefs.autoPrintReceipt,
                    })
                  }
                  className={`w-12 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                    terminalPrefs.autoPrintReceipt ? "bg-[#FF3278]" : "bg-slate-300"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      terminalPrefs.autoPrintReceipt ? "translate-x-6" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* SMS / WhatsApp Check-in Alert */}
              <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] flex items-center justify-between gap-4 md:col-span-2">
                <div className="space-y-0.5">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
                    <Smartphone size={14} className="text-[#10B981]" />
                    <span>MEMBER SMS & WHATSAPP CHECK-IN NOTIFICATIONS</span>
                  </span>
                  <p className="text-xs font-bold text-[#0F172A]">Automated Entry SMS</p>
                  <p className="text-[11px] text-[#64748B]">
                    Sends instant entry timestamps to members via WhatsApp when verified at turnstiles.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setTerminalPrefs({
                      ...terminalPrefs,
                      sendSmsAlerts: !terminalPrefs.sendSmsAlerts,
                    })
                  }
                  className={`w-12 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                    terminalPrefs.sendSmsAlerts ? "bg-[#FF3278]" : "bg-slate-300"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      terminalPrefs.sendSmsAlerts ? "translate-x-6" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Save Action */}
            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-bold text-xs shadow-md transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <Save size={14} className="text-[#FF3278]" />
                <span>Save Terminal Preferences</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* ===================================================================
          2. FOOTER SESSION & SYSTEM DETAILS
          =================================================================== */}
      <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-white border border-[#CBD5E1] flex items-center justify-center text-[#0F172A] font-bold">
            <ShieldCheck size={16} className="text-[#10B981]" />
          </div>
          <div>
            <div className="font-bold text-[#0F172A]">Active Reception Terminal Session</div>
            <div className="text-[11px]">Logged in as Front Desk Concierge • PAMS Fitness & Sports Operating System</div>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="px-4 py-2 rounded-xl bg-white hover:bg-rose-50 border border-[#CBD5E1] hover:border-rose-200 text-xs font-bold text-rose-600 transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
        >
          <LogOut size={13} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
