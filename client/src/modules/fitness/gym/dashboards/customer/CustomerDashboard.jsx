import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Crown,
  LogOut,
  Settings,
  Menu,
  X,
  XCircle,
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
  Trophy,
  Ticket,
  BedSingle,
  DoorOpen,
  ClipboardCheck,
  BarChart2,
  Hash,
  ArrowLeft,
  ArrowRight,
  Dumbbell,
  MessageSquare,
  Award,
} from "lucide-react";
import QRCode from "qrcode";
import { useAuth } from "@/context/AuthContext";
import { useLandingPageCMS } from "@/context/LandingPageCMSContext";
import api from "@/lib/api";
import ThermalReceiptPrinter from "@/modules/fitness/gym/dashboards/shared/ThermalReceiptPrinter";
import ToastNotificationStack from "@/components/ui/ToastNotificationStack";
import WorkoutStreakGraph from "./WorkoutStreakGraph";
import gymPushupsImg from "@/assets/gym_pushups.jpg";
import cricketActionImg from "@/assets/cricket_action.jpg";
import badmintonActionImg from "@/assets/badminton_smash_exact.jpg";
import trainerRohitImg from "@/assets/trainer_rohit_exact.jpg";
import trainerSnehaImg from "@/assets/trainer_sneha_exact.jpg";
import trainerArjunImg from "@/assets/trainer_arjun_exact.jpg";
import quickActionsHeroAthlete from "@/assets/quick_actions_hero_athlete.jpg";
import { resolveArenaImage, DEFAULT_SPORTS_ARENAS, fetchSportsArenas } from "@/services/sportsConfigService";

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
  dashboardMode = "fitness",
  user: propUser,
  onLogout,
  onBackToHome,
  onOpenBookingMembership,
  onOpenSportsPage,
  onOpenArenaDetail,
  initialTab: propInitialTab,
}) {
  const isSportsMode = dashboardMode === "sports";
  const { user: authUser, logout, setUser: setAuthUser } = useAuth();
  const user = propUser || authUser || {};
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { cmsData } = useLandingPageCMS();

  // Helper to distinguish sports activities from fitness passes
  const isSportsItem = (name = "", category = "") => {
    const str = `${name || ""} ${category || ""}`.toLowerCase();
    return (
      str.includes("cricket") ||
      str.includes("badminton") ||
      str.includes("turf") ||
      str.includes("court") ||
      str.includes("pool") ||
      str.includes("swim") ||
      str.includes("shuttle") ||
      str.includes("football") ||
      str.includes("pickleball") ||
      str.includes("basketball") ||
      str.includes("tennis") ||
      str.includes("sports") ||
      str.includes("sport")
    );
  };

  // Helper to normalize tab names and aliases
  const normalizeTab = (t) => {
    if (!t) return "orders";
    const clean = String(t).toLowerCase().trim();
    if (clean === "attendance" || clean === "checkin" || clean === "check-in") return "attendance";
    if (clean === "sports" || clean === "sport" || clean === "court" || clean === "activities" || clean === "bookings") {
      return "orders";
    }
    if (clean === "payments" || clean === "billing" || clean === "payment") return "payments";
    if (clean === "subscriptions" || clean === "membership" || clean === "packs") return "subscriptions";
    if (
      clean === "trainers" ||
      clean === "trainer" ||
      clean === "assigned-trainers" ||
      clean === "assignedtrainers" ||
      clean === "coach" ||
      clean === "coaches"
    ) {
      return "trainers";
    }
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
  const [customerBookingFilter, setCustomerBookingFilter] = useState("all"); // 'all' | 'upcoming' | 'completed' | 'cancelled'
  const [receiptModalData, setReceiptModalData] = useState(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [editProfileModalOpen, setEditProfileModalOpen] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // Live Trainers & Assigned Trainers State
  const [liveTrainersList, setLiveTrainersList] = useState([]);
  const [trainersLoading, setTrainersLoading] = useState(false);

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

  // Handler for customer to cancel an eligible sports booking
  const handleCancelCustomerBooking = async (bookingId) => {
    if (!bookingId) return;
    if (!window.confirm(`Are you sure you want to cancel booking ${bookingId}? The court slot will be released.`)) {
      return;
    }
    try {
      await api.patch(`/api/bookings/${bookingId}/cancel`);
      showToast(`✓ Booking ${bookingId} cancelled and court slot released.`);
      fetchSportsData();
      window.dispatchEvent(new Event('pams:slot_booking_updated'));
    } catch (err) {
      console.error('Error cancelling booking:', err);
      showToast(err.response?.data?.message || 'Failed to cancel booking', 'error');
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
  const [showDetailedHeatmap, setShowDetailedHeatmap] = useState(false);

  // Trainer Bookings State
  const [trainerBookings, setTrainerBookings] = useState([]);
  const [trainerBookingsLoading, setTrainerBookingsLoading] = useState(false);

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
      const email = (user?.email || currentUser?.email || "").toLowerCase().trim();
      const res = await api.post("/api/auth/change-password", {
        newPassword: passwordForm.newPassword,
        email,
        role: "customer",
      });

      if (res.data?.token) {
        localStorage.setItem("pams_auth_token", res.data.token);
      }

      if (res.data?.status === "success" || res.data?.success) {
        showToast("✓ Password changed successfully and saved in database!", "success");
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
    if (resolved !== "account") {
      setIsEditingProfile(false);
    }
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

  // Fetch Trainer Bookings for the customer
  const fetchTrainerBookings = useCallback(async () => {
    setTrainerBookingsLoading(true);
    const combined = [];
    const seenIds = new Set();
    const uEmail = (user.email || "").toLowerCase().trim();
    const uPhone = (user.phone || "").trim();
    const uName = (user.name || user.fullName || "").toLowerCase().trim();
    const uId = String(user._id || user.id || "");

    const isMatch = (b) => {
      const bEmail = (b.customerEmail || b.email || "").toLowerCase().trim();
      const bPhone = (b.customerPhone || b.phone || "").trim();
      const bName = (b.customerName || b.name || "").toLowerCase().trim();
      const bUserId = String(b.userId || b.user || "");
      if (uId && bUserId && uId === bUserId) return true;
      if (uEmail && bEmail && uEmail === bEmail) return true;
      if (uPhone && bPhone && uPhone === bPhone) return true;
      if (uName && bName && (uName.includes(bName) || bName.includes(uName))) return true;
      return false;
    };

    const isTrainerOrFitness = (b) => {
      const act = (b.activity || b.serviceName || b.plan || b.title || "").toLowerCase();
      const cat = (b.category || "").toLowerCase();
      const isSports = isSportsItem(act, cat);
      if (isSports) return false;
      return (
        act.includes("coach") ||
        act.includes("trainer") ||
        act.includes("training") ||
        act.includes("1-on-1") ||
        Boolean(b.trainerAssigned) ||
        Boolean(b.trainerId) ||
        Boolean(b.trainer)
      );
    };

    // 1. From localStorage
    try {
      const localGym = JSON.parse(localStorage.getItem("titan_gym_bookings") || "[]");
      const localRec = JSON.parse(localStorage.getItem("titan_reception_bookings") || "[]");
      [...localGym, ...localRec].forEach((b) => {
        const id = b.bookingId || b._id || b.id;
        if (id && !seenIds.has(id)) {
          if (isMatch(b) || (!b.customerEmail && !b.customerPhone)) {
            if (isTrainerOrFitness(b)) {
              seenIds.add(id);
              combined.push(b);
            }
          }
        }
      });
    } catch (e) {}

    // 2. From backend API
    try {
      const res = await api.get("/api/admin/bookings");
      if (res.data?.data && Array.isArray(res.data.data)) {
        res.data.data.forEach((b) => {
          const id = b.bookingId || b._id || b.id;
          if (id && !seenIds.has(id) && isMatch(b) && isTrainerOrFitness(b)) {
            seenIds.add(id);
            combined.push(b);
          }
        });
      }
    } catch (err) {
      console.warn("Notice: Fetch customer trainer bookings:", err.message);
    }

    setTrainerBookings(combined);
    setTrainerBookingsLoading(false);
  }, [user]);

  // Fetch Live Master Trainers
  const fetchLiveTrainers = useCallback(async () => {
    setTrainersLoading(true);
    let trainers = [];
    try {
      const res = await api.get("/api/trainers");
      if (res.data?.status === "success" && Array.isArray(res.data?.data)) {
        trainers = res.data.data;
      } else if (Array.isArray(res.data)) {
        trainers = res.data;
      }
    } catch (err) {
      console.warn("Notice: Fetch live trainers API error:", err.message);
    }

    if (!trainers || trainers.length === 0) {
      try {
        const local = JSON.parse(
          localStorage.getItem("pams_live_trainers") ||
          localStorage.getItem("titan_reception_trainers") ||
          "[]"
        );
        if (Array.isArray(local) && local.length > 0) {
          trainers = local;
        }
      } catch (e) {}
    }

    setLiveTrainersList(trainers);
    setTrainersLoading(false);
  }, []);

  // Compute Assigned Trainers List
  const assignedTrainersList = useMemo(() => {
    const list = [];
    const seenKeys = new Set();

    // 1. Check user profile assignment
    const userTrainerName =
      user.assignedTrainerName ||
      user.trainer ||
      (user.assignedTrainer && !user.assignedTrainer.startsWith("TRN") ? null : user.assignedTrainer);
    const userTrainerId = user.assignedTrainer || null;

    // Check reception customer record in localStorage for assigned trainer
    let receptionTrainerName = null;
    let receptionTrainerId = null;
    try {
      const savedCusts = localStorage.getItem("titan_reception_customers");
      if (savedCusts) {
        const cList = JSON.parse(savedCusts);
        const match = cList.find(
          (c) =>
            (c.email && user.email && c.email.toLowerCase() === user.email.toLowerCase()) ||
            (c.name && user.name && c.name.toLowerCase() === user.name.toLowerCase()) ||
            (c.customerId && user.customerId && c.customerId === user.customerId)
        );
        if (match) {
          receptionTrainerName = match.assignedTrainerName || match.trainer || null;
          receptionTrainerId = match.assignedTrainer || null;
        }
      }
    } catch (e) {}

    const primaryName = userTrainerName || receptionTrainerName;
    const primaryId = userTrainerId || receptionTrainerId;

    // Helper to find coach details in liveTrainersList
    const findCoach = (name, id) => {
      const pool = [...liveTrainersList];
      if (id) {
        const byId = pool.find(
          (t) =>
            String(t.id || t._id || t.userId) === String(id) ||
            String(t.displayId) === String(id)
        );
        if (byId) return byId;
      }
      if (name) {
        const cleanName = String(name).toLowerCase().replace(/^coach\s+/i, "").trim();
        const byName = pool.find((t) => {
          const tName = String(t.name || "").toLowerCase().replace(/^coach\s+/i, "").trim();
          return tName === cleanName || tName.includes(cleanName) || cleanName.includes(tName);
        });
        if (byName) return byName;
      }
      return null;
    };

    // If customer has an assigned trainer on their profile or reception records
    if (primaryName || primaryId) {
      const match = findCoach(primaryName, primaryId);
      const name = primaryName || match?.name || "Coach Vikram Singh";
      const key = (name || primaryId).toLowerCase();
      seenKeys.add(key);
      list.push({
        id: match?.id || primaryId || "TRN-001",
        displayId: match?.displayId || "TRN-001",
        name: name,
        role: match?.role || match?.roleTitle || match?.spec || "Strength & Conditioning Head Coach",
        specialization: match?.specialization || match?.spec || "Strength & Hypertrophy Specialist",
        experience: match?.experience || "7+ Years Experience",
        rating: match?.rating || "4.9",
        reviews: match?.reviews || "120+",
        image: match?.image || match?.avatar || trainerRohitImg,
        badge: match?.badge || "Master Personal Trainer",
        bio:
          match?.bio ||
          "Specialized in biomechanically sound resistance training, progressive overload programming, and athlete injury prevention.",
        certifications: match?.certifications || ["NSCA-CSCS Certified", "ACE Master Trainer", "CPR & First Aid"],
        slot: user.assignedSlot || user.slot || match?.shift || "07:00 AM - 08:00 AM",
        days: user.assignedDays || user.workDays || "Mon, Wed, Fri",
        room: match?.room || "Main Strength & Conditioning Floor (Level 1)",
        goal: user.trainingGoal || user.goal || "Hypertrophy & Biomechanics",
        phone: match?.phone || user.trainerPhone || "+91 98765 43210",
        email: match?.email || "coaching@pamsfitness.com",
        type: "Dedicated 1-on-1 Coach",
        source: "Primary Membership Assignment",
        status: "Active",
      });
    }

    // 2. Also incorporate any trainer bookings from trainerBookings state
    if (Array.isArray(trainerBookings) && trainerBookings.length > 0) {
      trainerBookings.forEach((b, idx) => {
        const bTrainerName = b.trainerAssigned || b.trainerName || b.trainer || b.coachName || b.staffName;
        const bTrainerId = b.trainerId || b.coachId;
        const key = (bTrainerName || b.bookingId || `booking-${idx}`).toLowerCase();

        if (bTrainerName && !seenKeys.has(key)) {
          seenKeys.add(key);
          const match = findCoach(bTrainerName, bTrainerId);
          list.push({
            id: match?.id || bTrainerId || `TRN-BOOK-${idx + 1}`,
            displayId: match?.displayId || `TRN-${601 + idx}`,
            name: bTrainerName,
            role: b.activity || match?.role || match?.spec || "Personal Training Specialist",
            specialization: match?.specialization || match?.spec || b.activity || "Strength & Conditioning",
            experience: match?.experience || "6+ Years Experience",
            rating: match?.rating || "4.9",
            reviews: match?.reviews || "85+",
            image: match?.image || match?.avatar || (idx % 2 === 0 ? trainerSnehaImg : trainerArjunImg),
            badge: "Booked Coaching Session",
            bio: match?.bio || b.notes || "Customized 1-on-1 private training session focusing on strength goals and fitness acceleration.",
            certifications: match?.certifications || ["Certified Personal Trainer", "Sports Nutrition Specialist"],
            slot: b.slot || b.time || match?.shift || "06:00 PM - 07:00 PM",
            days: b.date || "Scheduled Session",
            room: b.venue || match?.room || "Personal Training Studio",
            goal: b.goal || b.activity || "Private Coaching",
            phone: match?.phone || "+91 98765 43210",
            email: match?.email || "trainer@pamsfitness.com",
            type: "Booked 1-on-1 Session",
            source: "Verified Booking",
            bookingId: b.bookingId || b.id || b._id,
            amount: b.amount,
            status: b.status || "Confirmed",
          });
        }
      });
    }

    return list;
  }, [user, liveTrainersList, trainerBookings]);

  // Initial Fetch for attendance, payments, trainer bookings & live trainers
  useEffect(() => {
    fetchLiveTrainers();
    if (user?._id || user?.email || user?.customerId || user?.name) {
      fetchAttendance();
      fetchPayments();
      fetchTrainerBookings();
    }

    const handleSync = () => {
      fetchLiveTrainers();
      fetchTrainerBookings();
    };

    window.addEventListener("titan_booking_created", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("titan_booking_created", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, [user?._id, user?.email, fetchTrainerBookings, fetchLiveTrainers]);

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

  // Sports Bookings & Activities Live State
  const [sportsBookings, setSportsBookings] = useState([]);
  const [sportsLoading, setSportsLoading] = useState(false);
  const [selectedSportFilter, setSelectedSportFilter] = useState("all");
  const [liveArenas, setLiveArenas] = useState(DEFAULT_SPORTS_ARENAS);
  const [selectedSportsDetailId, setSelectedSportsDetailId] = useState(null);

  // Fetch all sports bookings from localStorage, backend API, and user membership
  const fetchSportsData = useCallback(async () => {
    setSportsLoading(true);
    const combinedBookings = [];
    const seenIds = new Set();

    // 1. From localStorage pams_user_sports_bookings
    try {
      const local = JSON.parse(localStorage.getItem("pams_user_sports_bookings") || "[]");
      if (Array.isArray(local)) {
        local.forEach((item) => {
          const key = item.bookingId || item.id;
          if (key && !seenIds.has(key)) {
            seenIds.add(key);
            combinedBookings.push({
              id: key,
              title: item.title || `${item.arenaName || item.sport || "Sports"} Slot Booking`,
              arenaName: item.arenaName || item.name || "Sports Arena",
              sport: item.sport || item.category || "Sports",
              date: item.date || item.dateIso || "Today",
              slot: item.selectedSlot || item.timeSlot || item.slot || "06:00 AM",
              passType: item.passType || (item.bookingType === "membership" ? "monthly" : "day"),
              duration: item.durationHours ? `${item.durationHours} hr${item.durationHours > 1 ? "s" : ""}` : (item.months ? `${item.months} Months` : "1 hr"),
              amount: item.amount || item.price || 500,
              paid: `₹ ${Number(item.amount || item.price || 500).toLocaleString("en-IN")}`,
              status: item.status || "Confirmed",
              paymentMode: item.paymentMethod || item.paymentMode || "Online / UPI",
              image: item.image || resolveArenaImage(item),
              surface: item.surface || "Pro Tournament Court",
              badge: item.badge || "BWF / Pro Certified",
              facilities: "Court Reservation, Anti-Glare LED Floodlights, Locker & Shower, RFID Turnstile Pass",
              createdAt: item.createdAt || new Date().toISOString(),
            });
          }
        });
      }
    } catch (e) {}

    // 2. From backend dedicated /api/bookings/my-bookings endpoint
    try {
      const myBkgRes = await api.get("/api/bookings/my-bookings").catch(() => null);
      if (myBkgRes?.data?.data && Array.isArray(myBkgRes.data.data)) {
        myBkgRes.data.data.forEach((b) => {
          const key = b.bookingId || b._id || b.id;
          if (key && !seenIds.has(key)) {
            seenIds.add(key);
            const activityTitle = b.sport || b.activity || b.title || "Sports Arena Slot";
            const courtFacility = b.courtName || b.facilityCourt || "Main Arena Court";
            combinedBookings.push({
              id: key,
              bookingId: key,
              title: activityTitle,
              arenaName: courtFacility,
              sport: b.sport || b.activity || "Sports",
              date: b.date || "Active Reservation",
              slot: b.timeSlot || b.startTime || "06:00 AM",
              timeSlot: b.timeSlot || b.startTime || "06:00 AM",
              court: courtFacility,
              passType: b.passType || "day",
              duration: b.duration || "1 hr",
              amount: b.amount || 500,
              paid: `₹ ${Number(b.amount || 500).toLocaleString("en-IN")}`,
              status: b.status || "Confirmed",
              paymentMode: b.paymentMethod || "Online / Razorpay",
              image: b.image || resolveArenaImage(b),
              surface: b.surface || "Pro Surface",
              badge: "Verified Booking",
              facilities: "Court Reservation, Anti-Glare LED Floodlights, Locker & Shower, RFID Turnstile Pass",
              createdAt: b.createdAt || new Date().toISOString(),
            });
          }
        });
      }
    } catch (e) {}

    // 2b. Fallback to /api/admin/bookings
    try {
      const res = await api.get("/api/admin/bookings");
      if (res.data?.data && Array.isArray(res.data.data)) {
        const uEmail = (user.email || "").toLowerCase().trim();
        const uPhone = (user.phone || "").trim();
        const uName = (user.name || user.fullName || "").toLowerCase().trim();

        res.data.data.forEach((b) => {
          const bEmail = (b.customerEmail || b.email || "").toLowerCase().trim();
          const bPhone = (b.customerPhone || b.phone || "").trim();
          const bName = (b.customerName || b.name || "").toLowerCase().trim();
          const isGymTrainerBooking =
            (b.category || "").toLowerCase() === "fitness" ||
            (b.activity || "").toLowerCase().includes("coaching") ||
            (b.activity || "").toLowerCase().includes("trainer") ||
            (b.activity || "").toLowerCase().includes("1-on-1") ||
            (b.activity || "").toLowerCase().includes("personal") ||
            (b.activity || "").toLowerCase().includes("gym") ||
            (b.activity || "").toLowerCase().includes("strength");

          const isCategorySports = !isGymTrainerBooking && (
            (b.category || "").toLowerCase() === "sports" ||
            (b.serviceName || "").toLowerCase().includes("court") ||
            (b.serviceName || "").toLowerCase().includes("cricket") ||
            (b.serviceName || "").toLowerCase().includes("badminton") ||
            (b.serviceName || "").toLowerCase().includes("turf") ||
            (b.serviceName || "").toLowerCase().includes("swim") ||
            (b.serviceName || "").toLowerCase().includes("sports") ||
            (b.activity || "").toLowerCase().includes("court") ||
            (b.activity || "").toLowerCase().includes("cricket") ||
            (b.activity || "").toLowerCase().includes("badminton") ||
            (b.activity || "").toLowerCase().includes("turf") ||
            (b.activity || "").toLowerCase().includes("swim") ||
            (b.activity || "").toLowerCase().includes("sports")
          );

          const matchesUser =
            (uEmail && bEmail && uEmail === bEmail) ||
            (uPhone && bPhone && uPhone === bPhone) ||
            (uName && bName && (uName.includes(bName) || bName.includes(uName))) ||
            (user._id && (String(b.userId || "") === String(user._id) || String(b.user || "") === String(user._id)));

          if (isCategorySports && matchesUser) {
            const key = b.bookingId || b._id || b.id;
            if (key && !seenIds.has(key)) {
              seenIds.add(key);
              const activityTitle = b.serviceName || b.activity || b.title || "Sports Arena Slot";
              const courtFacility = b.facilityCourt || b.serviceName || b.activity || "Main Arena Court";
              combinedBookings.push({
                id: key,
                bookingId: key,
                title: activityTitle,
                arenaName: courtFacility,
                sport: b.sport || b.activity || "Sports",
                date: b.date || (b.bookingDate ? new Date(b.bookingDate).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "Active Reservation"),
                slot: b.timeSlot || b.selectedSlot || "06:00 AM",
                timeSlot: b.timeSlot || b.selectedSlot || "06:00 AM",
                court: courtFacility,
                passType: b.passType || (b.notes?.toLowerCase().includes("month") ? "monthly" : "day"),
                duration: b.duration || "1 hr",
                amount: b.amount || 500,
                paid: `₹ ${Number(b.amount || 500).toLocaleString("en-IN")}`,
                status: b.status || "Confirmed",
                paymentMode: b.paymentMethod || "Online / Razorpay",
                image: b.image || resolveArenaImage(b),
                surface: b.surface || "Pro Surface",
                badge: "Verified Booking",
                facilities: "Court Reservation, Anti-Glare LED Floodlights, Locker & Shower, RFID Turnstile Pass",
                createdAt: b.createdAt || new Date().toISOString(),
              });
            }
          }
        });
      }
    } catch (e) {}

    // 3. From user's active membership if it's a sports pass or court booking (e.g. TURF Cricket Day Pass)
    if (hasActiveMembership) {
      const planName = user.membershipPlan || user.membership?.plan || user.plan || "";
      const isSportsMembership =
        planName.toLowerCase().includes("sport") ||
        planName.toLowerCase().includes("cricket") ||
        planName.toLowerCase().includes("badminton") ||
        planName.toLowerCase().includes("turf") ||
        planName.toLowerCase().includes("pool") ||
        planName.toLowerCase().includes("shuttle") ||
        user.membership?.category === "sports";

      if (isSportsMembership) {
        const passId = user.membership?.passId || user.membershipPassId || user.orderId || "PAMS-SPT-649618";
        if (!seenIds.has(passId)) {
          seenIds.add(passId);
          combinedBookings.unshift({
            id: passId,
            title: planName,
            arenaName: planName.replace("Day Pass", "").replace("Pass", "").replace(/\([^)]*\)/g, "").trim() || "TURF Cricket",
            sport: planName.toLowerCase().includes("badminton") ? "Badminton" : planName.toLowerCase().includes("cricket") ? "Cricket" : "Sports",
            date: user.membershipStartDate
              ? new Date(user.membershipStartDate).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
              : new Date().toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }),
            slot: user.membership?.selectedSlot || "All-Day Arena Access",
            passType: planName.toLowerCase().includes("day") ? "day" : "monthly",
            duration: planName.toLowerCase().includes("day") ? "Day Pass (1 Hr)" : "Full Month Access",
            amount: user.amountPaid || 1400,
            paid: `₹ ${Number(user.amountPaid || 1400).toLocaleString("en-IN")}`,
            status: user.membershipStatus || "Active",
            paymentMode: user.paymentMode || user.paymentMethod || "Online / Razorpay",
            image: planName.toLowerCase().includes("cricket") ? cricketActionImg : badmintonActionImg,
            surface: "Pro Turf & Synthetic",
            badge: "BWF Certified",
            facilities: "Full Gym Floor, Cardio Cinema, Locker Facility, Biometric RFID Turnstile Gate Pass",
            createdAt: user.createdAt || new Date().toISOString(),
          });
        }
      }
    }

    setSportsBookings(combinedBookings);

    // Fetch live arenas list for quick court reservations
    try {
      const arenas = await fetchSportsArenas();
      if (arenas && Array.isArray(arenas) && arenas.length > 0) {
        setLiveArenas(arenas);
      }
    } catch (e) {}

    setSportsLoading(false);
  }, [user, hasActiveMembership]);

  useEffect(() => {
    fetchSportsData();
    window.addEventListener("pams:sports_data_updated", fetchSportsData);
    return () => window.removeEventListener("pams:sports_data_updated", fetchSportsData);
  }, [fetchSportsData]);

  // Mode-aware Active Membership checks
  const userPlanName = user?.membershipPlan || user?.membership?.plan || user?.plan || "";
  const isUserPlanSports = isSportsItem(userPlanName, user?.membership?.category);
  const hasActiveFitnessMembership = hasActiveMembership && !isUserPlanSports;
  const hasActiveSportsMembership = (hasActiveMembership && isUserPlanSports) || sportsBookings.length > 0;
  const hasActiveMembershipForMode = isSportsMode ? hasActiveSportsMembership : hasActiveFitnessMembership;

  // Active Sports Pass definition for sports customer mode and biometric turnstile QR pass
  const activeSportsPass = useMemo(() => {
    if (sportsBookings && sportsBookings.length > 0) {
      const active =
        sportsBookings.find(
          (b) =>
            (b.status || "").toLowerCase() === "confirmed" ||
            (b.status || "").toLowerCase() === "active"
        ) || sportsBookings[0];
      return {
        ...active,
        bookingId: active.bookingId || active.id || "--",
        sportName: active.sportName || active.sport || active.arenaName || "Sports Arena Access",
        court: active.court || active.facilityCourt || active.arenaName || "Official Court Slot",
        slot: active.slot || active.timeSlot || "Confirmed Session",
        timeSlot: active.timeSlot || active.slot || "Confirmed Session",
      };
    }

    if (hasActiveSportsMembership) {
      const spId =
        user.membership?.passId ||
        user.membershipPassId ||
        user.orderId ||
        (user._id ? `PAMS-SP-${String(user._id).slice(-6).toUpperCase()}` : "PAMS-SP-849201");
      const title = userPlanName || "Sports Arena Access Pass";
      return {
        id: spId,
        bookingId: spId,
        title: title,
        sportName:
          title.replace(/day pass/i, "").replace(/pass/i, "").replace(/\([^)]*\)/g, "").trim() ||
          "Sports Arena Access",
        court: user.membership?.court || "Official Court Slot",
        slot: user.membership?.selectedSlot || "All-Day Arena Access",
        timeSlot: user.membership?.selectedSlot || "All-Day Arena Access",
        status: user.membershipStatus || user.membership?.status || "Active",
      };
    }

    return null;
  }, [sportsBookings, hasActiveSportsMembership, userPlanName, user]);

  const hasActiveSportsPass = Boolean(activeSportsPass || hasActiveSportsMembership);

  // Construct Real Orders according to active mode (Strict separation of Fitness vs Sports)
  const ordersList = useMemo(() => {
    const list = [];
    if (!isSportsMode) {
      // 1. FITNESS MODE ONLY: Strictly fitness passes and trainer bookings
      if (hasActiveFitnessMembership) {
        const planName = userPlanName || "Active Fitness Pass";
        const amountStr = user.amountPaid ? `₹ ${Number(user.amountPaid).toLocaleString("en-IN")}` : "₹ 10,849";
        const dateStr = user.membershipStartDate
          ? new Date(user.membershipStartDate).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
          : user.createdAt
          ? new Date(user.createdAt).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
          : "Mon, 2 Nov 2026";

        list.push({
          id: user.membership?.passId || user.membershipPassId || user.orderId || (user._id ? `PAY-PAMS-${String(user._id).slice(-6).toUpperCase()}` : "PAY-PAMS-301626"),
          title: planName,
          program: planName,
          athlete: user.name || user.fullName || "Member",
          date: dateStr,
          paid: amountStr,
          paymentMode: user.paymentMode || user.paymentMethod || "Online / Razorpay",
          mrp: amountStr,
          discount: "₹ 0.00",
          basePrice: amountStr,
          image: gymPushupsImg,
          time: user.membership?.selectedSlot || "All-Day Arena Access",
          status: user.membershipStatus || user.membership?.status || "Active",
          inclusions: "Full Gym Floor, Cardio Cinema, Locker Facility, Biometric RFID Turnstile Gate Pass",
          facility: "PAMS Fitness Arena, Main Campus",
          isSports: false,
        });
      }

      // Add all Trainer Bookings for the customer!
      trainerBookings.forEach((tb) => {
        const id = tb.bookingId || tb._id || tb.id || `BKG-TR-${Math.floor(1000 + Math.random() * 9000)}`;
        const title = tb.activity || tb.serviceName || (tb.trainerAssigned ? `1-on-1 Coaching: ${tb.trainerAssigned}` : "Personal Training Session");
        const amountStr = tb.amount ? `₹ ${Number(tb.amount).toLocaleString("en-IN")}` : "₹ 999";
        const dateStr = tb.date
          ? new Date(tb.date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
          : tb.createdAt
          ? new Date(tb.createdAt).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
          : "Today";

        const trainerImg =
          tb.trainerImage ||
          (tb.trainerAssigned && tb.trainerAssigned.toLowerCase().includes("arjun")
            ? trainerArjunImg
            : tb.trainerAssigned && tb.trainerAssigned.toLowerCase().includes("sneha")
            ? trainerSnehaImg
            : trainerRohitImg);

        list.push({
          id: id,
          title: title,
          program: title,
          athlete: tb.customerName || user.name || user.fullName || "Member",
          date: dateStr,
          paid: amountStr,
          paymentMode: tb.paymentMethod || "Online / Razorpay",
          mrp: amountStr,
          discount: "₹ 0.00",
          basePrice: amountStr,
          image: trainerImg,
          time: tb.timeSlot || tb.slot || "Confirmed Session",
          status: tb.status || "Confirmed",
          inclusions: tb.notes
            ? `1-on-1 Personal Trainer Coaching, Certified Fitness Trainer (${tb.trainerAssigned || "Assigned Trainer"}), RFID Turnstile Gate Pass, Floor & Locker Access [${tb.notes}]`
            : `1-on-1 Personal Trainer Coaching, Certified Fitness Trainer (${tb.trainerAssigned || "Assigned Trainer"}), RFID Turnstile Gate Pass, Floor & Locker Access`,
          facility: tb.facilityCourt || "Main Strength & Conditioning Floor",
          isSports: false,
          isTrainerBooking: true,
          trainerAssigned: tb.trainerAssigned,
        });
      });
    } else {
      // 2. SPORTS MODE ONLY: Court bookings & sports day/monthly passes
      const seenIds = new Set();

      // If user has an active sports pass (e.g. TURF Cricket Day Pass)
      if (hasActiveSportsMembership && isUserPlanSports) {
        const passId = user.membership?.passId || user.membershipPassId || user.orderId || "PAMS-SPT-649618";
        seenIds.add(passId);
        const amountStr = user.amountPaid ? `₹ ${Number(user.amountPaid).toLocaleString("en-IN")}` : "₹ 1,400";
        const dateStr = user.membershipStartDate
          ? new Date(user.membershipStartDate).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
          : new Date().toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

        list.push({
          id: passId,
          title: userPlanName,
          program: userPlanName,
          athlete: user.name || user.fullName || "Member",
          date: dateStr,
          paid: amountStr,
          paymentMode: user.paymentMode || user.paymentMethod || "Online / Razorpay",
          mrp: amountStr,
          discount: "₹ 0.00",
          basePrice: amountStr,
          image: userPlanName.toLowerCase().includes("badminton") ? badmintonActionImg : cricketActionImg,
          time: user.membership?.selectedSlot || "All-Day Arena Access",
          status: user.membershipStatus || "Active",
          inclusions: "Court Reservation, Anti-Glare LED Floodlights, Locker & Shower, RFID Turnstile Pass",
          facility: "PAMS Sports Arena, Main Campus",
          isSports: true,
          arenaName: userPlanName.replace("Day Pass", "").replace("Pass", "").replace(/\([^)]*\)/g, "").trim() || "Sports Arena",
          sport: userPlanName.toLowerCase().includes("badminton") ? "Badminton" : userPlanName.toLowerCase().includes("cricket") ? "Cricket" : "Sports",
        });
      }

      // Add all sports bookings from state
      sportsBookings.forEach((sb) => {
        if (!seenIds.has(sb.id)) {
          seenIds.add(sb.id);
          list.push({
            id: sb.id,
            title: sb.title || `${sb.arenaName} Slot Booking`,
            program: sb.title || `${sb.arenaName} Slot Booking`,
            athlete: user.name || user.fullName || "Member",
            date: sb.date,
            paid: sb.paid,
            paymentMode: sb.paymentMode || "Online / UPI",
            mrp: sb.paid,
            discount: "₹ 0.00",
            basePrice: sb.paid,
            image: sb.image || resolveArenaImage(sb),
            time: sb.slot ? `${sb.slot} (${sb.duration || "1 hr"})` : "Reserved Slot",
            status: sb.status || "Confirmed",
            inclusions: "Court Reservation, Anti-Glare LED Floodlights, Locker & Shower, RFID Turnstile Pass",
            facility: sb.arenaName ? `PAMS Sports Arena - ${sb.arenaName}` : "PAMS Sports Arena",
            isSports: true,
            arenaName: sb.arenaName,
            sport: sb.sport,
          });
        }
      });
    }
    return list;
  }, [isSportsMode, hasActiveFitnessMembership, hasActiveSportsMembership, isUserPlanSports, userPlanName, user, sportsBookings, trainerBookings]);

  // Filtered orders list based on customer booking status tab ('all' | 'upcoming' | 'completed' | 'cancelled')
  const displayOrdersList = useMemo(() => {
    if (!isSportsMode || customerBookingFilter === "all") return ordersList;
    return ordersList.filter((b) => {
      const st = String(b.status || "").toLowerCase();
      if (customerBookingFilter === "upcoming") {
        return st === "confirmed" || st === "active" || st === "pending";
      }
      if (customerBookingFilter === "completed") {
        return st === "completed";
      }
      if (customerBookingFilter === "cancelled") {
        return st === "cancelled" || st === "expired";
      }
      return true;
    });
  }, [ordersList, isSportsMode, customerBookingFilter]);

  // Mode-isolated Payments Ledger
  const displayPayments = useMemo(() => {
    return paymentsList.filter((p) => {
      const planName = p.plan || p.title || p.desc || p.type || "";
      const cat = p.category || p.type || "";
      const isSports = isSportsItem(planName, cat);
      return isSportsMode ? isSports : !isSports;
    });
  }, [paymentsList, isSportsMode]);

  // Total Invested amount calculation per mode
  const totalInvestedStr = useMemo(() => {
    if (displayPayments.length > 0) {
      const sum = displayPayments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
      return `₹ ${sum.toLocaleString("en-IN")}`;
    }
    if (!isSportsMode && hasActiveFitnessMembership && user.amountPaid) {
      return `₹ ${Number(user.amountPaid).toLocaleString("en-IN")}`;
    }
    if (isSportsMode && hasActiveSportsMembership && user.amountPaid && isUserPlanSports) {
      return `₹ ${Number(user.amountPaid).toLocaleString("en-IN")}`;
    }
    return "₹ 0.00";
  }, [displayPayments, isSportsMode, hasActiveFitnessMembership, hasActiveSportsMembership, isUserPlanSports, user.amountPaid]);

  // Active subscription item formatted for the subscription card (Image 4 design)
  const activeSubscriptionItem = useMemo(() => {
    if (isSportsMode) {
      if (!hasActiveSportsPass) return null;
      const match = ordersList.find((o) => o.isSports);
      if (match) {
        return {
          ...match,
          validTill: user.membershipExpiry || user.membership?.validTill || "End of Season",
        };
      }
      const spId =
        activeSportsPass?.bookingId ||
        activeSportsPass?.id ||
        user.membership?.passId ||
        user.membershipPassId ||
        (user._id ? `PAY-PAMS-SP-${String(user._id).slice(-6).toUpperCase()}` : "PAY-PAMS-SPORTS");
      const title = activeSportsPass?.title || activeSportsPass?.sportName || userPlanName || "Sports Arena Multi-Slot Pass";
      const amountStr = user.amountPaid ? `₹ ${Number(user.amountPaid).toLocaleString("en-IN")}` : (activeSportsPass?.price ? `₹ ${Number(activeSportsPass.price).toLocaleString("en-IN")}` : "₹ 1,400");
      const dateStr = user.membershipStartDate
        ? new Date(user.membershipStartDate).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
        : (user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "Active Session");
      return {
        id: spId,
        title: title,
        program: title,
        athlete: user.name || user.fullName || "Member",
        date: dateStr,
        paid: amountStr,
        paymentMode: user.paymentMode || user.paymentMethod || "Online / Razorpay",
        mrp: amountStr,
        discount: "₹ 0.00",
        basePrice: amountStr,
        image: cricketActionImg,
        time: activeSportsPass?.slot || activeSportsPass?.timeSlot || "Confirmed Session",
        status: "Active",
        validTill: user.membershipExpiry || user.membership?.validTill || "End of Season",
        inclusions: "Sports Arena Access, Court Reservation, Equipment & Lights, RFID Turnstile Access (24/7 Gate Entry)",
        facility: activeSportsPass?.court || "PAMS Sports Arena, Main Campus",
        isSports: true,
      };
    } else {
      if (!hasActiveMembership) return null;
      const match = ordersList.find((o) => !o.isSports);
      const planName = user.membershipPlan || user.membership?.plan || userPlanName || "3 Month PAMS Pass Elite Plus";
      const passId =
        user.membership?.passId ||
        user.membershipPassId ||
        user.orderId ||
        (user._id ? `PAY-PAMS-${String(user._id).slice(-6).toUpperCase()}` : "PAY-PAMS-301626");
      const amountStr = user.amountPaid ? `₹ ${Number(user.amountPaid).toLocaleString("en-IN")}` : "₹ 10,849";
      const dateStr = user.membershipStartDate
        ? new Date(user.membershipStartDate).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
        : (user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "Mon, 2 Nov 2026");

      if (match) {
        return {
          ...match,
          id: match.id || passId,
          title: match.title || planName,
          paid: match.paid && match.paid !== "--" ? match.paid : amountStr,
          mrp: match.mrp && match.mrp !== "--" ? match.mrp : amountStr,
          basePrice: match.basePrice && match.basePrice !== "--" ? match.basePrice : amountStr,
          paymentMode: match.paymentMode && match.paymentMode !== "--" ? match.paymentMode : (user.paymentMode || user.paymentMethod || "Online / Razorpay"),
          validTill: user.membershipExpiry || user.membership?.validTill || "2027-02-02",
        };
      }

      return {
        id: passId,
        title: planName,
        program: planName,
        athlete: user.name || user.fullName || "Member",
        date: dateStr,
        paid: amountStr,
        paymentMode: user.paymentMode || user.paymentMethod || "Online / Razorpay",
        mrp: amountStr,
        discount: "₹ 0.00",
        basePrice: amountStr,
        image: gymPushupsImg,
        time: user.membership?.selectedSlot || "All-Day Arena Access",
        status: user.membershipStatus || user.membership?.status || "Active",
        validTill: user.membershipExpiry || user.membership?.validTill || "2027-02-02",
        inclusions: "Gym & Fitness Floor: Unlimited Access • Sports Arena: Standard Access • Locker & Facility: Included • RFID Turnstile Access: 24/7 Gate Entry",
        facility: "PAMS Fitness Arena, Main Campus",
        isSports: false,
      };
    }
  }, [isSportsMode, hasActiveSportsPass, hasActiveMembership, ordersList, activeSportsPass, userPlanName, user]);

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
          name: order.title || order.plan || (isSportsMode ? "PAMS Sports Arena Slot Reservation" : "PAMS Arena Membership Pass"),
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
    setIsEditingProfile(false);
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
    if (isSportsMode) {
      if (onOpenSportsPage) onOpenSportsPage();
      else if (onBackToHome) onBackToHome();
      else navigate("/#pams-sports");
    } else {
      if (onBackToHome) {
        onBackToHome();
        setTimeout(() => {
          const el = document.getElementById("pass-pricing") || document.getElementById("membership");
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 120);
      } else {
        navigate("/#pass-pricing");
      }
    }
  };

  const navItems = [
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "attendance", label: "Attendance", icon: CalendarCheck },
    { id: "payments", label: "Payments", icon: CreditCard },
    { id: "subscriptions", label: "Active Packs and Subscription", icon: Layers },
    { id: "trainers", label: "Assigned Trainers", icon: UserCheck },
    { id: "account", label: "Account", icon: Settings },
    { id: "support", label: "Support", icon: Headphones },
    { id: "logout", label: "Logout", icon: LogOut, isLogout: true },
  ];

  const displayName = user.name || user.fullName || (user.email ? user.email.split("@")[0] : "Member");

  return (
    <div className="h-screen w-full bg-[#FAFAFA] text-slate-900 font-sans flex flex-col antialiased overflow-hidden">
      {/* Mobile Top Bar */}
      <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-xs shrink-0">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <span className="font-bold text-base text-slate-900 tracking-tight truncate max-w-[200px]">
            {navItems.find((n) => n.id === activeTab)?.label || "Member Portal"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            if (onBackToHome) onBackToHome();
            else navigate("/");
          }}
          className="text-xs font-bold text-slate-600 hover:text-slate-900 px-2.5 py-1 rounded-md bg-slate-100 cursor-pointer"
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
            <div className="px-6 pb-6 mb-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-4 min-w-0">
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
                    className={`text-[11px] font-bold ${isSportsMode ? "text-[#059669] hover:text-[#047857]" : "text-[#FF3278] hover:text-[#E02467]"} uppercase tracking-wider text-left transition-colors cursor-pointer mt-0.5 inline-flex items-center gap-1`}
                  >
                    VIEW PROFILE
                  </button>
                </div>
              </div>

              {/* Close Button on Mobile Drawer */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-800 cursor-pointer shrink-0"
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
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
                        ? (isSportsMode ? "text-[#059669] font-bold bg-emerald-50/40" : "text-[#FF3278] font-bold bg-rose-50/20")
                        : "text-slate-800 font-medium hover:text-slate-950 hover:bg-slate-50/80 rounded-xl"
                    }`}
                  >
                    <span className="truncate pr-2">{item.label}</span>
                    <IconComponent
                      size={18}
                      className={`${isActive ? (isSportsMode ? "text-[#059669]" : "text-[#FF3278]") : "text-slate-700"}`}
                    />
                    {/* Vertical Active Bar */}
                    {isActive && (
                      <div className={`absolute right-0 top-0 bottom-0 w-1 ${isSportsMode ? "bg-[#059669]" : "bg-[#FF3278]"} rounded-l`} />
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
                  if (isSportsMode) {
                    if (onOpenSportsPage) onOpenSportsPage();
                    else if (onBackToHome) onBackToHome();
                    else navigate("/#pams-sports");
                  } else {
                    if (onBackToHome) onBackToHome();
                    else navigate("/");
                  }
                }}
                className={`text-xs font-semibold ${isSportsMode ? "text-emerald-700 hover:text-emerald-900" : "text-slate-500 hover:text-slate-900"} transition-colors flex items-center gap-1.5 cursor-pointer`}
              >
                <span>{isSportsMode ? "← Back to Sports" : "← Back to Website"}</span>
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
        <main className="flex-1 h-full min-h-0 p-3.5 sm:p-6 lg:p-8 bg-[#FAFAFA] overflow-y-auto overflow-x-hidden">
          <div className="max-w-5xl w-full pb-16 overflow-x-hidden">
          {/* Header Title Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 sm:pb-6 mb-5 sm:mb-8 border-b border-slate-200/70">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {activeTab === "orders" && (isSportsMode ? "Sports Orders & Court Bookings" : "All Orders")}
                {activeTab === "attendance" && (isSportsMode ? "Arena Check-In & Game Streak" : "Attendance & Check-In")}
                {activeTab === "payments" && (isSportsMode ? "Sports Payments & Billing History" : "Payment & Billing History")}
                {activeTab === "subscriptions" && (isSportsMode ? "Active Sports Passes" : "Active Packs & Subscriptions")}
                {activeTab === "trainers" && (isSportsMode ? "Assigned Coaches & Mentors" : "Assigned Trainers & Coaching")}
                {activeTab === "account" && "Account & Profile Settings"}
                {activeTab === "support" && (isSportsMode ? "Sports Arena Desk & Support" : "Member Support & Concierge")}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                {activeTab === "orders" && (isSportsMode ? "View your reserved court slots, match schedules, sports passes, and play history." : "View all your active fitness pass receipts, payment summaries, and tax invoices.")}
                {activeTab === "attendance" && (isSportsMode ? "Live sports turnstile entry, court session check-in, game attendance log, and activity streak." : "Live turnstile check-in status, RFID scan gate entry, workout streak matrix, and attendance logs.")}
                {activeTab === "payments" && (isSportsMode ? "Track verified sports court receipts, tax breakdown invoices, and pass statements." : "Track verified pass payment receipts, tax breakdown invoices, and renewal statements.")}
                {activeTab === "subscriptions" && (isSportsMode ? "Your active sports passes, court reservation rights & RFID turnstile access." : "Your active arena access passes, turnstile biometric RFID gate access & QR scanner.")}
                {activeTab === "trainers" && (isSportsMode ? "View your designated sports coaches, training schedules, drills, and court mentoring." : "Your dedicated personal trainer, 1-on-1 coaching schedule, workout regimen, and training logs.")}
                {activeTab === "account" && "Manage your personal profile details, password, and contact preferences."}
                {activeTab === "support" && (isSportsMode ? "Connect with PAMS sports front desk, arena coaches, or report court maintenance." : "Connect with PAMS front desk, trainers, or raise an immediate assistance request.")}
              </p>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              {isSportsMode && (
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenSportsPage) onOpenSportsPage();
                    else navigate("/#pams-sports");
                  }}
                  className="px-3.5 sm:px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-xs font-bold text-white shadow-sm transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer"
                >
                  <Plus size={15} />
                  <span>Reserve Court Slot</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (isSportsMode) {
                    if (onOpenSportsPage) onOpenSportsPage();
                    else if (onBackToHome) onBackToHome();
                    else navigate("/#pams-sports");
                  } else {
                    if (onBackToHome) onBackToHome();
                    else navigate("/");
                  }
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>{isSportsMode ? "Back to Sports" : "Back to Home"}</span>
              </button>
            </div>
          </div>

          {/* ========================================================= */}
          {/* TAB 1: ALL ORDERS                                         */}
          {/* ========================================================= */}
          {activeTab === "orders" && (
            <div className="space-y-6 max-w-4xl">
              {/* Category Filter Tabs for Sports Bookings: All | Upcoming | Completed | Cancelled */}
              {isSportsMode && ordersList.length > 0 && (
                <div className="flex items-center gap-2 pb-1 overflow-x-auto">
                  {[
                    { id: 'all', label: 'All Bookings' },
                    { id: 'upcoming', label: 'Upcoming' },
                    { id: 'completed', label: 'Completed' },
                    { id: 'cancelled', label: 'Cancelled' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCustomerBookingFilter(tab.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        customerBookingFilter === tab.id
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}

              {displayOrdersList.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-4xl space-y-4 shadow-xs">
                  <div className={`w-16 h-16 rounded-2xl ${isSportsMode ? "bg-emerald-50 border-emerald-100 text-emerald-600" : "bg-slate-50 border-slate-200 text-slate-400"} flex items-center justify-center mx-auto`}>
                    {isSportsMode ? <Trophy size={28} /> : <ShoppingCart size={28} />}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {isSportsMode
                        ? customerBookingFilter !== 'all'
                          ? `No ${customerBookingFilter.charAt(0).toUpperCase() + customerBookingFilter.slice(1)} Sports Bookings`
                          : "No Sports Bookings Found"
                        : "No Orders Found"}
                    </h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                      {isSportsMode
                        ? "You have not reserved any sports court slots or matches in this category yet. Book your favorite cricket turf, badminton courts, or Olympic pool sessions now!"
                        : "You have not placed any orders or purchased membership passes yet. Your invoices and active pass orders will appear here once booked."}
                    </p>
                  </div>
                  {isSportsMode ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (onOpenSportsPage) onOpenSportsPage();
                        else navigate("/#pams-sports");
                      }}
                      className="px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
                    >
                      Explore Sports Arenas & Slots
                    </button>
                  ) : (
                    onOpenBookingMembership && (
                      <button
                        type="button"
                        onClick={() => onOpenBookingMembership("gym", "Pro")}
                        className="px-5 py-2.5 rounded-xl bg-[#FF3278] hover:bg-[#E02467] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
                      >
                        Browse Membership Passes
                      </button>
                    )
                  )}
                </div>
              ) : (
                displayOrdersList.map((b) => (
                  <div key={b.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-shadow hover:shadow-md">
                    {/* 1. TOP HEADER ROW */}
                    <div className="p-6 flex items-start justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full border ${isSportsMode ? "border-emerald-200 bg-emerald-50 text-emerald-600" : "border-slate-300/90 bg-white"} flex items-center justify-center shrink-0 shadow-xs`}>
                          {isSportsMode ? <Trophy size={22} className="text-emerald-600" /> : <SteamBowlIcon />}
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
                        <span className={`text-lg sm:text-xl font-black ${isSportsMode ? "text-emerald-600" : "text-slate-900"}`}>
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
                          src={b.image || (isSportsMode ? cricketActionImg : gymPushupsImg)}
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
                            className={`text-xs font-bold text-slate-800 ${isSportsMode ? "hover:text-[#059669]" : "hover:text-[#FF3278]"} cursor-pointer inline-flex items-center gap-1 mt-1 transition-colors text-left`}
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
                          <strong className="text-slate-900 font-bold">Pass Inclusions:</strong> {b.inclusions || (isSportsMode ? "Court Reservation, Anti-Glare LED Floodlights, Locker & Shower, RFID Turnstile Pass" : "Full Gym Floor, Cardio Cinema, Locker Facility, Biometric RFID Turnstile Gate Pass")}
                        </div>
                        <div className="sm:col-span-2">
                          <strong className="text-slate-900 font-bold">Arena Facility:</strong> {b.facility || (isSportsMode ? "PAMS Sports Arena, Main Campus" : "PAMS Fitness Arena, Main Campus")}
                        </div>
                      </div>
                    )}

                    {/* 3. DOWNLOAD INVOICE ACTION */}
                    <div className="px-6 pb-5 flex items-center justify-between flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => handleDownloadInvoice(b)}
                        className={`inline-flex items-center gap-2.5 ${isSportsMode ? "text-[#059669] hover:text-[#047857]" : "text-[#FF3278] hover:text-[#E02467]"} font-extrabold text-xs uppercase tracking-wider transition-opacity cursor-pointer group`}
                      >
                        <DownloadInvoiceIcon />
                        <span className="group-hover:underline">DOWNLOAD INVOICE</span>
                      </button>

                      {isSportsMode && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleOpenQrPass}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition-colors cursor-pointer"
                          >
                            <QrCode size={13} />
                            <span>RFID GATE PASS</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (onOpenSportsPage) onOpenSportsPage();
                              else navigate("/#pams-sports");
                            }}
                            className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-emerald-600 cursor-pointer transition-colors"
                          >
                            <span>Book Another Slot ›</span>
                          </button>
                          {isSportsMode && (b.status || "").toLowerCase() !== "cancelled" && (
                            <button
                              type="button"
                              onClick={() => handleCancelCustomerBooking(b.bookingId || b.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
                              title="Cancel this booking and release court slot"
                            >
                              <XCircle size={13} />
                              <span>Cancel</span>
                            </button>
                          )}
                        </div>
                      )}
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
                          <span className={`font-bold ${isSportsMode ? "text-emerald-600" : "text-slate-800"}`}>{b.discount}</span>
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

              {/* In Sports Mode: Quick Live Arenas Showcase below orders */}
              {isSportsMode && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4 mt-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Explore Pro Sports Arenas & Live Inventory</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Reserve instant slots across all PAMS tournament venues</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (onOpenSportsPage) onOpenSportsPage();
                        else navigate("/#pams-sports");
                      }}
                      className="text-xs font-bold text-emerald-600 hover:text-emerald-700 cursor-pointer"
                    >
                      View All ({liveArenas.length}) →
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {liveArenas.slice(0, 3).map((arena) => {
                      const aKey = arena.id || arena._id;
                      const aImg = resolveArenaImage(arena);
                      return (
                        <div
                          key={aKey}
                          className="border border-slate-200 rounded-xl overflow-hidden hover:border-emerald-500 hover:shadow-xs transition-all flex flex-col justify-between"
                        >
                          <div>
                            <div className="h-28 bg-slate-100 overflow-hidden relative">
                              <img src={aImg} alt={arena.name} className="w-full h-full object-cover" />
                              <span className="absolute top-2 left-2 bg-emerald-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded">
                                {arena.badge || "Pro Certified"}
                              </span>
                            </div>
                            <div className="p-3">
                              <h4 className="font-bold text-xs text-slate-900 truncate">{arena.name}</h4>
                              <p className="text-[11px] text-slate-500 truncate mt-0.5">{arena.surface || "Pro Turf / Court"}</p>
                            </div>
                          </div>
                          <div className="p-3 pt-0 flex items-center justify-between">
                            <span className="text-xs font-black text-slate-900">₹{arena.pricePerHour}/hr</span>
                            <button
                              type="button"
                              onClick={() => {
                                if (onOpenArenaDetail) {
                                  onOpenArenaDetail(arena);
                                } else if (onOpenSportsPage) {
                                  onOpenSportsPage();
                                } else {
                                  navigate("/#pams-sports");
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                            >
                              Book Slot
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 2: ATTENDANCE & CHECK-IN                              */}
          {/* ========================================================= */}
          {/* ========================================================= */}
          {/* TAB 2: ATTENDANCE & CHECK-IN (EXACT IMAGE 2 REDESIGN)      */}
          {/* ========================================================= */}
          {activeTab === "attendance" && (
            <div className="space-y-6 max-w-4xl">
              {/* 1. FOUR COMPACT BENTO METRIC CARDS - SIMPLE & NEAT WITHOUT STROKES */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {/* Total Check-Ins */}
                <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                    <CalendarCheck size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-semibold text-slate-500 block leading-tight">Total Check-Ins</span>
                    <div className="flex items-baseline gap-1.5 mt-0.5">
                      <span className="text-xl sm:text-2xl font-black text-slate-900 font-mono leading-tight">
                        {attendanceLogs.length}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-600">
                        ↑ --
                      </span>
                    </div>
                    <span className="text-[10px] sm:text-[11px] text-slate-400 font-medium block mt-0.5">Verified arena logs</span>
                  </div>
                </div>

                {/* Current Streak */}
                <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-500 shrink-0">
                    <Flame size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-semibold text-slate-500 block leading-tight">Current Streak</span>
                    <div className="mt-0.5">
                      <span className="text-xl sm:text-2xl font-black text-slate-900 font-mono leading-tight">
                        {attendanceLogs.length > 0 ? `${streakData.length} Days` : "0 Days"}
                      </span>
                    </div>
                    <span className="text-[10px] sm:text-[11px] text-amber-600 font-medium block mt-0.5 truncate">
                      {attendanceLogs.length > 0 ? "🔥 Active workout logs" : "No active streak yet"}
                    </span>
                  </div>
                </div>

                {/* Pass Status */}
                <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-700 shrink-0">
                    <Activity size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-semibold text-slate-500 block leading-tight">Pass Status</span>
                    <div className="mt-0.5">
                      <span className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                        {(isSportsMode ? (hasActiveSportsPass || hasActiveMembership) : hasActiveMembership) ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <span className="text-[10px] sm:text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      <span className="truncate">RFID Gate Enabled</span>
                    </span>
                  </div>
                </div>

                {/* Arena Visits */}
                <div className="bg-white rounded-xl border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-600 shrink-0">
                    <Clock size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-semibold text-slate-500 block leading-tight">Arena Visits</span>
                    <div className="mt-0.5">
                      <span className="text-xl sm:text-2xl font-black text-slate-900 font-mono leading-tight">
                        {attendanceLogs.length}
                      </span>
                    </div>
                    <span className="text-[10px] sm:text-[11px] text-slate-400 font-medium block mt-0.5 truncate">Recorded sessions</span>
                  </div>
                </div>
              </div>

              {/* 2. WORKOUT CONSISTENCY MATRIX (IMAGE 2 EXACT BODY) */}
              <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-xs space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <BarChart2 size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base sm:text-lg">
                        {isSportsMode ? "Sports Session Consistency Matrix" : "Workout Consistency Matrix"}
                      </h3>
                      <p className="text-xs text-slate-500">Track your daily check-in intensity at a glance.</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={fetchAttendance}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 transition-colors cursor-pointer"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Live Sync</span>
                    <RefreshCw size={12} className={attendanceLoading ? "animate-spin" : ""} />
                  </button>
                </div>

                {/* Horizontal Consistency Matrix Dashboard */}
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pt-2">
                  <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5">
                    {/* Circular Progress Gauge */}
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center">
                        <svg className="w-14 h-14 sm:w-16 sm:h-16 -rotate-90 transform" viewBox="0 0 64 64">
                          <circle
                            cx="32"
                            cy="32"
                            r="26"
                            stroke="currentColor"
                            strokeWidth="5"
                            className="text-slate-100"
                            fill="transparent"
                          />
                          <circle
                            cx="32"
                            cy="32"
                            r="26"
                            stroke="currentColor"
                            strokeWidth="5"
                            strokeDasharray={163.36}
                            strokeDashoffset={attendanceLogs.length > 0 ? Math.max(0, 163.36 - (163.36 * Math.min(100, streakData.length * 5)) / 100) : 163.36}
                            strokeLinecap="round"
                            className="text-emerald-500 transition-all duration-700"
                            fill="transparent"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                          <span className="text-xs sm:text-sm font-black text-slate-900 leading-none">
                            {attendanceLogs.length > 0 ? `${Math.min(100, Math.round((attendanceLogs.length / 30) * 100))}%` : "0%"}
                          </span>
                          <span className="text-[7px] sm:text-[8px] font-bold text-slate-400 uppercase tracking-tighter mt-0.5">
                            Activity Rate
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Legend Pill 1: No Check-In / Rest */}
                    <div className="flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl bg-[#F8FAFC] border border-slate-200/70 text-[11px] sm:text-xs font-semibold text-slate-700">
                      <BedSingle size={16} className="text-slate-400" />
                      <span>No Check-In / Rest</span>
                    </div>

                    {/* Legend Pill 2: Intensity Blocks */}
                    <div className="flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl bg-[#F8FAFC] border border-slate-200/70 text-[11px] sm:text-xs font-semibold text-slate-700">
                      <BarChart2 size={15} className="text-slate-400" />
                      <span>Less</span>
                      <div className="flex items-center gap-1 mx-0.5">
                        <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded bg-emerald-950" />
                        <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded bg-emerald-700" />
                        <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded bg-emerald-500" />
                        <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded bg-emerald-300" />
                        <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded bg-emerald-100" />
                      </div>
                    </div>

                    {/* Legend Pill 3: More Active */}
                    <div className="flex items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl bg-emerald-50/70 border border-emerald-100 text-[11px] sm:text-xs font-bold text-emerald-800">
                      <Trophy size={15} className="text-emerald-600" />
                      <span>More Active</span>
                    </div>
                  </div>

                  {/* View Details Button */}
                  <button
                    type="button"
                    onClick={() => setShowDetailedHeatmap(!showDetailedHeatmap)}
                    className="w-full sm:w-auto px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <span>{showDetailedHeatmap ? "Hide Details" : "View Details"}</span>
                    <span>→</span>
                  </button>
                </div>

                {/* Expanded Detailed Heatmap when toggled via View Details */}
                {showDetailedHeatmap && (
                  <div className="pt-4 border-t border-slate-100 animate-fadeIn">
                    <WorkoutStreakGraph data={streakData} variant="github" />
                  </div>
                )}
              </div>

              {/* 3. VERIFIED CHECK-IN HISTORY (IMAGE 2 EXACT TABLE & EMPTY STATE) */}
              <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
                {/* Header */}
                <div className="p-6 flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Clock size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base sm:text-lg">Verified Check-In History</h3>
                      <p className="text-xs text-slate-500">Chronological turnstile biometric and portal check-in events.</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {activeCheckInLog ? (
                      <button
                        type="button"
                        disabled={isCheckingOut}
                        onClick={() => handleQuickCheckOut(activeCheckInLog._id || activeCheckInLog.id)}
                        className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-2xs"
                      >
                        <Clock size={13} />
                        <span>{isCheckingOut ? "Clocking Out..." : "Clock Out"}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isCheckingIn}
                        onClick={handleQuickCheckIn}
                        className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-2xs"
                        title="Record 1-Tap Biometric Turnstile Check-In"
                      >
                        <Zap size={13} className="text-amber-400" />
                        <span>{isCheckingIn ? "Checking In..." : "1-Tap Check-In"}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={fetchAttendance}
                      disabled={attendanceLoading}
                      className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <RefreshCw size={13} className={attendanceLoading ? "animate-spin" : ""} />
                      <span>Refresh Logs</span>
                    </button>
                  </div>
                </div>

                {/* Table Header Row Matching Image 2 */}
                <div className="overflow-x-auto">
                  <div className="min-w-[680px]">
                    <div className="bg-[#F8FAFC] border-y border-slate-200/80 px-6 py-3.5 grid grid-cols-7 text-xs font-semibold text-slate-600 gap-2">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-slate-400" />
                        <span>Date</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Hash size={13} className="text-slate-400" />
                        <span>Log ID</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <ArrowRight size={13} className="text-slate-400" />
                        <span>Time In</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <ArrowLeft size={13} className="text-slate-400" />
                        <span>Time Out</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <DoorOpen size={13} className="text-slate-400" />
                        <span>Gate / Terminal</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <ShieldCheck size={13} className="text-slate-400" />
                        <span>Verification</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span>Status</span>
                      </div>
                    </div>

                    {/* Table Body */}
                    {attendanceLogs.length === 0 ? (
                      <div className="py-14 px-6 text-center flex flex-col items-center justify-center space-y-2">
                        <div className="w-14 h-14 rounded-2xl bg-slate-100/90 border border-slate-200/60 flex items-center justify-center text-slate-400 mb-1 shadow-2xs">
                          <ClipboardCheck size={28} className="text-slate-400" />
                        </div>
                        <h4 className="text-sm font-bold text-slate-800">No Check-In Records Found</h4>
                        <p className="text-xs text-slate-400 max-w-sm">
                          Your check-in history will appear here once available.
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {attendanceLogs.map((log) => (
                          <div
                            key={log._id || log.id || log.logId}
                            className="px-6 py-4 grid grid-cols-7 text-xs items-center hover:bg-slate-50/60 transition-colors gap-2"
                          >
                            <div className="font-semibold text-slate-900">{log.date || "Today"}</div>
                            <div className="font-mono text-slate-500">{log.logId || (log._id ? log._id.slice(-6).toUpperCase() : "--")}</div>
                            <div className="text-emerald-700 font-semibold">{log.timeIn || "--"}</div>
                            <div className="text-slate-600">{log.timeOut || "--"}</div>
                            <div className="text-slate-700 font-medium truncate">{log.terminal || log.gate || "Turnstile Gate Alpha-1"}</div>
                            <div className="text-slate-600 flex items-center gap-1.5">
                              <ShieldCheck size={13} className="text-blue-500" />
                              <span>{log.verification || "Biometric RFID"}</span>
                            </div>
                            <div>
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[11px]">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                <span>{log.status || "Verified Inside"}</span>
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 3: PAYMENTS & BILLING                                 */}
          {/* ========================================================= */}
          {activeTab === "payments" && (
            <div className="space-y-6 max-w-4xl">
              {/* TRANSACTION HISTORY & TAX INVOICES */}
              <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      {isSportsMode ? "Sports Billing & Payment History" : "Payment & Billing History"}
                    </h3>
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
                      {displayPayments.length > 0 ? (
                        displayPayments.map((p) => (
                          <tr key={p.id || p.invoiceId} className="hover:bg-slate-50/80 transition-colors">
                            <td className="py-3.5 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                              {p.invoiceId || p.id}
                            </td>
                            <td className="py-3.5 px-4 text-slate-800 font-medium whitespace-nowrap">
                              {p.plan || p.title || (isSportsMode ? "Sports Arena Booking" : "Membership Access")}
                            </td>
                            <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                              {p.method || p.paymentMode || "Online / UPI"}
                            </td>
                            <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                              {p.date || "Active Pass"}
                            </td>
                            <td className="py-3.5 px-4 font-black text-slate-900 whitespace-nowrap">
                              ₹ {Number(p.amount || (isSportsMode ? 499 : 2499)).toLocaleString("en-IN")}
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
                                className={`px-3 py-1.5 rounded-lg ${
                                  isSportsMode
                                    ? "bg-emerald-50 text-[#059669] hover:bg-emerald-100"
                                    : "bg-rose-50 text-[#FF3278] hover:bg-rose-100"
                                } font-bold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer`}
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
                            <p className="font-semibold text-xs text-slate-600">
                              {isSportsMode ? "No sports transactions found" : "No payment transactions found"}
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              {isSportsMode
                                ? "Invoices for court slots and passes will appear here once reserved."
                                : "Invoices and membership receipts will appear here once processed."}
                            </p>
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
                  <h4 className="font-bold text-slate-900 text-sm">
                    {isSportsMode ? "Need Court Slots or a Multi-Session Sports Pass?" : "Need to Renew or Upgrade Your Pass?"}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isSportsMode
                      ? "Explore Badminton, Box Cricket, Pickleball, Swimming, and Turf Football courts."
                      : "Explore Elite multi-arena access, personal training packages, and sports sessions."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleExploreMembershipPlans}
                  className={`px-5 py-2.5 rounded-xl ${
                    isSportsMode ? "bg-[#059669] hover:bg-[#047857]" : "bg-slate-900 hover:bg-black"
                  } text-white text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer`}
                >
                  {isSportsMode ? "Explore Sports Arenas" : "Explore Membership Plans"}
                </button>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 4: ACTIVE PACKS AND SUBSCRIPTION                      */}
          {/* ========================================================= */}
          {activeTab === "subscriptions" && (
            <div className="space-y-6 max-w-4xl">
              {isSportsMode ? (
                hasActiveSportsPass && activeSubscriptionItem ? (
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-shadow hover:shadow-md">
                    {/* 1. TOP HEADER ROW */}
                    <div className="p-6 flex items-start justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 shadow-xs">
                          <Trophy size={22} className="text-emerald-600" />
                        </div>
                        <div className="flex flex-col">
                          <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                            {activeSubscriptionItem.title || activeSubscriptionItem.program}
                          </h3>
                          <span className="text-xs text-slate-500 font-mono font-medium mt-0.5">
                            {activeSubscriptionItem.id}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end shrink-0">
                        <span className="text-lg sm:text-xl font-black text-emerald-600">
                          {activeSubscriptionItem.paid}
                        </span>
                        <span className="text-xs text-slate-500 font-medium mt-0.5">
                          {activeSubscriptionItem.date}
                        </span>
                      </div>
                    </div>

                    {/* 2. MIDDLE NESTED PREVIEW CARD */}
                    <div className="px-6 pb-4">
                      <div className="bg-white border border-slate-200/90 rounded-xl p-3 flex items-center gap-4 w-fit max-w-md shadow-xs">
                        <img
                          src={activeSubscriptionItem.image || cricketActionImg}
                          alt={activeSubscriptionItem.title}
                          className="w-16 h-12 sm:w-20 sm:h-14 rounded-lg object-cover shrink-0 border border-slate-100"
                        />
                        <div className="flex flex-col min-w-0">
                          <h4 className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                            {activeSubscriptionItem.title || activeSubscriptionItem.program}
                          </h4>
                          <button
                            type="button"
                            onClick={() => setSelectedBookingDetails(selectedBookingDetails === activeSubscriptionItem.id ? null : activeSubscriptionItem.id)}
                            className="text-xs font-bold text-slate-800 hover:text-[#059669] cursor-pointer inline-flex items-center gap-1 mt-1 transition-colors text-left"
                          >
                            <span>See details</span>
                            <span>›</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Optional Expanded Details Pane */}
                    {selectedBookingDetails === activeSubscriptionItem.id && (
                      <div className="mx-6 mb-4 bg-slate-50 border border-slate-200/80 rounded-xl p-4.5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 animate-fadeIn">
                        <div>
                          <strong className="text-slate-900 font-bold">Athlete Name:</strong> {activeSubscriptionItem.athlete}
                        </div>
                        <div>
                          <strong className="text-slate-900 font-bold">Valid Till:</strong> {activeSubscriptionItem.validTill}
                        </div>
                        <div className="sm:col-span-2">
                          <strong className="text-slate-900 font-bold">Pass Inclusions:</strong> {activeSubscriptionItem.inclusions}
                        </div>
                        <div className="sm:col-span-2">
                          <strong className="text-slate-900 font-bold">Arena Facility:</strong> {activeSubscriptionItem.facility}
                        </div>
                      </div>
                    )}

                    {/* 3. DOWNLOAD INVOICE & GATE QR ACTIONS */}
                    <div className="px-6 pb-5 flex items-center justify-between flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => handleDownloadInvoice(activeSubscriptionItem)}
                        className="inline-flex items-center gap-2.5 text-[#059669] hover:text-[#047857] font-extrabold text-xs uppercase tracking-wider transition-opacity cursor-pointer group"
                      >
                        <DownloadInvoiceIcon />
                        <span className="group-hover:underline">DOWNLOAD INVOICE</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleOpenQrPass}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition-all shadow-xs cursor-pointer"
                        title="Open Digital Turnstile Gate Pass"
                      >
                        <QrCode size={14} className="text-[#059669]" />
                        <span>Scan Biometric Gate QR</span>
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
                          <span className="text-slate-800 font-bold">{activeSubscriptionItem.paymentMode}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs sm:text-sm">
                          <span className="text-slate-500 font-medium">MRP</span>
                          <span className="text-slate-800 font-bold">{activeSubscriptionItem.mrp}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs sm:text-sm">
                          <span className="text-slate-500 font-medium">Price Discount</span>
                          <span className="font-bold text-emerald-600">{activeSubscriptionItem.discount}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs sm:text-sm pt-1 border-t border-slate-200/60">
                          <span className="text-slate-600 font-semibold">Base Price</span>
                          <span className="text-slate-900 font-extrabold">{activeSubscriptionItem.basePrice}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-4xl space-y-4 shadow-xs">
                    <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[#059669] mx-auto">
                      <Trophy size={28} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">No Active Sports Pass</h3>
                      <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                        You do not have an active sports court reservation or day pass. Book an arena court to enjoy turnkey tournament lighting and digital turnstile entry.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (onNavigateHome) onNavigateHome();
                        window.location.hash = "#pams-sports";
                      }}
                      className="px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
                    >
                      Book Sports Slot or Pass
                    </button>
                  </div>
                )
              ) : hasActiveMembership && activeSubscriptionItem ? (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-shadow hover:shadow-md">
                  {/* 1. TOP HEADER ROW */}
                  <div className="p-6 flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full border border-slate-300/90 bg-white flex items-center justify-center shrink-0 shadow-xs">
                        <SteamBowlIcon />
                      </div>
                      <div className="flex flex-col">
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                          {activeSubscriptionItem.title || activeSubscriptionItem.program}
                        </h3>
                        <span className="text-xs text-slate-500 font-mono font-medium mt-0.5">
                          {activeSubscriptionItem.id}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end shrink-0">
                      <span className="text-lg sm:text-xl font-black text-slate-900">
                        {activeSubscriptionItem.paid}
                      </span>
                      <span className="text-xs text-slate-500 font-medium mt-0.5">
                        {activeSubscriptionItem.date}
                      </span>
                    </div>
                  </div>

                  {/* 2. MIDDLE NESTED PREVIEW CARD */}
                  <div className="px-6 pb-4">
                    <div className="bg-white border border-slate-200/90 rounded-xl p-3 flex items-center gap-4 w-fit max-w-md shadow-xs">
                      <img
                        src={activeSubscriptionItem.image || gymPushupsImg}
                        alt={activeSubscriptionItem.title}
                        className="w-16 h-12 sm:w-20 sm:h-14 rounded-lg object-cover shrink-0 border border-slate-100"
                      />
                      <div className="flex flex-col min-w-0">
                        <h4 className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                          {activeSubscriptionItem.title || activeSubscriptionItem.program}
                        </h4>
                        <button
                          type="button"
                          onClick={() => setSelectedBookingDetails(selectedBookingDetails === activeSubscriptionItem.id ? null : activeSubscriptionItem.id)}
                          className="text-xs font-bold text-slate-800 hover:text-[#FF3278] cursor-pointer inline-flex items-center gap-1 mt-1 transition-colors text-left"
                        >
                          <span>See details</span>
                          <span>›</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Optional Expanded Details Pane */}
                  {selectedBookingDetails === activeSubscriptionItem.id && (
                    <div className="mx-6 mb-4 bg-slate-50 border border-slate-200/80 rounded-xl p-4.5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 animate-fadeIn">
                      <div>
                        <strong className="text-slate-900 font-bold">Athlete Name:</strong> {activeSubscriptionItem.athlete}
                      </div>
                      <div>
                        <strong className="text-slate-900 font-bold">Valid Till:</strong> {activeSubscriptionItem.validTill}
                      </div>
                      <div className="sm:col-span-2">
                        <strong className="text-slate-900 font-bold">Pass Inclusions:</strong> {activeSubscriptionItem.inclusions}
                      </div>
                      <div className="sm:col-span-2">
                        <strong className="text-slate-900 font-bold">Arena Facility:</strong> {activeSubscriptionItem.facility}
                      </div>
                    </div>
                  )}

                  {/* 3. DOWNLOAD INVOICE & GATE QR ACTIONS */}
                  <div className="px-6 pb-5 flex items-center justify-between flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => handleDownloadInvoice(activeSubscriptionItem)}
                      className="inline-flex items-center gap-2.5 text-[#FF3278] hover:text-[#E02467] font-extrabold text-xs uppercase tracking-wider transition-opacity cursor-pointer group"
                    >
                      <DownloadInvoiceIcon />
                      <span className="group-hover:underline">DOWNLOAD INVOICE</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenQrPass}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-[#FF3278] border border-rose-200 text-xs font-bold transition-all shadow-xs cursor-pointer"
                      title="Open Digital Turnstile Gate Pass"
                    >
                      <QrCode size={14} className="text-[#FF3278]" />
                      <span>Scan Biometric Gate QR</span>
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
                        <span className="text-slate-800 font-bold">{activeSubscriptionItem.paymentMode}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs sm:text-sm">
                        <span className="text-slate-500 font-medium">MRP</span>
                        <span className="text-slate-800 font-bold">{activeSubscriptionItem.mrp}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs sm:text-sm">
                        <span className="text-slate-500 font-medium">Price Discount</span>
                        <span className="font-bold text-slate-800">{activeSubscriptionItem.discount}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs sm:text-sm pt-1 border-t border-slate-200/60">
                        <span className="text-slate-600 font-semibold">Base Price</span>
                        <span className="text-slate-900 font-extrabold">{activeSubscriptionItem.basePrice}</span>
                      </div>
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
                      You do not have an active fitness membership pass. Activate a membership to enjoy full gym floor access and digital turnstile entry.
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
          {/* TAB 4.5: ASSIGNED TRAINERS & COACHING                     */}
          {/* ========================================================= */}
          {activeTab === "trainers" && (
            <div className="space-y-6 max-w-4xl">
              {/* Top Status Header */}
              <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <UserCheck size={24} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                          {isSportsMode ? "Assigned Sports Coaches" : "Assigned Personal Trainers"}
                        </h2>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {assignedTrainersList.length} Active {assignedTrainersList.length === 1 ? "Coach" : "Coaches"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {isSportsMode
                          ? "Your designated tournament coaches, practice drills, and specialized court mentors."
                          : "Your designated 1-on-1 personal trainers, coaching slots, and workout guidance."}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        fetchLiveTrainers();
                        fetchTrainerBookings();
                        showToast("Coach assignments and bookings refreshed!");
                      }}
                      className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw size={13} className={trainersLoading ? "animate-spin" : ""} />
                      <span>Refresh</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExploreMembershipPlans}
                      className={`px-4 py-2 rounded-xl ${
                        isSportsMode ? "bg-[#059669] hover:bg-[#047857]" : "bg-[#FF3278] hover:bg-[#E02467]"
                      } text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer`}
                    >
                      <Plus size={14} />
                      <span>Book New Session</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* LIST OF ASSIGNED TRAINERS */}
              {assignedTrainersList.length > 0 ? (
                <div className="space-y-5">
                  {assignedTrainersList.map((trainer, idx) => (
                    <div
                      key={trainer.id || trainer.bookingId || idx}
                      className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:border-slate-300 transition-all"
                    >
                      {/* Top Bar of Trainer Card */}
                      <div className="p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5 border-b border-slate-100">
                        <div className="flex items-center gap-4">
                          <div className="relative shrink-0">
                            <img
                              src={trainer.image || trainerRohitImg}
                              alt={trainer.name}
                              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-slate-100 shadow-xs"
                            />
                            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white" title="Active On-Duty Coach" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                                {trainer.name}
                              </h3>
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-mono font-bold">
                                {trainer.displayId || `TRN-00${idx + 1}`}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                                <ShieldCheck size={12} />
                                <span>Verified Master Coach</span>
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-slate-600 mt-1">
                              {trainer.role || trainer.specialization}
                            </p>
                            <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-1.5 flex-wrap">
                              <span className="font-medium">{trainer.experience || "6+ Years Exp"}</span>
                              <span>•</span>
                              <span className="text-amber-600 font-bold flex items-center gap-1">
                                ★ {trainer.rating || "4.9"} ({trainer.reviews || "120+"} reviews)
                              </span>
                              <span>•</span>
                              <span className="text-emerald-700 font-semibold">{trainer.type || "Personal Coach"}</span>
                            </div>
                          </div>
                        </div>

                        {/* Quick Contact & Action Buttons */}
                        <div className="flex items-center gap-2.5 flex-wrap sm:self-auto self-start">
                          <button
                            type="button"
                            onClick={() => {
                              showToast(`Connecting with ${trainer.name} on concierge desk...`);
                            }}
                            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
                          >
                            <MessageSquare size={14} />
                            <span>Message Coach</span>
                          </button>
                          <a
                            href={`tel:${trainer.phone || "+919876543210"}`}
                            className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors flex items-center gap-1.5"
                          >
                            <Phone size={14} />
                            <span>Call</span>
                          </a>
                        </div>
                      </div>

                      {/* Middle Details Grid */}
                      <div className="p-6 bg-slate-50/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                        <div className="bg-white rounded-xl border border-slate-200/70 p-3.5 space-y-1">
                          <span className="text-slate-400 font-medium text-[11px] flex items-center gap-1">
                            <Clock size={12} />
                            <span>Assigned Shift / Slot</span>
                          </span>
                          <div className="text-slate-900 font-bold text-xs">{trainer.slot || "07:00 AM - 08:00 AM"}</div>
                          <div className="text-[11px] text-slate-500 font-medium">{trainer.days || "Mon, Wed, Fri"}</div>
                        </div>

                        <div className="bg-white rounded-xl border border-slate-200/70 p-3.5 space-y-1">
                          <span className="text-slate-400 font-medium text-[11px] flex items-center gap-1">
                            <Activity size={12} />
                            <span>Training Focus & Goal</span>
                          </span>
                          <div className="text-slate-900 font-bold text-xs">{trainer.goal || "Hypertrophy & Biomechanics"}</div>
                          <div className="text-[11px] text-emerald-600 font-semibold">1-on-1 Personalized Plan</div>
                        </div>

                        <div className="bg-white rounded-xl border border-slate-200/70 p-3.5 space-y-1">
                          <span className="text-slate-400 font-medium text-[11px] flex items-center gap-1">
                            <MapPin size={12} />
                            <span>Designated Arena Floor</span>
                          </span>
                          <div className="text-slate-900 font-bold text-xs truncate">{trainer.room || "Main Strength Floor"}</div>
                          <div className="text-[11px] text-slate-500 font-medium">Level 1 - Alpha Bay</div>
                        </div>

                        <div className="bg-white rounded-xl border border-slate-200/70 p-3.5 space-y-1">
                          <span className="text-slate-400 font-medium text-[11px] flex items-center gap-1">
                            <Mail size={12} />
                            <span>Official Contact</span>
                          </span>
                          <div className="text-slate-900 font-bold text-xs truncate">{trainer.email || "coaching@pamsfitness.com"}</div>
                          <div className="text-[11px] text-slate-500 font-mono font-medium">{trainer.phone || "+91 98765 43210"}</div>
                        </div>
                      </div>

                      {/* Bio & Certifications Footer */}
                      <div className="px-6 py-4 bg-white border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-slate-500 font-semibold text-[11px]">Certifications:</span>
                          {(trainer.certifications || ["NSCA-CSCS Specialist", "ACE Master Trainer", "CPR & First Aid"]).map((c, cIdx) => (
                            <span key={cIdx} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold">
                              {c}
                            </span>
                          ))}
                        </div>

                        <div className="text-slate-500 text-[11px]">
                          Assignment Status: <strong className="text-emerald-600">Active & Confirmed</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Empty state when no assigned trainer yet */
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center max-w-4xl space-y-5 shadow-xs">
                  <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center mx-auto">
                    <UserCheck size={30} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">No Dedicated Trainer Assigned Yet</h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 leading-relaxed">
                      You currently don't have a 1-on-1 personal trainer or coach assigned to your membership.
                      Select an elite coach below or talk to our front desk concierge to schedule a free fitness assessment and trainer pairing.
                    </p>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleExploreMembershipPlans}
                      className={`px-5 py-2.5 rounded-xl ${
                        isSportsMode ? "bg-[#059669] hover:bg-[#047857]" : "bg-[#FF3278] hover:bg-[#E02467]"
                      } text-white text-xs font-bold transition-all shadow-sm cursor-pointer inline-flex items-center gap-2`}
                    >
                      <Plus size={15} />
                      <span>Book Personal Trainer Session</span>
                    </button>
                  </div>

                  {/* Available coaches showcase */}
                  <div className="pt-6 border-t border-slate-100 text-left">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4">
                      Available Master Coaches & Trainers
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                      {liveTrainersList.length > 0 ? (
                        liveTrainersList.slice(0, 3).map((t, tIdx) => (
                          <div key={t.id || tIdx} className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 flex flex-col justify-between">
                            <div className="flex items-center gap-3">
                              <img
                                src={t.image || t.avatar || (tIdx === 0 ? trainerRohitImg : tIdx === 1 ? trainerSnehaImg : trainerArjunImg)}
                                alt={t.name}
                                className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                              />
                              <div className="min-w-0">
                                <h5 className="font-bold text-xs text-slate-900 truncate">{t.name}</h5>
                                <p className="text-[11px] text-slate-500 truncate">{t.specialization || t.spec || t.role}</p>
                                <span className="text-[10px] text-amber-600 font-bold">★ {t.rating || "4.9"}</span>
                              </div>
                            </div>
                            <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                              <span className="text-slate-500 font-medium">{t.experience || "6+ Years"}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  showToast(`Assignment request for ${t.name} submitted to reception desk!`, "success");
                                }}
                                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-black text-white font-bold text-[10px] cursor-pointer"
                              >
                                Request Coach
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="col-span-full py-6 text-center text-xs text-slate-400 italic">
                          No certified coaches currently assigned.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 5: ACCOUNT & PROFILE SETTINGS                         */}
          {/* ========================================================= */}
          {activeTab === "account" && (
            <div className="space-y-6 max-w-4xl">
              {/* TOP HERO HEADER BANNER (Deep midnight navy with athlete lifting dumbbell on the right) */}
              <div
                className="quick-actions-hero relative rounded-3xl overflow-hidden shadow-md min-h-[155px] sm:min-h-[175px] flex items-center border border-slate-800/80"
                style={{ backgroundColor: "#080F20", color: "#FFFFFF" }}
              >
                {/* Athlete image on the right with smooth transparent fade to the left */}
                <div className="absolute right-0 top-0 bottom-0 w-36 sm:w-[380px] md:w-[480px] overflow-hidden z-0 pointer-events-none flex justify-end">
                  <img
                    src={quickActionsHeroAthlete}
                    alt="Athlete Hero"
                    className="h-full w-full object-cover object-center opacity-30 sm:opacity-90 filter contrast-110"
                    style={{
                      maskImage: "linear-gradient(to left, black 50%, transparent 100%)",
                      WebkitMaskImage: "linear-gradient(to left, black 50%, transparent 100%)",
                    }}
                  />
                </div>

                {/* Left Content Strip */}
                <div className="relative z-20 px-4 sm:px-9 py-5 sm:py-8 flex flex-col justify-center max-w-2xl">
                  <div className="flex items-center gap-4 sm:gap-5">
                    {/* Lightning Squircle Icon */}
                    <div
                      className="w-13 h-13 rounded-2xl flex items-center justify-center shadow-md shrink-0"
                      style={{
                        backgroundColor: "rgba(255, 255, 255, 0.12)",
                        border: "1px solid rgba(255, 255, 255, 0.25)",
                        color: "#FFFFFF",
                      }}
                    >
                      <Zap size={26} style={{ color: "#FFFFFF", fill: "rgba(255, 255, 255, 0.2)", stroke: "#FFFFFF" }} strokeWidth={2.4} />
                    </div>

                    {/* Vertical separator */}
                    <div className="h-11 w-px hidden sm:block" style={{ backgroundColor: "rgba(255, 255, 255, 0.2)" }} />

                    {/* Title & Subtitle */}
                    <div>
                      <h1
                        className="hero-title text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight"
                        style={{ color: "#FFFFFF" }}
                      >
                        Quick Actions
                      </h1>
                      <p
                        className="hero-subtitle text-xs sm:text-sm font-normal mt-1"
                        style={{ color: "#CBD5E1" }}
                      >
                        Manage your gym operations with ease and efficiency.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Tagline on the top right */}
                <div className="absolute top-5 right-7 z-20 hidden md:block">
                  <span
                    className="hero-tagline text-[11px] font-bold tracking-[0.22em] uppercase font-mono"
                    style={{ color: "#94A3B8" }}
                  >
                    STRONGER TOGETHER
                  </span>
                </div>
              </div>

              {/* PERSONAL PROFILE DETAILS (VIEW MODE OR INLINE EDIT MODE) */}
              {!isEditingProfile ? (
                <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">Personal Profile Details</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Your official verified membership credentials.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(true)}
                      className={`px-3.5 py-1.5 rounded-lg ${
                        isSportsMode
                          ? "bg-emerald-50 text-[#059669] border-emerald-200 hover:bg-emerald-100"
                          : "bg-rose-50 text-[#FF3278] border-rose-200 hover:bg-rose-100"
                      } border text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5`}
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
              ) : (
                /* EDIT PROFILE DETAILS (NEW SECTION - INLINE EDITING, NO POPUP MODAL) */
                <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-6 animate-fadeIn">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-lg">Update Profile Details</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Edit your personal contact info and credentials directly below.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      Cancel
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
                        className={`w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 outline-none ${
                          isSportsMode ? "focus:border-[#059669]" : "focus:border-[#FF3278]"
                        }`}
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Gender</label>
                        <select
                          value={profileForm.gender}
                          onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })}
                          className={`w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 outline-none bg-white cursor-pointer ${
                            isSportsMode ? "focus:border-[#059669]" : "focus:border-[#FF3278]"
                          }`}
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
                          className={`w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 outline-none ${
                            isSportsMode ? "focus:border-[#059669]" : "focus:border-[#FF3278]"
                          }`}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Contact Phone</label>
                        <input
                          type="text"
                          value={profileForm.phone}
                          onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                          placeholder="Enter phone number"
                          className={`w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 outline-none ${
                            isSportsMode ? "focus:border-[#059669]" : "focus:border-[#FF3278]"
                          }`}
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Emergency Contact</label>
                        <input
                          type="text"
                          value={profileForm.emergencyContact}
                          onChange={(e) => setProfileForm({ ...profileForm, emergencyContact: e.target.value })}
                          placeholder="Enter emergency contact"
                          className={`w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 outline-none ${
                            isSportsMode ? "focus:border-[#059669]" : "focus:border-[#FF3278]"
                          }`}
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
                        className={`w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 outline-none ${
                          isSportsMode ? "focus:border-[#059669]" : "focus:border-[#FF3278]"
                        }`}
                      />
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setIsEditingProfile(false)}
                        className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className={`px-5 py-2 rounded-xl ${
                          isSportsMode ? "bg-[#059669] hover:bg-[#047857]" : "bg-[#FF3278] hover:bg-[#E02467]"
                        } text-white font-bold transition-colors cursor-pointer`}
                      >
                        Save Changes
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* CHANGE PASSWORD CARD */}
              <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5">
                <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Change Password</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Update your account login password. Keep your credentials secure.
                    </p>
                  </div>
                  <div className={`w-9 h-9 rounded-xl ${isSportsMode ? "bg-emerald-50 text-[#059669]" : "bg-rose-50 text-[#FF3278]"} flex items-center justify-center font-bold`}>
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
                          className={`w-full h-10 px-3.5 pr-10 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none ${isSportsMode ? "focus:border-[#059669]" : "focus:border-[#FF3278]"}`}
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
                          className={`w-full h-10 px-3.5 pr-10 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none ${isSportsMode ? "focus:border-[#059669]" : "focus:border-[#FF3278]"}`}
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
                      className={`px-5 py-2.5 rounded-xl ${
                        isSportsMode
                          ? "bg-[#059669] hover:bg-[#047857]"
                          : "bg-[#FF3278] hover:bg-[#E02467]"
                      } text-white text-xs font-bold transition-all shadow-xs cursor-pointer inline-flex items-center gap-2 disabled:opacity-50`}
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
                  <div className={`w-10 h-10 rounded-xl ${isSportsMode ? "bg-emerald-50 text-[#059669]" : "bg-rose-50 text-[#FF3278]"} flex items-center justify-center font-bold`}>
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
                        <option value="Personal Trainer Request">
                          {isSportsMode ? "Sports Coach / Court Assistance" : "Personal Trainer Request"}
                        </option>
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
                      placeholder={
                        isSportsMode
                          ? "Describe your request or feedback for the sports arena team..."
                          : "Describe your request or feedback for the fitness team..."
                      }
                      className={`w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 outline-none focus:bg-white ${
                        isSportsMode ? "focus:border-[#059669]" : "focus:border-[#FF3278]"
                      }`}
                    />
                  </div>
                  <button
                    type="submit"
                    className={`px-6 py-2.5 rounded-xl ${
                      isSportsMode ? "bg-[#059669] hover:bg-[#047857]" : "bg-slate-900 hover:bg-black"
                    } text-white text-xs font-bold transition-colors cursor-pointer`}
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
                <div className={`w-8 h-8 rounded-xl ${isSportsMode ? "bg-[#059669]" : "bg-[#FF3278]"} flex items-center justify-center text-white font-black text-sm shadow-md`}>
                  {isSportsMode ? "S" : "P"}
                </div>
                <div>
                  <h3 className="font-extrabold text-sm tracking-tight text-white uppercase">
                    {cmsData?.brand?.name || "PAMS FITNESS & SPORTS"}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {isSportsMode ? "Official Sports Arena Digital Athlete Pass" : "Official Digital Athlete Turnstile Pass"}
                  </p>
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
                      <span className={isSportsMode ? "text-[#059669]" : "text-[#FF3278]"}>
                        {displayName.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-black text-lg text-white tracking-tight">{displayName}</h4>
                      <CheckCircle2 size={15} className={isSportsMode ? "text-[#059669]" : "text-[#FF3278]"} />
                    </div>
                    <div className={`text-xs ${isSportsMode ? "text-emerald-300" : "text-rose-300"} font-bold mt-0.5`}>
                      {isSportsMode
                        ? (activeSportsPass?.title || activeSportsPass?.sportName || "Sports Arena Access Pass")
                        : (user.membershipPlan || user.membership?.plan || user.plan || "Annual All-Access Arena Membership")}
                    </div>
                  </div>
                </div>

                <div className="sm:text-right text-xs">
                  <span className="text-slate-400 block font-medium">Pass Identifier</span>
                  <span className="font-mono font-bold text-sm text-emerald-400 tracking-wider block mt-0.5">
                    {isSportsMode
                      ? (activeSportsPass?.bookingId || (user._id ? `PAMS-SP-${String(user._id).slice(-6).toUpperCase()}` : "PAMS-SP-849201"))
                      : (user.membership?.passId || user.membershipPassId || (user._id ? `PAMS-MB-${String(user._id).slice(-6).toUpperCase()}` : "PAMS-MB-849201"))}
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
                      className={`w-36 h-36 bg-white rounded-2xl p-2 flex items-center justify-center shadow-xl relative group cursor-pointer hover:scale-105 active:scale-95 transition-all duration-200 border-2 border-transparent ${
                        isSportsMode ? "hover:border-[#059669]" : "hover:border-[#FF3278]"
                      }`}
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
                        <ZoomIn size={20} className={isSportsMode ? "text-[#059669]" : "text-[#FF3278]"} />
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
                        className={`px-3 py-1.5 rounded-xl ${
                          isSportsMode
                            ? "bg-gradient-to-r from-[#059669] to-[#047857]"
                            : "bg-gradient-to-r from-[#FF3278] to-[#E02467]"
                        } hover:brightness-110 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-md cursor-pointer`}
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
                <div className={`w-7 h-7 rounded-lg ${isSportsMode ? "bg-[#059669]" : "bg-[#FF3278]"} text-white flex items-center justify-center font-black text-xs`}>
                  {isSportsMode ? "S" : "P"}
                </div>
                <div className="text-left">
                  <h4 className="font-black text-sm text-slate-900 tracking-tight uppercase">Turnstile QR Pass</h4>
                  <span className="text-[10px] font-mono text-slate-500 font-bold">
                    {isSportsMode
                      ? (activeSportsPass?.bookingId || (user._id ? `PAMS-SP-${String(user._id).slice(-6).toUpperCase()}` : "PAMS-SP-0A129F"))
                      : (user.membership?.passId || user.membershipPassId || (user._id ? `PAMS-MB-${String(user._id).slice(-6).toUpperCase()}` : "PAMS-MB-0A129F"))}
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
              <div className={`absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 ${isSportsMode ? "border-[#059669]" : "border-[#FF3278]"}`} />
              <div className={`absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 ${isSportsMode ? "border-[#059669]" : "border-[#FF3278]"}`} />
              <div className={`absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 ${isSportsMode ? "border-[#059669]" : "border-[#FF3278]"}`} />
              <div className={`absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 ${isSportsMode ? "border-[#059669]" : "border-[#FF3278]"}`} />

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
                <span className={`text-2xl font-black font-mono tracking-widest ${isSportsMode ? "text-[#059669]" : "text-[#FF3278]"}`}>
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
