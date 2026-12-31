import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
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
  Scale,
  Utensils,
  ClipboardList,
  TrendingUp,
  ChevronRight,
  ChevronDown,
  Trash2,
} from "lucide-react";
import QRCode from "qrcode";
import { useAuth } from "@/context/AuthContext";
import { useLandingPageCMS } from "@/context/LandingPageCMSContext";
import api from "@/lib/api";
import { getSocket } from "@/services/socket";
import { DEFAULT_WORKOUT_SPLITS } from "../trainer/TrainerDashboard";
import ThermalReceiptPrinter from "@/modules/fitness/gym/dashboards/shared/ThermalReceiptPrinter";
import ToastNotificationStack from "@/components/ui/ToastNotificationStack";
import WorkflowNotificationBell from "@/components/workflow/WorkflowNotificationBell";
import UserSlotBookingPanel from "@/components/workflow/UserSlotBookingPanel";
import WorkoutStreakGraph from "./WorkoutStreakGraph";
import Footer from "@/components/Footer";
import gymPushupsImg from "@/assets/gym_pushups.jpg";
import cricketActionImg from "@/assets/cricket_action.jpg";
import badmintonActionImg from "@/assets/badminton_smash_exact.jpg";
import trainerRohitImg from "@/assets/trainer_rohit_exact.jpg";
import trainerSnehaImg from "@/assets/trainer_sneha_exact.jpg";
import trainerArjunImg from "@/assets/trainer_arjun_exact.jpg";
import quickActionsHeroAthlete from "@/assets/quick_actions_hero_athlete.jpg";
import pamsLogoImg from "@/assets/pams_logo.png";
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
  const baseUser = authUser || propUser || {};
  const [liveMemberProfile, setLiveMemberProfile] = useState(() => baseUser);
  const user = useMemo(
    () => ({ ...(baseUser || {}), ...(liveMemberProfile || {}) }),
    [baseUser, liveMemberProfile]
  );
  const activeUser = user;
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
    if (clean === "book-slot" || clean === "slot-booking" || clean === "slots") return "book-slot";
    if (clean === "orders" || clean === "passes") return "orders";
    return "orders";
  };

  // Active Main Tab
  const rawTab = propInitialTab || searchParams.get("tab") || "orders";
  const [activeTab, setActiveTab] = useState(normalizeTab(rawTab));
  const [workflowBookingsCount, setWorkflowBookingsCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileBookingFilterOpen, setMobileBookingFilterOpen] = useState(false);
  const [mobileShowDetail, setMobileShowDetail] = useState(Boolean(propInitialTab));
  const [deleteAccountModalOpen, setDeleteAccountModalOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState("");
  const mainScrollRef = useRef(null);

  // Trainer Workout & Diet Plan Dossier State
  const [selectedTrainerDossier, setSelectedTrainerDossier] = useState(null);
  const [dossierSubTab, setDossierSubTab] = useState("workout-plan");
  const [dossierWorkoutDay, setDossierWorkoutDay] = useState("day1");
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const fetchMemberDossier = useCallback(async () => {
    try {
      const res = await api.get("/api/auth/me");
      const freshUser = res.data?.data?.user || res.data?.user || res.data?.data;
      if (freshUser && (freshUser._id || freshUser.id)) {
        setLiveMemberProfile((prev) => ({ ...(prev || {}), ...freshUser }));
        if (typeof setAuthUser === "function") {
          setAuthUser((prev) => {
            if (prev && prev.email && freshUser.email && prev.email.toLowerCase() !== freshUser.email.toLowerCase()) {
              return prev;
            }
            return { ...(prev || {}), ...freshUser };
          });
        }
      }
    } catch (err) {}
  }, [setAuthUser]);

  useEffect(() => {
    const incoming = authUser || propUser;
    if (incoming) {
      setLiveMemberProfile((prev) => ({ ...(prev || {}), ...incoming }));
    }
  }, [authUser, propUser]);

  const dossierSyncTimerRef = useRef(null);
  useEffect(() => {
    fetchMemberDossier();
    const handleSync = () => {
      if (dossierSyncTimerRef.current) clearTimeout(dossierSyncTimerRef.current);
      dossierSyncTimerRef.current = setTimeout(() => {
        fetchMemberDossier();
      }, 150);
    };
    window.addEventListener("pams:realtime_user_updated", handleSync);
    window.addEventListener("pams:workflow_booking_updated", handleSync);
    window.addEventListener("pams:realtime_reconnect_sync", handleSync);
    const socket = getSocket();
    const events = ["userUpdated", "user:updated", "trainer:assigned", "booking:statusUpdated", "coaching:updated", "membership:updated"];
    if (socket) {
      events.forEach((evt) => socket.on(evt, handleSync));
    }
    return () => {
      if (dossierSyncTimerRef.current) clearTimeout(dossierSyncTimerRef.current);
      window.removeEventListener("pams:realtime_user_updated", handleSync);
      window.removeEventListener("pams:workflow_booking_updated", handleSync);
      window.removeEventListener("pams:realtime_reconnect_sync", handleSync);
      if (socket) {
        events.forEach((evt) => socket.off(evt, handleSync));
      }
    };
  }, [fetchMemberDossier]);

  // Expanded Order Details state
  const [selectedBookingDetails, setSelectedBookingDetails] = useState(null);
  const [customerBookingFilter, setCustomerBookingFilter] = useState("all"); // 'all' | 'upcoming' | 'completed' | 'cancelled'
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("all");
  const [paymentSearch, setPaymentSearch] = useState("");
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
  const [assignedBookingCoaches, setAssignedBookingCoaches] = useState([]);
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
    setMobileBookingFilterOpen(false);
    setMobileShowDetail(true);
    if (resolved !== "account") {
      setIsEditingProfile(false);
    }
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Sign out and delegate to App.jsx handleLogout (with AuthContext fallback)
  const handleLogoutClick = async () => {
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
    if (typeof onLogout === "function") {
      await onLogout();
      return;
    }
    if (typeof logout === "function") {
      await logout();
    }
    navigate("/");
  };

  // Permanently delete current user account after confirmation
  const handleConfirmDeleteAccount = async () => {
    setDeletingAccount(true);
    setDeleteAccountError("");
    try {
      await api.delete("/api/auth/me");
      setDeleteAccountModalOpen(false);
      await handleLogoutClick();
    } catch (err) {
      setDeleteAccountError(err?.response?.data?.message || "Failed to delete account. Please try again.");
    } finally {
      setDeletingAccount(false);
    }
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
  const isValidCoachName = (val) => {
    const clean = String(val || "").trim().toLowerCase();
    return Boolean(clean && !["none", "unassigned", "none (self workout)", "self", "floor access"].includes(clean));
  };

  const extractBookingCoachName = (b) => {
    if (!b) return "";
    if (b.trainerId && typeof b.trainerId === "object" && isValidCoachName(b.trainerId.name)) {
      return b.trainerId.name;
    }
    if (isValidCoachName(b.trainerAssigned)) return b.trainerAssigned;
    if (isValidCoachName(b.trainerName)) return b.trainerName;
    if (isValidCoachName(b.coachName)) return b.coachName;
    if (isValidCoachName(b.staffName)) return b.staffName;
    return "";
  };

  const fetchTrainerBookings = useCallback(async () => {
    setTrainerBookingsLoading(true);
    const combined = [];
    const assignedOnly = [];
    const seenIds = new Set();
    const seenAssignedIds = new Set();
    const targetUser = activeUser || user || {};
    const uEmail = (targetUser.email || "").toLowerCase().trim();
    const uPhone = (targetUser.phone || "").trim();
    const uName = (targetUser.name || targetUser.fullName || "").toLowerCase().trim();
    const uId = String(targetUser._id || targetUser.id || "");

    const isMatch = (b) => {
      const bEmail = (b.customerEmail || b.email || "").toLowerCase().trim();
      const bPhone = (b.customerPhone || b.phone || "").trim();
      const bName = (b.customerName || b.name || "").toLowerCase().trim();
      const bUserId = String(
        (b.userId && typeof b.userId === "object" ? b.userId._id || b.userId.id : b.userId) ||
        (b.user && typeof b.user === "object" ? b.user._id || b.user.id : b.user) ||
        ""
      );
      if (uId && bUserId && uId === bUserId) return true;
      if (uEmail && bEmail && uEmail === bEmail) return true;
      if (uPhone && bPhone && uPhone === bPhone) return true;
      if (uName && bName && (uName.includes(bName) || bName.includes(uName))) return true;
      return false;
    };

    const isTrainerOrFitness = (b) => {
      const bId = String(b.bookingId || b._id || b.id || "").toUpperCase();
      if (bId.startsWith("BKG-SP") || bId.startsWith("PAMS-SPT")) return false;
      const act = (b.activity || b.serviceName || b.plan || b.title || "").toLowerCase();
      const cat = (b.category || b.trainingCategory || "").toLowerCase();
      const isSports = isSportsItem(act, cat);
      if (isSports) return false;
      return (
        act.includes("coach") ||
        act.includes("trainer") ||
        act.includes("training") ||
        act.includes("1-on-1") ||
        act.includes("group fitness") ||
        act.includes("class") ||
        act.includes("yoga") ||
        act.includes("strength") ||
        act.includes("hrx") ||
        act.includes("dance") ||
        act.includes("transformation") ||
        act.includes("consultation") ||
        cat === "gym" ||
        cat === "fitness" ||
        isValidCoachName(b.trainerAssigned) ||
        Boolean(b.trainerId) ||
        isValidCoachName(b.trainer)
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

    // 2. From backend API (customer-safe endpoint)
    try {
      const res = await api.get("/api/bookings/my-bookings?all=true");
      if (res.data?.data && Array.isArray(res.data.data)) {
        res.data.data.forEach((b) => {
          const id = b.bookingId || b._id || b.id;
          if (!id || !isMatch(b)) return;
          const coachName = extractBookingCoachName(b);
          const hasTrainerRef = Boolean(
            (b.trainerId && (typeof b.trainerId === "string" || b.trainerId._id || b.trainerId.id)) ||
            coachName
          );
          if (hasTrainerRef && !seenAssignedIds.has(id)) {
            seenAssignedIds.add(id);
            assignedOnly.push(b);
          }
          if (!seenIds.has(id) && isTrainerOrFitness(b)) {
            seenIds.add(id);
            combined.push(b);
          }
        });
      }
    } catch (err) {
      console.warn("Notice: Fetch customer trainer bookings:", err.message);
    }

    setTrainerBookings(combined);
    setAssignedBookingCoaches(assignedOnly);
    setTrainerBookingsLoading(false);
  }, [user?._id, user?.id, user?.email, user?.phone, user?.name]);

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
    const targetUser = activeUser || user || {};

    // 1. Check live user profile assignment
    const rawUserTrainerName =
      targetUser.assignedTrainerName ||
      targetUser.trainer ||
      (targetUser.assignedTrainer && typeof targetUser.assignedTrainer === "string" && !targetUser.assignedTrainer.startsWith("TRN")
        ? null
        : typeof targetUser.assignedTrainer === "object"
        ? targetUser.assignedTrainer?.name
        : targetUser.assignedTrainer);
    const userTrainerName = isValidCoachName(rawUserTrainerName) ? rawUserTrainerName : null;
    const userTrainerId =
      targetUser.assignedTrainer && typeof targetUser.assignedTrainer === "object"
        ? targetUser.assignedTrainer._id || targetUser.assignedTrainer.id
        : targetUser.assignedTrainer || null;

    // Check reception customer record in localStorage for assigned trainer
    let receptionTrainerName = null;
    let receptionTrainerId = null;
    try {
      const savedCusts = localStorage.getItem("titan_reception_customers");
      if (savedCusts) {
        const cList = JSON.parse(savedCusts);
        const match = cList.find(
          (c) =>
            (c.email && targetUser.email && c.email.toLowerCase() === targetUser.email.toLowerCase()) ||
            (c.name && targetUser.name && c.name.toLowerCase() === targetUser.name.toLowerCase()) ||
            (c.customerId && targetUser.customerId && c.customerId === targetUser.customerId)
        );
        if (match) {
          const rName = match.assignedTrainerName || match.trainer || null;
          receptionTrainerName = isValidCoachName(rName) ? rName : null;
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
      const name = primaryName || match?.name || "Assigned Coach";
      const key = String(name || primaryId).toLowerCase().trim();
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
        slot: targetUser.assignedSlot || targetUser.slot || match?.shift || "07:00 AM - 08:00 AM",
        days: targetUser.assignedDays || targetUser.workDays || "Mon, Wed, Fri",
        room: match?.room || "Main Strength & Conditioning Floor (Level 1)",
        goal: targetUser.trainingGoal || targetUser.goal || "Hypertrophy & Biomechanics",
        phone: match?.phone || targetUser.trainerPhone || "+91 98765 43210",
        email: match?.email || "coaching@pamsfitness.com",
        type: "Dedicated 1-on-1 Coach",
        source: "Primary Membership Assignment",
        status: "Active",
      });
    }

    // 2. Also incorporate any Admin-assigned booking coaches (both Gym & Sports) and verified class bookings
    const bookingPool = [];
    const seenBookingObjIds = new Set();
    [...(Array.isArray(assignedBookingCoaches) ? assignedBookingCoaches : []), ...(Array.isArray(trainerBookings) ? trainerBookings : [])].forEach((b) => {
      const bKey = String(b.bookingId || b._id || b.id || "");
      if (bKey && seenBookingObjIds.has(bKey)) return;
      if (bKey) seenBookingObjIds.add(bKey);
      if (isSportsMode) {
        const cat = String(b.category || b.trainingCategory || "").toLowerCase();
        const act = String(b.activity || b.trainingProgram || b.serviceName || "").toLowerCase();
        if (!cat.includes("sport") && !isSportsItem(act, cat) && !String(b.bookingId || "").startsWith("BKG-SP")) {
          return;
        }
      }
      bookingPool.push(b);
    });

    bookingPool.forEach((b, idx) => {
      const populatedTrainer = b.trainerId && typeof b.trainerId === "object" ? b.trainerId : null;
      const explicitCoach = extractBookingCoachName(b);
      const bStatusLower = String(b.bookingStatus || b.status || "").toLowerCase();
      if (["cancelled", "rejected"].includes(bStatusLower)) return;

      const actLower = String(b.activity || b.trainingProgram || b.serviceName || b.title || "").toLowerCase();
      const isPendingApprovalOnly = bStatusLower.includes("pending") || bStatusLower.includes("approved");
      let fallbackCoach = "";
      if (!explicitCoach && !isPendingApprovalOnly && bStatusLower === "confirmed") {
        fallbackCoach = actLower.includes("yoga")
          ? "Sneha Kapoor"
          : actLower.includes("strength") || actLower.includes("hrx")
          ? "Arjun Mehta"
          : actLower.includes("dance")
          ? "Rohit Sharma"
          : "";
      }

      const bTrainerName = explicitCoach || fallbackCoach;
      const bTrainerId = populatedTrainer?._id || populatedTrainer?.id || (typeof b.trainerId === "string" ? b.trainerId : null) || b.coachId;
      if (!bTrainerName) return;

      const key = `${String(bTrainerName).toLowerCase().trim()}::${String(b.bookingId || b._id || b.id || idx)}`;
      const coachOnlyKey = String(bTrainerName).toLowerCase().trim();
      if (!seenKeys.has(coachOnlyKey) && !seenKeys.has(key)) {
        seenKeys.add(coachOnlyKey);
        const match = findCoach(bTrainerName, bTrainerId);
        const isSportsBooking = String(b.category || b.trainingCategory || "").toLowerCase().includes("sport");
        list.push({
          id: match?.id || bTrainerId || `TRN-BOOK-${idx + 1}`,
          displayId: match?.displayId || `TRN-${601 + idx}`,
          name: bTrainerName,
          role: b.trainingProgram || b.activity || populatedTrainer?.specialization || match?.role || match?.spec || "Personal Training Specialist",
          specialization: populatedTrainer?.specialization || match?.specialization || match?.spec || b.trainingProgram || b.activity || "Strength & Conditioning",
          experience: populatedTrainer?.experience || match?.experience || "6+ Years Experience",
          rating: populatedTrainer?.rating || match?.rating || "4.9",
          reviews: match?.reviews || "85+",
          image: populatedTrainer?.avatar || populatedTrainer?.profileImage || match?.image || match?.avatar || (idx % 2 === 0 ? trainerSnehaImg : trainerArjunImg),
          badge: isSportsBooking ? "Assigned Sports Coach" : "Assigned Coach",
          bio: match?.bio || b.notes || b.requirements || "Customized 1-on-1 private training session focusing on your athletic goals.",
          certifications: match?.certifications || ["Certified Personal Trainer", "Sports Nutrition Specialist"],
          slot: b.timeSlot || b.slot || b.time || populatedTrainer?.shift || match?.shift || "06:00 PM - 07:00 PM",
          days: b.date || "Scheduled Session",
          room: b.facilityCourt || b.courtName || b.venue || match?.room || "Personal Training Studio",
          goal: b.goal || b.trainingProgram || b.activity || "Private Coaching",
          phone: populatedTrainer?.phone || match?.phone || "+91 98765 43210",
          email: populatedTrainer?.email || match?.email || "trainer@pamsfitness.com",
          type: isSportsBooking ? "Sports Coaching Booking" : "Booked Session",
          source: "Verified Booking Assignment",
          bookingId: b.bookingId || b.id || b._id,
          amount: b.amount,
          status: b.bookingStatus || b.status || "Trainer Assigned",
        });
      }
    });

    return list;
  }, [activeUser, user, liveTrainersList, trainerBookings, assignedBookingCoaches, isSportsMode]);

  // Initial Fetch & comprehensive debounced real-time sync for attendance, payments, bookings, coaches & profile
  useEffect(() => {
    fetchLiveTrainers();
    if (user?._id || user?.email || user?.customerId || user?.name) {
      fetchAttendance();
      fetchPayments();
      fetchTrainerBookings();
    }

    let syncTimer = null;
    let attTimer = null;
    let payTimer = null;

    const handleSync = () => {
      if (syncTimer) clearTimeout(syncTimer);
      syncTimer = setTimeout(() => {
        fetchLiveTrainers();
        fetchTrainerBookings();
      }, 150);
    };
    const handleAttendanceSync = () => {
      if (attTimer) clearTimeout(attTimer);
      attTimer = setTimeout(() => fetchAttendance(), 150);
    };
    const handlePaymentSync = () => {
      if (payTimer) clearTimeout(payTimer);
      payTimer = setTimeout(() => fetchPayments(), 150);
    };
    const handleReconnectSync = () => {
      handleSync();
      handleAttendanceSync();
      handlePaymentSync();
      fetchSportsData();
    };

    const syncWinEvents = [
      "titan_booking_created",
      "pams:workflow_booking_updated",
      "pams:slot_booking_updated",
      "pams:realtime_user_updated",
      "pams:sports_data_updated",
      "storage",
    ];
    syncWinEvents.forEach((evt) => window.addEventListener(evt, handleSync));
    window.addEventListener("pams:realtime_attendance_updated", handleAttendanceSync);
    window.addEventListener("pams:realtime_payment_updated", handlePaymentSync);
    window.addEventListener("pams:realtime_reconnect_sync", handleReconnectSync);

    const socket = getSocket();
    const sockEvents = [
      "trainer:assigned",
      "booking:updated",
      "bookingConfirmed",
      "booking:statusUpdated",
      "booking:cancelled",
      "userUpdated",
      "user:updated",
      "coaching:updated",
      "membership:updated",
    ];
    const attSockEvents = ["attendance:created", "attendance:updated"];
    const paySockEvents = ["paymentStatusUpdated", "membership:updated"];
    if (socket) {
      sockEvents.forEach((evt) => socket.on(evt, handleSync));
      attSockEvents.forEach((evt) => socket.on(evt, handleAttendanceSync));
      paySockEvents.forEach((evt) => socket.on(evt, handlePaymentSync));
    }

    return () => {
      if (syncTimer) clearTimeout(syncTimer);
      if (attTimer) clearTimeout(attTimer);
      if (payTimer) clearTimeout(payTimer);
      syncWinEvents.forEach((evt) => window.removeEventListener(evt, handleSync));
      window.removeEventListener("pams:realtime_attendance_updated", handleAttendanceSync);
      window.removeEventListener("pams:realtime_payment_updated", handlePaymentSync);
      window.removeEventListener("pams:realtime_reconnect_sync", handleReconnectSync);
      if (socket) {
        sockEvents.forEach((evt) => socket.off(evt, handleSync));
        attSockEvents.forEach((evt) => socket.off(evt, handleAttendanceSync));
        paySockEvents.forEach((evt) => socket.off(evt, handlePaymentSync));
      }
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

    // 2b. Fallback to customer-safe /api/bookings/my-bookings
    try {
      const res = await api.get("/api/bookings/my-bookings");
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
    window.addEventListener("pams:workflow_booking_updated", fetchSportsData);
    return () => {
      window.removeEventListener("pams:sports_data_updated", fetchSportsData);
      window.removeEventListener("pams:workflow_booking_updated", fetchSportsData);
    };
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
        const coachName = extractBookingCoachName(tb);
        const title = tb.activity || tb.trainingProgram || tb.serviceName || (coachName ? `1-on-1 Coaching: ${coachName}` : "Personal Training Session");
        const amountStr = tb.amount ? `₹ ${Number(tb.amount).toLocaleString("en-IN")}` : "₹ 999";
        const dateStr = tb.date
          ? new Date(tb.date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
          : tb.createdAt
          ? new Date(tb.createdAt).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
          : "Today";

        const trainerImg =
          tb.trainerImage ||
          (tb.trainerId && typeof tb.trainerId === "object" && (tb.trainerId.avatar || tb.trainerId.profileImage)) ||
          (coachName && coachName.toLowerCase().includes("arjun")
            ? trainerArjunImg
            : coachName && coachName.toLowerCase().includes("sneha")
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
          status: tb.bookingStatus || tb.status || "Confirmed",
          inclusions: tb.notes
            ? `1-on-1 Personal Trainer Coaching, Certified Fitness Trainer (${coachName || "Pending Assignment"}), RFID Turnstile Gate Pass, Floor & Locker Access [${tb.notes}]`
            : `1-on-1 Personal Trainer Coaching, Certified Fitness Trainer (${coachName || "Pending Assignment"}), RFID Turnstile Gate Pass, Floor & Locker Access`,
          facility: tb.facilityCourt || "Main Strength & Conditioning Floor",
          isSports: false,
          isTrainerBooking: true,
          trainerAssigned: coachName || "Pending Assignment",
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

  // Mode-isolated Payments Ledger (merges API payments with genuine paid booking/pass orders)
  const displayPayments = useMemo(() => {
    const base = paymentsList.filter((p) => {
      const planName = p.plan || p.title || p.desc || p.type || "";
      const cat = p.category || p.type || "";
      const isSports = isSportsItem(planName, cat);
      return isSportsMode ? isSports : !isSports;
    });

    const seenKeys = new Set(
      base.map((p) => String(p.invoiceId || p.bookingId || p.id || "").toLowerCase()).filter(Boolean)
    );

    const fromOrders = ordersList
      .filter((o) => (isSportsMode ? Boolean(o.isSports) : !o.isSports))
      .map((o) => {
        const numericAmt =
          typeof o.amount === "number"
            ? o.amount
            : parseInt(String(o.paid || o.basePrice || "0").replace(/[^\d]/g, ""), 10) || 0;
        const code = o.bookingId || o.id;
        return {
          id: code,
          invoiceId: code,
          bookingId: code,
          plan: o.title || o.program || (isSportsMode ? "Sports Arena Session" : "Fitness Training Session"),
          method: o.paymentMode || "Online / Razorpay",
          date: o.date || "Recent",
          amount: numericAmt,
          status:
            String(o.status || "").toLowerCase() === "cancelled"
              ? "Refunded"
              : String(o.paymentStatus || "").toLowerCase() === "pending"
              ? "Pending"
              : "Paid",
        };
      })
      .filter((item) => item.amount > 0 && !seenKeys.has(String(item.invoiceId || "").toLowerCase()));

    return [...base, ...fromOrders];
  }, [paymentsList, ordersList, isSportsMode]);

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
      {/* White Top Navbar (Desktop & Mobile) */}
      <header className="bg-white border-b border-slate-200 px-4 sm:px-7 h-16 flex items-center justify-between sticky top-0 z-30 shrink-0 text-slate-900">
        <div className="flex items-center gap-3">
          <div
            onClick={() => {
              if (onBackToHome) onBackToHome();
              else navigate("/");
            }}
            className="flex items-center gap-2 cursor-pointer select-none"
          >
            <div className="w-11 h-9 flex items-center justify-center shrink-0">
              <img
                src={pamsLogoImg}
                alt="PAMS Fitness & Sports"
                className="w-full h-full object-contain mix-blend-multiply block"
              />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-black text-base tracking-wider text-slate-900">PAMS</span>
              <span className={`text-[9px] font-extrabold tracking-[0.2em] ${isSportsMode ? "text-emerald-600" : "text-[#D97706]"}`}>
                {isSportsMode ? "SPORTS ARENA" : "FITNESS CLUB"}
              </span>
            </div>
          </div>
        </div>

        {/* Center Pill Switcher */}
        <div className="hidden sm:inline-flex items-center bg-slate-100 border border-slate-200 p-1 rounded-full gap-1">
          <button
            type="button"
            onClick={() => {
              if (isSportsMode) navigate("/customer");
            }}
            className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wide flex items-center gap-1.5 transition-all cursor-pointer ${
              !isSportsMode ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {!isSportsMode && <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />}
            <span>FITNESS</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (!isSportsMode) {
                if (onOpenSportsPage) onOpenSportsPage();
                else navigate("/sports-customer");
              }
            }}
            className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wide flex items-center gap-1.5 transition-all cursor-pointer ${
              isSportsMode ? "bg-white text-emerald-700 shadow-xs" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {isSportsMode && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
            <span>SPORTS</span>
          </button>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          <WorkflowNotificationBell
            accentColor={isSportsMode ? "#10B981" : "#F59E0B"}
            compact
            onNotificationSelect={() => handleTabChange("book-slot")}
          />
          {isSportsMode && (
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                title={displayName}
                className="w-9 h-9 rounded-full flex items-center justify-center font-black text-sm text-white cursor-pointer border bg-emerald-600 border-emerald-400"
              >
                {displayName.charAt(0).toUpperCase()}
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 top-12 w-64 bg-white rounded-2xl border border-slate-900/85 shadow-[0_18px_40px_rgba(15,23,42,0.18)] py-2 z-50 text-left animate-fadeIn">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        if (item.isLogout) {
                          handleLogoutClick();
                        } else {
                          handleTabChange(item.id);
                        }
                      }}
                      className={`w-full px-5 py-2.5 text-sm font-medium text-left transition-colors cursor-pointer ${
                        item.isLogout
                          ? "text-rose-600 hover:bg-rose-50 border-t border-slate-100 mt-1 pt-3"
                          : activeTab === item.id
                          ? "bg-slate-100 font-bold text-slate-900"
                          : "text-slate-900 hover:bg-slate-100"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <div className="flex-1 flex flex-col w-full h-full min-h-0 overflow-hidden">
        <main ref={mainScrollRef} className="flex-1 h-full min-h-0 bg-[#F5F7F9] text-[#0F172A] py-3 px-2.5 sm:py-4 sm:px-6 font-sans overflow-y-auto overflow-x-hidden">
          <div className="max-w-6xl mx-auto w-full pb-28 md:pb-12">
            {/* Back button placed under the header on the left side */}
            <div className={`${mobileShowDetail ? "hidden lg:flex" : "flex"} items-center justify-start mb-3.5`}>
              <button
                type="button"
                onClick={() => {
                  if (selectedTrainerDossier) {
                    setSelectedTrainerDossier(null);
                  } else if (onBackToHome) {
                    onBackToHome();
                  } else {
                    navigate(-1);
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 px-3.5 py-1.5 rounded-full bg-white hover:bg-slate-100 border border-slate-200 shadow-2xs transition-colors cursor-pointer"
              >
                <ArrowLeft size={13} />
                <span>Back</span>
              </button>
            </div>
            {mobileShowDetail && (
              <div className="lg:hidden mb-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileShowDetail(false);
                    setMobileBookingFilterOpen(false);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 shadow-xs text-xs font-extrabold cursor-pointer transition-colors ${
                    isSportsMode ? "text-[#059669] hover:text-[#047857]" : "text-[#D97706] hover:text-[#B45309]"
                  }`}
                >
                  <ArrowLeft size={14} />
                  <span>Back to Menu</span>
                </button>
              </div>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* LEFT COLUMN (4 cols): Unified Grouped Profile Menu Rail (Gym = Amber, Sports = Emerald) */}
              <div
                className={`${
                  mobileShowDetail
                    ? "hidden lg:block lg:col-span-4 lg:sticky lg:top-0 lg:self-start"
                    : activeTab === "orders" && displayOrdersList.length === 0
                    ? "lg:col-span-12 max-w-2xl mx-auto w-full"
                    : "lg:col-span-4 lg:sticky lg:top-0 lg:self-start"
                } bg-white rounded-2xl border ${
                  isSportsMode ? "border-emerald-200/80" : "border-slate-200/85"
                } shadow-xs overflow-hidden divide-y divide-slate-100`}
              >
                {/* Compact Light Member Greeting Strip */}
                <div
                  className={`${
                    isSportsMode ? "bg-emerald-50/35" : "bg-amber-50/35"
                  } p-4 flex items-center justify-between gap-3`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-full bg-gradient-to-br ${
                        isSportsMode ? "from-[#10B981] to-[#059669]" : "from-[#F59E0B] to-[#D97706]"
                      } text-white flex items-center justify-center font-black text-base shadow-xs shrink-0 overflow-hidden`}
                    >
                      {user?.avatar && user.avatar.trim() ? (
                        <img src={user.avatar} alt={displayName} className="w-full h-full object-cover" />
                      ) : (
                        displayName.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-sm font-extrabold text-slate-900 truncate">{displayName}</h2>
                      <p
                        className={`text-[11px] font-semibold ${
                          isSportsMode ? "text-[#059669]" : "text-[#D97706]"
                        } truncate`}
                      >
                        {user?.membershipPlan || (isSportsMode ? "PAMS Sports Athlete" : "PAMS Gym Member")}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenQrPass}
                    className={`px-3 py-1.5 rounded-xl border text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 ${
                      isSportsMode
                        ? "bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-[#059669]"
                        : "bg-amber-50 hover:bg-amber-100 border-amber-200 text-[#D97706]"
                    }`}
                  >
                    <QrCode size={13} />
                    <span>Gate QR</span>
                  </button>
                </div>

                {/* Grouped Menu Cards (One by One) */}
                {[
                  {
                    group: "",
                    items: [
                      {
                        id: "book-slot",
                        label: "Book Training Slot",
                        sub: "Gym & Sports slots + Trainer chat",
                        icon: Sparkles,
                        count: workflowBookingsCount,
                      },
                      {
                        id: "orders",
                        label: "Orders",
                        sub: isSportsMode ? "Court bookings & sports orders" : "Invoices & pass purchases",
                        icon: ShoppingBag,
                        count: displayOrdersList.length,
                      },
                      {
                        id: "attendance",
                        label: isSportsMode ? "Attendance" : "Check-Ins",
                        sub: isSportsMode ? "Arena visits & streak" : "Gym visits & workout streak",
                        icon: CalendarCheck,
                        count: attendanceLogs.length,
                      },
                      {
                        id: "subscriptions",
                        label: isSportsMode ? "Subscriptions" : "Gym Pass",
                        sub: isSportsMode ? "Sports passes & Gate QR" : "Active membership & Gate QR",
                        icon: Layers,
                      },
                      {
                        id: "payments",
                        label: "Payments",
                        sub: "Billing history & receipts",
                        icon: CreditCard,
                      },
                    ],
                  },
                  {
                    group: "",
                    items: [
                      {
                        id: "trainers",
                        label: isSportsMode ? "Trainers" : "Coaches",
                        sub: isSportsMode ? "Assigned sports coaches" : "Assigned trainers & plans",
                        icon: UserCheck,
                        count: assignedTrainersList.length,
                      },
                      {
                        id: "account",
                        label: "Account",
                        sub: "Personal info & password",
                        icon: Settings,
                      },
                      {
                        id: "support",
                        label: "Support",
                        sub: isSportsMode ? "Arena help desk & queries" : "24/7 front desk & queries",
                        icon: Headphones,
                      },
                    ],
                  },
                ].map((section, sectionIdx) => (
                  <div key={section.group || `group-${sectionIdx}`}>
                    <div className="divide-y divide-slate-100">
                      {section.items.map((t) => {
                        const isActive = activeTab === t.id;
                        const Icon = t.icon;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => handleTabChange(t.id)}
                            className={`w-full px-4 py-3 text-left transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                              isActive
                                ? isSportsMode
                                  ? "bg-emerald-50/85"
                                  : "bg-amber-50/85"
                                : "bg-white hover:bg-slate-50"
                            }`}
                          >
                            <span className="flex items-center gap-3 min-w-0">
                              <span
                                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                  isActive
                                    ? isSportsMode
                                      ? "bg-gradient-to-br from-[#10B981] to-[#059669] text-white shadow-xs"
                                      : "bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-white shadow-xs"
                                    : isSportsMode
                                    ? "bg-emerald-50/80 text-[#059669]"
                                    : "bg-amber-50/80 text-[#D97706]"
                                }`}
                              >
                                <Icon size={16} />
                              </span>
                              <span className="min-w-0">
                                <span className={`block text-xs font-extrabold ${isActive ? "text-slate-900" : "text-slate-800"}`}>
                                  {t.label}
                                </span>
                                <span className="block text-[11px] text-slate-500 truncate">{t.sub}</span>
                              </span>
                            </span>
                            <span className="flex items-center gap-2 shrink-0">
                              {typeof t.count === "number" && t.count > 0 && (
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                    isSportsMode ? "bg-emerald-100 text-[#059669]" : "bg-amber-100 text-[#D97706]"
                                  }`}
                                >
                                  {t.count}
                                </span>
                              )}
                              <ChevronRight
                                size={15}
                                className={
                                  isActive ? (isSportsMode ? "text-[#059669]" : "text-[#D97706]") : "text-slate-300"
                                }
                              />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div className="divide-y divide-slate-100">
                  <button
                    type="button"
                    onClick={handleLogoutClick}
                    className="w-full px-4 py-3 hover:bg-rose-50 text-rose-600 text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-3">
                      <span className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                        <LogOut size={16} />
                      </span>
                      <span>Log Out</span>
                    </span>
                    <ChevronRight size={15} className="text-rose-300" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDeleteAccountError("");
                      setDeleteAccountModalOpen(true);
                    }}
                    className="w-full px-4 py-3 hover:bg-rose-50/70 text-rose-600 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                        <Trash2 size={16} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-bold text-rose-600">Delete Account</span>
                        <span className="block text-[11px] text-slate-400 truncate">Permanently delete your account</span>
                      </span>
                    </span>
                    <ChevronRight size={15} className="text-rose-300 shrink-0" />
                  </button>
                </div>
              </div>

              {/* RIGHT COLUMN (8 cols): Tabbed Content Card */}
              <div
                className={`lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-xs lg:min-h-[420px] flex-col ${
                  mobileShowDetail
                    ? "flex"
                    : activeTab === "orders" && displayOrdersList.length === 0
                    ? "hidden"
                    : "hidden lg:flex"
                }`}
              >
                {mobileShowDetail && (() => {
                  const filterOptions = [
                    { id: 'all', label: 'All Bookings' },
                    { id: 'upcoming', label: 'Upcoming' },
                    { id: 'completed', label: 'Completed' },
                    { id: 'cancelled', label: 'Cancelled' },
                  ];
                  const activeTitle =
                    activeTab === "attendance"
                      ? isSportsMode
                        ? "Attendance"
                        : "Check-Ins"
                      : activeTab === "subscriptions"
                      ? isSportsMode
                        ? "Subscriptions"
                        : "Gym Pass"
                      : activeTab === "trainers"
                      ? isSportsMode
                        ? "Trainers"
                        : "Coaches"
                      : activeTab.charAt(0).toUpperCase() + activeTab.slice(1);
                  const showCornerFilter = activeTab === "orders" && isSportsMode && ordersList.length > 0;
                  return (
                    <div
                      className={`lg:hidden rounded-t-2xl px-4 py-3 border-b border-slate-100 ${
                        isSportsMode ? "bg-emerald-50/50" : "bg-amber-50/50"
                      } flex items-center justify-between gap-3 relative`}
                    >
                      <span className="text-sm font-extrabold text-slate-900">
                        {activeTitle}
                      </span>

                      {showCornerFilter && (
                        <div className="relative">
                          <button
                            type="button"
                            aria-label="Filter bookings"
                            onClick={() => setMobileBookingFilterOpen((prev) => !prev)}
                            className={`w-8 h-8 rounded-xl border flex items-center justify-center transition-all cursor-pointer relative ${
                              mobileBookingFilterOpen || customerBookingFilter !== 'all'
                                ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                                : 'bg-white border-slate-200 text-emerald-700 hover:bg-emerald-50'
                            }`}
                          >
                            <Filter size={15} />
                            {customerBookingFilter !== 'all' && !mobileBookingFilterOpen && (
                              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-400 border border-white" />
                            )}
                          </button>

                          {mobileBookingFilterOpen && (
                            <div className="absolute right-0 top-full mt-2 z-30 w-44 bg-white rounded-2xl border border-slate-200 shadow-lg p-1.5 space-y-0.5">
                              {filterOptions.map((tab) => {
                                const selected = customerBookingFilter === tab.id;
                                return (
                                  <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => {
                                      setCustomerBookingFilter(tab.id);
                                      setMobileBookingFilterOpen(false);
                                    }}
                                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                                      selected
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'text-slate-700 hover:bg-slate-50'
                                    }`}
                                  >
                                    <span>{tab.label}</span>
                                    {selected && <Check size={14} className="text-emerald-600 shrink-0" />}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Card Body */}
                <div className="p-3 sm:p-5 flex-1 min-w-0">

          {/* ========================================================= */}
          {/* TAB 0: WORKFLOW SLOT BOOKING, TRACKING & TRAINER CHAT    */}
          {/* ========================================================= */}
          {activeTab === "book-slot" && (
            <div className="w-full">
              <UserSlotBookingPanel
                user={liveMemberProfile || user}
                defaultCategory={isSportsMode ? "Sports Training" : "Gym Training"}
                accentColor={isSportsMode ? "#10B981" : "#F59E0B"}
                onBookingCountChange={setWorkflowBookingsCount}
              />
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 1: ALL ORDERS                                         */}
          {/* ========================================================= */}
          {activeTab === "orders" && (
            <div className="space-y-6 w-full">
              {/* Desktop Category Filter Pills for Sports Bookings */}
              {isSportsMode && ordersList.length > 0 && (
                <div className="hidden sm:flex items-center gap-2 pb-1">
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
                      className={`whitespace-nowrap shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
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
                isSportsMode ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-10 sm:p-12 text-center w-full space-y-4 shadow-xs">
                    <div className="w-16 h-16 rounded-2xl bg-emerald-50 border-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                      <Trophy size={28} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {customerBookingFilter !== 'all'
                          ? `No ${customerBookingFilter.charAt(0).toUpperCase() + customerBookingFilter.slice(1)} Sports Bookings`
                          : "No Sports Bookings Found"}
                      </h3>
                      <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                        You have not reserved any sports court slots or matches in this category yet. Book your favorite cricket turf, badminton courts, or Olympic pool sessions now!
                      </p>
                    </div>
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
                  </div>
                ) : (
                  <div className="py-8 px-4 text-center space-y-3">
                    <p className="text-xs font-medium text-slate-500">
                      No orders or membership passes placed yet.
                    </p>
                    {onOpenBookingMembership && (
                      <button
                        type="button"
                        onClick={() => onOpenBookingMembership("gym", "Pro")}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white text-xs font-bold shadow-xs cursor-pointer"
                      >
                        Browse Membership Passes
                      </button>
                    )}
                  </div>
                )
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
                  {displayOrdersList.map((b) => (
                  <div key={b.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all hover:shadow-md flex flex-col">
                    {/* 1. TOP HEADER ROW */}
                    <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full border ${isSportsMode ? "border-emerald-200 bg-emerald-50 text-emerald-600" : "border-slate-200 bg-slate-50/60"} flex items-center justify-center shrink-0`}>
                          {isSportsMode ? <Trophy size={20} className="text-emerald-600" /> : <SteamBowlIcon />}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <h3 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight truncate">
                            {b.title || b.program}
                          </h3>
                          <span className="text-[11px] text-slate-500 font-mono font-medium mt-0.5 truncate">
                            {b.id}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end shrink-0">
                        <span className={`text-base sm:text-lg font-black ${isSportsMode ? "text-emerald-600" : "text-slate-900"}`}>
                          {b.paid}
                        </span>
                        <span className="text-[11px] text-slate-500 font-medium mt-0.5">
                          {b.date}
                        </span>
                      </div>
                    </div>

                    {/* 2. MIDDLE NESTED PREVIEW CARD */}
                    <div className="px-4 sm:px-5 pb-3.5">
                      <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-2.5 sm:p-3 flex items-center gap-3 w-full">
                        <img
                          src={b.image || (isSportsMode ? cricketActionImg : gymPushupsImg)}
                          alt={b.title}
                          className="w-16 h-12 rounded-lg object-cover shrink-0 border border-slate-200/80"
                        />
                        <div className="flex flex-col min-w-0 flex-1">
                          <h4 className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                            {b.title || b.program}
                          </h4>
                          <button
                            type="button"
                            onClick={() => setSelectedBookingDetails(selectedBookingDetails === b.id ? null : b.id)}
                            className={`text-xs font-bold text-slate-700 ${isSportsMode ? "hover:text-[#059669]" : "hover:text-[#D97706]"} cursor-pointer inline-flex items-center gap-1 mt-1 transition-colors text-left`}
                          >
                            <span>See details</span>
                            <span>›</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Optional Expanded Details Pane */}
                    {selectedBookingDetails === b.id && (
                      <div className="mx-4 sm:mx-5 mb-3.5 bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-700 animate-fadeIn">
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
                    <div className="px-4 sm:px-5 pb-4 flex items-center justify-between flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleDownloadInvoice(b)}
                        className={`inline-flex items-center gap-2 ${isSportsMode ? "text-[#059669] hover:text-[#047857]" : "text-[#D97706] hover:text-[#B45309]"} font-extrabold text-[11px] uppercase tracking-wider transition-opacity cursor-pointer group`}
                      >
                        <DownloadInvoiceIcon />
                        <span className="group-hover:underline">DOWNLOAD INVOICE</span>
                      </button>

                      {isSportsMode && (
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={handleOpenQrPass}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold transition-colors cursor-pointer"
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
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-emerald-600 cursor-pointer transition-colors"
                          >
                            <span>Book Another Slot ›</span>
                          </button>
                          {isSportsMode && (b.status || "").toLowerCase() !== "cancelled" && (
                            <button
                              type="button"
                              onClick={() => handleCancelCustomerBooking(b.bookingId || b.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold transition-colors cursor-pointer"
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
                    <div className="bg-[#F9FAFB] border-t border-slate-200/80 p-4 sm:p-5 flex items-start gap-3 mt-auto">
                      <div className="mt-0.5 shrink-0">
                        <RupeeRibbonIcon />
                      </div>
                      <div className="flex-1 flex flex-col gap-2">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-500 font-medium">Payment Mode</span>
                          <span className="text-slate-800 font-bold">{b.paymentMode}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-500 font-medium">MRP</span>
                          <span className="text-slate-800 font-bold">{b.mrp}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-500 font-medium">Price Discount</span>
                          <span className={`font-bold ${isSportsMode ? "text-emerald-600" : "text-slate-800"}`}>{b.discount}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs pt-1.5 border-t border-slate-200/70">
                          <span className="text-slate-600 font-semibold">Base Price</span>
                          <span className="text-slate-900 font-extrabold">{b.basePrice}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  ))}
                </div>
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
            <div className="space-y-6 w-full">
              {/* 1. FOUR COMPACT METRIC CARDS (IMAGE 3 LAYOUT + LIGHT PALETTE) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Total Check-Ins */}
                <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex items-center justify-between gap-3 hover:border-slate-300 transition-all">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-[#D97706] shrink-0">
                      <CheckCircle2 size={20} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-medium text-slate-500 block">Total Check-Ins</span>
                      <span className="text-2xl font-black text-slate-900 leading-tight block mt-0.5">
                        {attendanceLogs.length}
                      </span>
                    </div>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-400 shrink-0">
                    <ChevronRight size={14} />
                  </div>
                </div>

                {/* Current Streak */}
                <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex items-center justify-between gap-3 hover:border-slate-300 transition-all">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-500 shrink-0">
                      <Flame size={20} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-medium text-slate-500 block">Current Streak</span>
                      <span className="text-2xl font-black text-slate-900 leading-tight block mt-0.5">
                        {attendanceLogs.length > 0 ? `${streakData.length} Days` : "0 Days"}
                      </span>
                    </div>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-400 shrink-0">
                    <ChevronRight size={14} />
                  </div>
                </div>

                {/* Active Status */}
                <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex items-center justify-between gap-3 hover:border-slate-300 transition-all">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                      <Dumbbell size={20} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-medium text-slate-500 block">Active Status</span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 mt-1">
                        {(isSportsMode ? (hasActiveSportsPass || hasActiveMembership) : hasActiveMembership) ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-400 shrink-0">
                    <ChevronRight size={14} />
                  </div>
                </div>

                {/* Arena Visits */}
                <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex items-center justify-between gap-3 hover:border-slate-300 transition-all">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                      <Clock size={20} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-medium text-slate-500 block">Arena Visits</span>
                      <span className="text-2xl font-black text-slate-900 leading-tight block mt-0.5">
                        {attendanceLogs.length}
                      </span>
                    </div>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-slate-50 border border-slate-200/80 flex items-center justify-center text-slate-400 shrink-0">
                    <ChevronRight size={14} />
                  </div>
                </div>
              </div>

              {/* 2. BOTTOM 2-COLUMN SECTION (IMAGE 3 LAYOUT + LIGHT PALETTE) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* Left Card: Workout Consistency (5 cols) */}
                <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-5">
                  <div className="flex items-center gap-2.5">
                    <BarChart2 size={18} className="text-[#D97706]" />
                    <h3 className="font-bold text-slate-900 text-base">
                      {isSportsMode ? "Sports Consistency" : "Workout Consistency"}
                    </h3>
                  </div>

                  {/* Ring + Last 7 Days Bars */}
                  <div className="flex items-center justify-around gap-4 py-2">
                    {/* Circular Progress Gauge */}
                    <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
                      <svg className="w-28 h-28 -rotate-90 transform" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          stroke="currentColor"
                          strokeWidth="8"
                          className="text-slate-100"
                          fill="transparent"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          stroke="currentColor"
                          strokeWidth="8"
                          strokeDasharray={251.2}
                          strokeDashoffset={
                            attendanceLogs.length > 0
                              ? Math.max(0, 251.2 - (251.2 * Math.min(100, Math.round((attendanceLogs.length / 30) * 100))) / 100)
                              : 251.2
                          }
                          strokeLinecap="round"
                          className={`${isSportsMode ? "text-emerald-500" : "text-[#F59E0B]"} transition-all duration-700`}
                          fill="transparent"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-xl font-black text-slate-900 leading-none">
                          {attendanceLogs.length > 0 ? `${Math.min(100, Math.round((attendanceLogs.length / 30) * 100))}%` : "0%"}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-500 mt-1">
                          Activity Rate
                        </span>
                      </div>
                    </div>

                    {/* Last 7 Days Vertical Bars */}
                    <div className="flex flex-col items-center gap-2">
                      <div className="flex items-end gap-1.5 h-20">
                        {[28, 42, 35, 55, 48, 64, 78].map((h, bIdx) => {
                          const isActiveBar = attendanceLogs.length > 0 && bIdx >= 7 - Math.min(7, attendanceLogs.length);
                          return (
                            <div
                              key={bIdx}
                              style={{ height: `${h}%` }}
                              className={`w-2 rounded-t-sm transition-all ${
                                isActiveBar
                                  ? isSportsMode
                                    ? "bg-emerald-500"
                                    : "bg-[#F59E0B]"
                                  : "bg-slate-200"
                              }`}
                            />
                          );
                        })}
                      </div>
                      <span className="text-[11px] font-medium text-slate-500">Last 7 Days</span>
                    </div>
                  </div>

                  {/* Motivation + View Details */}
                  <div className="space-y-3 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                      <Trophy size={15} className="text-amber-500 shrink-0" />
                      <span>
                        {attendanceLogs.length > 0 ? "Keep going! You're on track." : "Check in to start building your streak!"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowDetailedHeatmap(!showDetailedHeatmap)}
                      className={`w-full py-2.5 rounded-xl border ${
                        isSportsMode
                          ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          : "border-[#F59E0B]/40 text-[#D97706] hover:bg-amber-50"
                      } text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer`}
                    >
                      <span>{showDetailedHeatmap ? "Hide Details" : "View Details"}</span>
                      <span>→</span>
                    </button>
                  </div>
                </div>

                {/* Right Card: Attendance History (7 cols) */}
                <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-6 shadow-xs flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Clock size={17} className="text-[#D97706] shrink-0" />
                        <h3 className="font-bold text-slate-900 text-sm sm:text-base whitespace-nowrap">Attendance History</h3>
                      </div>
                      <span className="px-2.5 sm:px-3 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px] sm:text-xs font-semibold text-slate-600 whitespace-nowrap shrink-0">
                        Last 30 Days
                      </span>
                    </div>

                    {/* Mobile Stacked Attendance Cards */}
                    <div className="sm:hidden">
                      {attendanceLogs.length === 0 ? (
                        <div className="py-8 px-3 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                          No check-in records found yet.
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {attendanceLogs.slice(0, 8).map((log) => (
                            <div
                              key={log._id || log.id || log.logId}
                              className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-1.5 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-slate-900">{log.date || "Today"}</span>
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[10px] shrink-0">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                  <span>{log.status || "Checked In"}</span>
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-[11px] text-slate-600">
                                <span>In: <strong className="text-slate-800">{log.timeIn || "--"}</strong></span>
                                <span>Out: <strong className="text-slate-800">{log.timeOut || "--"}</strong></span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Desktop/Tablet Table */}
                    <div className="hidden sm:block overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                            <th className="py-2.5 pr-3">Date</th>
                            <th className="py-2.5 px-3">Check-In Time</th>
                            <th className="py-2.5 px-3">Check-Out Time</th>
                            <th className="py-2.5 pl-3 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {attendanceLogs.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="py-12 text-center text-slate-400">
                                No check-in records found yet.
                              </td>
                            </tr>
                          ) : (
                            attendanceLogs.slice(0, 8).map((log) => (
                              <tr key={log._id || log.id || log.logId} className="hover:bg-slate-50/70 transition-colors">
                                <td className="py-3.5 pr-3 font-semibold text-slate-900">{log.date || "Today"}</td>
                                <td className="py-3.5 px-3 text-slate-700 font-medium">{log.timeIn || "--"}</td>
                                <td className="py-3.5 px-3 text-slate-600">{log.timeOut || "--"}</td>
                                <td className="py-3.5 pl-3 text-right">
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[11px]">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                    <span>{log.status || "Checked In"}</span>
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>

              {/* Expanded Detailed Heatmap when toggled via View Details */}
              {showDetailedHeatmap && (
                <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs animate-fadeIn">
                  <WorkoutStreakGraph data={streakData} variant="github" />
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 3: PAYMENTS & BILLING                                 */}
          {/* ========================================================= */}
          {activeTab === "payments" && (() => {
            const paidTransactions = displayPayments.filter(
              (p) => String(p.status || "Paid").toLowerCase() === "paid"
            );
            const pendingTransactions = displayPayments.filter(
              (p) => String(p.status || "").toLowerCase() === "pending"
            );
            const filteredPayments = displayPayments.filter((p) => {
              const stLower = String(p.status || "Paid").toLowerCase();
              const matchStatus =
                paymentStatusFilter === "all" || stLower === paymentStatusFilter.toLowerCase();
              const q = paymentSearch.trim().toLowerCase();
              const matchSearch =
                !q ||
                String(p.invoiceId || p.id || "").toLowerCase().includes(q) ||
                String(p.plan || p.title || "").toLowerCase().includes(q) ||
                String(p.method || p.paymentMode || "").toLowerCase().includes(q);
              return matchStatus && matchSearch;
            });

            return (
              <div className="space-y-5 w-full">
                {/* 1. HEADER & 3 SUMMARY STAT CARDS */}
                <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                          isSportsMode
                            ? "bg-emerald-50 text-[#059669] border border-emerald-200/70"
                            : "bg-amber-50 text-[#D97706] border border-amber-200/70"
                        }`}
                      >
                        <CreditCard size={20} />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-slate-900 text-base sm:text-lg leading-tight">
                          {isSportsMode ? "Sports Billing & Payment History" : "Payment & Billing History"}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Official GST tax invoices, renewal receipts, and booking transactions.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={fetchPayments}
                      disabled={paymentsLoading}
                      className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                    >
                      <RefreshCw size={13} className={paymentsLoading ? "animate-spin" : ""} />
                      <span>Refresh Ledger</span>
                    </button>
                  </div>

                  {/* KPI Summary Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div
                      className={`p-4 rounded-xl border ${
                        isSportsMode
                          ? "bg-emerald-50/45 border-emerald-200/70"
                          : "bg-amber-50/45 border-amber-200/70"
                      }`}
                    >
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
                        Total Invested
                      </span>
                      <div
                        className={`text-xl font-black mt-1 ${
                          isSportsMode ? "text-[#047857]" : "text-[#B45309]"
                        }`}
                      >
                        {totalInvestedStr}
                      </div>
                      <span className="text-[11px] text-slate-500 mt-0.5 block">
                        {displayPayments.length} {displayPayments.length === 1 ? "record" : "records"} synced
                      </span>
                    </div>

                    <div className="p-4 rounded-xl border border-slate-200/90 bg-slate-50/60">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
                        Paid Invoices
                      </span>
                      <div className="text-xl font-black text-slate-900 mt-1">
                        {paidTransactions.length}
                      </div>
                      <span className="text-[11px] text-emerald-600 font-semibold mt-0.5 block">
                        Verified &amp; settled receipts
                      </span>
                    </div>

                    <div className="p-4 rounded-xl border border-slate-200/90 bg-slate-50/60">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
                        {pendingTransactions.length > 0 ? "Pending Payments" : "Active Membership"}
                      </span>
                      <div className="text-sm sm:text-base font-extrabold text-slate-900 mt-1.5 truncate">
                        {pendingTransactions.length > 0
                          ? `${pendingTransactions.length} Pending`
                          : user?.membershipPlan || (isSportsMode ? "Sports Explorer" : "Free Explorer")}
                      </div>
                      <span className="text-[11px] text-slate-500 mt-0.5 block">
                        {pendingTransactions.length > 0 ? "Awaiting confirmation" : "Instant GST billing ready"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. FILTER BAR & TRANSACTION LEDGER */}
                <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl self-start">
                      {[
                        { id: "all", label: `All (${displayPayments.length})` },
                        { id: "paid", label: `Paid (${paidTransactions.length})` },
                        { id: "pending", label: `Pending (${pendingTransactions.length})` },
                      ].map((pill) => {
                        const isAct = paymentStatusFilter === pill.id;
                        return (
                          <button
                            key={pill.id}
                            type="button"
                            onClick={() => setPaymentStatusFilter(pill.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              isAct
                                ? isSportsMode
                                  ? "bg-[#10B981] text-white shadow-xs"
                                  : "bg-[#F59E0B] text-white shadow-xs"
                                : "text-slate-600 hover:text-slate-900"
                            }`}
                          >
                            {pill.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="relative w-full sm:w-64">
                      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search invoice ID or plan..."
                        value={paymentSearch}
                        onChange={(e) => setPaymentSearch(e.target.value)}
                        className="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-800 outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>

                  {filteredPayments.length === 0 ? (
                    <div className="py-12 px-6 text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 space-y-3">
                      <div
                        className={`w-12 h-12 rounded-2xl mx-auto flex items-center justify-center ${
                          isSportsMode ? "bg-emerald-50 text-[#059669]" : "bg-amber-50 text-[#D97706]"
                        }`}
                      >
                        <FileText size={22} />
                      </div>
                      <div>
                        <p className="font-bold text-sm text-slate-800">
                          {paymentSearch || paymentStatusFilter !== "all"
                            ? "No matching invoices found"
                            : isSportsMode
                            ? "No sports transactions recorded yet"
                            : "No payment transactions recorded yet"}
                        </p>
                        <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                          {paymentSearch || paymentStatusFilter !== "all"
                            ? "Try clearing your search or switching the status filter above."
                            : isSportsMode
                            ? "Your court reservations, arena passes, and coaching invoices will appear here automatically."
                            : "Your membership renewals, pass upgrades, and training invoices will appear here once processed."}
                        </p>
                      </div>
                      {!paymentSearch && paymentStatusFilter === "all" && (
                        <button
                          type="button"
                          onClick={handleExploreMembershipPlans}
                          className={`px-4 py-2 rounded-xl text-xs font-bold text-white shadow-xs cursor-pointer transition-all ${
                            isSportsMode ? "bg-[#059669] hover:bg-[#047857]" : "bg-[#D97706] hover:bg-[#B45309]"
                          }`}
                        >
                          {isSportsMode ? "Browse Sports Passes" : "View Membership Passes"}
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      {/* Mobile Invoice Cards */}
                      <div className="sm:hidden space-y-3">
                        {filteredPayments.map((p) => {
                          const st = String(p.status || "Paid");
                          const stLower = st.toLowerCase();
                          const badgeCls =
                            stLower === "paid"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : stLower === "pending"
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-slate-100 text-slate-600 border-slate-200";
                          return (
                            <div key={p.id || p.invoiceId} className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5 text-xs shadow-2xs">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="font-bold text-slate-900 truncate">
                                    {p.plan || p.title || (isSportsMode ? "Sports Arena Booking" : "Membership Access")}
                                  </div>
                                  <div className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                                    {p.invoiceId || p.id}
                                  </div>
                                </div>
                                <span className="font-black text-slate-900 text-sm shrink-0">
                                  ₹ {Number(p.amount || 0).toLocaleString("en-IN")}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                                <span>{p.date || "Recent"} • {p.method || p.paymentMode || "Online"}</span>
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeCls}`}>
                                  {st}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDownloadInvoice(p)}
                                className={`w-full py-2 rounded-lg font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                                  isSportsMode
                                    ? "bg-emerald-50 text-[#059669] hover:bg-emerald-100"
                                    : "bg-amber-50 text-[#D97706] hover:bg-amber-100"
                                }`}
                              >
                                <Download size={13} />
                                <span>Download Invoice</span>
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      {/* Desktop Fit-to-Width Ledger Table */}
                      <div className="hidden sm:block rounded-xl border border-slate-200 overflow-hidden">
                        <table className="w-full table-fixed text-left text-xs">
                          <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                            <tr>
                              <th className="py-3 px-4 w-[34%]">Invoice &amp; Plan</th>
                              <th className="py-3 px-3 w-[23%]">Date &amp; Mode</th>
                              <th className="py-3 px-3 w-[14%]">Amount</th>
                              <th className="py-3 px-3 w-[13%]">Status</th>
                              <th className="py-3 px-4 w-[16%] text-right">Receipt</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 bg-white">
                            {filteredPayments.map((p) => {
                              const st = String(p.status || "Paid");
                              const stLower = st.toLowerCase();
                              const badgeCls =
                                stLower === "paid"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : stLower === "pending"
                                  ? "bg-amber-50 text-amber-700 border-amber-200"
                                  : "bg-slate-100 text-slate-600 border-slate-200";
                              return (
                                <tr key={p.id || p.invoiceId} className="hover:bg-slate-50/80 transition-colors">
                                  <td className="py-3.5 px-4 align-middle">
                                    <div className="font-bold text-slate-900 truncate">
                                      {p.plan || p.title || (isSportsMode ? "Sports Arena Booking" : "Membership Access")}
                                    </div>
                                    <div className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                                      {p.invoiceId || p.id}
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-3 align-middle">
                                    <div className="font-semibold text-slate-700 truncate">
                                      {p.date || "Recent"}
                                    </div>
                                    <div className="text-[11px] text-slate-500 truncate mt-0.5">
                                      {p.method || p.paymentMode || "Online / UPI"}
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-3 font-black text-slate-900 whitespace-nowrap align-middle">
                                    ₹ {Number(p.amount || 0).toLocaleString("en-IN")}
                                  </td>
                                  <td className="py-3.5 px-3 whitespace-nowrap align-middle">
                                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badgeCls}`}>
                                      {st}
                                    </span>
                                  </td>
                                  <td className="py-3.5 px-4 text-right whitespace-nowrap align-middle">
                                    <button
                                      type="button"
                                      onClick={() => handleDownloadInvoice(p)}
                                      className={`px-2.5 py-1.5 rounded-lg font-bold text-xs inline-flex items-center gap-1 transition-colors cursor-pointer ${
                                        isSportsMode
                                          ? "bg-emerald-50 text-[#059669] hover:bg-emerald-100"
                                          : "bg-amber-50 text-[#D97706] hover:bg-amber-100"
                                      }`}
                                    >
                                      <Download size={13} />
                                      <span>Invoice</span>
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </div>

                {/* 3. QUICK PASS RENEWAL & UPGRADE CTA */}
                <div
                  className={`p-5 sm:p-6 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isSportsMode
                      ? "bg-gradient-to-r from-[#064E3B] to-[#047857] border-emerald-700 text-white"
                      : "bg-gradient-to-r from-[#0F172A] to-[#1E293B] border-slate-800 text-white"
                  }`}
                >
                  <div>
                    <h4 className="font-extrabold text-white text-sm sm:text-base">
                      {isSportsMode ? "Need Court Slots or a Multi-Session Sports Pass?" : "Need to Renew or Upgrade Your Pass?"}
                    </h4>
                    <p className="text-xs text-slate-300 mt-0.5">
                      {isSportsMode
                        ? "Explore Badminton, Box Cricket, Pickleball, Swimming, and Turf Football courts."
                        : "Explore Elite multi-arena access, personal training packages, and sports sessions."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExploreMembershipPlans}
                    className={`px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all shadow-sm shrink-0 cursor-pointer ${
                      isSportsMode
                        ? "bg-white text-[#047857] hover:bg-emerald-50"
                        : "bg-gradient-to-r from-[#F59E0B] to-[#D97706] text-white hover:brightness-110"
                    }`}
                  >
                    {isSportsMode ? "Explore Sports Arenas" : "Explore Membership Plans"}
                  </button>
                </div>
              </div>
            );
          })()}

          {/* ========================================================= */}
          {/* TAB 4: ACTIVE PACKS AND SUBSCRIPTION                      */}
          {/* ========================================================= */}
          {activeTab === "subscriptions" && (
            <div className="space-y-6 w-full">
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
                          className="text-xs font-bold text-slate-800 hover:text-[#D97706] cursor-pointer inline-flex items-center gap-1 mt-1 transition-colors text-left"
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
                      className="inline-flex items-center gap-2.5 text-[#D97706] hover:text-[#B45309] font-extrabold text-xs uppercase tracking-wider transition-opacity cursor-pointer group"
                    >
                      <DownloadInvoiceIcon />
                      <span className="group-hover:underline">DOWNLOAD INVOICE</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenQrPass}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-[#D97706] border border-amber-200 text-xs font-bold transition-all shadow-xs cursor-pointer"
                      title="Open Digital Turnstile Gate Pass"
                    >
                      <QrCode size={14} className="text-[#D97706]" />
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
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:from-[#FBBF24] hover:to-[#F59E0B] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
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
            <div className="space-y-3.5 sm:space-y-6 w-full min-w-0">
              {/* Top Status Header */}
              <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 sm:p-6 shadow-xs space-y-3 sm:space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl ${
                        isSportsMode ? "bg-emerald-50 text-[#059669] border border-emerald-200" : "bg-amber-50 text-[#D97706] border border-amber-200"
                      } flex items-center justify-center shrink-0`}
                    >
                      <UserCheck size={20} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base sm:text-xl font-extrabold text-slate-900 leading-tight">
                          {isSportsMode ? "Assigned Sports Coaches" : "Assigned Trainers"}
                        </h2>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-[#D97706] border border-amber-200 whitespace-nowrap shrink-0">
                          {assignedTrainersList.length} Active {assignedTrainersList.length === 1 ? "Coach" : "Coaches"}
                        </span>
                      </div>
                      <p className="text-[11.5px] sm:text-xs text-slate-500 mt-1 leading-relaxed">
                        {isSportsMode
                          ? "Your designated tournament coaches, practice drills, and specialized court mentors."
                          : "Your designated 1-on-1 personal trainers, coaching slots, and workout plans."}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
                    {selectedTrainerDossier && (
                      <button
                        type="button"
                        onClick={() => setSelectedTrainerDossier(null)}
                        className="hidden sm:flex px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ArrowLeft size={13} />
                        <span>All Coaches</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        fetchMemberDossier();
                        fetchLiveTrainers();
                        fetchTrainerBookings();
                        showToast("Coach assignments and bookings refreshed!");
                      }}
                      className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <RefreshCw size={13} className={trainersLoading ? "animate-spin" : ""} />
                      <span>Refresh</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExploreMembershipPlans}
                      className={`px-3.5 sm:px-4 py-2 rounded-xl ${
                        isSportsMode ? "bg-[#059669] hover:bg-[#047857]" : "bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:from-[#FBBF24] hover:to-[#F59E0B]"
                      } text-white text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap`}
                    >
                      <Plus size={14} />
                      <span>Book Session</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* LIST OF ASSIGNED TRAINERS OR WORKOUT/DIET DOSSIER VIEW */}
              {selectedTrainerDossier ? (() => {
                const activeWorkout = liveMemberProfile?.workoutPlan || {};
                const activeSplits =
                  activeWorkout.dailySplits && Object.keys(activeWorkout.dailySplits).length > 0
                    ? activeWorkout.dailySplits
                    : DEFAULT_WORKOUT_SPLITS[activeWorkout.split || "Push-Pull-Legs (Hypertrophy)"] ||
                      DEFAULT_WORKOUT_SPLITS["Push-Pull-Legs (Hypertrophy)"];
                const splitKeys = Object.keys(activeSplits || {});
                const currentDayKey = activeSplits[dossierWorkoutDay] ? dossierWorkoutDay : (splitKeys[0] || "day1");
                const currentDayObj = activeSplits[currentDayKey] || {};
                const activeDiet = liveMemberProfile?.dietPlan || {};
                const mealsList =
                  Array.isArray(activeDiet.meals) && activeDiet.meals.length > 0
                    ? activeDiet.meals
                    : [
                        { id: "m1", type: "Breakfast", desc: "Oats, banana, Greek yogurt", calories: "420 kcal" },
                        { id: "m2", type: "Lunch", desc: "Chicken or paneer, rice, vegetables", calories: "620 kcal" },
                        { id: "m3", type: "Pre-workout", desc: "Banana and a handful of nuts", calories: "240 kcal" },
                        { id: "m4", type: "Dinner", desc: "Protein, roti, mixed vegetables", calories: "560 kcal" },
                      ];
                const trainerNotesList = Array.isArray(liveMemberProfile?.trainerNotes) ? liveMemberProfile.trainerNotes : [];
                const progressObj = liveMemberProfile?.progress || {};
                const memberDisplayId =
                  liveMemberProfile?.memberId ||
                  (liveMemberProfile?._id ? `USR-${String(liveMemberProfile._id).slice(-3).toUpperCase()}` : "USR-101");

                return (
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-fadeIn">
                    {/* Dark Hero Header Matching Reference Image 3 */}
                    <div className="bg-[#12141a] text-white p-4 sm:p-7 space-y-4 sm:space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                        <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
                          <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-white flex items-center justify-center font-black text-lg sm:text-xl shrink-0 shadow-md">
                            {(liveMemberProfile?.name || user?.name || "A").charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-base sm:text-xl font-black text-white truncate">
                                {liveMemberProfile?.name || user?.name || "Athlete"}
                              </h3>
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10.5px] sm:text-[11px] font-bold">
                                ● Active
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap mt-1.5">
                              <span className="px-2 py-0.5 rounded-lg bg-white/10 border border-white/10 text-slate-200 text-[10.5px] sm:text-[11px] font-mono">
                                ID: {memberDisplayId}
                              </span>
                              <span className="px-2 py-0.5 rounded-lg bg-[#F59E0B]/20 border border-[#F59E0B]/35 text-amber-200 text-[10.5px] sm:text-[11px] font-bold">
                                {liveMemberProfile?.membershipPlan || "PAMS Pass Elite"}
                              </span>
                              <span className="px-2 py-0.5 rounded-lg bg-cyan-500/15 border border-cyan-400/30 text-cyan-200 text-[10.5px] sm:text-[11px] font-bold">
                                Coach: {selectedTrainerDossier.name}
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedTrainerDossier(null)}
                          className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <ArrowLeft size={14} />
                          <span>Back to Trainers</span>
                        </button>
                      </div>

                      {/* 4 KPI Chips */}
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 sm:p-3.5 min-w-0">
                          <div className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">Current Weight</div>
                          <div className="text-base sm:text-lg font-black text-white mt-0.5 sm:mt-1 truncate">{progressObj.currentWeight || liveMemberProfile?.weight || "--"}</div>
                          <div className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 truncate">Tracked by coach</div>
                        </div>
                        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 sm:p-3.5 min-w-0">
                          <div className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">Body Fat</div>
                          <div className="text-base sm:text-lg font-black text-white mt-0.5 sm:mt-1 truncate">{progressObj.bodyFat || liveMemberProfile?.bodyFat || "--"}</div>
                          <div className="text-[10px] sm:text-[11px] text-emerald-400 mt-0.5 truncate">On target</div>
                        </div>
                        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 sm:p-3.5 min-w-0">
                          <div className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">Workout Streak</div>
                          <div className="text-base sm:text-lg font-black text-white mt-0.5 sm:mt-1 truncate">{attendanceLogs.length} {attendanceLogs.length === 1 ? "day" : "days"}</div>
                          <div className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 truncate">Keep it going</div>
                        </div>
                        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 sm:p-3.5 min-w-0">
                          <div className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">Assigned Slot</div>
                          <div className="text-xs sm:text-sm font-black text-white mt-0.5 sm:mt-1 truncate">{selectedTrainerDossier.slot || liveMemberProfile?.assignedSlot || "07:00 AM - 08:00 AM"}</div>
                          <div className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 truncate">{selectedTrainerDossier.days || liveMemberProfile?.assignedDays || "Mon, Wed, Fri"}</div>
                        </div>
                      </div>
                    </div>

                    {/* Sub-Navigation Tabs Bar */}
                    <div className="px-3 sm:px-6 border-b border-slate-200 bg-white flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar">
                      {[
                        { id: "workout-plan", label: "Workout Protocol", icon: Dumbbell },
                        { id: "diet-plan", label: "Diet & Nutrition", icon: Utensils },
                        { id: "trainer-notes", label: "Trainer Notes", icon: ClipboardList, badge: trainerNotesList.length },
                        { id: "progress", label: "1RM PRs & Biometrics", icon: TrendingUp },
                      ].map((tab) => {
                        const Icon = tab.icon;
                        const active = dossierSubTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setDossierSubTab(tab.id)}
                            className={`px-2.5 sm:px-3.5 py-3 sm:py-3.5 text-[11.5px] sm:text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 sm:gap-2 whitespace-nowrap cursor-pointer ${
                              active
                                ? "border-[#D97706] text-[#D97706]"
                                : "border-transparent text-slate-500 hover:text-slate-900"
                            }`}
                          >
                            <Icon size={13} />
                            <span>{tab.label}</span>
                            {tab.badge !== undefined && (
                              <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">
                                {tab.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Dossier Tab Content */}
                    <div className="p-3.5 sm:p-7 bg-white space-y-4 sm:space-y-6">
                      {/* 1. WORKOUT PROTOCOL */}
                      {dossierSubTab === "workout-plan" && (
                        <div className="space-y-5 animate-fadeIn">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-[#ECEEF2] shadow-xs">
                            <div className="flex flex-wrap items-center gap-2">
                              {splitKeys.map((dayKey, dIdx) => {
                                const isCurrent = currentDayKey === dayKey;
                                const exCount = (activeSplits[dayKey]?.exercises || []).length;
                                return (
                                  <button
                                    key={dayKey}
                                    type="button"
                                    onClick={() => setDossierWorkoutDay(dayKey)}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                                      isCurrent
                                        ? "bg-[#F59E0B] text-white shadow-xs font-bold"
                                        : "bg-[#F8FAFC] text-slate-600 border border-[#ECEEF2] hover:bg-slate-100"
                                    }`}
                                  >
                                    <span>Day {dIdx + 1} Split</span>
                                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${isCurrent ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700"}`}>
                                      {exCount}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                            <div className="px-3.5 py-2 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] text-xs font-semibold text-slate-800">
                              Split: {activeWorkout.split || "Push-Pull-Legs (Hypertrophy)"}
                            </div>
                          </div>

                          {/* Day Split Banner */}
                          <div className="relative overflow-hidden bg-gradient-to-r from-white via-white to-amber-50/60 rounded-2xl border border-[#ECEEF2] p-4 sm:p-5 flex items-center gap-4">
                            <div className="w-11 h-11 rounded-2xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0">
                              <Calendar size={20} />
                            </div>
                            <div className="min-w-0">
                              <div className="text-[11px] font-semibold text-slate-500">Day Split Title</div>
                              <div className="text-base sm:text-lg font-bold text-slate-900 truncate">
                                {currentDayObj.title || "Training Split"}
                              </div>
                            </div>
                          </div>

                          {/* Exercises Table (Desktop) + Stacked Cards (Mobile) */}
                          <div className="md:hidden space-y-2.5">
                            {(currentDayObj.exercises || []).length === 0 ? (
                              <div className="p-6 text-center rounded-2xl border border-[#ECEEF2] bg-slate-50 text-xs text-slate-500">
                                No exercises added for this day yet.
                              </div>
                            ) : (
                              (currentDayObj.exercises || []).map((ex, exIdx) => (
                                <div
                                  key={ex.id || exIdx}
                                  className="p-3.5 rounded-xl border border-[#ECEEF2] bg-white space-y-2.5"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <span className="w-6 h-6 rounded-full bg-amber-50 text-[#D97706] font-bold text-[11px] flex items-center justify-center shrink-0">
                                      {exIdx + 1}
                                    </span>
                                    <span className="text-xs font-bold text-slate-900 break-words">{ex.name}</span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                                    <div className="px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] border border-slate-100">
                                      <span className="text-slate-400 font-semibold block text-[10px]">Sets × Reps</span>
                                      <span className="font-bold text-slate-800">{ex.sets || "3 Sets"} • {ex.reps || "10-12"}</span>
                                    </div>
                                    <div className="px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] border border-slate-100">
                                      <span className="text-slate-400 font-semibold block text-[10px]">Load • Rest</span>
                                      <span className="font-bold text-slate-900">{ex.weight || "Bodyweight"} • {ex.rest || "60s"}</span>
                                    </div>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>

                          <div className="hidden md:block rounded-2xl bg-white border border-[#ECEEF2] overflow-hidden">
                            <div className="overflow-x-auto">
                              <div className="min-w-[640px]">
                                <div className="grid grid-cols-12 items-center px-5 py-3.5 border-b border-[#ECEEF2] text-xs font-bold text-slate-900 bg-slate-50/70">
                                  <div className="col-span-5 flex items-center gap-2">
                                    <Dumbbell size={14} />
                                    <span>Exercise Movement</span>
                                  </div>
                                  <div className="col-span-2 text-center">Sets</div>
                                  <div className="col-span-2 text-center">Reps</div>
                                  <div className="col-span-2 text-center">Target Load</div>
                                  <div className="col-span-1 text-center">Rest</div>
                                </div>
                                {(currentDayObj.exercises || []).length === 0 ? (
                                  <div className="p-8 text-center text-xs text-slate-500">
                                    No exercises added for this day yet.
                                  </div>
                                ) : (
                                  (currentDayObj.exercises || []).map((ex, exIdx) => (
                                    <div
                                      key={ex.id || exIdx}
                                      className="grid grid-cols-12 items-center px-5 py-3.5 border-b border-slate-100 last:border-b-0 text-xs hover:bg-slate-50/60"
                                    >
                                      <div className="col-span-5 flex items-center gap-3 min-w-0">
                                        <span className="w-6 h-6 rounded-full bg-amber-50 text-[#D97706] font-bold text-[11px] flex items-center justify-center shrink-0">
                                          {exIdx + 1}
                                        </span>
                                        <span className="font-bold text-slate-900 truncate">{ex.name}</span>
                                      </div>
                                      <div className="col-span-2 text-center font-semibold text-slate-700">{ex.sets || "3 Sets"}</div>
                                      <div className="col-span-2 text-center font-semibold text-slate-700">{ex.reps || "10 - 12 Reps"}</div>
                                      <div className="col-span-2 text-center font-bold text-slate-900">{ex.weight || "Bodyweight"}</div>
                                      <div className="col-span-1 text-center text-slate-500 font-medium">{ex.rest || "60s"}</div>
                                    </div>
                                  ))
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 2. DIET & NUTRITION */}
                      {dossierSubTab === "diet-plan" && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start animate-fadeIn">
                          <div className="lg:col-span-7 rounded-2xl border border-[#ECEEF2] p-5 bg-white space-y-4">
                            <div className="flex items-center justify-between">
                              <h4 className="text-base font-bold text-slate-900">Today's Meal Plan</h4>
                              <span className="px-3 py-1 rounded-full bg-amber-50 text-[#D97706] text-[11px] font-bold">
                                Coach Prescribed
                              </span>
                            </div>
                            <div className="space-y-3">
                              {mealsList.map((meal, mIdx) => (
                                <div
                                  key={meal.id || mIdx}
                                  className="p-4 rounded-2xl border border-[#ECEEF2] flex items-center justify-between gap-3 bg-white"
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center shrink-0">
                                      <Utensils size={16} />
                                    </div>
                                    <div className="min-w-0">
                                      <div className="text-sm font-bold text-slate-900">{meal.type || meal.title || "Meal"}</div>
                                      <div className="text-xs text-slate-500 mt-0.5">{meal.desc || meal.items || "Balanced meal"}</div>
                                    </div>
                                  </div>
                                  <span className="text-sm font-bold text-slate-900 shrink-0">{meal.calories || "350 kcal"}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="lg:col-span-5 rounded-2xl border border-[#ECEEF2] p-5 bg-white space-y-4">
                            <h4 className="text-base font-bold text-slate-900">Daily Nutrition Targets</h4>
                            <div className="grid grid-cols-1 gap-3">
                              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/70 flex items-center justify-between">
                                <span className="text-xs font-semibold text-slate-600">Target Calories</span>
                                <span className="text-base font-black text-slate-900">{activeDiet.targetCalories || 2200} kcal</span>
                              </div>
                              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/70 flex items-center justify-between">
                                <span className="text-xs font-semibold text-slate-600">Daily Protein</span>
                                <span className="text-base font-black text-[#D97706]">{activeDiet.targetProtein || 150} g</span>
                              </div>
                              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200/70 flex items-center justify-between">
                                <span className="text-xs font-semibold text-slate-600">Hydration Target</span>
                                <span className="text-base font-black text-blue-600">{activeDiet.targetWater || 3} Liters</span>
                              </div>
                            </div>
                            {activeDiet.notes && (
                              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                                <strong>Coach Note:</strong> {activeDiet.notes}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* 3. TRAINER NOTES */}
                      {dossierSubTab === "trainer-notes" && (
                        <div className="space-y-3 animate-fadeIn">
                          {trainerNotesList.length === 0 ? (
                            <div className="p-10 text-center rounded-2xl border border-dashed border-slate-200 text-xs text-slate-500">
                              No trainer notes recorded yet.
                            </div>
                          ) : (
                            trainerNotesList.map((note, nIdx) => (
                              <div key={note.id || nIdx} className="p-4 rounded-2xl border border-[#ECEEF2] bg-slate-50/60 space-y-1">
                                <div className="flex items-center justify-between text-[11px] text-slate-500">
                                  <span className="font-bold text-[#D97706]">{note.author || selectedTrainerDossier.name}</span>
                                  <span>{note.date || "Recent"}</span>
                                </div>
                                <p className="text-xs text-slate-800 leading-relaxed">{note.text || note.note}</p>
                              </div>
                            ))
                          )}
                        </div>
                      )}

                      {/* 4. 1RM PRs & BIOMETRICS */}
                      {dossierSubTab === "progress" && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-fadeIn">
                          {[
                            { label: "Bench Press 1RM PR", value: progressObj.benchPressPR || "--" },
                            { label: "Squat 1RM PR", value: progressObj.squatPR || "--" },
                            { label: "Deadlift 1RM PR", value: progressObj.deadliftPR || "--" },
                            { label: "Current Weight", value: progressObj.currentWeight || liveMemberProfile?.weight || "--" },
                            { label: "Target Weight", value: progressObj.targetWeight || "--" },
                            { label: "Body Fat %", value: progressObj.bodyFat || liveMemberProfile?.bodyFat || "--" },
                          ].map((stat, sIdx) => (
                            <div key={sIdx} className="p-4 rounded-2xl border border-[#ECEEF2] bg-[#F8FAFC]">
                              <div className="text-[11px] font-semibold text-slate-500">{stat.label}</div>
                              <div className="text-xl font-black text-slate-900 mt-1">{stat.value}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })() : assignedTrainersList.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {assignedTrainersList.map((trainer, idx) => (
                    <div
                      key={trainer.id || trainer.bookingId || idx}
                      onClick={() => {
                        setSelectedTrainerDossier(trainer);
                        setDossierSubTab("workout-plan");
                      }}
                      className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs hover:border-[#F59E0B]/50 hover:shadow-md transition-all cursor-pointer flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="relative shrink-0">
                          <img
                            src={trainer.image || trainerRohitImg}
                            alt={trainer.name}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = trainerRohitImg;
                            }}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                          />
                          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-slate-900 truncate">
                            {trainer.name}
                          </h3>
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {trainer.specialization || trainer.role || "Personal Trainer"}
                          </p>
                          <p className="text-[11px] font-semibold text-[#D97706] mt-1 truncate">
                            {trainer.slot || "07:00 AM - 08:00 AM"}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 flex items-center gap-1 text-xs font-bold text-slate-600">
                        <span>Details</span>
                        <ChevronRight size={15} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Empty state when no assigned trainer yet */
                <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 text-center max-w-4xl space-y-4 sm:space-y-5 shadow-xs">
                  <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl ${isSportsMode ? "bg-emerald-50 border-emerald-200 text-[#059669]" : "bg-amber-50 border-amber-200 text-[#D97706]"} border flex items-center justify-center mx-auto`}>
                    <UserCheck size={26} />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900">No Dedicated Trainer Assigned Yet</h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 leading-relaxed">
                      You don't have a 1-on-1 personal trainer assigned yet. Select an elite coach below or book a session to get paired.
                    </p>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={handleExploreMembershipPlans}
                      className={`w-full sm:w-auto px-5 py-2.5 rounded-xl ${
                        isSportsMode ? "bg-[#059669] hover:bg-[#047857]" : "bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:from-[#FBBF24] hover:to-[#F59E0B]"
                      } text-white text-xs font-bold transition-all shadow-sm cursor-pointer inline-flex items-center justify-center gap-2`}
                    >
                      <Plus size={15} />
                      <span>Book Personal Trainer Session</span>
                    </button>
                  </div>

                  {/* Available coaches showcase */}
                  <div className="pt-5 border-t border-slate-100 text-left">
                    <h4 className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-3">
                      Available Master Coaches
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {liveTrainersList.length > 0 ? (
                        liveTrainersList.slice(0, 3).map((t, tIdx) => (
                          <div key={t.id || tIdx} className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 flex flex-col justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={t.image || t.avatar || (tIdx === 0 ? trainerRohitImg : tIdx === 1 ? trainerSnehaImg : trainerArjunImg)}
                                alt={t.name}
                                className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
                              />
                              <div className="min-w-0">
                                <h5 className="font-bold text-xs text-slate-900 truncate">{t.name}</h5>
                                <p className="text-[11px] text-slate-500 truncate">{t.specialization || t.spec || t.role}</p>
                                <span className="text-[10px] text-[#D97706] font-bold">★ {t.rating || "4.9"}</span>
                              </div>
                            </div>
                            <div className="pt-2.5 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                              <span className="text-slate-500 font-medium">{t.experience || "6+ Years"}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  showToast(`Assignment request for ${t.name} submitted to reception desk!`, "success");
                                }}
                                className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-black text-white font-bold text-[10px] cursor-pointer"
                              >
                                Request Coach
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="col-span-full py-5 text-center text-xs text-slate-400">
                          No coaches available right now.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* BOOKED SESSIONS & CLASSES (All Booked Trainer, Group Class & Consultation Sections) */}
              {!selectedTrainerDossier && trainerBookings.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        Your Booked Sessions &amp; Classes
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        All 1-on-1 coaching, group classes, and consultation sessions you have booked.
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-[#D97706] border border-amber-200">
                      {trainerBookings.length} {trainerBookings.length === 1 ? "Session" : "Sessions"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {trainerBookings.map((tb, idx) => {
                      const coachLabel = extractBookingCoachName(tb);
                      return (
                      <div
                        key={tb.bookingId || tb._id || tb.id || idx}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {tb.activity || tb.trainingProgram || tb.serviceName || tb.title || "Coaching Session"}
                          </div>
                          <div className="text-[11px] text-slate-600 truncate">
                            {coachLabel ? `Coach: ${coachLabel}` : tb.facilityCourt || "PAMS Studio"}
                          </div>
                          <div className="text-[11px] font-semibold text-[#D97706]">
                            {tb.date || "Scheduled"} • {tb.timeSlot || tb.slot || "Confirmed Slot"}
                          </div>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                          {tb.bookingStatus || tb.status || "Confirmed"}
                        </span>
                      </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 5: ACCOUNT & PROFILE SETTINGS                         */}
          {/* ========================================================= */}
          {activeTab === "account" && (
            <div className="space-y-4 sm:space-y-6 w-full">
              {/* PERSONAL PROFILE DETAILS (VIEW MODE OR INLINE EDIT MODE) */}
              {!isEditingProfile ? (
                <div className="p-4 sm:p-7 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4 sm:space-y-5">
                  <div className="flex items-center justify-between gap-2.5 pb-3.5 border-b border-slate-100">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl ${
                          isSportsMode ? "bg-emerald-50 text-[#059669] border-emerald-200" : "bg-amber-50 text-[#D97706] border-amber-200"
                        } border flex items-center justify-center shrink-0`}
                      >
                        <User size={17} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-slate-900 text-sm sm:text-base truncate">Personal Profile</h3>
                        <p className="text-[11px] sm:text-xs text-slate-500 truncate">Verified membership info</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(true)}
                      className={`px-3 py-1.5 rounded-xl ${
                        isSportsMode
                          ? "bg-emerald-50 text-[#059669] border-emerald-200 hover:bg-emerald-100"
                          : "bg-amber-50 text-[#D97706] border-amber-200 hover:bg-amber-100"
                      } border text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0`}
                    >
                      <Edit2 size={12} />
                      <span>Edit</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5">
                    {[
                      { label: "Full Name", value: profileForm.name || "--" },
                      { label: "Email Address", value: profileForm.email || "--", breakAll: true },
                      { label: "Contact Phone", value: profileForm.phone || "--", mono: true },
                      {
                        label: "Gender & DOB",
                        value:
                          profileForm.gender && profileForm.dob
                            ? `${profileForm.gender} • ${profileForm.dob}`
                            : profileForm.gender || profileForm.dob || "Not provided",
                      },
                      { label: "Emergency Contact", value: profileForm.emergencyContact || "Not provided" },
                      { label: "Residential Address", value: profileForm.address || "Not provided" },
                    ].map((field) => (
                      <div
                        key={field.label}
                        className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/75 space-y-1 min-w-0"
                      >
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {field.label}
                        </span>
                        <div
                          className={`text-xs sm:text-sm font-bold text-slate-900 ${
                            field.mono ? "font-mono" : ""
                          } ${field.breakAll ? "break-all" : "break-words"}`}
                        >
                          {field.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                /* EDIT PROFILE DETAILS (INLINE EDITING) */
                <div className="p-4 sm:p-7 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-5 animate-fadeIn">
                  <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-slate-100">
                    <div className="min-w-0">
                      <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">Update Profile Details</h3>
                      <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">Edit your personal contact info below.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(false)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer shrink-0"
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
                          isSportsMode ? "focus:border-[#059669]" : "focus:border-[#F59E0B]"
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
                            isSportsMode ? "focus:border-[#059669]" : "focus:border-[#F59E0B]"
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
                            isSportsMode ? "focus:border-[#059669]" : "focus:border-[#F59E0B]"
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
                            isSportsMode ? "focus:border-[#059669]" : "focus:border-[#F59E0B]"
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
                            isSportsMode ? "focus:border-[#059669]" : "focus:border-[#F59E0B]"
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
                          isSportsMode ? "focus:border-[#059669]" : "focus:border-[#F59E0B]"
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
                          isSportsMode ? "bg-[#059669] hover:bg-[#047857]" : "bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:from-[#FBBF24] hover:to-[#F59E0B]"
                        } text-white font-bold transition-colors cursor-pointer`}
                      >
                        Save Changes
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* CHANGE PASSWORD CARD */}
              <div className="p-4 sm:p-7 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-4 sm:space-y-5">
                <div className="border-b border-slate-100 pb-3.5 flex items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">Change Password</h3>
                    <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                      Update your login password to keep your account secure.
                    </p>
                  </div>
                  <div className={`w-9 h-9 rounded-xl ${isSportsMode ? "bg-emerald-50 text-[#059669]" : "bg-amber-50 text-[#D97706]"} flex items-center justify-center font-bold shrink-0`}>
                    <Key size={17} />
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
                          className={`w-full h-10 px-3.5 pr-10 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none ${isSportsMode ? "focus:border-[#059669]" : "focus:border-[#F59E0B]"}`}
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
                          className={`w-full h-10 px-3.5 pr-10 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none ${isSportsMode ? "focus:border-[#059669]" : "focus:border-[#F59E0B]"}`}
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

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={passwordLoading}
                      className={`w-full sm:w-auto px-5 py-2.5 rounded-xl ${
                        isSportsMode
                          ? "bg-[#059669] hover:bg-[#047857]"
                          : "bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:from-[#FBBF24] hover:to-[#F59E0B]"
                      } text-white text-xs font-bold transition-all shadow-xs cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-50`}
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
            <div className="space-y-6 w-full">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
                  <div className={`w-10 h-10 rounded-xl ${isSportsMode ? "bg-emerald-50 text-[#059669]" : "bg-amber-50 text-[#D97706]"} flex items-center justify-center font-bold`}>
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
                        isSportsMode ? "focus:border-[#059669]" : "focus:border-[#F59E0B]"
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
              </div>
            </div>
          </div>
          <Footer theme={isSportsMode ? "sports" : "gym"} />
        </main>
      </div>

      {/* ========================================================= */}
      {/* MODAL: RFID GATE TURNSTILE DIGITAL ATHLETE PASS            */}
      {/* ========================================================= */}
      {qrModalOpen && (
        <div
          className="fixed inset-0 z-[1050] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setQrModalOpen(false);
          }}
        >
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-xl w-full max-h-[90dvh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden font-['Outfit',sans-serif] text-slate-900 animate-fadeIn my-auto">
            {/* Top Pass Brand Bar */}
            <div className="bg-slate-950 text-white px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between gap-2 border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={`w-8 h-8 rounded-xl shrink-0 ${isSportsMode ? "bg-[#059669]" : "bg-[#F59E0B]"} flex items-center justify-center text-white font-black text-sm shadow-md`}>
                  {isSportsMode ? "S" : "P"}
                </div>
                <div className="min-w-0">
                  <h3 className="font-extrabold text-xs sm:text-sm tracking-tight text-white uppercase truncate">
                    {cmsData?.brand?.name || "PAMS FITNESS & SPORTS"}
                  </h3>
                  <p className="text-[10px] sm:text-[11px] text-slate-400 truncate">
                    {isSportsMode ? "Sports Arena Athlete Pass" : "Digital Athlete Turnstile Pass"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-[9px] sm:text-[10px] font-bold border border-emerald-500/30 whitespace-nowrap">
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
            <div className="p-4 sm:p-6 space-y-3.5 sm:space-y-5 overflow-y-auto flex-1">
              {/* Member Profile Header Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 p-3 sm:p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-md">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-white shrink-0 overflow-hidden font-extrabold text-lg sm:text-xl shadow-inner">
                    {user.avatar && user.avatar.trim() ? (
                      <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className={isSportsMode ? "text-[#059669]" : "text-[#F59E0B]"}>
                        {displayName.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-black text-base sm:text-lg text-white tracking-tight truncate">{displayName}</h4>
                      <CheckCircle2 size={14} className={`shrink-0 ${isSportsMode ? "text-[#059669]" : "text-[#F59E0B]"}`} />
                    </div>
                    <div className={`text-[11px] sm:text-xs ${isSportsMode ? "text-emerald-300" : "text-amber-300"} font-bold mt-0.5 truncate`}>
                      {isSportsMode
                        ? (activeSportsPass?.title || activeSportsPass?.sportName || "Sports Arena Access Pass")
                        : (user.membershipPlan || user.membership?.plan || user.plan || "Annual All-Access Arena Membership")}
                    </div>
                  </div>
                </div>

                <div className="flex sm:block items-center justify-between sm:text-right text-xs border-t border-white/10 sm:border-t-0 pt-2 sm:pt-0">
                  <span className="text-slate-400 font-medium sm:block">Pass ID</span>
                  <span className="font-mono font-bold text-xs sm:text-sm text-emerald-400 tracking-wider sm:block sm:mt-0.5">
                    {isSportsMode
                      ? (activeSportsPass?.bookingId || (user._id ? `PAMS-SP-${String(user._id).slice(-6).toUpperCase()}` : "PAMS-SP-849201"))
                      : (user.membership?.passId || user.membershipPassId || (user._id ? `PAMS-MB-${String(user._id).slice(-6).toUpperCase()}` : "PAMS-MB-849201"))}
                  </span>
                </div>
              </div>

              {/* Dynamic QR & Random Turnstile OTP PIN Key Section */}
              <div className="p-3.5 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white border border-slate-800 shadow-lg">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6">
                  {/* Left: Realistic Dynamic QR Code */}
                  <div className="flex flex-col items-center justify-center space-y-1.5 sm:space-y-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setZoomedQrOpen(true)}
                      className={`w-28 h-28 sm:w-36 sm:h-36 bg-white rounded-2xl p-2 flex items-center justify-center shadow-xl relative group cursor-pointer hover:scale-105 active:scale-95 transition-all duration-200 border-2 border-transparent ${
                        isSportsMode ? "hover:border-[#059669]" : "hover:border-[#F59E0B]"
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

                      {/* Floating Zoom Badge Overlay on Desktop Hover Only */}
                      <div className="hidden sm:flex absolute inset-0 bg-black/40 backdrop-blur-xs rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex-col items-center justify-center text-white gap-1 text-[10px] font-bold">
                        <ZoomIn size={20} className={isSportsMode ? "text-[#059669]" : "text-[#F59E0B]"} />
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
                  <div className="flex-1 w-full space-y-2.5 sm:space-y-3 text-center sm:text-left">
                    <div>
                      <div className="flex items-center justify-center sm:justify-between gap-2">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                          Dynamic Turnstile PIN
                        </span>
                        <span className="text-[10px] text-emerald-400 font-mono">● LIVE</span>
                      </div>
                      <div className="text-2xl sm:text-4xl font-black font-mono tracking-widest text-white mt-1 py-1.5 px-3 rounded-xl bg-white/5 border border-white/10 text-center sm:text-left inline-block sm:block">
                        {currentDynamicPin}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={generateRandomPin}
                        className={`px-3 py-1.5 rounded-xl ${
                          isSportsMode
                            ? "bg-gradient-to-r from-[#059669] to-[#047857]"
                            : "bg-gradient-to-r from-[#F59E0B] to-[#D97706]"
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

                    <p className="text-[10px] text-slate-400 leading-relaxed pt-0.5">
                      {passGeneratedAt ? `Generated at ${passGeneratedAt}. ` : ""}
                      PIN regenerates automatically on each pass open for 100% turnstile security.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Actions Footer */}
            <div className="px-4 py-3 sm:p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3.5 sm:px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Printer size={14} />
                <span>Print Pass</span>
              </button>

              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                className="px-5 sm:px-6 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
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
          className="fixed inset-0 z-[1100] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fadeIn"
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomedQrOpen(false);
          }}
        >
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-sm sm:max-w-md w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-8 text-center shadow-2xl border border-slate-200 relative animate-fadeIn space-y-4 sm:space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-lg ${isSportsMode ? "bg-[#059669]" : "bg-[#F59E0B]"} text-white flex items-center justify-center font-black text-xs`}>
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
              <div className={`absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 ${isSportsMode ? "border-[#059669]" : "border-[#F59E0B]"}`} />
              <div className={`absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 ${isSportsMode ? "border-[#059669]" : "border-[#F59E0B]"}`} />
              <div className={`absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 ${isSportsMode ? "border-[#059669]" : "border-[#F59E0B]"}`} />
              <div className={`absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 ${isSportsMode ? "border-[#059669]" : "border-[#F59E0B]"}`} />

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
                <span className={`text-2xl font-black font-mono tracking-widest ${isSportsMode ? "text-[#059669]" : "text-[#F59E0B]"}`}>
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

      {/* ========================================================= */}
      {/* MODAL: DELETE ACCOUNT CONFIRMATION                        */}
      {/* ========================================================= */}
      {deleteAccountModalOpen && (
        <div
          className="fixed inset-0 z-[1100] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
          onClick={(e) => {
            if (!deletingAccount && e.target === e.currentTarget) {
              setDeleteAccountModalOpen(false);
            }
          }}
        >
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <Trash2 size={18} />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-extrabold text-slate-900">Delete Your Account?</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  This permanently removes your PAMS account, profile details, and saved access. This action cannot be undone.
                </p>
              </div>
            </div>

            {deleteAccountError && (
              <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {deleteAccountError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setDeleteAccountModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingAccount}
                onClick={handleConfirmDeleteAccount}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-60"
              >
                {deletingAccount ? "Deleting..." : "Delete Account"}
              </button>
            </div>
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
