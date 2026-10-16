import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Crown,
  LogOut,
  Settings,
  Menu,
  X,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Phone,
  Mail,
  MapPin,
  Edit2,
  ShoppingBag,
  QrCode,
  Headphones,
  Layers,
  ShoppingCart,
  AlertCircle,
  Plus,
  CalendarCheck,
  CreditCard,
  Flame,
  Activity,
  Zap,
  Download,
  FileText,
  UserCheck,
  ArrowUpRight,
  Sparkles,
  Search,
  Filter,
  RefreshCw,
  Printer,
  Copy,
  Check,
  User,
  Calendar,
  Heart,
  ZoomIn,
  Maximize2,
  Key,
  Eye,
  EyeOff,
  Lock,
} from "lucide-react";
import QRCode from "qrcode";
import { useAuth } from "@/context/AuthContext";
import { useLandingPageCMS } from "@/context/LandingPageCMSContext";
import api from "@/lib/api";
import ThermalReceiptPrinter from "@/modules/fitness/gym/dashboards/shared/ThermalReceiptPrinter";
import ToastNotificationStack from "@/components/ui/ToastNotificationStack";
import WorkoutStreakGraph from "./WorkoutStreakGraph";
import gymPushupsImg from "@/assets/gym_pushups.jpg";

// Custom SVG Icons matching the PAMS member portal design
const SteamBowlIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2B2F38" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8h1a4 4 0 0 1 0 8h-1"></path>
    <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path>
    <line x1="6" y1="1" x2="6" y2="4"></line>
    <line x1="10" y1="1" x2="10" y2="4"></line>
    <line x1="14" y1="1" x2="14" y2="4"></line>
  </svg>
);

const DownloadInvoiceIcon = () => (
  <div className="relative inline-flex items-center justify-center">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <polyline points="14 2 14 8 20 8"></polyline>
      <line x1="12" y1="18" x2="12" y2="12"></line>
      <line x1="9" y1="15" x2="12" y2="18"></line>
      <line x1="15" y1="15" x2="12" y2="18"></line>
    </svg>
  </div>
);

const RupeeRibbonIcon = () => (
  <div className="text-slate-700">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"></path>
      <path d="M8 7h8"></path>
      <path d="M8 11h8"></path>
      <path d="M8 7v10"></path>
      <path d="M8 11c3 0 5 1 5 3s-2 3-5 3"></path>
    </svg>
  </div>
);

export default function CustomerDashboard({
  user: propUser,
  onLogout,
  onBackToHome,
  onOpenBookingMembership,
  initialTab: propInitialTab,
}) {
  const { user: authUser, logout, setUser: setAuthUser } = useAuth();
  const user = propUser || authUser || {};
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { cmsData } = useLandingPageCMS();

  // Helper to normalize tab names and aliases
  const normalizeTab = (t) => {
    if (!t) return "orders";
    const clean = String(t).toLowerCase().trim();
    if (clean === "attendance" || clean === "checkin" || clean === "check-in") return "attendance";
    if (clean === "payments" || clean === "billing" || clean === "payment") return "payments";
    if (clean === "subscriptions" || clean === "membership" || clean === "packs") return "subscriptions";
    if (clean === "account" || clean === "personal" || clean === "profile") return "account";
    if (clean === "support" || clean === "feedback") return "support";
    if (clean === "orders" || clean === "passes") return "orders";
    return "orders";
  };

  // Active Main Tab
  const rawTab = propInitialTab || searchParams.get("tab") || "orders";
  const [activeTab, setActiveTab] = useState(normalizeTab(rawTab));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Expanded Order Details state
  const [selectedBookingDetails, setSelectedBookingDetails] = useState(null);
  const [receiptModalData, setReceiptModalData] = useState(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [editProfileModalOpen, setEditProfileModalOpen] = useState(false);

  // Dynamic Turnstile PIN & Pass Generation State
  const [currentDynamicPin, setCurrentDynamicPin] = useState("849 201");
  const [pinCopied, setPinCopied] = useState(false);
  const [passGeneratedAt, setPassGeneratedAt] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [zoomedQrOpen, setZoomedQrOpen] = useState(false);

  const generateRandomPin = () => {
    const p1 = Math.floor(100 + Math.random() * 900);
    const p2 = Math.floor(100 + Math.random() * 900);
    const newPin = `${p1} ${p2}`;
    setCurrentDynamicPin(newPin);
    setPassGeneratedAt(
      new Date().toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    );
    return newPin;
  };

  const handleOpenQrPass = () => {
    generateRandomPin();
    setQrModalOpen(true);
  };

  const handleCopyPin = () => {
    const cleanPin = currentDynamicPin.replace(/\s+/g, "");
    if (navigator.clipboard) {
      navigator.clipboard.writeText(cleanPin);
      setPinCopied(true);
      showToast("✓ Pass PIN copied to clipboard!");
      setTimeout(() => setPinCopied(false), 2000);
    }
  };

  // Sync dynamic PIN to localStorage for receptionist desk verification
  useEffect(() => {
    const cleanPin = currentDynamicPin.replace(/\s+/g, "");
    try {
      localStorage.setItem("pams_customer_active_pin", cleanPin);
      localStorage.setItem("pams_otp_shiva", cleanPin);
      if (user?.name) {
        localStorage.setItem(`pams_otp_${user.name.toLowerCase()}`, cleanPin);
      }
      if (user?.id || user?._id) {
        localStorage.setItem(`pams_otp_${user.id || user._id}`, cleanPin);
      }
    } catch (e) {}
  }, [currentDynamicPin, user]);

  // Generate realistic authentic QR code image whenever user or PIN changes
  useEffect(() => {
    const passId =
      user.membership?.passId ||
      user.membershipPassId ||
      (user._id
        ? `PAMS-MB-${String(user._id).slice(-6).toUpperCase()}`
        : "PAMS-MB-0A129F");
    const payload = JSON.stringify({
      brand: "PAMS FITNESS & SPORTS",
      passId,
      athlete: user.name || user.fullName || "Member",
      otp: currentDynamicPin.replace(/\s+/g, ""),
      valid: "24/7_TURNSTILE_ACCESS",
      issuedAt: new Date().toISOString(),
    });

    QRCode.toDataURL(payload, {
      width: 480,
      margin: 1,
      errorCorrectionLevel: "H",
      color: {
        dark: "#09090b",
        light: "#ffffff",
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.warn("QR generation error:", err));
  }, [user, currentDynamicPin]);

  // Attendance & Check-In State
  const [attendanceLogs, setAttendanceLogs] = useState([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [cooldownRemaining, setCooldownRemaining] = useState(null);
  const [activeCheckInLog, setActiveCheckInLog] = useState(null);
  const [attendanceSearchQuery, setAttendanceSearchQuery] = useState("");

  // Payments State
  const [paymentsList, setPaymentsList] = useState([]);
  const [paymentsLoading, setPaymentsLoading] = useState(false);

  // Helper to format address cleanly without [object Object]
  const formatAddress = (addr) => {
    if (!addr) return "Not provided";
    if (typeof addr === "string") return addr.trim() || "Not provided";
    if (typeof addr === "object") {
      const parts = [addr.street, addr.city, addr.state, addr.pincode].filter(Boolean);
      return parts.length > 0 ? parts.join(", ") : "Not provided";
    }
    return "Not provided";
  };

  const getInitialProfile = useCallback((u) => {
    let g = u.gender || "";
    let d = u.dob || "";
    let emergency = u.emergencyContact || "";

    // Check if customer exists in receptionist local registry for genuine values
    try {
      const savedCusts = localStorage.getItem("titan_reception_customers");
      if (savedCusts) {
        const list = JSON.parse(savedCusts);
        const match = list.find(
          (c) =>
            (c.email && u.email && c.email.toLowerCase() === u.email.toLowerCase()) ||
            (c.name && u.name && c.name.toLowerCase() === u.name.toLowerCase())
        );
        if (match) {
          if (match.gender) g = match.gender;
          if (match.dob) d = match.dob;
          if (match.emergencyContactName || match.emergencyContactPhone) {
            emergency = match.emergencyContactPhone
              ? `${match.emergencyContactName} (${match.emergencyContactPhone})`
              : match.emergencyContactName;
          }
        }
      }
    } catch (e) {}

    // Discard legacy fake dummy values
    if (d === "1998-05-14") d = "";
    if (g === "Male" && (u.name || "").toLowerCase().includes("niharika")) g = "Female";

    return {
      name: u.name || u.fullName || "",
      email: u.email || "",
      phone: u.phone || "",
      gender: g,
      dob: d,
      address: formatAddress(u.address),
      emergencyContact: emergency,
    };
  }, []);

  // Profile Form state - using ONLY actual user data
  const [profileForm, setProfileForm] = useState(() => getInitialProfile(user));

  // Sync profileForm when user changes
  useEffect(() => {
    if (user) {
      setProfileForm(getInitialProfile(user));
    }
  }, [user, getInitialProfile]);

  // Support ticket form state
  const [supportMessage, setSupportMessage] = useState("");
  const [supportCategory, setSupportCategory] = useState("General Query");

  // Change Password Form State (keeping only password & confirm password)
  const [passwordForm, setPasswordForm] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwordForm.newPassword) {
      showToast("Please enter a new password", "error");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      showToast("Password must be at least 6 characters long", "error");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast("Passwords do not match. Please verify and retry.", "error");
      return;
    }

    setPasswordLoading(true);
    try {
      const res = await api.post("/api/auth/change-password", {
        newPassword: passwordForm.newPassword,
      });

      if (res.data?.status === "success" || res.data?.success) {
        showToast("✓ Password changed successfully! Your new password is now active.", "success");
        setPasswordForm({ newPassword: "", confirmPassword: "" });
      } else {
        showToast(res.data?.message || "Failed to update password", "error");
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Failed to update password";
      showToast(`Error: ${msg}`, "error");
    } finally {
      setPasswordLoading(false);
    }
  };

  // Toast Notifications
  const [toastsList, setToastsList] = useState([]);
  const showToast = (msg, type = "info") => {
    const id = Date.now() + Math.random();
    setToastsList((prev) => [...prev, { id, message: msg, type }]);
    setTimeout(() => {
      setToastsList((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const dismissToast = (id) => {
    setToastsList((prev) => prev.filter((t) => t.id !== id));
  };

  // Sync tab with URL
  useEffect(() => {
    const qTab = searchParams.get("tab");
    if (qTab) {
      setActiveTab(normalizeTab(qTab));
    }
  }, [searchParams]);

  const handleTabChange = (tabId) => {
    const resolved = normalizeTab(tabId);
    setActiveTab(resolved);
    setSearchParams({ tab: resolved });
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Fetch Attendance history
  const fetchAttendance = async () => {
    const identifier = user._id || user.email || user.customerId || user.name;
    if (!identifier) return;
    setAttendanceLoading(true);
    try {
      const res = await api.get(`/api/attendance/customer/${encodeURIComponent(identifier)}`);
      if (res.data?.data) {
        setAttendanceLogs(res.data.data);
        const active = res.data.data.find((l) => l.status === "Active Inside");
        setActiveCheckInLog(active || null);
      }
    } catch (err) {
      console.warn("Fetch customer attendance error:", err.message);
    } finally {
      setAttendanceLoading(false);
    }
  };

  // Check if user has real active membership or orders
  const hasActiveMembership = Boolean(
    user?.hasActiveMembership === true ||
    (user?.membershipStatus && user.membershipStatus.toLowerCase() === "active") ||
    (user?.membership?.status && user.membership?.status.toLowerCase() === "active") ||
    (Boolean(user?.membershipPlan) &&
      user.membershipPlan !== "No Active Plan" &&
      user.membershipPlan !== "No Membership" &&
      user.membershipPlan.trim() !== "")
  );

  // Fetch Payments history
  const fetchPayments = async () => {
    setPaymentsLoading(true);
    try {
      let fetchedPayments = [];
      try {
        const res = await api.get("/api/payments");
        if (res.data?.data && Array.isArray(res.data.data)) {
          const myEmail = (user.email || "").toLowerCase().trim();
          const myName = (user.name || user.fullName || "").toLowerCase().trim();
          const myId = String(user._id || user.id || "");

          fetchedPayments = res.data.data.filter((p) => {
            if (p.userId && String(p.userId) === myId) return true;
            if (p.customerEmail && p.customerEmail.toLowerCase().trim() === myEmail) return true;
            if (p.customer && p.customer.toLowerCase().trim() === myName) return true;
            if (p.customerName && p.customerName.toLowerCase().trim() === myName) return true;
            return false;
          });
        }
      } catch (apiErr) {
        console.warn("API payments fetch notice:", apiErr.message);
      }

      // Check receptionist customer registry for local/offline payments
      if (fetchedPayments.length === 0) {
        try {
          const savedCusts = localStorage.getItem("titan_reception_customers");
          if (savedCusts) {
            const list = JSON.parse(savedCusts);
            const myEmail = (user.email || "").toLowerCase().trim();
            const myName = (user.name || user.fullName || "").toLowerCase().trim();
            const match = list.find(
              (c) =>
                (c.email && c.email.toLowerCase().trim() === myEmail) ||
                (c.name && c.name.toLowerCase().trim() === myName)
            );
            if (match && match.payments && match.payments.length > 0) {
              fetchedPayments = match.payments.map((p) => ({
                id: p.id || p.invoiceId,
                invoiceId: p.id || p.invoiceId,
                customer: match.name,
                customerEmail: match.email,
                customerPhone: match.phone,
                type: "Membership",
                plan: p.desc || match.plan || "Membership Plan",
                amount: typeof p.amount === "number" ? p.amount : parseInt(String(p.amount || "").replace(/[^\d]/g, ""), 10) || match.amountPaid || 0,
                method: p.method || match.paymentMethod || "Online / UPI",
                date: p.date || match.startDate || "Today",
                status: p.status || "Paid",
              }));
            }
          }
        } catch (e) {}
      }

      // Fallback: If user has recorded amountPaid in User database/profile
      if (fetchedPayments.length === 0 && user.amountPaid && Number(user.amountPaid) > 0) {
        const invId = `INV-MEM-${String(user._id || "9482").slice(-6).toUpperCase()}`;
        const planName = user.membershipPlan || user.plan || "PRO ALL-ACCESS BIOMETRIC";
        const amountNum = Number(user.amountPaid);
        const dateStr = user.membershipStartDate
          ? new Date(user.membershipStartDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
          : (user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "Today");

        fetchedPayments = [
          {
            id: invId,
            invoiceId: invId,
            customer: user.name || user.fullName || "Member",
            customerEmail: user.email || "--",
            customerPhone: user.phone || "--",
            type: "Membership",
            plan: planName,
            amount: amountNum,
            method: user.paymentMethod || "Cash",
            date: dateStr,
            status: "Paid",
          },
        ];
      }

      setPaymentsList(fetchedPayments);
    } catch (err) {
      console.warn("Fetch payments error:", err.message);
    } finally {
      setPaymentsLoading(false);
    }
  };

  // Initial Fetch for attendance & payments
  useEffect(() => {
    if (user?._id || user?.email || user?.customerId || user?.name) {
      fetchAttendance();
      fetchPayments();
    }
  }, [user?._id, user?.email]);

  // Handle Quick 1-Tap Check-In
  const handleQuickCheckIn = async () => {
    if (isCheckingIn) return;
    setIsCheckingIn(true);
    try {
      const payload = {
        customerId: user.customerId || (user._id ? `CUST-${String(user._id).slice(-4).toUpperCase()}` : "CUST-801"),
        userId: user._id || null,
        name: user.name || user.fullName || "Athlete Member",
        email: user.email || "",
        phone: user.phone || "",
        plan: user.membershipPlan || "PRO MEMBERSHIP",
        terminal: "Turnstile Gate Alpha-1 (Main Arena)",
        verification: "Customer Portal 1-Tap",
      };
      const res = await api.post("/api/attendance/quick-checkin", payload);
      if (res.data?.status === "already_checked_in") {
        showToast(`⚠️ ${res.data.message}`, "warning");
        setCooldownRemaining(res.data.data?.timeRemainingStr || "Active cooldown");
        return;
      }
      showToast("🎉 Check-In Successful! Welcome to PAMS Fitness Arena.", "success");
      setCooldownRemaining(null);
      await fetchAttendance();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Failed to check in";
      if (err.response?.data?.status === "already_checked_in") {
        showToast(`⚠️ ${msg}`, "warning");
        setCooldownRemaining(err.response.data.data?.timeRemainingStr || "Cooldown active");
      } else {
        showToast(`Error: ${msg}`, "error");
      }
    } finally {
      setIsCheckingIn(false);
    }
  };

  // Handle Quick Check-Out / Clock-Out
  const handleQuickCheckOut = async (logId) => {
    if (!logId || isCheckingOut) return;
    setIsCheckingOut(true);
    try {
      await api.put(`/api/attendance/${logId}/checkout`);
      showToast("✓ Checked out successfully! Great workout session completed.", "success");
      setActiveCheckInLog(null);
      await fetchAttendance();
    } catch (err) {
      showToast("Error checking out: " + (err.response?.data?.message || err.message), "error");
    } finally {
      setIsCheckingOut(false);
    }
  };

  // Generate dynamic heatmap data for WorkoutStreakGraph
  const streakData = useMemo(() => {
    const dataMap = new Map();
    (attendanceLogs || []).forEach((l) => {
      const dateKey = l.date || (l.createdAt ? new Date(l.createdAt).toISOString().slice(0, 10) : null);
      if (dateKey) {
        dataMap.set(dateKey, {
          date: dateKey,
          count: (dataMap.get(dateKey)?.count || 0) + 1,
          duration: l.duration || "1 hr 15 mins",
          workout: l.plan || "Gym Floor & Functional Conditioning",
          level: 3,
        });
      }
    });
    return Array.from(dataMap.values());
  }, [attendanceLogs]);

  // Construct Real Orders from user data without hardcoded dummy entries
  const ordersList = [];
  if (hasActiveMembership) {
    const planName = user.membershipPlan || user.membership?.plan || user.plan || "Active Membership Pass";
    const amountStr = user.amountPaid ? `₹ ${Number(user.amountPaid).toLocaleString("en-IN")}` : "--";
    const dateStr = user.membershipStartDate
      ? new Date(user.membershipStartDate).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
      : user.createdAt
      ? new Date(user.createdAt).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
      : "Active Pass";

    ordersList.push({
      id: user.membership?.passId || user.membershipPassId || user.orderId || (user._id ? `PASS-${String(user._id).slice(-6).toUpperCase()}` : "MEM-ACTIVE"),
      title: planName,
      program: planName,
      athlete: user.name || user.fullName || "Member",
      date: dateStr,
      paid: amountStr,
      paymentMode: user.paymentMode || user.paymentMethod || "Online / Card",
      mrp: amountStr,
      discount: "₹ 0.00",
      basePrice: amountStr,
      image: gymPushupsImg,
      time: "All-Day Arena Access",
      status: user.membershipStatus || user.membership?.status || "Active",
    });
  }

  // Handle Download Invoice
  const handleDownloadInvoice = (order) => {
    const amountVal = order.amount || order.paid || user.amountPaid || "₹ 2,499";
    const amountNum = typeof amountVal === "number" ? amountVal : parseInt(String(amountVal).replace(/[^\d]/g, ""), 10) || 2499;

    setReceiptModalData({
      orderId: order.invoiceId || order.id || `INV-${Date.now().toString().slice(-6)}`,
      id: order.invoiceId || order.id || `INV-${Date.now().toString().slice(-6)}`,
      date: order.date || new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      time: "10:30 AM",
      customerName: user.name || user.fullName || order.customer || "Member",
      customerEmail: user.email || order.customerEmail || "--",
      customerPhone: user.phone || order.customerPhone || "--",
      paymentMethod: order.paymentMode || order.method || user.paymentMethod || "Online / Card",
      paymentStatus: "PAID & VERIFIED",
      subtotal: amountNum,
      tax: 0,
      amount: `₹ ${Number(amountNum).toLocaleString("en-IN")}`,
      total: `₹ ${Number(amountNum).toLocaleString("en-IN")}`,
      items: [
        {
          name: order.title || order.plan || "PAMS Arena Membership Pass",
          qty: 1,
          price: `₹ ${Number(amountNum).toLocaleString("en-IN")}`,
        },
      ],
    });
    showToast("Official tax invoice ready for download!");
  };

  // Handle Profile Save
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const updatedUser = { ...user, ...profileForm };
    if (setAuthUser) setAuthUser(updatedUser);
    try {
      localStorage.setItem("pams_current_user", JSON.stringify(updatedUser));
      localStorage.setItem("titan_user", JSON.stringify(updatedUser));
      const userId = user._id || user.id;
      if (userId) {
        await api.put(`/api/users/${userId}`, {
          name: profileForm.name,
          phone: profileForm.phone,
          gender: profileForm.gender,
          dob: profileForm.dob,
          address: profileForm.address,
          emergencyContact: profileForm.emergencyContact,
        });
      }
    } catch (err) {
      console.warn("Update profile API error:", err.message);
    }
    setEditProfileModalOpen(false);
    showToast("✓ Profile information updated successfully!");
  };

  // Handle Support Submit
  const handleSupportSubmit = (e) => {
    e.preventDefault();
    if (!supportMessage.trim()) return;
    setSupportMessage("");
    showToast("✓ Support request submitted to front desk.");
  };

  // Handle Explore Membership Plans - redirects directly to landing page membership section as logged in
  const handleExploreMembershipPlans = () => {
    if (onBackToHome) {
      onBackToHome();
      setTimeout(() => {
        const el = document.getElementById("pass-pricing") || document.getElementById("membership");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    } else {
      navigate("/#pass-pricing");
    }
  };

  const navItems = [
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "attendance", label: "Attendance", icon: CalendarCheck },
    { id: "payments", label: "Payments", icon: CreditCard },
    { id: "subscriptions", label: "Active Packs and Subscription", icon: Layers },
    { id: "account", label: "Account", icon: Settings },
    { id: "support", label: "Support", icon: Headphones },
    { id: "logout", label: "Logout", icon: LogOut, isLogout: true },
  ];

  const displayName = user.name || user.fullName || (user.email ? user.email.split("@")[0] : "Member");

  return (
    <div className="h-screen w-full bg-[#FAFAFA] text-slate-900 font-sans flex flex-col antialiased overflow-hidden">
      {/* Mobile Top Bar */}
      <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3.5 flex items-center justify-between sticky top-0 z-30 shadow-xs shrink-0">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <span className="font-bold text-base text-slate-900 tracking-tight">
            {navItems.find((n) => n.id === activeTab)?.label || "Member Portal"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            if (onBackToHome) onBackToHome();
            else navigate("/");
          }}
          className="text-xs font-bold text-slate-600 hover:text-slate-900 px-2.5 py-1 rounded-md bg-slate-100"
        >
          Home
        </button>
      </div>

      <div className="flex-1 flex w-full h-full min-h-0 overflow-hidden">
        {/* ========================================================= */}
        {/* LEFT SIDEBAR (EXACT MATCH TO PAMS SCREENSHOT)          */}
        {/* ========================================================= */}
        <aside
          className={`
            fixed inset-y-0 left-0 z-40 w-72 bg-white border-r border-slate-200/90 flex flex-col justify-between transition-transform duration-300 ease-in-out
            lg:static lg:translate-x-0 lg:h-full lg:min-h-0 shrink-0 select-none overflow-y-auto
            ${mobileMenuOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"}
          `}
        >
          <div className="flex flex-col h-full py-6">
            {/* Top Profile Header */}
            <div className="px-6 pb-6 mb-2 flex items-center gap-4">
              <div className="w-14 h-14 rounded-full border border-slate-200/90 bg-white flex items-center justify-center text-slate-800 shadow-xs shrink-0 font-bold text-lg">
                {user.avatar && user.avatar.trim() ? (
                  <img src={user.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                ) : (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                )}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-extrabold text-base text-slate-900 truncate tracking-tight">
                  {displayName}
                </span>
                <button
                  type="button"
                  onClick={() => handleTabChange("account")}
                  className="text-[11px] font-bold text-[#FF3278] hover:text-[#E02467] uppercase tracking-wider text-left transition-colors cursor-pointer mt-0.5 inline-flex items-center gap-1"
                >
                  VIEW PROFILE
                </button>
              </div>
            </div>

            {/* Navigation Menu Links */}
            <nav className="flex-1 px-3 space-y-1" aria-label="Member Portal Navigation">
              {navItems.map((item) => {
                const IconComponent = item.icon;
                const isActive = activeTab === item.id;

                if (item.isLogout) {
                  return (
                    <div key={item.id} className="pt-4 mt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          if (onLogout) onLogout();
                          else logout();
                        }}
                        className="w-full relative flex items-center justify-between px-4 py-3 text-sm font-semibold text-slate-700 hover:text-red-600 hover:bg-red-50/50 rounded-xl transition-all cursor-pointer group"
                      >
                        <span className="group-hover:translate-x-0.5 transition-transform">{item.label}</span>
                        <IconComponent size={18} className="text-slate-600 group-hover:text-red-600" />
                      </button>
                    </div>
                  );
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTabChange(item.id)}
                    className={`w-full relative flex items-center justify-between px-4 py-3.5 text-sm transition-all cursor-pointer ${
                      isActive
                        ? "text-[#FF3278] font-bold bg-rose-50/20"
                        : "text-slate-800 font-medium hover:text-slate-950 hover:bg-slate-50/80 rounded-xl"
                    }`}
                  >
                    <span className="truncate pr-2">{item.label}</span>
                    <IconComponent
                      size={18}
                      className={`${isActive ? "text-[#FF3278]" : "text-slate-700"}`}
                    />
                    {/* Pink Right Vertical Active Bar */}
                    {isActive && (
                      <div className="absolute right-0 top-0 bottom-0 w-1 bg-[#FF3278] rounded-l" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Bottom Brand Stamp */}
            <div className="px-6 pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  if (onBackToHome) onBackToHome();
                  else navigate("/");
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors flex items-center gap-1.5"
              >
                <span>← Back to Website</span>
              </button>
              <span className="text-[10px] font-mono text-slate-400">PAMS v2.4</span>
            </div>
          </div>
        </aside>

        {/* Mobile Backdrop */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-30 lg:hidden backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* ========================================================= */}
        {/* RIGHT MAIN CONTENT AREA                                   */}
        {/* ========================================================= */}
        <main className="flex-1 h-full min-h-0 p-6 sm:p-10 bg-[#FAFAFA] overflow-y-auto">
          <div className="max-w-5xl w-full pb-16">
          {/* Header Title Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-slate-200/70">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {activeTab === "orders" && "All Orders"}
                {activeTab === "attendance" && "Attendance & Check-In"}
                {activeTab === "payments" && "Payment & Billing History"}
                {activeTab === "subscriptions" && "Active Packs & Subscriptions"}
                {activeTab === "account" && "Account & Profile Settings"}
                {activeTab === "support" && "Member Support & Concierge"}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                {activeTab === "orders" && "View all your active fitness pass receipts, payment summaries, and tax invoices."}
                {activeTab === "attendance" && "Live turnstile check-in status, RFID scan gate entry, workout streak matrix, and attendance logs."}
                {activeTab === "payments" && "Track verified pass payment receipts, tax breakdown invoices, and renewal statements."}
                {activeTab === "subscriptions" && "Your active arena access passes, turnstile biometric RFID gate access & QR scanner."}
                {activeTab === "account" && "Manage your personal profile details, password, and contact preferences."}
                {activeTab === "support" && "Connect with PAMS front desk, trainers, or raise an immediate assistance request."}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {hasActiveMembership && (
                <button
                  type="button"
                  onClick={handleOpenQrPass}
                  className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-xs font-bold text-slate-700 hover:text-slate-900 shadow-xs transition-all flex items-center gap-2 cursor-pointer"
                  title="Open Digital RFID Pass"
                >
                  <QrCode size={15} className="text-[#FF3278]" />
                  <span>RFID Gate Pass</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (onBackToHome) onBackToHome();
                  else navigate("/");
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>Back to Home</span>
              </button>
            </div>
          </div>

          {/* ========================================================= */}
          {/* TAB 1: ALL ORDERS                                         */}
          {/* ========================================================= */}
          {activeTab === "orders" && (
            <div className="space-y-6 max-w-4xl">
              {ordersList.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-4xl space-y-4 shadow-xs">
                  <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 mx-auto">
                    <ShoppingCart size={28} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">No Orders Found</h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                      You have not placed any orders or purchased membership passes yet. Your invoices and active pass orders will appear here once booked.
                    </p>
                  </div>
                  {onOpenBookingMembership && (
                    <button
                      type="button"
                      onClick={() => onOpenBookingMembership("gym", "Pro")}
                      className="px-5 py-2.5 rounded-xl bg-[#FF3278] hover:bg-[#E02467] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
                    >
                      Browse Membership Passes
                    </button>
                  )}
                </div>
              ) : (
                ordersList.map((b) => (
                  <div key={b.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-shadow hover:shadow-md">
                    {/* 1. TOP HEADER ROW */}
                    <div className="p-6 flex items-start justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full border border-slate-300/90 flex items-center justify-center bg-white shrink-0 shadow-xs">
                          <SteamBowlIcon />
                        </div>
                        <div className="flex flex-col">
                          <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                            {b.title || b.program}
                          </h3>
                          <span className="text-xs text-slate-500 font-mono font-medium mt-0.5">
                            {b.id}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end shrink-0">
                        <span className="text-lg sm:text-xl font-black text-slate-900">
                          {b.paid}
                        </span>
                        <span className="text-xs text-slate-500 font-medium mt-0.5">
                          {b.date}
                        </span>
                      </div>
                    </div>

                    {/* 2. MIDDLE NESTED PREVIEW CARD */}
                    <div className="px-6 pb-4">
                      <div className="bg-white border border-slate-200/90 rounded-xl p-3 flex items-center gap-4 w-fit max-w-md shadow-xs">
                        <img
                          src={b.image || gymPushupsImg}
                          alt={b.title}
                          className="w-16 h-12 sm:w-20 sm:h-14 rounded-lg object-cover shrink-0 border border-slate-100"
                        />
                        <div className="flex flex-col min-w-0">
                          <h4 className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                            {b.title || b.program}
                          </h4>
                          <button
                            type="button"
                            onClick={() => setSelectedBookingDetails(selectedBookingDetails === b.id ? null : b.id)}
                            className="text-xs font-bold text-slate-800 hover:text-[#FF3278] cursor-pointer inline-flex items-center gap-1 mt-1 transition-colors text-left"
                          >
                            <span>See details</span>
                            <span>›</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Optional Expanded Details Pane */}
                    {selectedBookingDetails === b.id && (
                      <div className="mx-6 mb-4 bg-slate-50 border border-slate-200/80 rounded-xl p-4.5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 animate-fadeIn">
                        <div>
                          <strong className="text-slate-900 font-bold">Athlete Name:</strong> {b.athlete}
                        </div>
                        <div>
                          <strong className="text-slate-900 font-bold">Slot Timing:</strong> {b.time}
                        </div>
                        <div className="sm:col-span-2">
                          <strong className="text-slate-900 font-bold">Pass Inclusions:</strong> Full Gym Floor, Cardio Cinema, Locker Facility, Biometric RFID Turnstile Gate Pass
                        </div>
                        <div className="sm:col-span-2">
                          <strong className="text-slate-900 font-bold">Arena Facility:</strong> PAMS Fitness Arena, Main Campus
                        </div>
                      </div>
                    )}

                    {/* 3. DOWNLOAD INVOICE ACTION */}
                    <div className="px-6 pb-5">
                      <button
                        type="button"
                        onClick={() => handleDownloadInvoice(b)}
                        className="inline-flex items-center gap-2.5 text-[#FF3278] hover:text-[#E02467] font-extrabold text-xs uppercase tracking-wider transition-opacity cursor-pointer group"
                      >
                        <DownloadInvoiceIcon />
                        <span className="group-hover:underline">DOWNLOAD INVOICE</span>
                      </button>
                    </div>

                    {/* 4. BOTTOM PANEL WITH METADATA */}
                    <div className="bg-[#F9FAFB] border-t border-slate-200/80 p-5 sm:p-6 flex items-start gap-4">
                      <div className="mt-0.5 shrink-0">
                        <RupeeRibbonIcon />
                      </div>
                      <div className="flex-1 flex flex-col gap-2.5">
                        <div className="flex justify-between items-center text-xs sm:text-sm">
                          <span className="text-slate-500 font-medium">Payment Mode</span>
                          <span className="text-slate-800 font-bold">{b.paymentMode}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs sm:text-sm">
                          <span className="text-slate-500 font-medium">MRP</span>
                          <span className="text-slate-800 font-bold">{b.mrp}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs sm:text-sm">
                          <span className="text-slate-500 font-medium">Price Discount</span>
                          <span className="text-slate-800 font-bold">{b.discount}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs sm:text-sm pt-1 border-t border-slate-200/60">
                          <span className="text-slate-600 font-semibold">Base Price</span>
                          <span className="text-slate-900 font-extrabold">{b.basePrice}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 2: ATTENDANCE & CHECK-IN                              */}
          {/* ========================================================= */}
          {activeTab === "attendance" && (
            <div className="space-y-6 max-w-4xl">
              {/* 1. LIVE CHECK-IN STATUS & TURNSTILE CLOCK-IN CONSOLE */}
              <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-black text-white shadow-xl relative overflow-hidden">
                <div className="absolute right-0 top-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
                
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      {activeCheckInLog ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-black uppercase tracking-wider">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                          <span>Active Inside Arena</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-slate-300 border border-white/15 text-xs font-semibold uppercase tracking-wider">
                          <Clock size={13} className="text-slate-400" />
                          <span>Off-Campus / Ready for Session</span>
                        </span>
                      )}
                      <span className="text-xs text-slate-400 font-mono">
                        Terminal: Gate Alpha-1
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                      {activeCheckInLog ? "Session in Progress" : "Instant Arena Check-In"}
                    </h2>

                    <p className="text-xs text-slate-300 max-w-lg leading-relaxed">
                      {activeCheckInLog
                        ? `Checked in today at ${activeCheckInLog.timeIn || "09:30 AM"} via ${activeCheckInLog.gate || activeCheckInLog.terminal || "Turnstile Gate Alpha-1"}. Tap Clock-Out when leaving.`
                        : "Clock in with 1-tap or hold your digital RFID QR code at the turnstile biometric gate scanner."}
                    </p>
                  </div>

                  {/* Actions Right Side */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                    {activeCheckInLog ? (
                      <button
                        type="button"
                        disabled={isCheckingOut}
                        onClick={() => handleQuickCheckOut(activeCheckInLog._id || activeCheckInLog.id)}
                        className="px-6 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        <Clock size={16} />
                        <span>{isCheckingOut ? "Clocking Out..." : "Clock Out & End Session"}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isCheckingIn}
                        onClick={handleQuickCheckIn}
                        className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#FF3278] to-[#E02467] hover:brightness-110 text-white font-extrabold text-xs shadow-lg shadow-rose-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        <Zap size={16} />
                        <span>{isCheckingIn ? "Verifying Gate..." : "⚡ 1-Tap Arena Check-In"}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleOpenQrPass}
                      className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <QrCode size={16} className="text-[#FF3278]" />
                      <span>RFID QR Pass</span>
                    </button>
                  </div>
                </div>

                {/* Cooldown Warning Notice */}
                {cooldownRemaining && (
                  <div className="mt-5 p-3.5 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-200 text-xs flex items-center gap-2.5">
                    <AlertCircle size={16} className="text-amber-400 shrink-0" />
                    <span>
                      6-Hour Cooldown Active: Next eligible check-in available in <strong>{cooldownRemaining}</strong>.
                    </span>
                  </div>
                )}

                {/* Gate Pass Inclusions */}
                <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div className="space-y-1">
                    <span className="text-slate-400 block font-medium">Turnstile Gate PIN</span>
                    <span className="text-white font-mono font-bold text-sm tracking-wider">
                      {user.rfidPin || user.pin || currentDynamicPin || "--"}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-400 block font-medium">Biometric Access</span>
                    <span className="text-emerald-400 font-bold">24/7 Gate Entry</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-400 block font-medium">Active Pass Tier</span>
                    <span className="text-white font-bold">{user.membershipPlan || (hasActiveMembership ? "Active Pass" : "No Active Plan")}</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-400 block font-medium">Cooldown Policy</span>
                    <span className="text-slate-300 font-bold">6-Hour Gap Sync</span>
                  </div>
                </div>
              </div>

              {/* 2. FOUR METRIC STATS CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Check-Ins</span>
                    <CalendarCheck size={18} className="text-[#FF3278]" />
                  </div>
                  <div className="text-2xl font-black text-slate-900 font-mono">
                    {attendanceLogs.length}
                  </div>
                  <span className="text-[11px] text-emerald-600 font-medium">● Verified arena logs</span>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Current Streak</span>
                    <Flame size={18} className="text-amber-500" />
                  </div>
                  <div className="text-2xl font-black text-slate-900 font-mono">
                    {attendanceLogs.length > 0 ? `${streakData.length} Days` : "0 Days"}
                  </div>
                  <span className="text-[11px] text-amber-600 font-medium">
                    {attendanceLogs.length > 0 ? "🔥 Active workout logs" : "No active streak yet"}
                  </span>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pass Status</span>
                    <Activity size={18} className="text-emerald-500" />
                  </div>
                  <div className="text-2xl font-black text-slate-900 font-mono">
                    {hasActiveMembership ? "Active" : "Inactive"}
                  </div>
                  <span className="text-[11px] text-emerald-600 font-medium">
                    {hasActiveMembership ? "● RFID Gate Access Enabled" : "No active pass"}
                  </span>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Arena Visits</span>
                    <Clock size={18} className="text-blue-500" />
                  </div>
                  <div className="text-2xl font-black text-slate-900 font-mono">
                    {attendanceLogs.length}
                  </div>
                  <span className="text-[11px] text-slate-500 font-medium">Recorded sessions</span>
                </div>
              </div>

              {/* 3. WORKOUT STREAK HEATMAP MATRIX */}
              <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Workout Consistency Matrix</h3>
                    <p className="text-xs text-slate-500">Interactive activity heatmap tracking your daily check-in intensity.</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-mono text-[11px] font-bold self-start sm:self-auto">
                    LIVE SYNC
                  </span>
                </div>

                <WorkoutStreakGraph data={streakData} variant="github" />
              </div>

              {/* 4. ATTENDANCE LOGS HISTORY TABLE */}
              <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Verified Check-In History</h3>
                    <p className="text-xs text-slate-500">Chronological turnstile biometric and portal check-in events.</p>
                  </div>

                  <button
                    type="button"
                    onClick={fetchAttendance}
                    disabled={attendanceLoading}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                  >
                    <RefreshCw size={13} className={attendanceLoading ? "animate-spin" : ""} />
                    <span>Refresh Logs</span>
                  </button>
                </div>

                {/* Table / List Container */}
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Log ID</th>
                        <th className="py-3 px-4">Time In</th>
                        <th className="py-3 px-4">Time Out</th>
                        <th className="py-3 px-4">Gate / Terminal</th>
                        <th className="py-3 px-4">Verification</th>
                        <th className="py-3 px-4 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {attendanceLogs.length > 0 ? (
                        attendanceLogs.map((log) => {
                          const isCurrentActive = log.status === "Active Inside";
                          return (
                            <tr key={log._id || log.id || log.logId} className="hover:bg-slate-50/80 transition-colors">
                              <td className="py-3.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                                {log.date || (log.createdAt ? new Date(log.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "Today")}
                              </td>
                              <td className="py-3.5 px-4 font-mono text-slate-500 whitespace-nowrap">
                                {log.logId || log.id || "LOG-8491"}
                              </td>
                              <td className="py-3.5 px-4 font-bold text-slate-800 whitespace-nowrap">
                                {log.timeIn || log.in || "09:30 AM"}
                              </td>
                              <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                                {log.timeOut || log.out || "--"}
                              </td>
                              <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                                {log.gate || log.terminal || "Turnstile Gate Alpha-1"}
                              </td>
                              <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                                <span className="inline-flex items-center gap-1 text-[11px] text-slate-700 font-medium">
                                  <ShieldCheck size={13} className="text-[#FF3278]" />
                                  <span>{log.verification || "Turnstile Biometric"}</span>
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                <span
                                  className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                    isCurrentActive
                                      ? "bg-emerald-100 text-emerald-800 animate-pulse"
                                      : "bg-slate-100 text-slate-700"
                                  }`}
                                >
                                  {log.status || "Completed"}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-slate-400">
                            <CalendarCheck size={28} className="mx-auto mb-2 text-slate-300" />
                            <p className="font-semibold text-xs text-slate-600">No attendance records found</p>
                            <p className="text-[11px] text-slate-400 mt-0.5">Your turnstile check-ins and session logs will appear here.</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 3: PAYMENTS & BILLING                                 */}
          {/* ========================================================= */}
          {activeTab === "payments" && (
            <div className="space-y-6 max-w-4xl">
              {/* 1. FINANCIAL & MEMBERSHIP OVERVIEW (3 BENTO CARDS) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Invested</span>
                    <CreditCard size={18} className="text-[#FF3278]" />
                  </div>
                  <div className="text-2xl font-black text-slate-900 font-mono">
                    {paymentsList.length > 0
                      ? `₹ ${paymentsList.reduce((sum, p) => sum + (Number(p.amount) || 0), 0).toLocaleString("en-IN")}`
                      : user.amountPaid
                      ? `₹ ${Number(user.amountPaid).toLocaleString("en-IN")}`
                      : "₹ 0.00"}
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium">All-time passes & subscriptions</p>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Billing Plan</span>
                    <Crown size={18} className="text-amber-500" />
                  </div>
                  <div className="text-base font-black text-slate-900 truncate">
                    {user.membershipPlan || (hasActiveMembership ? "Active Plan" : "No Active Plan")}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold">
                    {hasActiveMembership ? (
                      <span className="text-emerald-600 inline-flex items-center gap-1"><CheckCircle2 size={13} /> Paid & Active</span>
                    ) : (
                      <span className="text-slate-400">No active billing</span>
                    )}
                  </span>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Payment Method</span>
                    <ShieldCheck size={18} className="text-blue-500" />
                  </div>
                  <div className="text-base font-bold text-slate-900">
                    {user.paymentMethod || "--"}
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium">Verified Gateway Settlement</p>
                </div>
              </div>

              {/* 2. TRANSACTION HISTORY & TAX INVOICES */}
              <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Payment & Billing History</h3>
                    <p className="text-xs text-slate-500">Official GST tax invoices, renewal receipts, and transaction records.</p>
                  </div>

                  <button
                    type="button"
                    onClick={fetchPayments}
                    disabled={paymentsLoading}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                  >
                    <RefreshCw size={13} className={paymentsLoading ? "animate-spin" : ""} />
                    <span>Refresh Ledger</span>
                  </button>
                </div>

                {/* Table Container */}
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="py-3 px-4">Invoice ID</th>
                        <th className="py-3 px-4">Description / Plan</th>
                        <th className="py-3 px-4">Payment Mode</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paymentsList.length > 0 ? (
                        paymentsList.map((p) => (
                          <tr key={p.id || p.invoiceId} className="hover:bg-slate-50/80 transition-colors">
                            <td className="py-3.5 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                              {p.invoiceId || p.id}
                            </td>
                            <td className="py-3.5 px-4 text-slate-800 font-medium whitespace-nowrap">
                              {p.plan || p.title || "Membership Access"}
                            </td>
                            <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                              {p.method || p.paymentMode || "Online / UPI"}
                            </td>
                            <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                              {p.date || "Active Pass"}
                            </td>
                            <td className="py-3.5 px-4 font-black text-slate-900 whitespace-nowrap">
                              ₹ {Number(p.amount || 2499).toLocaleString("en-IN")}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                {p.status || "Paid"}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleDownloadInvoice(p)}
                                className="px-3 py-1.5 rounded-lg bg-rose-50 text-[#FF3278] hover:bg-rose-100 font-bold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <Download size={13} />
                                <span>Invoice</span>
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-slate-400">
                            <CreditCard size={28} className="mx-auto mb-2 text-slate-300" />
                            <p className="font-semibold text-xs text-slate-600">No payment transactions found</p>
                            <p className="text-[11px] text-slate-400 mt-0.5">Invoices and membership receipts will appear here once processed.</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 3. QUICK PASS RENEWAL & UPGRADE CTA */}
              <div className="p-6 rounded-2xl bg-slate-100 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Need to Renew or Upgrade Your Pass?</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Explore Elite multi-arena access, personal training packages, and sports sessions.</p>
                </div>
                <button
                  type="button"
                  onClick={handleExploreMembershipPlans}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer"
                >
                  Explore Membership Plans
                </button>
              </div>
            </div>
          )}



          {/* ========================================================= */}
          {/* TAB 3: ACTIVE PACKS AND SUBSCRIPTION                      */}
          {/* ========================================================= */}
          {activeTab === "subscriptions" && (
            <div className="space-y-6 max-w-4xl">
              {hasActiveMembership ? (
                <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-black text-white shadow-xl relative overflow-hidden">
                  <div className="absolute right-0 top-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-0.5 rounded-full bg-[#FF3278] text-white text-[10px] font-black uppercase tracking-wider">
                          ACTIVE MEMBERSHIP
                        </span>
                        <span className="text-xs text-emerald-400 font-bold">● Active Status</span>
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                        {user.membershipPlan || user.membership?.plan || "Membership Pass"}
                      </h2>
                      <p className="text-xs text-slate-300 font-mono">
                        Pass ID: {user.membership?.passId || user.membershipPassId || "--"} • Valid till {user.membershipExpiry || user.membership?.validTill || "--"}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleOpenQrPass}
                      className="px-5 py-3 rounded-2xl bg-white text-slate-900 font-extrabold text-xs shadow-lg hover:bg-slate-100 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
                    >
                      <QrCode size={16} className="text-[#FF3278]" />
                      <span>Scan Biometric Gate QR</span>
                    </button>
                  </div>

                  {/* Included Disciplines */}
                  <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                    <div className="space-y-1">
                      <span className="text-slate-400 block font-medium">Gym & Fitness Floor</span>
                      <span className="text-white font-bold">Unlimited Access</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-slate-400 block font-medium">Sports Arena</span>
                      <span className="text-white font-bold">Standard Access</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-slate-400 block font-medium">Locker & Facility</span>
                      <span className="text-white font-bold">Included</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-slate-400 block font-medium">RFID Turnstile Access</span>
                      <span className="text-white font-bold">24/7 Gate Entry</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-4xl space-y-4 shadow-xs">
                  <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 mx-auto">
                    <Layers size={28} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">No Active Membership Pass</h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                      You do not have an active fitness or sports membership pass. Activate a membership to enjoy full arena access and digital turnstile entry.
                    </p>
                  </div>
                  {onOpenBookingMembership && (
                    <button
                      type="button"
                      onClick={() => onOpenBookingMembership("gym", "Pro")}
                      className="px-5 py-2.5 rounded-xl bg-[#FF3278] hover:bg-[#E02467] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
                    >
                      Activate Membership Pass
                    </button>
                  )}
                </div>
              )}
            </div>
          )}



          {/* ========================================================= */}
          {/* TAB 5: ACCOUNT & PROFILE SETTINGS                         */}
          {/* ========================================================= */}
          {activeTab === "account" && (
            <div className="space-y-6 max-w-4xl">
              <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <h3 className="font-bold text-slate-900 text-base">Personal Profile Details</h3>
                  <button
                    type="button"
                    onClick={() => setEditProfileModalOpen(true)}
                    className="px-3.5 py-1.5 rounded-lg bg-rose-50 text-[#FF3278] border border-rose-200 hover:bg-rose-100 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <Edit2 size={13} />
                    <span>Edit Profile</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
                  <div className="space-y-1">
                    <span className="text-slate-400 font-medium">Full Name</span>
                    <div className="text-sm font-bold text-slate-900">{profileForm.name || "--"}</div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-400 font-medium">Email Address</span>
                    <div className="text-sm font-bold text-slate-900">{profileForm.email || "--"}</div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-400 font-medium">Contact Phone Number</span>
                    <div className="text-sm font-bold text-slate-900 font-mono">{profileForm.phone || "--"}</div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-400 font-medium">Gender & Date of Birth</span>
                    <div className="text-sm font-bold text-slate-900">
                      {profileForm.gender && profileForm.dob
                        ? `${profileForm.gender} • ${profileForm.dob}`
                        : profileForm.gender || profileForm.dob || "Not provided"}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-400 font-medium">Emergency Contact</span>
                    <div className="text-sm font-bold text-slate-900">{profileForm.emergencyContact || "Not provided"}</div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-slate-400 font-medium">Residential Address</span>
                    <div className="text-sm font-bold text-slate-900">{profileForm.address || "Not provided"}</div>
                  </div>
                </div>
              </div>

              {/* CHANGE PASSWORD CARD */}
              <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5">
                <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Change Password</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Update your account login password. Keep your credentials secure.
                    </p>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-rose-50 text-[#FF3278] flex items-center justify-center font-bold">
                    <Key size={18} />
                  </div>
                </div>

                <form onSubmit={handleChangePassword} className="space-y-4 max-w-xl">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        New Password <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type={showNewPassword ? "text" : "password"}
                          value={passwordForm.newPassword}
                          onChange={(e) =>
                            setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                          }
                          placeholder="Enter new password"
                          required
                          className="w-full h-10 px-3.5 pr-10 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#FF3278]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        >
                          {showNewPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Confirm Password <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          value={passwordForm.confirmPassword}
                          onChange={(e) =>
                            setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                          }
                          placeholder="Re-type new password"
                          required
                          className="w-full h-10 px-3.5 pr-10 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#FF3278]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        >
                          {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={passwordLoading}
                      className="px-5 py-2.5 rounded-xl bg-[#FF3278] hover:bg-[#E02467] text-white text-xs font-bold transition-all shadow-xs cursor-pointer inline-flex items-center gap-2 disabled:opacity-50"
                    >
                      {passwordLoading ? (
                        <>
                          <RefreshCw size={13} className="animate-spin" />
                          <span>Updating...</span>
                        </>
                      ) : (
                        <>
                          <Key size={13} />
                          <span>Change Password</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 6: MEMBER SUPPORT                                     */}
          {/* ========================================================= */}
          {activeTab === "support" && (
            <div className="space-y-6 max-w-4xl">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#FF3278] flex items-center justify-center font-bold">
                    <Phone size={18} />
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">24/7 Front Desk</h4>
                  <p className="text-xs text-slate-500 font-mono">{cmsData?.brand?.phone || "+91 98765 43210"}</p>
                </div>
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                    <Mail size={18} />
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">Email Support</h4>
                  <p className="text-xs text-slate-500">{cmsData?.brand?.email || "support@pamsfitness.com"}</p>
                </div>
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                    <MapPin size={18} />
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">Arena Campus</h4>
                  <p className="text-xs text-slate-500">{cmsData?.brand?.address || "PAMS Fitness & Sports Arena"}</p>
                </div>
              </div>

              {/* Submit Ticket Form */}
              <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
                <h3 className="font-bold text-slate-900 text-base">Submit Assistance Query</h3>
                <form onSubmit={handleSupportSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-500 mb-1 block">Category</label>
                      <select
                        value={supportCategory}
                        onChange={(e) => setSupportCategory(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 outline-none"
                      >
                        <option value="General Query">General Query</option>
                        <option value="Gate Turnstile Pass Issue">Gate Turnstile Pass Issue</option>
                        <option value="Personal Trainer Request">Personal Trainer Request</option>
                        <option value="Invoice & Payment Support">Invoice & Payment Support</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 mb-1 block">Your Message</label>
                    <textarea
                      rows={3}
                      value={supportMessage}
                      onChange={(e) => setSupportMessage(e.target.value)}
                      placeholder="Describe your request or feedback for the fitness team..."
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 outline-none focus:bg-white focus:border-[#FF3278]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Send Query to Front Desk
                  </button>
                </form>
              </div>
            </div>
          )}
          </div>
        </main>
      </div>

      {/* ========================================================= */}
      {/* MODAL: EDIT PROFILE                                       */}
      {/* ========================================================= */}
      {editProfileModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-fadeIn">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <h3 className="font-extrabold text-lg text-slate-900">Update Profile Details</h3>
              <button
                type="button"
                onClick={() => setEditProfileModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-800"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Full Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  placeholder="Enter full name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 outline-none focus:border-[#FF3278]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Gender</label>
                  <select
                    value={profileForm.gender}
                    onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 outline-none focus:border-[#FF3278] bg-white cursor-pointer"
                  >
                    <option value="">Select Gender</option>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={profileForm.dob}
                    onChange={(e) => setProfileForm({ ...profileForm, dob: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 outline-none focus:border-[#FF3278]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    placeholder="Enter phone number"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 outline-none focus:border-[#FF3278]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Emergency Contact</label>
                  <input
                    type="text"
                    value={profileForm.emergencyContact}
                    onChange={(e) => setProfileForm({ ...profileForm, emergencyContact: e.target.value })}
                    placeholder="Enter emergency contact"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 outline-none focus:border-[#FF3278]"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Residential Address</label>
                <input
                  type="text"
                  value={profileForm.address}
                  onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                  placeholder="Enter address"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 outline-none focus:border-[#FF3278]"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditProfileModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#FF3278] hover:bg-[#E02467] text-white font-bold transition-colors cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}



      {/* ========================================================= */}
      {/* MODAL: RFID GATE TURNSTILE DIGITAL ATHLETE PASS            */}
      {/* ========================================================= */}
      {qrModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setQrModalOpen(false);
          }}
        >
          <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden font-['Outfit',sans-serif] text-slate-900 animate-fadeIn my-auto">
            {/* Top Pass Brand Bar */}
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#FF3278] flex items-center justify-center text-white font-black text-sm shadow-md">
                  P
                </div>
                <div>
                  <h3 className="font-extrabold text-sm tracking-tight text-white uppercase">
                    {cmsData?.brand?.name || "PAMS FITNESS & SPORTS"}
                  </h3>
                  <p className="text-[11px] text-slate-400">Official Digital Athlete Turnstile Pass</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  GATE ACTIVE
                </span>
                <button
                  type="button"
                  onClick={() => setQrModalOpen(false)}
                  className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all cursor-pointer"
                  aria-label="Close Pass"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Pass Body Content */}
            <div className="p-6 sm:p-7 space-y-6">
              {/* Member Profile Header Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-md">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-white shrink-0 overflow-hidden font-extrabold text-xl shadow-inner">
                    {user.avatar && user.avatar.trim() ? (
                      <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[#FF3278]">{displayName.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-black text-lg text-white tracking-tight">{displayName}</h4>
                      <CheckCircle2 size={15} className="text-[#FF3278]" />
                    </div>
                    <div className="text-xs text-rose-300 font-bold mt-0.5">
                      {user.membershipPlan || user.membership?.plan || user.plan || "Annual All-Access Arena Membership"}
                    </div>
                  </div>
                </div>

                <div className="sm:text-right text-xs">
                  <span className="text-slate-400 block font-medium">Pass Identifier</span>
                  <span className="font-mono font-bold text-sm text-emerald-400 tracking-wider block mt-0.5">
                    {user.membership?.passId || user.membershipPassId || (user._id ? `PAMS-MB-${String(user._id).slice(-6).toUpperCase()}` : "PAMS-MB-849201")}
                  </span>
                </div>
              </div>

              {/* Dynamic QR & Random Turnstile OTP PIN Key Section */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white border border-slate-800 shadow-lg">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                  {/* Left: Realistic Dynamic QR Code */}
                  <div className="flex flex-col items-center justify-center space-y-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setZoomedQrOpen(true)}
                      className="w-36 h-36 bg-white rounded-2xl p-2 flex items-center justify-center shadow-xl relative group cursor-pointer hover:scale-105 active:scale-95 transition-all duration-200 border-2 border-transparent hover:border-[#FF3278]"
                      title="Click to Enlarge Realistic QR"
                    >
                      {qrDataUrl ? (
                        <img
                          src={qrDataUrl}
                          alt="Turnstile QR Pass"
                          className="w-full h-full object-contain rounded-lg"
                        />
                      ) : (
                        <div className="animate-pulse flex items-center justify-center text-slate-400 text-xs">
                          Generating QR...
                        </div>
                      )}

                      {/* Floating Zoom Badge Overlay on Hover */}
                      <div className="absolute inset-0 bg-black/40 backdrop-blur-xs rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white gap-1 text-[10px] font-bold">
                        <ZoomIn size={20} className="text-[#FF3278]" />
                        <span>Click to Enlarge</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setZoomedQrOpen(true)}
                      className="text-[9px] font-mono text-emerald-400 hover:text-emerald-300 font-bold tracking-widest uppercase flex items-center gap-1 cursor-pointer"
                    >
                      <ZoomIn size={11} />
                      <span>TAP QR TO ENLARGE</span>
                    </button>
                  </div>

                  {/* Right: Dynamic Random PIN & Controls */}
                  <div className="flex-1 space-y-3 text-center sm:text-left">
                    <div>
                      <div className="flex items-center justify-center sm:justify-between gap-2">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                          Dynamic Turnstile PIN
                        </span>
                        <span className="text-[10px] text-emerald-400 font-mono">● LIVE</span>
                      </div>
                      <div className="text-3xl sm:text-4xl font-black font-mono tracking-widest text-white mt-1 py-1 px-3 rounded-xl bg-white/5 border border-white/10 text-center sm:text-left inline-block sm:block">
                        {currentDynamicPin}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                      <button
                        type="button"
                        onClick={generateRandomPin}
                        className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FF3278] to-[#E02467] hover:brightness-110 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
                        title="Generate a fresh randomized gate PIN"
                      >
                        <RefreshCw size={13} className="animate-spin-once" />
                        <span>Generate New PIN</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleCopyPin}
                        className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer border border-white/15"
                      >
                        {pinCopied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                        <span>{pinCopied ? "Copied!" : "Copy PIN"}</span>
                      </button>
                    </div>

                    <p className="text-[10px] text-slate-400 leading-relaxed pt-1">
                      {passGeneratedAt ? `Generated at ${passGeneratedAt}. ` : ""}
                      PIN regenerates automatically on each pass open for 100% turnstile security.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Actions Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Printer size={14} />
                <span>Print Pass</span>
              </button>

              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                className="px-6 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ENLARGED FULL-SIZE REALISTIC QR SCANNER            */}
      {/* ========================================================= */}
      {zoomedQrOpen && (
        <div
          className="fixed inset-0 z-[160] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomedQrOpen(false);
          }}
        >
          <div className="bg-white rounded-3xl max-w-sm sm:max-w-md w-full p-6 sm:p-8 text-center shadow-2xl border border-slate-200 relative animate-fadeIn space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#FF3278] text-white flex items-center justify-center font-black text-xs">
                  P
                </div>
                <div className="text-left">
                  <h4 className="font-black text-sm text-slate-900 tracking-tight uppercase">Turnstile QR Pass</h4>
                  <span className="text-[10px] font-mono text-slate-500 font-bold">
                    {user.membership?.passId || user.membershipPassId || (user._id ? `PAMS-MB-${String(user._id).slice(-6).toUpperCase()}` : "PAMS-MB-0A129F")}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setZoomedQrOpen(false)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Enlarged High-Resolution Realistic QR Card */}
            <div className="relative mx-auto w-64 h-64 sm:w-72 sm:h-72 bg-white rounded-2xl p-3 border-2 border-slate-200/90 shadow-xl flex items-center justify-center">
              {/* Corner alignment guide lines */}
              <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#FF3278]" />
              <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#FF3278]" />
              <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#FF3278]" />
              <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#FF3278]" />

              {qrDataUrl && (
                <img
                  src={qrDataUrl}
                  alt="Enlarged Realistic QR Code"
                  className="w-full h-full object-contain"
                />
              )}
            </div>

            {/* Dynamic OTP PIN Box */}
            <div className="p-3.5 rounded-2xl bg-slate-900 text-white flex items-center justify-between px-5">
              <div className="text-left">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Dynamic Gate PIN</span>
                <span className="text-2xl font-black font-mono tracking-widest text-[#FF3278]">
                  {currentDynamicPin}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyPin}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer border border-white/10"
              >
                {pinCopied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                <span>{pinCopied ? "Copied" : "Copy"}</span>
              </button>
            </div>

            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Hold this enlarged QR code 10–15 cm in front of the arena turnstile camera or keypad reader.
            </p>

            <button
              type="button"
              onClick={() => setZoomedQrOpen(false)}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-all cursor-pointer"
            >
              Done & Close Fullscreen
            </button>
          </div>
        </div>
      )}

      {/* Thermal Receipt & Invoice Modal */}
      {receiptModalData && (
        <ThermalReceiptPrinter
          data={receiptModalData}
          onClose={() => setReceiptModalData(null)}
        />
      )}

      {/* Toast Notification Stack */}
      <ToastNotificationStack
        notifications={toastsList}
        onDismiss={dismissToast}
        position="top-right"
      />
    </div>
  );
}
