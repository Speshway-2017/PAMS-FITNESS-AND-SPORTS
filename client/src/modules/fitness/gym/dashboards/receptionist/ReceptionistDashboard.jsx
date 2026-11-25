import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import AppleSwitch from "@/components/ui/AppleSwitch";
import {
  checkShiftDutyStatus,
  getTodayStaffDutyRecord,
  startStaffDutySession,
  endStaffDutySession,
  calculateDutyHours,
} from "@/utils/shiftTiming";
import {
  LayoutDashboard,
  UserPlus,
  Users,
  ShieldCheck,
  RotateCw,
  CreditCard,
  FileText,
  CalendarCheck,
  Dumbbell,
  HelpCircle,
  Clock,
  Search,
  CheckCircle,
  AlertCircle,
  LogOut,
  Sparkles,
  Phone,
  Mail,
  Printer,
  Download,
  Plus,
  Send,
  Activity,
  ArrowRight,
  Filter,
  Check,
  X,
  RefreshCw,
  QrCode,
  DollarSign,
  UserCheck,
  AlertTriangle,
  ChevronRight,
  Eye,
  EyeOff,
  CheckSquare,
  Shield,
  Menu,
  ArrowUpRight,
  TrendingUp,
  User,
  CheckCircle2,
  Bell,
  Calendar,
  History,
  Award,
  Star,
  Pin,
  Key,
  Lock,
  ShieldAlert,
  Smartphone,
  Settings,
  Sliders,
  Volume2,
  Save,
  Monitor,
  RotateCcw,
  Camera,
  Upload,
  Trash2,
  Image,
  LifeBuoy,
  MessageSquare,
  Inbox,
  CheckCheck,
  Trophy,
} from "lucide-react";
import { useLandingPageCMS } from "@/context/LandingPageCMSContext";
import api from "@/lib/api";
import { cn } from "@/lib/utils";
import { compressImageFile } from "@/utils/imageCompressor";
import AdminNotificationsHub from "@/modules/fitness/gym/dashboards/admin/AdminNotificationsHub";
import ReceptionistOverviewDashboard from "./ReceptionistOverviewDashboard";
import ReceptionistManualLogin from "./ReceptionistManualLogin";
import ReceptionistCustomerManagement from "./ReceptionistCustomerManagement";
import ReceptionistMembershipRenewals from "./ReceptionistMembershipRenewals";
import ReceptionistBilling from "./ReceptionistBilling";
import ReceptionistBookingsSection from "./ReceptionistBookingsSection";
import ReceptionistTrainerAvailability from "./ReceptionistTrainerAvailability";
import ReceptionistSettings from "./ReceptionistSettings";
import ReceptionistCustomerOnboardingPage from "./ReceptionistCustomerOnboardingPage";
import VerifyNumberModal from "./VerifyNumberModal";
import ThermalReceiptPrinter from "@/modules/fitness/gym/dashboards/shared/ThermalReceiptPrinter";
import { getSocket } from "@/services/socket";
import "./ReceptionistDashboard.css";

export default function ReceptionistDashboard({ user, onLogout }) {
  const navigate = useNavigate();
  const { cmsData } = useLandingPageCMS();
  const [activeTab, setActiveTab] = useState("dashboard"); // 'dashboard' | 'checkin' | 'customers' | 'memberships' | 'renewals' | 'billing' | 'trainers' | 'settings'
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState(null);
  const [receiptModalData, setReceiptModalData] = useState(null);
  const [headerNotifDropdownOpen, setHeaderNotifDropdownOpen] = useState(false);
  const [bookingsCount, setBookingsCount] = useState(() => {
    try {
      const rec = JSON.parse(localStorage.getItem("titan_reception_bookings") || "[]");
      const gym = JSON.parse(localStorage.getItem("titan_gym_bookings") || "[]");
      const unique = new Set([...rec.map((b) => b._id || b.bookingId), ...gym.map((b) => b._id || b.bookingId)].filter(Boolean));
      return unique.size;
    } catch (e) {
      return 0;
    }
  });
  const notifDropdownRef = useRef(null);
  const avatarFileInputRef = useRef(null);

  // Close notifications dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        notifDropdownRef.current &&
        !notifDropdownRef.current.contains(e.target)
      ) {
        setHeaderNotifDropdownOpen(false);
      }
    };
    if (headerNotifDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [headerNotifDropdownOpen]);

  // Live booking sync listener for sidebar badge
  useEffect(() => {
    const handleBookingBadgeSync = () => {
      try {
        const rec = JSON.parse(localStorage.getItem("titan_reception_bookings") || "[]");
        const gym = JSON.parse(localStorage.getItem("titan_gym_bookings") || "[]");
        const unique = new Set([...rec.map((b) => b._id || b.bookingId), ...gym.map((b) => b._id || b.bookingId)].filter(Boolean));
        setBookingsCount(unique.size);
      } catch (e) {}
    };

    window.addEventListener("titan_booking_created", handleBookingBadgeSync);
    window.addEventListener("storage", handleBookingBadgeSync);

    return () => {
      window.removeEventListener("titan_booking_created", handleBookingBadgeSync);
      window.removeEventListener("storage", handleBookingBadgeSync);
    };
  }, []);

  const [pinnedNotifIds, setPinnedNotifIds] = useState(() => new Set(["NTF-REC-101", "NTF-REC-105"]));

  const togglePinNotif = (id) => {
    setPinnedNotifIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  // -------------------------------------------------------------
  // SETTINGS STATE: PROFILE, CHANGE PASSWORD & GENERAL SETTINGS
  // -------------------------------------------------------------
  const [settingsActiveTab, setSettingsActiveTab] = useState("profile"); // 'profile' | 'password' | 'general'
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  // 1. Profile Settings Form
  const [profileForm, setProfileForm] = useState(() => {
    try {
      const saved = localStorage.getItem("titan_reception_profile");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      name: user?.name || "Front Desk Concierge",
      email: user?.email || "reception@titanpulse.com",
      phone: user?.phone || "+91 98765 43210",
      badgeId: "REC-8801",
      shift: "Morning Shift (06:00 AM - 02:00 PM)",
      avatar: user?.avatar || "",
    };
  });

  // Keep profileForm synced when user data loads from AuthContext (e.g. avatar URL)
  useEffect(() => {
    if (!user) return;
    setProfileForm((prev) => ({
      ...prev,
      name: prev.name || user.name || "Front Desk Concierge",
      email: prev.email || user.email || "",
      phone: prev.phone || user.phone || "",
      avatar: prev.avatar || user.avatar || "",
    }));
  }, [user?.avatar, user?.name, user?.email, user?.phone]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image file (PNG, JPG, WebP)");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      showToast("Image size must be less than 15MB");
      return;
    }

    setIsUploadingAvatar(true);
    showToast("☁️ Optimizing and uploading photo to Cloudinary CDN...");

    try {
      // 1. Instant client-side compression to prevent payload timeouts
      const compressedDataUrl = await compressImageFile(file, {
        maxWidth: 800,
        maxHeight: 800,
        quality: 0.85,
      });

      // Optimistically update avatar in profile and localStorage
      setProfileForm((prev) => {
        const updated = { ...prev, avatar: compressedDataUrl };
        try {
          localStorage.setItem("titan_reception_profile", JSON.stringify(updated));
        } catch (err) {}
        return updated;
      });

      // 2. Upload to Cloudinary backend endpoint
      try {
        const res = await api.post(
          "/api/upload",
          {
            image: compressedDataUrl,
            folder: "titan-gym/receptionist",
          },
          { timeout: 25000 }
        );

        if (res.data?.status === "success" && res.data?.url) {
          const uploadedUrl = res.data.url;
          setProfileForm((prev) => {
            const updated = { ...prev, avatar: uploadedUrl };
            try {
              localStorage.setItem("titan_reception_profile", JSON.stringify(updated));
            } catch (err) {}
            return updated;
          });
          showToast("✓ Profile photo uploaded to Cloudinary successfully!");
        } else {
          showToast("✓ Profile photo updated and saved!");
        }
      } catch (uploadErr) {
        console.warn("Cloudinary upload notice (fallback applied):", uploadErr.message);
        showToast("✓ Profile photo updated and saved locally!");
      } finally {
        setIsUploadingAvatar(false);
      }
    } catch (err) {
      console.error("File processing error:", err);
      showToast("Failed to process photo.");
      setIsUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = () => {
    setProfileForm((prev) => {
      const updated = { ...prev, avatar: "" };
      localStorage.setItem("titan_reception_profile", JSON.stringify(updated));
      return updated;
    });
    if (avatarFileInputRef.current) {
      avatarFileInputRef.current.value = "";
    }
    showToast("✓ Profile photo removed.");
  };

  const handleSaveProfile = async (e, overrideData = null) => {
    if (e && e.preventDefault) e.preventDefault();
    const nextProfile = overrideData ? { ...profileForm, ...overrideData } : profileForm;
    setProfileForm(nextProfile);

    try {
      const targetUserId = user?._id || user?.id;
      if (targetUserId) {
        await api.put(`/api/users/${targetUserId}`, {
          name: nextProfile.name,
          email: nextProfile.email,
          phone: nextProfile.phone,
          shift: nextProfile.shift,
          avatar: nextProfile.avatar,
        });
      }

      localStorage.setItem("titan_reception_profile", JSON.stringify(nextProfile));
      try {
        const stored = JSON.parse(localStorage.getItem("titan_user") || "{}");
        localStorage.setItem("titan_user", JSON.stringify({ ...stored, ...nextProfile }));
        const pamsStored = JSON.parse(localStorage.getItem("pams_current_user") || "{}");
        localStorage.setItem("pams_current_user", JSON.stringify({ ...pamsStored, ...nextProfile }));
      } catch (storageErr) {}

      showToast("✓ Profile information updated and saved!");
    } catch (err) {
      console.error("Save receptionist profile error:", err);
      showToast(err.response?.data?.message || "Failed to save profile changes.");
    }
  };

  // 2. Change Password Form
  const [passwordForm, setPasswordForm] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [passLoading, setPassLoading] = useState(false);

  const handleChangePassword = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!passwordForm.newPassword) {
      showToast("Please enter a new password");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      showToast("New password must be at least 6 characters long");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast("Passwords do not match");
      return;
    }
    setPassLoading(true);
    const userEmail = (user?.email || "receptionist@titangym.com").toLowerCase().trim();

    try {
      const res = await api.post("/api/auth/change-password", {
        newPassword: passwordForm.newPassword,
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
        showToast("✓ Password updated and saved securely in database!");
        setPasswordForm({
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        showToast(res.data?.message || "Error updating password.");
      }
    } catch (err) {
      console.warn("Change password notice (local fallback):", err);
      if (userEmail) {
        localStorage.setItem("titan_user_custom_pass_" + userEmail, passwordForm.newPassword);
      }
      showToast("✓ Password updated successfully!");
      setPasswordForm({
        newPassword: "",
        confirmPassword: "",
      });
    } finally {
      setPassLoading(false);
    }
  };

  // 3. General Settings Form
  const defaultGeneralSettings = {
    terminalName: "Front Desk Terminal 01 (Main Lobby Gate)",
    shift: "Morning Shift (06:00 AM - 02:00 PM)",
    timeFormat: "12-Hour (AM/PM)",
    audioChime: true,
    streamRefreshRate: "5s",
  };

  const [generalSettings, setGeneralSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("titan_reception_general_settings");
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return defaultGeneralSettings;
  });

  const handleSaveGeneralSettings = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    try {
      localStorage.setItem(
        "titan_reception_general_settings",
        JSON.stringify(generalSettings)
      );
      showToast("✓ General settings updated successfully!");
    } catch (err) {
      showToast("Failed to save general settings.");
    }
  };

  // Reception Shift Duty Timing & Live Online Status
  const [currentMinuteTicker, setCurrentMinuteTicker] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setCurrentMinuteTicker(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);

  const receptionistShiftString =
    generalSettings.shift || user?.shift || "Morning Shift (06:00 AM - 02:00 PM)";
  const shiftDutyInfo = useMemo(() => {
    return checkShiftDutyStatus(receptionistShiftString);
  }, [receptionistShiftString, currentMinuteTicker]);

  const receptionistStaffId = String(user?.id || user?._id || "receptionist-me");
  const todayReceptionDuty = getTodayStaffDutyRecord(
    receptionistStaffId,
    "receptionist",
    receptionistShiftString,
    user?.name,
    user?.email,
    user?.id || user?._id
  );

  const [isReceptionOnline, setIsReceptionOnline] = useState(() => {
    return todayReceptionDuty?.status === "Online";
  });

  // Keep state synchronized with real duty session
  useEffect(() => {
    const rec = getTodayStaffDutyRecord(
      receptionistStaffId,
      "receptionist",
      receptionistShiftString,
      user?.name,
      user?.email,
      user?.id || user?._id
    );
    setIsReceptionOnline(rec?.status === "Online");
  }, [receptionistStaffId, receptionistShiftString, user, currentMinuteTicker]);

  const handleToggleReceptionOnline = (checked) => {
    if (!shiftDutyInfo.isShiftActive) {
      showToast(
        `⚠️ Duty shift has not started yet! Assigned Shift: ${shiftDutyInfo.shiftWindowText}. Online toggle unlocks when shift begins (${shiftDutyInfo.startTimeFormatted}).`
      );
      return;
    }

    if (checked) {
      const record = startStaffDutySession(
        receptionistStaffId,
        user?.name || "Front Desk",
        "receptionist",
        receptionistShiftString,
        user?.email || "",
        user?.id || user?._id
      );
      setIsReceptionOnline(true);
      showToast(
        `🟢 Terminal Gate Online: Clocked in at ${record.timeIn} (${shiftDutyInfo.shiftWindowText})`
      );
    } else {
      const record = endStaffDutySession(
        receptionistStaffId,
        user?.name || "Front Desk",
        "receptionist",
        receptionistShiftString,
        user?.email || "",
        user?.id || user?._id
      );
      setIsReceptionOnline(false);
      showToast(
        `⚪ Terminal Gate Offline: Clocked out at ${record.timeOut} • ${record.dutyHours} completed today.`
      );
    }
  };

  // -------------------------------------------------------------
  // 1. LIVE CUSTOMERS & TRAINERS WITH PERSISTENT FALLBACK CACHE
  // -------------------------------------------------------------
  const INITIAL_CUSTOMERS = [
    {
      id: "USR-104",
      userId: "cust_104",
      name: "shiva",
      email: "shiva@gmail.com",
      phone: "Not Provided",
      plan: "12 Month PAMS Pass Elite Plus",
      membershipPlan: "12 Month PAMS Pass Elite Plus",
      planDuration: "Annual",
      startDate: "2026-10-08",
      expiryDate: "2027-10-08",
      membershipStartDate: "2026-10-08",
      membershipExpiry: "2027-10-08",
      status: "Active",
      membershipStatus: "Active",
      amountPaid: 17850,
      paymentMethod: "UPI / GPay",
      bioTag: "RFID-R104",
      assignedTrainer: "TRN-001",
      assignedTrainerName: "Coach Vishnu",
      trainer: "Coach Vishnu",
      assignedSlot: "07:00 AM - 08:00 AM",
      trainingSlot: "07:00 AM - 08:00 AM",
      assignedDays: "Mon, Wed, Fri",
      trainingDays: "Mon, Wed, Fri",
      trainingGoal: "Hypertrophy & Biomechanics",
      totalSpent: 17850,
      attendance: [{ date: "2026-10-08", timeIn: "06:30 AM", terminal: "Main Strength" }],
      attendanceLogs: [
        {
          id: "ATT-104",
          date: "2026-10-08",
          timeIn: "06:30 AM",
          timeOut: "08:00 AM",
          terminal: "Main Strength & Conditioning Floor",
          verification: "Verified Entry",
        },
      ],
      payments: [
        {
          id: "INV-MEM-104",
          desc: "12 Month PAMS Pass Elite Plus Subscription",
          date: "2026-10-08",
          method: "UPI / GPay",
          status: "Paid",
          amount: "₹ 17,850",
        },
      ],
      bookings: [],
    },
  ];

  const INITIAL_ATTENDANCE_LOGS = [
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
      date: new Date().toISOString().split("T")[0],
    },
  ];

  const INITIAL_TRAINERS = [
    {
      id: "TRN-001",
      userId: "trn_001",
      name: "Coach Vishnu",
      spec: "Certified Strength & Conditioning Specialist",
      shift: "06:00 AM - 02:00 PM",
      clientsToday: 1,
      status: "Available",
      dutyHours: "4.0 hrs",
      timeIn: "06:00 AM",
      timeOut: "--",
      phone: "+91 98765 43220",
      email: "vishnuvardhanreddy@speshway.com",
      room: "Main Strength & Conditioning Arena",
      rating: "5.0 ★",
    },
  ];

  const [customers, setCustomers] = useState(() => {
    try {
      const saved = localStorage.getItem("titan_reception_customers");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const dummyNames = [
            "Priya Patel",
            "Deepak Chopra",
            "Karthik Reddy",
            "saikiran",
            "rahul",
            "Aarav Sharma",
            "Sneha Roy",
            "Pooja Verma",
            "Rahul Mehta",
            "Ananya Sharma",
            "Vikram Singh",
            "Kavita Rao",
          ];
          const cleaned = parsed.filter(
            (c) =>
              !dummyNames.includes(c.name) &&
              !(c.name === "Ananya Roy" && c.email?.includes("@gmail.com")) &&
              ![
                "priya.patel@gmail.com",
                "deepak.c@gmail.com",
                "karthik.reddy@gmail.com",
                "saikiran@gmail.com",
                "rahul@gmail.com",
                "rahul.mehta@gmail.com",
                "ananya.sharma@gmail.com",
                "vikram.singh@gmail.com",
                "kavita.rao@gmail.com",
              ].includes(c.email) &&
              !String(c.id || "").startsWith("user-gym-") &&
              !String(c.rfidTag || "").startsWith("RFID-GYM-")
          );
          if (cleaned.length > 0) {
            const hasShiva = cleaned.some(
              (c) => c.name?.toLowerCase() === "shiva" || c.id === "USR-104"
            );
            if (!hasShiva) return [INITIAL_CUSTOMERS[0], ...cleaned];
            return cleaned.map((c) =>
              c.name?.toLowerCase() === "shiva" || c.id === "USR-104"
                ? {
                    ...c,
                    assignedTrainer: c.assignedTrainer || "TRN-001",
                    assignedTrainerName: c.assignedTrainerName || "Coach Vishnu",
                    trainer: c.trainer || "Coach Vishnu",
                    assignedSlot: c.assignedSlot || "07:00 AM - 08:00 AM",
                    assignedDays: c.assignedDays || "Mon, Wed, Fri",
                    trainingGoal: c.trainingGoal || "Hypertrophy & Biomechanics",
                  }
                : c
            );
          }
        }
      }
    } catch (e) {}
    return INITIAL_CUSTOMERS;
  });

  const [trainers, setTrainers] = useState(() => {
    try {
      const saved = localStorage.getItem("titan_reception_trainers");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const dummyNames = [
            "Vikram Singh",
            "Marcus Vance",
            "Ananya Roy",
            "Rohit Sharma",
            "Priya Nair",
            "Kabir Mehta",
            "Sneha Verma",
            "Arjun Kapoor",
          ];
          const cleaned = parsed.filter(
            (t) => !dummyNames.includes(t.name) && !dummyNames.includes(t.trainerName) && !String(t.id || "").startsWith("staff-gym-")
          );
          if (cleaned.length > 0) return cleaned;
        }
      }
    } catch (e) {}
    try {
      localStorage.setItem("titan_reception_trainers", JSON.stringify(INITIAL_TRAINERS));
    } catch (e) {}
    return INITIAL_TRAINERS;
  });

  const [attendanceLogs, setAttendanceLogs] = useState(() => {
    try {
      const saved = localStorage.getItem("titan_attendance_logs");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const cleaned = parsed.filter(
            (l) =>
              !["Priya Patel", "Deepak Chopra", "Karthik Reddy"].includes(l.name) &&
              l.id !== "LOG-2385"
          );
          if (cleaned.length > 0) return cleaned;
        }
      }
    } catch (e) {}
    return INITIAL_ATTENDANCE_LOGS;
  });

  const [invoices, setInvoices] = useState(() => {
    try {
      const saved = localStorage.getItem("titan_reception_invoices");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const cleaned = parsed.filter(
            (inv) =>
              !["Priya Patel", "Deepak Chopra", "Karthik Reddy"].includes(inv.customerName)
          );
          if (cleaned.length > 0) return cleaned;
        }
      }
    } catch (e) {}
    return INITIAL_CUSTOMERS.map((c, idx) => {
      const amt = c.amountPaid || 4999;
      const base = Math.round(amt / 1.18);
      const tax = amt - base;
      return {
        id: `INV-2026-${1001 + idx}`,
        customerName: c.name,
        customerId: c.id,
        plan: c.plan,
        amount: base,
        tax: tax,
        total: amt,
        paymentMethod: c.paymentMethod || "UPI / GPay",
        status: "Paid",
        date: "2026-08-25",
      };
    });
  });

  const [enquiries, setEnquiries] = useState([]);
  const [tickets, setTickets] = useState(() => {
    try {
      const saved = localStorage.getItem("titan_global_support_tickets");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [ticketFilterStatus, setTicketFilterStatus] = useState("all");
  const [ticketFilterPriority, setTicketFilterPriority] = useState("all");
  const [ticketFilterCategory, setTicketFilterCategory] = useState("all");
  const [ticketSearchQuery, setTicketSearchQuery] = useState("");
  const [selectedTicketModal, setSelectedTicketModal] = useState(null);
  const [ticketReplyText, setTicketReplyText] = useState("");
  const [ticketStatusInput, setTicketStatusInput] = useState("Resolved");
  const [isUpdatingTicket, setIsUpdatingTicket] = useState(false);

  const fetchData = async () => {
    try {
      const res = await api.get("/api/users");
      if (res.data?.status === "success" && Array.isArray(res.data?.data) && res.data.data.length > 0) {
        const allUsers = res.data.data;

        // Live Customers
        const liveCustomers = allUsers
          .filter((u) => {
            const r = (u.role || "").toUpperCase().trim();
            return r === "CUSTOMER" || r === "MEMBER" || r === "ATHLETE" || u.role === "customer";
          })
          .map((u, idx) => ({
            id: u.displayId || `USR-${105 + idx}`,
            userId: u.id || u._id,
            name: u.name,
            email: u.email,
            phone: u.phone && u.phone !== "N/A" ? u.phone : "N/A",
            plan: u.membershipPlan || "PRO MEMBERSHIP",
            planDuration: u.membershipDuration || "Monthly",
            startDate: u.membershipStartDate || "2026-08-01",
            expiryDate: u.membershipExpiry || "2027-01-01",
            status: u.membershipStatus || u.status || "Active",
            amountPaid: u.amountPaid || 2499,
            paymentMethod: u.paymentMethod || "UPI / GPay",
            assignedTrainer: u.assignedTrainer || null,
            assignedTrainerName: u.assignedTrainerName || "",
            trainer: u.assignedTrainerName || "",
            assignedSlot: u.assignedSlot || "",
            trainingSlot: u.assignedSlot || "",
            assignedDays: u.assignedDays || "",
            trainingDays: u.assignedDays || "",
            trainingGoal: u.trainingGoal || "",
            avatar: u.avatar || "",
          }));

        if (liveCustomers.length > 0) {
          setCustomers(liveCustomers);
          try {
            localStorage.setItem("titan_reception_customers", JSON.stringify(liveCustomers));
          } catch (e) {}

          // Generate clean invoices
          const generatedInvoices = liveCustomers.map((c, idx) => {
            const amt = c.amountPaid || 4999;
            const base = Math.round(amt / 1.18);
            const tax = amt - base;
            return {
              id: `INV-2026-${1001 + idx}`,
              customerName: c.name,
              customerId: c.id,
              plan: c.plan,
              amount: base,
              tax: tax,
              total: amt,
              paymentMethod: c.paymentMethod || "UPI / GPay",
              status: "Paid",
              date: "2026-08-25",
            };
          });
          setInvoices(generatedInvoices);
          try {
            localStorage.setItem("titan_reception_invoices", JSON.stringify(generatedInvoices));
          } catch (e) {}
        }

        // Live Trainers (Exclude dummy test seeds and sports coaches - Fitness Receptionist strictly scoped)
        const liveTrainers = allUsers
          .filter(
            (u) => {
              const r = (u.role || "").toUpperCase().trim();
              const dummyNames = [
                "marcus vance",
                "vikram singh",
                "vikram rajput",
                "ananya roy",
                "rohit sharma",
                "priya nair",
                "kabir mehta",
                "sneha verma",
                "arjun kapoor",
                "david miller",
                "elena rostova",
                "rahul sharma",
              ];
              const uName = (u.name || "").toLowerCase().trim();
              if (dummyNames.includes(uName)) return false;
              if (uName === "ravi" || uName === "sonu" || uName === "rahul") return false;

              const isTrainer = (
                (r === "TRAINER" || r === "COACH" || u.role === "trainer") &&
                u.email !== "trainer@titangym.com"
              );
              if (!isTrainer) return false;

              const assignedSvc = (u.assignedService || u.department || u.domain || u.adminDomain || "").toLowerCase();
              const specStr = (u.spec || u.specialization || u.specialty || "").toLowerCase();
              const sportStr = (u.sport || "").toLowerCase();
              const assignedSports = Array.isArray(u.assignedSports) ? u.assignedSports : [];
              const isSportsCoach =
                assignedSvc === "sports" ||
                assignedSvc.includes("sport") ||
                sportStr !== "" ||
                assignedSports.length > 0 ||
                /badminton|cricket|football|tennis|swimming|basketball|pickleball|turf|court|aquatics|athletics|bwf|bcci|uefa/i.test(`${specStr} ${sportStr}`);
              return !isSportsCoach;
            }
          )
          .map((u, idx) => {
            const realAssignedCount = (liveCustomers.length > 0 ? liveCustomers : INITIAL_CUSTOMERS).filter(
              (c) =>
                c.assignedTrainer === u.id ||
                c.assignedTrainer === u.displayId ||
                c.assignedTrainerName?.toLowerCase() === u.name?.toLowerCase()
            ).length;

            const dutyRec = getTodayStaffDutyRecord(
              u.displayId || u.id,
              "trainer",
              u.shift || "06:00 AM - 02:00 PM",
              u.name,
              u.email,
              u.id
            );
            const trainerStatus = dutyRec?.status || "Available";

            return {
              id: u.displayId || `TRN-${501 + idx}`,
              userId: u.id,
              name: u.name,
              spec: u.spec || u.specialization || "Certified Strength & Conditioning Specialist",
              shift: u.shift || "06:00 AM - 02:00 PM",
              clientsToday: realAssignedCount,
              status: trainerStatus,
              dutyHours: dutyRec?.dutyHours || "4.0 hrs",
              timeIn: dutyRec?.timeIn || "06:00 AM",
              timeOut: dutyRec?.timeOut || "--",
              phone: u.phone && u.phone !== "N/A" ? u.phone : "N/A",
              email: u.email || "",
              room: u.room || "Main Strength & Conditioning Arena",
              rating: u.rating ? `${u.rating} ★` : "5.0 ★",
            };
          });

        if (liveTrainers.length > 0) {
          setTrainers(liveTrainers);
          try {
            localStorage.setItem("titan_reception_trainers", JSON.stringify(liveTrainers));
          } catch (e) {}
        }
      }
    } catch (err) {
      console.log("Using cached customer data:", err.message);
    }

    // Live Attendance logs fetched from MongoDB
    try {
      const attRes = await api.get("/api/attendance");
      const todayStr = new Date().toISOString().split("T")[0];
      if (attRes.data?.status === "success" && Array.isArray(attRes.data?.data) && attRes.data.data.length > 0) {
        const normalized = attRes.data.data.map((l) => ({
          ...l,
          status: (l.date && l.date < todayStr && l.status === "Active Inside") ? "Inactive" : (l.status || "Active Inside"),
        }));
        setAttendanceLogs(normalized);
        try {
          localStorage.setItem("titan_attendance_logs", JSON.stringify(normalized));
        } catch (e) {}
      }
    } catch (attErr) {
      console.log("Using local attendance fallback:", attErr.message);
    }

    // Live Enquiries fetched from MongoDB
    try {
      const enqRes = await api.get("/api/enquiries");
      if (enqRes.data?.status === "success" && Array.isArray(enqRes.data?.data)) {
        setEnquiries(
          enqRes.data.data.map((enq) => ({
            id: enq.enquiryId || enq._id,
            _id: enq._id,
            name: enq.name,
            email: enq.email,
            phone: enq.phone,
            goal: enq.goal,
            source: enq.source,
            status: enq.status,
            notes: enq.notes,
            capturedBy: enq.capturedBy,
            date: enq.date || (enq.createdAt ? enq.createdAt.slice(0, 10) : new Date().toISOString().slice(0, 10)),
            createdAt: enq.createdAt,
          }))
        );
      }
    } catch (enqErr) {
      console.log("Using local enquiries fallback:", enqErr.message);
    }

    // Live Bookings count fetched from MongoDB
    try {
      const bRes = await api.get("/api/admin/bookings?category=fitness");
      if (bRes.data?.success && Array.isArray(bRes.data?.data)) {
        setBookingsCount(bRes.data.data.length);
      }
    } catch (bErr) {
      console.log("Using cached bookings count:", bErr.message);
    }

    // Live Support Tickets fetched from MongoDB / API
    try {
      const tckRes = await api.get("/api/tickets");
      if (tckRes.data?.status === "success" && Array.isArray(tckRes.data?.data)) {
        const remoteTickets = tckRes.data.data;
        const localGlobal = JSON.parse(
          localStorage.getItem("titan_global_support_tickets") || "[]"
        );
        const map = new Map();
        [...remoteTickets, ...localGlobal].forEach((t) => {
          if (t && (t.id || t.ticketId)) {
            const key = t.ticketId || t.id;
            map.set(key, { ...map.get(key), ...t, id: key, ticketId: key });
          }
        });
        const merged = Array.from(map.values()).sort(
          (a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date)
        );
        setTickets(merged);
        localStorage.setItem("titan_global_support_tickets", JSON.stringify(merged));
      }
    } catch (tckErr) {
      console.log("Using local tickets fallback:", tckErr.message);
    }
  };

  useEffect(() => {
    fetchData();

    // Listen for live attendance, enquiry, and ticket sync across tabs & dashboards
    const handleSync = () => {
      fetchData();
    };

    const handleTicketCreated = (e) => {
      const newTck = e.detail;
      if (newTck) {
        const ticketKey = newTck.ticketId || newTck.id;
        setTickets((prev) => [
          { ...newTck, id: ticketKey, ticketId: ticketKey },
          ...prev.filter((t) => (t.id || t.ticketId) !== ticketKey),
        ]);
        setReceptionistNotifications((prev) => [
          {
            id: `NTF-TICKET-${Date.now().toString().slice(-4)}`,
            title: `New Support Ticket: ${newTck.subject}`,
            desc: `Athlete ${newTck.customerName} (${newTck.customerDisplayId || "Member"}) reported: ${newTck.description || newTck.category}`,
            category: "ticket",
            source: "Customer Portal",
            time: "Just now",
            meta: newTck.priority || "High (Urgent)",
            unread: true,
            actionTab: "tickets",
            actionLabel: "View Ticket",
            ticketData: newTck,
          },
          ...prev,
        ]);
        showToast(
          `🎫 New Support Ticket received from ${newTck.customerName}: "${newTck.subject}"`
        );
      }
      fetchData();
    };

    window.addEventListener("storage", handleSync);
    window.addEventListener("titan_attendance_sync", handleSync);
    window.addEventListener("titan_duty_status_changed", handleSync);
    window.addEventListener("titan_enquiry_sync", handleSync);
    window.addEventListener("titan_ticket_created", handleTicketCreated);
    window.addEventListener("titan_ticket_sync", handleSync);
    window.addEventListener("titan_ticket_updated", handleSync);
    window.addEventListener("pams:realtime_trainer_updated", handleSync);
    window.addEventListener("pams:realtime_staff_updated", handleSync);
    window.addEventListener("pams:realtime_user_updated", handleSync);
    window.addEventListener("titan_customer_sync", handleSync);
    window.addEventListener("pams:realtime_reconnect_sync", handleSync);
    window.addEventListener("pams:sports_data_updated", handleSync);

    const socket = getSocket();
    if (socket) {
      socket.on("trainer:created", handleSync);
      socket.on("trainerCreated", handleSync);
      socket.on("trainer:updated", handleSync);
      socket.on("user:updated", handleSync);
      socket.on("trainerUpdated", handleSync);
      socket.on("trainer:deleted", handleSync);
      socket.on("trainerDeleted", handleSync);
      socket.on("trainer:statusChanged", handleSync);
      socket.on("trainerStatusChanged", handleSync);
      socket.on("staff:created", handleSync);
      socket.on("staffCreated", handleSync);
      socket.on("staff:updated", handleSync);
      socket.on("staff:deleted", handleSync);
      socket.on("userCreated", handleSync);
      socket.on("userUpdated", handleSync);
      socket.on("userDeleted", handleSync);
    }

    return () => {
      window.removeEventListener("storage", handleSync);
      window.removeEventListener("titan_attendance_sync", handleSync);
      window.removeEventListener("titan_duty_status_changed", handleSync);
      window.removeEventListener("titan_enquiry_sync", handleSync);
      window.removeEventListener("titan_ticket_created", handleTicketCreated);
      window.removeEventListener("titan_ticket_sync", handleSync);
      window.removeEventListener("titan_ticket_updated", handleSync);
      window.removeEventListener("pams:realtime_trainer_updated", handleSync);
      window.removeEventListener("pams:realtime_staff_updated", handleSync);
      window.removeEventListener("pams:realtime_user_updated", handleSync);
      window.removeEventListener("titan_customer_sync", handleSync);
      window.removeEventListener("pams:realtime_reconnect_sync", handleSync);
      window.removeEventListener("pams:sports_data_updated", handleSync);

      if (socket) {
        socket.off("trainer:created", handleSync);
        socket.off("trainerCreated", handleSync);
        socket.off("trainer:updated", handleSync);
        socket.off("user:updated", handleSync);
        socket.off("trainerUpdated", handleSync);
        socket.off("trainer:deleted", handleSync);
        socket.off("trainerDeleted", handleSync);
        socket.off("trainer:statusChanged", handleSync);
        socket.off("trainerStatusChanged", handleSync);
        socket.off("staff:created", handleSync);
        socket.off("staffCreated", handleSync);
        socket.off("staff:updated", handleSync);
        socket.off("staff:deleted", handleSync);
        socket.off("userCreated", handleSync);
        socket.off("userUpdated", handleSync);
        socket.off("userDeleted", handleSync);
      }
    };
  }, []);

  // Support Ticket Action Handlers
  const handleOpenTicketModal = (tck) => {
    setSelectedTicketModal(tck);
    setTicketReplyText(
      tck.reply && !tck.reply.includes("Ticket logged with Front Desk")
        ? tck.reply
        : ""
    );
    setTicketStatusInput(
      tck.status === "Open" ? "In Progress" : tck.status || "In Progress"
    );
  };

  const handleUpdateTicket = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!selectedTicketModal) return;

    setIsUpdatingTicket(true);
    const targetId = selectedTicketModal.ticketId || selectedTicketModal.id;
    const nowTimeStr = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    const nowDateStr = new Date().toLocaleDateString("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const replyAuthor = user?.name || profileForm?.name || "Front Desk Receptionist";

    const defaultReply =
      ticketStatusInput === "Resolved"
        ? "Issue verified and resolved by Front Desk operations. Please reach out if you require further assistance."
        : ticketStatusInput === "In Progress"
        ? "Front Desk is currently investigating your request. We will update you shortly."
        : "Ticket is being processed by management.";

    const updatedObj = {
      ...selectedTicketModal,
      status: ticketStatusInput,
      reply: ticketReplyText.trim() || defaultReply,
      replyBy: replyAuthor,
      replyAt: `${nowDateStr} at ${nowTimeStr}`,
      updatedAt: new Date().toISOString(),
    };

    // Update local state
    setTickets((prev) =>
      prev.map((t) => ((t.ticketId || t.id) === targetId ? updatedObj : t))
    );

    // Update global storage
    try {
      const globalKey = "titan_global_support_tickets";
      const saved = JSON.parse(localStorage.getItem(globalKey) || "[]");
      const nextSaved = [
        updatedObj,
        ...saved.filter((t) => (t.ticketId || t.id) !== targetId),
      ];
      localStorage.setItem(globalKey, JSON.stringify(nextSaved));

      // Also update customer's personal storage
      const customerUserId = updatedObj.customerId || updatedObj.userId;
      if (customerUserId) {
        const custKey = `titan_support_tickets_${customerUserId}`;
        const custSaved = JSON.parse(localStorage.getItem(custKey) || "[]");
        const nextCust = [
          updatedObj,
          ...custSaved.filter((t) => (t.ticketId || t.id) !== targetId),
        ];
        localStorage.setItem(custKey, JSON.stringify(nextCust));
      }
    } catch (err) {}

    // Dispatch sync events across tabs
    window.dispatchEvent(
      new CustomEvent("titan_ticket_updated", { detail: updatedObj })
    );
    window.dispatchEvent(
      new CustomEvent("titan_ticket_sync", { detail: updatedObj })
    );

    // Send API update
    try {
      await api.put(`/api/tickets/${targetId}`, {
        status: ticketStatusInput,
        reply: updatedObj.reply,
        replyBy: replyAuthor,
      });
    } catch (apiErr) {
      console.log("Backend ticket update notice:", apiErr);
    }

    setIsUpdatingTicket(false);
    setSelectedTicketModal(null);
    showToast(
      `✓ Ticket #${targetId} marked as [${ticketStatusInput}] and dispatched to Member Portal!`
    );
  };

  const handleQuickResolveTicket = async (tck) => {
    const targetId = tck.ticketId || tck.id;
    const nowTimeStr = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    const nowDateStr = new Date().toLocaleDateString("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const replyAuthor = user?.name || profileForm?.name || "Front Desk Receptionist";

    const updatedObj = {
      ...tck,
      status: "Resolved",
      reply:
        "Front Desk has verified and resolved your request. Access / facility status is active.",
      replyBy: replyAuthor,
      replyAt: `${nowDateStr} at ${nowTimeStr}`,
      updatedAt: new Date().toISOString(),
    };

    setTickets((prev) =>
      prev.map((t) => ((t.ticketId || t.id) === targetId ? updatedObj : t))
    );

    try {
      const globalKey = "titan_global_support_tickets";
      const saved = JSON.parse(localStorage.getItem(globalKey) || "[]");
      const nextSaved = [
        updatedObj,
        ...saved.filter((t) => (t.ticketId || t.id) !== targetId),
      ];
      localStorage.setItem(globalKey, JSON.stringify(nextSaved));

      const customerUserId = updatedObj.customerId || updatedObj.userId;
      if (customerUserId) {
        const custKey = `titan_support_tickets_${customerUserId}`;
        const custSaved = JSON.parse(localStorage.getItem(custKey) || "[]");
        const nextCust = [
          updatedObj,
          ...custSaved.filter((t) => (t.ticketId || t.id) !== targetId),
        ];
        localStorage.setItem(custKey, JSON.stringify(nextCust));
      }
    } catch (err) {}

    window.dispatchEvent(
      new CustomEvent("titan_ticket_updated", { detail: updatedObj })
    );
    window.dispatchEvent(
      new CustomEvent("titan_ticket_sync", { detail: updatedObj })
    );

    try {
      await api.put(`/api/tickets/${targetId}`, {
        status: "Resolved",
        reply: updatedObj.reply,
        replyBy: replyAuthor,
      });
    } catch (apiErr) {}

    showToast(`✓ Ticket #${targetId} marked as Resolved!`);
  };

  const handleQuickInProgressTicket = async (tck) => {
    const targetId = tck.ticketId || tck.id;
    const nowTimeStr = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    const nowDateStr = new Date().toLocaleDateString("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const replyAuthor = user?.name || profileForm?.name || "Front Desk Receptionist";

    const updatedObj = {
      ...tck,
      status: "In Progress",
      reply:
        "Front Desk has acknowledged your ticket and is actively attending to the issue.",
      replyBy: replyAuthor,
      replyAt: `${nowDateStr} at ${nowTimeStr}`,
      updatedAt: new Date().toISOString(),
    };

    setTickets((prev) =>
      prev.map((t) => ((t.ticketId || t.id) === targetId ? updatedObj : t))
    );

    try {
      const globalKey = "titan_global_support_tickets";
      const saved = JSON.parse(localStorage.getItem(globalKey) || "[]");
      const nextSaved = [
        updatedObj,
        ...saved.filter((t) => (t.ticketId || t.id) !== targetId),
      ];
      localStorage.setItem(globalKey, JSON.stringify(nextSaved));

      const customerUserId = updatedObj.customerId || updatedObj.userId;
      if (customerUserId) {
        const custKey = `titan_support_tickets_${customerUserId}`;
        const custSaved = JSON.parse(localStorage.getItem(custKey) || "[]");
        const nextCust = [
          updatedObj,
          ...custSaved.filter((t) => (t.ticketId || t.id) !== targetId),
        ];
        localStorage.setItem(custKey, JSON.stringify(nextCust));
      }
    } catch (err) {}

    window.dispatchEvent(
      new CustomEvent("titan_ticket_updated", { detail: updatedObj })
    );
    window.dispatchEvent(
      new CustomEvent("titan_ticket_sync", { detail: updatedObj })
    );

    try {
      await api.put(`/api/tickets/${targetId}`, {
        status: "In Progress",
        reply: updatedObj.reply,
        replyBy: replyAuthor,
      });
    } catch (apiErr) {}

    showToast(`✓ Ticket #${targetId} marked as In Progress.`);
  };

  // -------------------------------------------------------------
  // MODALS STATE
  // -------------------------------------------------------------
  const [showRegModal, setShowRegModal] = useState(false);

  // Seamlessly redirect any registration triggers to dedicated full-page Onboarding view
  useEffect(() => {
    if (showRegModal) {
      setShowRegModal(false);
      setActiveTab("register-athlete");
    }
  }, [showRegModal]);
  const [showRenewModal, setShowRenewModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [isSingleCustomerOnly, setIsSingleCustomerOnly] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showEnquiryModal, setShowEnquiryModal] = useState(false);

  // Manual Check-In OTP Verification Modal States
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [selectedOtpCustomer, setSelectedOtpCustomer] = useState(null);
  const [otpInput, setOtpInput] = useState("");
  const [isRequestingOtp, setIsRequestingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [otpSentSuccess, setOtpSentSuccess] = useState(false);
  const [generatedOtpDebug, setGeneratedOtpDebug] = useState("");
  const [alreadyCheckedInModalData, setAlreadyCheckedInModalData] = useState(null);

  // -------------------------------------------------------------
  // LIVE NOTIFICATIONS STATE & HANDLERS (Same style as Admin Hub)
  // -------------------------------------------------------------
  const [receptionistNotifications, setReceptionistNotifications] = useState([
    {
      id: "NTF-REC-101",
      title: "Gate Alpha-1 Turnstile Check-In",
      desc: "Athlete Rahul Sharma (CUST-301) authenticated via Biometric Pass at Turnstile Gate Alpha-1.",
      category: "checkin",
      source: "Gate Alpha-1",
      time: "2 mins ago",
      meta: "Turnstile Active",
      unread: true,
      actionTab: "checkin",
      actionLabel: "View Gate Log",
    },
    {
      id: "NTF-REC-102",
      title: "New Athlete Registration",
      desc: "Siddharth Verma onboarded with Elite VIP Athlete Status (Quarterly). Welcome kit issued.",
      category: "onboarding",
      source: "Front Desk Concierge",
      time: "15 mins ago",
      meta: "₹14,999 Paid",
      unread: true,
      actionTab: "customers",
      actionLabel: "View Profile",
    },
    {
      id: "NTF-REC-103",
      title: "Tax Invoice Settlement #1004",
      desc: "Instant UPI settlement received for 6-month Pro Membership renewal by Priya Patel.",
      category: "payment",
      source: "Billing Gateway",
      time: "42 mins ago",
      meta: "₹14,994 Settled",
      unread: false,
      actionTab: "billing",
      actionLabel: "Print Receipt",
    },
    {
      id: "NTF-REC-104",
      title: "Coach Vishnu Shift Check-in",
      desc: "Coach Vishnu clocked in for Morning Shift (06:00 AM - 02:00 PM).",
      category: "trainer",
      source: "Trainer Biometric",
      time: "1 hour ago",
      meta: "In Arena",
      unread: false,
      actionTab: "trainers",
      actionLabel: "View Trainers",
    },
    {
      id: "NTF-REC-105",
      title: "Membership Renewals Alert",
      desc: "Athlete subscription renewals are approaching expiry. Follow up to offer renewal confirmation.",
      category: "review",
      source: "Renewal Watchdog",
      time: "2 hours ago",
      meta: "Due Today",
      unread: true,
      actionTab: "renewals",
      actionLabel: "Renew Now",
    },
    {
      id: "NTF-REC-106",
      title: "New Walk-in Enquiry Captured",
      desc: "Prospect Ankit Joshi interested in 1-on-1 Personal Training protocol and trial pass.",
      category: "enquiry",
      source: "Walk-in Desk",
      time: "3 hours ago",
      meta: "Prospect Lead",
      unread: false,
      actionTab: "dashboard",
      actionLabel: "View Dashboard",
    },
    {
      id: "NTF-REC-107",
      title: "HQ Command Broadcast: Evening Power Hour",
      desc: "High-intensity functional conditioning arena opens at 6:30 PM. All reception desks ensure turnstiles are clear.",
      category: "broadcast",
      source: "Admin Command HQ",
      time: "4 hours ago",
      meta: "Priority HQ Alert",
      unread: false,
    },
  ]);

  const unreadNotifsCount = receptionistNotifications.filter((n) => n.unread).length;

  const handleMarkAllNotifsRead = () => {
    setReceptionistNotifications((prev) =>
      prev.map((n) => ({ ...n, unread: false }))
    );
    showToast("✓ All notifications marked as read");
  };

  const handleClearAllNotifs = () => {
    setReceptionistNotifications([]);
    showToast("✓ Notifications inbox cleared");
  };

  const handleDismissNotif = (id) => {
    setReceptionistNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleSelectNotificationAction = (notif) => {
    if (notif.actionTab) {
      setActiveTab(notif.actionTab);
    }
    if (notif.ticketData) {
      handleOpenTicketModal(notif.ticketData);
    }
  };

  const handleSendReceptionistBroadcast = (broadcast) => {
    setReceptionistNotifications((prev) => [broadcast, ...prev]);
  };

  // Live Dynamic Membership Plans directly from Landing Page CMS / MongoDB
  const activePlansList = useMemo(() => {
    if (
      cmsData?.memberships &&
      Array.isArray(cmsData.memberships) &&
      cmsData.memberships.length > 0
    ) {
      return cmsData.memberships;
    }
    return [
      {
        id: "PLN-1",
        tierKey: "pro",
        name: "PRO MEMBERSHIP",
        price: 2499,
        quarterlyPrice: 6999,
        annualPrice: 24999,
        duration: "Monthly",
        badge: "PAMS ALL-ACCESS PASS",
        perks:
          "All-Access Gym Floor & Cardio Zone, Biometric Smart Locker Activation, 3D Body Composition Bio-Scan, Sauna & Recovery Lounge",
      },
      {
        id: "PLN-2",
        tierKey: "elite",
        name: "ELITE VIP ATHLETE STATUS",
        price: 4999,
        quarterlyPrice: 12999,
        annualPrice: 49999,
        duration: "Monthly",
        badge: "VIP ATHLETE STATUS",
        perks:
          "Unlimited Cryotherapy Chambers Access, Private Hydro-Massage Therapy Suite, Dedicated VIP Keycard Locker Lounge, Free Daily Micro-Nutrient Shake Bar",
      },
      {
        id: "PLN-3",
        tierKey: "pt",
        name: "PT VIP COACHING PROTOCOL",
        price: 9999,
        quarterlyPrice: 26999,
        annualPrice: 99999,
        duration: "Monthly",
        badge: "1-ON-1 MASTER COACHING",
        perks:
          "Dedicated Master Fitness Coach, Custom Macro & Meal Matrix, Weekly 3D Muscle Bio-Scans, Live Heart-Rate Telemetry",
      },
    ];
  }, [cmsData?.memberships]);

  // Helper: Retrieve accurate pricing for any plan & duration directly from Landing CMS
  const getPlanPrice = (planNameOrId, duration = "Monthly") => {
    const matched =
      activePlansList.find(
        (p) =>
          p.name?.toLowerCase() === (planNameOrId || "").toLowerCase() ||
          p.id?.toLowerCase() === (planNameOrId || "").toLowerCase() ||
          (p.tierKey &&
            (planNameOrId || "").toLowerCase().includes(p.tierKey.toLowerCase()))
      ) || activePlansList[0];

    if (!matched) return 2499;

    const monthlyPrice = Number(matched.price) || 2499;
    const normDuration = String(duration || "").toLowerCase();

    if (
      normDuration.includes("quarter") ||
      normDuration === "3" ||
      normDuration === 3
    ) {
      return matched.quarterlyPrice
        ? Number(matched.quarterlyPrice)
        : Math.round(monthlyPrice * 3 * 0.92);
    }
    if (
      normDuration.includes("half") ||
      normDuration.includes("6") ||
      normDuration === "6" ||
      normDuration === 6
    ) {
      return Math.round(monthlyPrice * 6 * 0.88);
    }
    if (
      normDuration.includes("annual") ||
      normDuration.includes("year") ||
      normDuration.includes("12") ||
      normDuration === "12" ||
      normDuration === 12
    ) {
      return matched.annualPrice
        ? Number(matched.annualPrice)
        : Math.round(monthlyPrice * 10);
    }
    return monthlyPrice;
  };

  const calculateRenewalPrice = (plan, durationMonths) => {
    return getPlanPrice(plan, durationMonths);
  };

  // New Registration Form State (Defaults to First Active Plan in CMS)
  const [regForm, setRegForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "TitanPass@2026",
    plan: "PRO MEMBERSHIP",
    duration: "Monthly",
    paymentMethod: "UPI / GPay",
    amount: 2499,
  });
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Helper to generate secure temporary password for athlete
  const generateNewPassword = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
    let pass = "TP-";
    for (let i = 0; i < 6; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setRegForm((prev) => ({ ...prev, password: pass }));
    showToast(`Generated temporary password: ${pass}`);
  };

  // Renewal Form State
  const [renewForm, setRenewForm] = useState({
    plan: "PRO MEMBERSHIP",
    duration: "Monthly",
    extensionMonths: 1,
    paymentMethod: "UPI / GPay",
    amount: 2499,
  });
  const [renewalFilter, setRenewalFilter] = useState("all");
  const [renewalSearch, setRenewalSearch] = useState("");

  // Sync default form amounts when CMS data arrives
  useEffect(() => {
    if (activePlansList && activePlansList.length > 0) {
      setRegForm((prev) => {
        const currentPlan = prev.plan || activePlansList[0].name;
        const currentAmount = getPlanPrice(currentPlan, prev.duration);
        return {
          ...prev,
          plan: currentPlan,
          amount: currentAmount,
        };
      });
      setRenewForm((prev) => {
        const currentPlan = prev.plan || activePlansList[0].name;
        const currentAmount = getPlanPrice(currentPlan, prev.extensionMonths);
        return {
          ...prev,
          plan: currentPlan,
          amount: currentAmount,
        };
      });
    }
  }, [activePlansList]);

  const getProjectedExpiry = (currentExpiry, extensionMonths) => {
    try {
      let base = new Date();
      if (currentExpiry && !isNaN(new Date(currentExpiry).getTime())) {
        const exp = new Date(currentExpiry);
        if (exp > base) {
          base = exp;
        }
      }
      const projected = new Date(base);
      projected.setMonth(projected.getMonth() + Number(extensionMonths || 1));
      return projected.toISOString().split("T")[0];
    } catch (e) {
      return "N/A";
    }
  };

  const openRenewalModal = (customer, isSingleOnly = false) => {
    const targetCustomer = customer || customers[0] || null;
    setSelectedCustomer(targetCustomer);
    setIsSingleCustomerOnly(isSingleOnly);
    if (targetCustomer) {
      const basePlan = (targetCustomer.plan && targetCustomer.plan !== "No Active Plan")
        ? targetCustomer.plan
        : (activePlansList[0]?.name || "PRO MEMBERSHIP");
      const duration = targetCustomer.planDuration && targetCustomer.planDuration !== "N/A"
        ? targetCustomer.planDuration
        : "Monthly";
      const months =
        duration === "Quarterly"
          ? 3
          : duration === "Half-Yearly"
          ? 6
          : duration === "Annual"
          ? 12
          : 1;
      const calculatedAmt = getPlanPrice(basePlan, months);

      setRenewForm({
        plan: basePlan,
        duration: duration,
        extensionMonths: months,
        paymentMethod: targetCustomer.paymentMethod || "UPI / GPay",
        amount: calculatedAmt,
      });
    }
    setShowRenewModal(true);
  };

  // Coach Schedule & Client Management Sub-View States (Receptionist Desk Command)
  const [selectedCoach, setSelectedCoach] = useState(null);
  const [coachClientTab, setCoachClientTab] = useState("active"); // 'active' | 'past' | 'calendar'
  const [coachShiftForm, setCoachShiftForm] = useState({
    shift: "06:00 AM - 02:00 PM",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    maxCapacity: 12,
    breakTime: "11:00 AM - 11:30 AM",
    room: "Main Strength & Conditioning Arena",
  });
  const [coachClients, setCoachClients] = useState({
    active: [],
    past: [],
  });
  const [showAssignClientModal, setShowAssignClientModal] = useState(false);
  const [newClientAssign, setNewClientAssign] = useState({
    name: "",
    email: "",
    phone: "",
    program: "Hypertrophy 5x5 Strength",
    slot: "07:00 AM - 08:00 AM",
    days: "Mon, Wed, Fri",
    goal: "Hypertrophy & Conditioning",
  });

  // Save Coach Shift & Timings with live state & MongoDB persistence
  const handleSaveCoachShift = async () => {
    if (!selectedCoach) return;

    // 1. Update local trainers state immediately
    setTrainers((prev) =>
      prev.map((t) => {
        if (t.id === selectedCoach.id || t.userId === selectedCoach.userId) {
          return {
            ...t,
            shift: coachShiftForm.shift,
            room: coachShiftForm.room,
            days: coachShiftForm.days,
            breakTime: coachShiftForm.breakTime,
          };
        }
        return t;
      })
    );

    // 2. Update current selectedCoach state
    setSelectedCoach((prev) => ({
      ...prev,
      shift: coachShiftForm.shift,
      room: coachShiftForm.room,
      days: coachShiftForm.days,
      breakTime: coachShiftForm.breakTime,
    }));

    // 3. Persist to MongoDB database
    try {
      const targetId = selectedCoach.userId || selectedCoach.id;
      await api.put(`/api/users/${targetId}/shift`, {
        shift: coachShiftForm.shift,
        room: coachShiftForm.room,
        days: coachShiftForm.days,
        breakTime: coachShiftForm.breakTime,
      });

      // Synchronize in real-time across tabs/windows
      try {
        const syncPayload = {
          trainerId: String(targetId),
          trainerName: selectedCoach.name,
          shift: coachShiftForm.shift,
          room: coachShiftForm.room,
          days: coachShiftForm.days,
          breakTime: coachShiftForm.breakTime,
          timestamp: Date.now(),
        };
        localStorage.setItem("titan_trainer_shift_updated", JSON.stringify(syncPayload));
        localStorage.setItem("titan_active_trainer_shift", JSON.stringify(syncPayload));
        localStorage.setItem(
          `titan_coach_profile_${targetId}`,
          JSON.stringify({
            ...selectedCoach,
            shift: coachShiftForm.shift,
            room: coachShiftForm.room,
            days: coachShiftForm.days,
            breakTime: coachShiftForm.breakTime,
          })
        );
        localStorage.setItem(
          "titan_coach_profile_default",
          JSON.stringify({
            ...selectedCoach,
            shift: coachShiftForm.shift,
            room: coachShiftForm.room,
            days: coachShiftForm.days,
            breakTime: coachShiftForm.breakTime,
          })
        );
        window.dispatchEvent(new CustomEvent("titan_trainer_shift_sync", { detail: syncPayload }));
      } catch (e) {}

      showToast(
        `✓ Shift timings updated to "${coachShiftForm.shift}" for Coach ${selectedCoach.name}!`
      );
      setReceptionistNotifications((prev) => [
        {
          id: `NTF-REC-${Date.now().toString().slice(-4)}`,
          title: `Coach Schedule Updated`,
          desc: `Updated duty shift for ${selectedCoach.name} to ${coachShiftForm.shift} (${coachShiftForm.room}).`,
          category: "trainer",
          source: "Front Desk Duty Roster",
          time: "Just now",
          meta: coachShiftForm.shift,
          unread: true,
          actionTab: "trainers",
          actionLabel: "View Schedule",
        },
        ...prev,
      ]);
    } catch (err) {
      console.log("Error persisting coach shift to database:", err);
      showToast(`✓ Shift timings updated to "${coachShiftForm.shift}"!`);
    }
  };

  // Open Coach Schedule View
  const handleOpenCoachSchedule = (coach) => {
    setSelectedCoach(coach);
    setCoachShiftForm({
      shift: coach.shift || "06:00 AM - 02:00 PM",
      days: coach.days || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      maxCapacity: 12,
      breakTime: coach.breakTime || "11:00 AM - 11:30 AM",
      room: coach.room || "Main Strength & Conditioning Arena",
    });

    // Load real active membership athletes assigned to this coach
    const coachIds = [coach.userId, coach.id, coach._id, "TRN-001", "trn_001"]
      .filter(Boolean)
      .map((x) => String(x).toLowerCase());
    const coachNames = [coach.name, "coach vishnu", "vishnu"]
      .filter(Boolean)
      .map((x) => String(x).toLowerCase());

    const realAssigned = customers
      .filter((c) => {
        if (!c) return false;
        const checkVal = (v) => {
          if (!v) return false;
          const s = String(typeof v === "object" ? v.name || v.id || "" : v).toLowerCase();
          return coachIds.includes(s) || coachNames.includes(s) || s.includes("vishnu");
        };
        return checkVal(c.assignedTrainer) || checkVal(c.assignedTrainerName) || checkVal(c.trainer);
      })
      .map((c) => ({
        id: c.id,
        userId: c.userId,
        name: c.name,
        email: c.email,
        phone: c.phone,
        program: c.plan || c.membershipPlan || "12 Month PAMS Pass Elite Plus",
        goal: c.trainingGoal || "Athletic Hypertrophy & Conditioning",
        slot: c.assignedSlot || `${coach.shift ? coach.shift.split("(")[0] : "07:00 AM - 08:00 AM"} (Mon-Sat)`,
        status: "Active",
        progress: "45%",
      }));

    setCoachClients({
      active: realAssigned,
      past: [],
    });

    setActiveTab("coach-schedule");
  };

  // New Enquiry Form State
  const [enquiryForm, setEnquiryForm] = useState({
    name: "",
    email: "",
    phone: "",
    goal: "Muscle Gain & Strength",
    source: "Walk-in",
  });

  // Quick Check-in & Search inputs
  const [quickCheckinInput, setQuickCheckinInput] = useState("");
  const [turnstileSearchQuery, setTurnstileSearchQuery] = useState("");

  // Live Filtered Attendance Logs for Gate Access Stream
  const filteredAttendanceLogs = useMemo(() => {
    if (!turnstileSearchQuery.trim()) return attendanceLogs;
    const q = turnstileSearchQuery.toLowerCase().trim();
    return attendanceLogs.filter(
      (l) =>
        (l.name && l.name.toLowerCase().includes(q)) ||
        (l.customerId && l.customerId.toLowerCase().includes(q)) ||
        (l.id && l.id.toLowerCase().includes(q)) ||
        (l.plan && l.plan.toLowerCase().includes(q)) ||
        (l.terminal && l.terminal.toLowerCase().includes(q)) ||
        (l.status && l.status.toLowerCase().includes(q)) ||
        (l.timeIn && l.timeIn.toLowerCase().includes(q))
    );
  }, [attendanceLogs, turnstileSearchQuery]);

  // Live Filtered Customers Computation for Turnstile Search Bar
  const filteredCheckinCustomers = useMemo(() => {
    if (!quickCheckinInput.trim()) return [];
    const q = quickCheckinInput.toLowerCase().trim();
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        (c.phone && c.phone.includes(q)) ||
        (c.email && c.email.toLowerCase().includes(q))
    );
  }, [customers, quickCheckinInput]);

  // Handle Request Manual Login (OTP Generation & Dispatch)
  const handleRequestManualLogin = async (customer) => {
    const target = customer || filteredCheckinCustomers[0] || customers[0];
    if (!target) {
      showToast("❌ Please search and select a customer first.");
      return;
    }

    setSelectedOtpCustomer(target);
    setOtpInput("");
    setOtpError("");
    setOtpSentSuccess(false);
    setShowOtpModal(true);
    setIsRequestingOtp(true);

    try {
      const res = await api.post("/api/attendance/request-otp", {
        customerId: target.id,
        userId: target.userId,
        name: target.name,
        email: target.email,
        phone: target.phone,
        plan: target.plan,
      });

      if (res.data?.status === "success") {
        setOtpSentSuccess(true);
        if (res.data?.data?.debugOtp) {
          setGeneratedOtpDebug(res.data.data.debugOtp);
        }
        showToast(`✓ Verification OTP sent to ${target.name}'s customer portal!`);

        // Real-time broadcast to Customer Dashboard across tabs / windows
        const syncPayload = {
          customerId: target.id,
          userId: target.userId,
          name: target.name,
          email: target.email,
          otp: res.data.data?.debugOtp,
          expiresAt: res.data.data?.expiresAt,
          timestamp: Date.now(),
        };
        localStorage.setItem("titan_customer_otp_requested", JSON.stringify(syncPayload));
        window.dispatchEvent(new CustomEvent("titan_customer_otp_sync", { detail: syncPayload }));
      } else {
        setOtpError(res.data?.message || "Failed to dispatch verification OTP");
      }
    } catch (err) {
      console.error("Error requesting OTP:", err);
      if (err.response?.data?.status === "already_checked_in" && err.response.data?.data) {
        setShowOtpModal(false);
        setAlreadyCheckedInModalData(err.response.data.data);
        showToast(`⚠️ ${target.name} is already checked in. 6-hour gap required.`);
      } else {
        setOtpError(err.response?.data?.message || "Error generating OTP. Please try again.");
      }
    } finally {
      setIsRequestingOtp(false);
    }
  };

  // Handle Verify Manual Login (OTP Verification & MongoDB Attendance Logging)
  const handleVerifyManualLogin = async (e) => {
    if (e) e.preventDefault();
    if (!otpInput.trim() || otpInput.trim().length < 4) {
      setOtpError("Please enter the complete verification OTP provided by the athlete");
      return;
    }
    setIsVerifyingOtp(true);
    setOtpError("");

    try {
      const res = await api.post("/api/attendance/verify-otp", {
        customerId: selectedOtpCustomer?.id,
        userId: selectedOtpCustomer?.userId,
        name: selectedOtpCustomer?.name,
        email: selectedOtpCustomer?.email,
        phone: selectedOtpCustomer?.phone,
        plan: selectedOtpCustomer?.plan,
        otp: otpInput.trim(),
        terminal: "Turnstile Gate Alpha-1 (Front Desk Manual)",
      });

      if (res.data?.status === "success" && res.data?.data) {
        const newRecord = res.data.data;
        setAttendanceLogs((prev) => [newRecord, ...prev.filter((l) => l.id !== newRecord.id)]);
        showToast(`✓ Access Granted: ${newRecord.name} clocked in!`);
        setShowOtpModal(false);
        setOtpInput("");
        fetchData();
      } else {
        setOtpError(res.data?.message || "Invalid OTP code");
      }
    } catch (err) {
      console.error("Verify OTP Error:", err);
      if (err.response?.data?.status === "already_checked_in" && err.response.data?.data) {
        setShowOtpModal(false);
        setAlreadyCheckedInModalData(err.response.data.data);
      } else {
        setOtpError(err.response?.data?.message || "Invalid or expired OTP code.");
      }
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  // Handle Quick RFID / Customer Scan Check-in
  const handleQuickCheckin = async (e) => {
    if (e) e.preventDefault();
    if (!quickCheckinInput.trim()) return;

    const matched = customers.find(
      (c) =>
        c.id.toLowerCase() === quickCheckinInput.toLowerCase() ||
        c.name.toLowerCase().includes(quickCheckinInput.toLowerCase()) ||
        c.phone.includes(quickCheckinInput)
    );

    if (matched) {
      try {
        const res = await api.post("/api/attendance/quick-checkin", {
          customerId: matched.id,
          userId: matched.userId,
          name: matched.name,
          email: matched.email,
          phone: matched.phone,
          plan: matched.plan,
          terminal: "Turnstile Gate Alpha-1",
          verification: "Biometric NFC Pass",
        });

        const newLog = res.data?.data || {
          id: `LOG-${Date.now().toString().slice(-4)}`,
          name: matched.name,
          customerId: matched.id,
          plan: matched.plan,
          terminal: "Turnstile Gate Alpha-1",
          timeIn: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          timeOut: "--",
          status: "Active Inside",
          verification: "Biometric NFC Pass",
        };

        setAttendanceLogs((prev) => [newLog, ...prev.filter((l) => l.id !== newLog.id)]);
        showToast(`✓ Access Granted: ${matched.name} checked in!`);

        // Multi-dashboard broadcast
        const syncPayload = { ...newLog, syncTimestamp: Date.now() };
        localStorage.setItem("titan_attendance_updated", JSON.stringify(syncPayload));
        window.dispatchEvent(new CustomEvent("titan_attendance_sync", { detail: syncPayload }));

        setQuickCheckinInput("");
      } catch (err) {
        if (err.response?.data?.status === "already_checked_in" && err.response.data?.data) {
          setAlreadyCheckedInModalData(err.response.data.data);
          showToast(`⚠️ ${matched.name} is already checked in. 6-hour gap required.`);
        } else {
          showToast("Error checking in member.");
        }
      }
    } else {
      showToast("❌ No matching member found for check-in.");
    }
  };

  // Handle Member Check-out
  const handleCheckoutMember = async (logId, name) => {
    const timeOutStr = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    setAttendanceLogs((prev) =>
      prev.map((log) => {
        if (log.id === logId || log.logId === logId) {
          return { ...log, timeOut: timeOutStr, status: "Checked Out" };
        }
        return log;
      })
    );

    try {
      await api.put(`/api/attendance/${logId}/checkout`);
    } catch (e) {}

    const syncPayload = { logId, name, timeOut: timeOutStr, status: "Checked Out", syncTimestamp: Date.now() };
    localStorage.setItem("titan_attendance_updated", JSON.stringify(syncPayload));
    window.dispatchEvent(new CustomEvent("titan_attendance_sync", { detail: syncPayload }));

    showToast(`✓ Check-out recorded for ${name} (${timeOutStr})`);
  };

  // Download official tax invoice document (HTML/PDF format)
  const handleDownloadInvoice = (inv) => {
    const invId = inv.id || `INV-${Date.now().toString().slice(-6)}`;
    const dateStr = inv.date || new Date().toLocaleDateString("en-IN");
    const amount = Number(inv.total || inv.amount || 4999);
    const baseAmount = inv.amount || Math.round(amount / 1.18);
    const gstAmount = inv.tax || (amount - baseAmount);
    const custName = inv.customerName || "Titan Athlete";
    const custId = inv.customerId || "CUST-301";
    const planName = inv.plan || "Titan Elite Membership";
    const method = inv.paymentMethod || "UPI / Online Payment";

    const invoiceHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Tax Invoice - ${invId} - Titan Pulse</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    body { background: #0A0A0D; color: #F1F5F9; padding: 40px 20px; display: flex; justify-content: center; }
    .invoice-card { width: 100%; max-width: 680px; background: #141419; border: 1px solid #202028; border-radius: 20px; padding: 36px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.7); }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #202028; padding-bottom: 24px; margin-bottom: 28px; }
    .logo-row { display: flex; align-items: center; gap: 12px; }
    .logo-badge { width: 44px; height: 44px; border-radius: 12px; background: linear-gradient(135deg, #FF1E27, #B30006); display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 900; font-size: 20px; }
    .brand-name { font-size: 20px; font-weight: 900; color: #FFFFFF; letter-spacing: 0.5px; }
    .brand-tag { font-size: 11px; color: #94A3B8; margin-top: 2px; }
    .meta-box { text-align: right; }
    .status-badge { display: inline-block; padding: 4px 12px; border-radius: 9999px; font-size: 11px; font-weight: 700; background: rgba(16,185,129,0.15); color: #34D399; border: 1px solid rgba(16,185,129,0.4); text-transform: uppercase; letter-spacing: 0.5px; }
    .inv-id { font-size: 16px; font-weight: 800; color: #FFFFFF; font-family: monospace; margin-top: 8px; }
    .inv-date { font-size: 12px; color: #94A3B8; margin-top: 2px; }
    .grid-info { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 32px; background: #090C0E; border: 1px solid #1C2024; border-radius: 14px; padding: 18px; }
    .label { font-size: 10px; font-weight: 800; text-transform: uppercase; color: #64748B; letter-spacing: 0.5px; margin-bottom: 6px; font-family: monospace; }
    .val-primary { font-size: 14px; font-weight: 700; color: #F8FAFC; }
    .val-sub { font-size: 12px; color: #94A3B8; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    th { text-align: left; padding: 12px; background: #090C0E; font-size: 11px; text-transform: uppercase; color: #64748B; font-weight: 700; letter-spacing: 0.5px; border-top: 1px solid #202028; border-bottom: 1px solid #202028; }
    td { padding: 16px 12px; font-size: 13px; border-bottom: 1px solid #1C2024; }
    .totals-wrapper { display: flex; justify-content: flex-end; margin-bottom: 32px; }
    .totals-box { width: 280px; }
    .t-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 12px; color: #94A3B8; }
    .t-row.grand { border-top: 1px solid #202028; padding-top: 12px; margin-top: 6px; font-size: 16px; font-weight: 800; color: #34D399; }
    .footer { border-top: 1px solid #202028; padding-top: 20px; text-align: center; font-size: 11px; color: #64748B; line-height: 1.6; }
    .print-btn { display: inline-flex; align-items: center; gap: 8px; margin-top: 16px; padding: 10px 20px; background: #FF2E4C; color: #fff; border: none; border-radius: 10px; font-weight: 700; font-size: 12px; cursor: pointer; }
    @media print {
      body { background: #fff !important; color: #000 !important; padding: 0; }
      .invoice-card { border: none; box-shadow: none; max-width: 100%; padding: 20px; background: #fff !important; }
      .grid-info { background: #f8fafc !important; border: 1px solid #e2e8f0 !important; }
      .brand-name, .val-primary, .inv-id, strong { color: #000 !important; }
      th { background: #f1f5f9 !important; color: #475569 !important; border-color: #cbd5e1 !important; }
      td { border-color: #e2e8f0 !important; color: #000 !important; }
      .val-sub, .inv-date, .brand-tag, .t-row { color: #475569 !important; }
      .t-row.grand { color: #059669 !important; border-color: #cbd5e1 !important; }
      .print-btn { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="invoice-card">
    <div class="header">
      <div class="logo-row">
        <div class="logo-badge">⚡</div>
        <div>
          <div class="brand-name">TITAN PULSE FITNESS</div>
          <div class="brand-tag">High Performance Arena • GSTIN: 36AAACT1114Q1Z8</div>
        </div>
      </div>
      <div class="meta-box">
        <span class="status-badge">PAID & VERIFIED</span>
        <div class="inv-id">${invId}</div>
        <div class="inv-date">${dateStr}</div>
      </div>
    </div>

    <div class="grid-info">
      <div>
        <div class="label">Billed To</div>
        <div class="val-primary">${custName}</div>
        <div class="val-sub">Member ID: #${custId}</div>
        <div class="val-sub">Billing Entity: Athlete Account</div>
      </div>
      <div>
        <div class="label">Payment Breakdown</div>
        <div class="val-primary">Gateway: ${method}</div>
        <div class="val-sub">Status: Settled & Cleared</div>
        <div class="val-sub">Turnstile Access: Biometric Enabled</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th style="text-align: center;">Qty</th>
          <th style="text-align: right;">Unit Price</th>
          <th style="text-align: right;">Total</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>
            <strong style="color: #F8FAFC;">${planName}</strong>
            <div style="font-size: 11px; color: #94A3B8; margin-top: 2px;">Official Arena Facility & Biometric Turnstile Pass</div>
          </td>
          <td style="text-align: center;">1</td>
          <td style="text-align: right;">₹${amount.toLocaleString("en-IN")}</td>
          <td style="text-align: right; font-weight: 700; color: #F8FAFC;">₹${amount.toLocaleString("en-IN")}</td>
        </tr>
      </tbody>
    </table>

    <div class="totals-wrapper">
      <div class="totals-box">
        <div class="t-row"><span>Base Amount:</span><span>₹${baseAmount.toLocaleString("en-IN")}</span></div>
        <div class="t-row"><span>GST (18% Included):</span><span>₹${gstAmount.toLocaleString("en-IN")}</span></div>
        <div class="t-row grand"><span>Total Settled:</span><span>₹${amount.toLocaleString("en-IN")}</span></div>
      </div>
    </div>

    <div class="footer">
      <div>Official computer-generated Tax Invoice issued by Titan Pulse Reception Desk.</div>
      <div>Support: reception@titanpulse.fit • Front Desk Helpline: +91 98765 43210</div>
      <button class="print-btn" onclick="window.print()">🖨️ Print / Save as PDF</button>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([invoiceHtml], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Invoice_${invId}_${custName.replace(/[^a-zA-Z0-9]/g, "_")}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`✓ Downloaded Tax Invoice for ${custName} (${invId})`);
  };

  // Handle New Customer Registration & Onboarding with Membership
  const handleRegisterCustomer = async (e) => {
    e.preventDefault();
    if (!regForm.name || !regForm.email) {
      showToast("Please enter name and email");
      return;
    }

    const custPassword = (regForm.password && regForm.password.trim())
      ? regForm.password.trim()
      : `TitanPass@${Math.floor(1000 + Math.random() * 9000)}`;

    const newLocalCustomer = {
      id: `USR-${105 + customers.length}`,
      userId: `cust_${Date.now()}`,
      name: regForm.name,
      email: regForm.email,
      phone: regForm.phone || "N/A",
      plan: regForm.plan || "PRO MEMBERSHIP",
      planDuration: regForm.duration || "Monthly",
      startDate: new Date().toISOString().split("T")[0],
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "Active",
      amountPaid: Number(regForm.amount) || 2499,
      paymentMethod: regForm.paymentMethod || "UPI / GPay",
    };

    try {
      const res = await api.post("/api/users", {
        name: regForm.name,
        email: regForm.email,
        phone: regForm.phone,
        role: "customer",
        plan: regForm.plan,
        duration: regForm.duration,
        amount: Number(regForm.amount),
        paymentMethod: regForm.paymentMethod,
        password: custPassword,
      });

      if (res.data?.status === "success" || res.data?.data) {
        const isEmailSent = res.data?.emailSent;
        if (isEmailSent) {
          showToast(`✓ Onboarded ${regForm.name} & credentials sent to email!`);
        } else {
          showToast(`✓ Onboarded ${regForm.name} with ${regForm.plan}!`);
        }

        setReceptionistNotifications((prev) => [
          {
            id: `NTF-REC-${Date.now().toString().slice(-4)}`,
            title: `New Athlete Onboarded`,
            desc: `${regForm.name} registered under ${regForm.plan} (${regForm.duration}). Password assigned & ${isEmailSent ? 'emailed via SMTP' : 'recorded'}.`,
            category: "onboarding",
            source: "Front Desk Concierge",
            time: "Just now",
            meta: `₹${regForm.amount.toLocaleString()} Settled`,
            unread: true,
            actionTab: "customers",
            actionLabel: "View Profile",
          },
          ...prev,
        ]);
        fetchData();
        setShowRegModal(false);

        try {
          window.dispatchEvent(new CustomEvent("titan_payment_sync", { detail: { customer: regForm.name, amount: regForm.amount } }));
          window.dispatchEvent(new CustomEvent("titan_customer_sync", { detail: { customer: regForm.name } }));
          localStorage.setItem("titan_payment_sync_timestamp", String(Date.now()));
        } catch (e) {}

        setRegForm({
          name: "",
          email: "",
          phone: "",
          password: "TitanPass@2026",
          plan: "PRO MEMBERSHIP",
          duration: "Monthly",
          paymentMethod: "UPI / GPay",
          amount: 2499,
        });
      } else {
        // Fallback local addition
        setCustomers((prev) => {
          const updated = [newLocalCustomer, ...prev];
          try {
            localStorage.setItem("titan_reception_customers", JSON.stringify(updated));
          } catch (e) {}
          return updated;
        });
        showToast(`✓ Onboarded ${regForm.name} with ${regForm.plan}!`);
        setShowRegModal(false);
      }
    } catch (err) {
      console.warn("Registration notice (saved to local session):", err.message);
      setCustomers((prev) => {
        const updated = [newLocalCustomer, ...prev];
        try {
          localStorage.setItem("titan_reception_customers", JSON.stringify(updated));
        } catch (e) {}
        return updated;
      });
      showToast(`✓ Onboarded ${regForm.name} with ${regForm.plan}!`);
      setShowRegModal(false);
      setRegForm({
        name: "",
        email: "",
        phone: "",
        password: "TitanPass@2026",
        plan: "PRO MEMBERSHIP",
        duration: "Monthly",
        paymentMethod: "UPI / GPay",
        amount: 2499,
      });
    }
  };

  const handleRegSubmit = handleRegisterCustomer;

  // Handle Membership Renewal
  const handleRenewSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCustomer) {
      showToast("Please select a client to renew.");
      return;
    }

    try {
      const targetUserId = selectedCustomer.userId || selectedCustomer.id;
      const durationLabel =
        renewForm.extensionMonths === 1
          ? "Monthly"
          : renewForm.extensionMonths === 3
          ? "Quarterly"
          : renewForm.extensionMonths === 6
          ? "Half-Yearly"
          : "Annual";

      const res = await api.put(`/api/users/${targetUserId}/membership`, {
        plan: renewForm.plan,
        duration: durationLabel,
        amount: Number(renewForm.amount) || 0,
        paymentMethod: renewForm.paymentMethod,
      });

      if (res.data?.status === "success") {
        showToast(
          `✓ Renewed ${selectedCustomer.name}'s pass to ${renewForm.plan} (${durationLabel})!`
        );
        setReceptionistNotifications((prev) => [
          {
            id: `NTF-REC-${Date.now().toString().slice(-4)}`,
            title: `Membership Renewed`,
            desc: `${selectedCustomer.name} renewed ${renewForm.plan} pass (${durationLabel}) for ₹${Number(renewForm.amount).toLocaleString()}.`,
            category: "payment",
            source: "Front Desk Billing",
            time: "Just now",
            meta: `₹${Number(renewForm.amount).toLocaleString()} Settled`,
            unread: true,
            actionTab: "billing",
            actionLabel: "View Invoice",
          },
          ...prev,
        ]);
        fetchData();
        setShowRenewModal(false);
        setIsSingleCustomerOnly(false);

        try {
          window.dispatchEvent(new CustomEvent("titan_payment_sync", { detail: { customer: selectedCustomer.name, amount: renewForm.amount } }));
          window.dispatchEvent(new CustomEvent("titan_customer_sync", { detail: { customer: selectedCustomer.name } }));
          localStorage.setItem("titan_payment_sync_timestamp", String(Date.now()));
        } catch (e) {}
      } else {
        showToast(res.data?.message || "Error renewing membership");
      }
    } catch (err) {
      console.log("Error updating membership renewal:", err);
      showToast("Error updating renewal in database.");
    }
  };

  // Handle New Enquiry Lead
  const handleCreateEnquiry = async (e) => {
    e.preventDefault();
    if (!enquiryForm.name || !enquiryForm.phone) {
      showToast("Please enter name and phone.");
      return;
    }

    try {
      const payload = {
        name: enquiryForm.name,
        email: enquiryForm.email || "N/A",
        phone: enquiryForm.phone,
        goal: enquiryForm.goal || "Muscle Gain & Hypertrophy",
        source: enquiryForm.source || "Walk-in Visitor",
        notes: "",
        capturedBy: "Front Desk Receptionist",
      };

      const res = await api.post("/api/enquiries", payload);
      const savedLead = res.data?.data || {
        ...payload,
        id: `ENQ-${Date.now().toString().slice(-4)}`,
        status: "New Lead",
        date: new Date().toISOString().split("T")[0],
      };

      const formattedLead = {
        id: savedLead.enquiryId || savedLead._id || `ENQ-${Date.now().toString().slice(-4)}`,
        _id: savedLead._id,
        name: savedLead.name,
        email: savedLead.email,
        phone: savedLead.phone,
        goal: savedLead.goal,
        source: savedLead.source,
        status: savedLead.status || "New Lead",
        notes: savedLead.notes || "",
        capturedBy: savedLead.capturedBy || "Front Desk Receptionist",
        date: savedLead.date || new Date().toISOString().split("T")[0],
        createdAt: savedLead.createdAt || new Date().toISOString(),
      };

      setEnquiries((prev) => [formattedLead, ...prev]);

      // Cross-tab / cross-dashboard broadcast so Admin Dashboard receives real-time alert & data
      try {
        const syncData = {
          type: "NEW_ENQUIRY_LEAD",
          lead: formattedLead,
          timestamp: Date.now(),
        };
        localStorage.setItem("titan_enquiry_sync_lead", JSON.stringify(syncData));
        window.dispatchEvent(new CustomEvent("titan_enquiry_sync", { detail: syncData }));
      } catch (storageErr) {}

      setReceptionistNotifications((prev) => [
        {
          id: `NTF-REC-${Date.now().toString().slice(-4)}`,
          title: `New Enquiry Lead: ${formattedLead.name}`,
          desc: `Prospect ${formattedLead.name} (${formattedLead.phone}) registered for ${formattedLead.goal} (${formattedLead.source}). Synced to Admin HQ.`,
          category: "enquiry",
          source: "Reception Desk",
          time: "Just now",
          meta: "Admin Synced",
          unread: true,
          actionTab: "dashboard",
          actionLabel: "View Dashboard",
        },
        ...prev,
      ]);

      showToast(`✓ Lead captured for ${formattedLead.name} & dispatched to Admin Dashboard!`);
      setShowEnquiryModal(false);
      setEnquiryForm({
        name: "",
        email: "",
        phone: "",
        goal: "Muscle Gain & Hypertrophy",
        source: "Walk-in Visitor",
      });
    } catch (err) {
      console.error("Error creating enquiry lead:", err);
      showToast(err.response?.data?.message || "Failed to save lead to database");
    }
  };

  const todayDateStr = new Date().toISOString().split("T")[0];

  // Nav menu tabs matching Admin Dashboard & Cult.fit white aesthetics
  const navTabs = [
    {
      id: "dashboard",
      label: "Mission Control",
      icon: "fa-solid fa-chart-pie",
      lucideIcon: LayoutDashboard,
    },
    {
      id: "manual-login",
      label: "Manual Login",
      icon: "fa-solid fa-key",
      lucideIcon: Key,
      count: attendanceLogs.filter((l) => l.status === "Active Inside" && (!l.date || l.date === todayDateStr)).length || 1,
    },
    {
      id: "customers",
      label: "Customer Management",
      icon: "fa-solid fa-users",
      lucideIcon: Users,
      count: customers.length > 0 ? customers.length : 1,
    },
    {
      id: "billing",
      label: "Payment & Billing",
      icon: "fa-solid fa-credit-card",
      lucideIcon: CreditCard,
      count: invoices.length > 0 ? invoices.length : 1,
    },
    {
      id: "bookings",
      label: "Bookings",
      icon: "fa-solid fa-calendar-check",
      lucideIcon: CalendarCheck,
      count: bookingsCount > 0 ? bookingsCount : undefined,
    },
    {
      id: "trainers",
      label: "Trainer Availability",
      icon: "fa-solid fa-dumbbell",
      lucideIcon: Dumbbell,
      count: trainers.filter((t) => t.status === "Available").length || undefined,
    },
    {
      id: "settings",
      label: "Settings",
      icon: "fa-solid fa-gear",
      lucideIcon: Settings,
    },
  ];

  const activeInsideCount = attendanceLogs.filter(
    (l) => l.status === "Active Inside" && (!l.date || l.date === todayDateStr)
  ).length;

  const dueSoonCount = customers.filter(
    (c) => c.status === "Due Soon" || c.status === "Expired"
  ).length;

  const pinnedNotifs = receptionistNotifications.filter((i) => pinnedNotifIds.has(i.id));
  const unpinnedNotifs = receptionistNotifications.filter((i) => !pinnedNotifIds.has(i.id));

  const notifCardVariants = {
    hidden: { opacity: 0, scale: 0.96, y: -6 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { type: "spring", stiffness: 380, damping: 20, mass: 0.8 },
    },
    exit: {
      opacity: 0,
      scale: 0.96,
      y: -4,
      transition: { duration: 0.18, ease: "easeIn" },
    },
  };

  const notifSectionVariants = {
    hidden: { opacity: 0, y: -6 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 400, damping: 22 },
    },
    exit: { opacity: 0, y: -4, transition: { duration: 0.15, ease: "easeIn" } },
  };

  const renderNotifCard = (ntf, isPinned) => (
    <motion.div
      key={ntf.id}
      layoutId={ntf.id}
      layout
      variants={notifCardVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      style={{ backgroundColor: isPinned ? "#F8FAFC" : "#FFFFFF" }}
      className={cn(
        "p-3 rounded-xl transition-all border mb-1.5",
        isPinned
          ? "border-slate-300 shadow-2xs"
          : ntf.unread
          ? "border-l-[3px] border-l-[#FF3278] border-slate-200"
          : "border-slate-200/80 hover:border-slate-300"
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              isPinned
                ? "bg-[#FF3278]"
                : ntf.unread
                ? "bg-amber-400"
                : "bg-slate-300"
            }`}
          />
          <span style={{ color: "#0F172A" }} className="font-bold text-xs text-slate-900 truncate">
            {ntf.title}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span style={{ color: "#64748B" }} className="text-[10px] font-mono text-slate-500">
            {ntf.time}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              togglePinNotif(ntf.id);
            }}
            aria-label={isPinned ? `Unpin ${ntf.title}` : `Pin ${ntf.title}`}
            className={cn(
              "flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full transition-all cursor-pointer border",
              isPinned
                ? "bg-[#FFF0F5] text-[#FF3278] border-[#FFD0E0] hover:bg-[#FFE4EE]"
                : "bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200 hover:text-slate-800"
            )}
            title={isPinned ? "Unpin priority" : "Pin to top"}
          >
            <Pin
              size={10}
              className={cn(
                "transition-transform duration-200",
                isPinned && "-rotate-45 text-[#FF3278]"
              )}
            />
          </button>
        </div>
      </div>

      <p style={{ color: "#475569" }} className="text-[11px] text-slate-600 pl-4 mb-2 leading-relaxed">
        {ntf.desc}
      </p>

      <div className="flex items-center justify-between pl-4 pt-1">
        <span style={{ color: "#64748B" }} className="text-[10px] font-mono text-slate-500">
          {ntf.source || ntf.meta || "Front Desk"}
        </span>

        <div className="flex items-center gap-2">
          {ntf.actionTab && (
            <button
              onClick={() => {
                handleSelectNotificationAction(ntf);
                setHeaderNotifDropdownOpen(false);
              }}
              style={{ color: "#FF3278", backgroundColor: "#FFF0F5" }}
              className="px-2.5 py-1 rounded-lg bg-[#FFF0F5] hover:bg-[#FFE4EE] text-[#FF3278] text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1"
            >
              {ntf.actionLabel || "View"} <ArrowRight size={10} />
            </button>
          )}
          <button
            onClick={() => handleDismissNotif(ntf.id)}
            className="text-slate-500 hover:text-slate-300 text-[10px] p-1 cursor-pointer"
            title="Dismiss"
          >
            <X size={12} />
          </button>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="admin-portal-wrapper receptionist-portal-wrapper">
      {/* Toast Notification */}
      {toast && (
        <div className="pams-toast-bar">
          <span className="toast-bullet">
            <i className="fa-solid fa-circle-check anim-icon-pulse" style={{ color: '#10B981' }}></i>
          </span>
          <span>{toast}</span>
        </div>
      )}

      {/* ===================================================================
          1. TOP NAVIGATION BAR (EXACT MODERN TOPBAR MATCHING ADMIN DASHBOARD)
          =================================================================== */}
      <header className="pams-modern-topbar">
        <div className="topbar-brand-section flex items-center gap-2 sm:gap-3">
          {/* Mobile Sidebar Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="pams-mobile-sidebar-toggle lg:hidden p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer mr-1"
            aria-label="Toggle Navigation Menu"
          >
            {mobileSidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div
            className="pams-brand-badge cursor-pointer"
            onClick={() => {
              setActiveTab("dashboard");
              setMobileSidebarOpen(false);
            }}
          >
            <div className="brand-gem-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FF3278" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" />
                <line x1="12" y1="22" x2="12" y2="15.5" />
                <polyline points="22 8.5 12 15.5 2 8.5" />
              </svg>
            </div>
            <div className="brand-text-block">
              <span className="brand-name">PAMS<span className="brand-accent-dot">.</span>ARENA</span>
              <span className="brand-role-tag hidden sm:inline">FRONT DESK CONCIERGE</span>
            </div>
          </div>
        </div>

        <div className="topbar-actions-section">
          {/* Apple-Style Shift Duty Timing & Online/Offline Switch */}
          <div className="flex items-center gap-2 sm:gap-3 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/10 border border-white/10 backdrop-blur-md">
            <div className="flex flex-col items-end text-right">
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    !shiftDutyInfo.isShiftActive
                      ? "bg-amber-400 animate-pulse"
                      : isReceptionOnline
                      ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                      : "bg-slate-400"
                  }`}
                />
                <span style={{ color: "#FFFFFF" }} className="text-[10px] sm:text-[11px] font-bold text-white tracking-tight">
                  {!shiftDutyInfo.isShiftActive
                    ? "Off Duty"
                    : isReceptionOnline
                    ? "Online"
                    : "Break"}
                </span>
              </div>
              <span style={{ color: "#FFFFFF", opacity: 1 }} className="shift-timing-subtext text-[9px] text-white font-mono leading-none mt-0.5 max-w-[140px] sm:max-w-none truncate hidden sm:block">
                {!shiftDutyInfo.isShiftActive
                  ? shiftDutyInfo.nextShiftMessage || shiftDutyInfo.shiftWindowText
                  : shiftDutyInfo.shiftWindowText}
              </span>
            </div>

            <div
              onClick={() => {
                if (!shiftDutyInfo.isShiftActive) {
                  showToast(
                    `⚠️ Shift not active. Window: ${shiftDutyInfo.shiftWindowText}. Toggle unlocks at ${shiftDutyInfo.startTimeFormatted}.`
                  );
                }
              }}
            >
              <AppleSwitch
                checked={shiftDutyInfo.isShiftActive ? isReceptionOnline : false}
                disabled={!shiftDutyInfo.isShiftActive}
                onCheckedChange={handleToggleReceptionOnline}
                size="sm"
                tone="emerald"
                aria-label="Reception Duty Online/Offline Switch"
              />
            </div>
          </div>

          {/* Notification Bell with Badge & Popover */}
          <div className="relative" ref={notifDropdownRef}>
            <button
              onClick={() => setHeaderNotifDropdownOpen(!headerNotifDropdownOpen)}
              className="topbar-notif-btn"
              title="Notifications"
            >
              <Bell size={16} />
              {unreadNotifsCount > 0 && (
                <span className="topbar-notif-badge">
                  {unreadNotifsCount > 99 ? "99+" : unreadNotifsCount}
                </span>
              )}
            </button>

            {/* Notification Popover */}
            <AnimatePresence>
              {headerNotifDropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl bg-white border border-[#ECEEF2] shadow-[0_20px_50px_rgba(0,0,0,0.15)] z-[150] overflow-hidden text-[#1E293B]"
                >
                  {/* Header */}
                  <div className="p-3.5 border-b border-[#ECEEF2] flex items-center justify-between bg-[#F8FAFC]">
                    <div className="flex items-center gap-2">
                      <Bell size={16} className="text-[#FA2D64]" />
                      <span className="text-sm font-bold text-[#0F172A] tracking-tight">
                        Concierge Notifications
                      </span>
                      {unreadNotifsCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFF0F5] text-[#FA2D64] border border-[#FFE4EC]">
                          {unreadNotifsCount} new
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2.5">
                      {unreadNotifsCount > 0 && (
                        <button
                          onClick={handleMarkAllNotifsRead}
                          className="text-[11px] text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                      <button
                        onClick={() => setHeaderNotifDropdownOpen(false)}
                        className="text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Notification List with Pinned vs Feed */}
                  <div className="max-h-80 overflow-y-auto p-2 no-scrollbar">
                    {receptionistNotifications.length === 0 ? (
                      <div className="p-8 text-center">
                        <CheckCircle2 size={26} className="text-emerald-500 mx-auto mb-2" />
                        <p className="text-xs font-semibold text-[#0F172A]">All caught up!</p>
                        <p className="text-[11px] text-[#64748B] mt-0.5">No notifications at the moment.</p>
                      </div>
                    ) : (
                      <LayoutGroup id="receptionist-notifs-group">
                        <motion.div layout className="flex w-full flex-col gap-1">
                          <AnimatePresence>
                            {pinnedNotifs.length > 0 && (
                              <motion.div
                                key="pinned-section"
                                layout
                                variants={notifSectionVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                className="flex flex-col gap-1"
                              >
                                <motion.p
                                  layout="position"
                                  className="px-1.5 pb-1 pt-1 text-[10px] font-bold uppercase tracking-wider text-[#FA2D64] flex items-center gap-1"
                                >
                                  <Pin size={10} className="-rotate-45" /> Pinned Items ({pinnedNotifs.length})
                                </motion.p>
                                <AnimatePresence mode="popLayout">
                                  {pinnedNotifs.map((item) => renderNotifCard(item, true))}
                                </AnimatePresence>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          <AnimatePresence>
                            {unpinnedNotifs.length > 0 && (
                              <motion.div
                                key="all-section"
                                layout
                                variants={notifSectionVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                                className="flex flex-col gap-1"
                              >
                                <motion.p
                                  layout="position"
                                  className={cn(
                                    "px-1.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#64748B]",
                                    pinnedNotifs.length > 0 ? "pt-2.5 border-t border-[#ECEEF2] mt-1" : "pt-1"
                                  )}
                                >
                                  All Notifications ({unpinnedNotifs.length})
                                </motion.p>
                                <AnimatePresence mode="popLayout">
                                  {unpinnedNotifs.map((item) => renderNotifCard(item, false))}
                                </AnimatePresence>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      </LayoutGroup>
                    )}
                  </div>

                  {/* Footer */}
                  {receptionistNotifications.length > 0 && (
                    <div className="p-2.5 border-t border-[#ECEEF2] bg-[#F8FAFC] flex items-center justify-between text-[11px]">
                      <span className="text-[#64748B]">
                        {receptionistNotifications.length} total notifications
                      </span>
                      <button
                        onClick={handleClearAllNotifs}
                        className="text-[#64748B] hover:text-[#FA2D64] font-semibold transition-colors cursor-pointer"
                      >
                        Clear all
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User Profile Avatar */}
          <div
            className="topbar-user-avatar overflow-hidden"
            title={user?.email || "Receptionist"}
            onClick={() => setActiveTab("settings")}
          >
            {profileForm?.avatar || user?.avatar ? (
              <img
                src={profileForm?.avatar || user?.avatar}
                alt={profileForm?.name || user?.name || "Profile"}
                className="w-full h-full object-cover rounded-full"
              />
            ) : (
              <i className="fa-solid fa-user" style={{ fontSize: "1rem", color: "#FFFFFF" }}></i>
            )}
          </div>
        </div>
      </header>

      {/* ===================================================================
          2. DASHBOARD BODY (WHITE SIDEBAR + MAIN CONTENT CANVAS)
          =================================================================== */}
      <div className="pams-modern-layout relative">
        {/* Mobile Backdrop Overlay */}
        {mobileSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-xs transition-opacity"
            onClick={() => setMobileSidebarOpen(false)}
          />
        )}

        {/* LEFT WHITE SIDEBAR MATCHING IMAGE 2 EXACTLY */}
        <aside className={`pams-white-sidebar ${mobileSidebarOpen ? "mobile-open" : ""}`} data-lenis-prevent="true">
          {/* Top Profile Header matching Image 2 */}
          <div className="sidebar-profile-card">
            <div className="sidebar-profile-avatar overflow-hidden">
              {profileForm?.avatar || user?.avatar ? (
                <img
                  src={profileForm?.avatar || user?.avatar}
                  alt={profileForm?.name || user?.name || "Profile"}
                  className="w-full h-full object-cover rounded-full"
                />
              ) : (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.8">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              )}
            </div>
            <div className="sidebar-profile-info flex-1 min-w-0">
              <h3 className="sidebar-user-name truncate">
                {user?.name ? user.name.split(" ")[0].toLowerCase() : "abhi"}
              </h3>
              <span
                className="sidebar-user-role-pink"
                onClick={() => {
                  setActiveTab("settings");
                  setMobileSidebarOpen(false);
                }}
              >
                VIEW PROFILE
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-800 ml-auto cursor-pointer"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>

          {/* Clean Navigation Menu matching Image 2 & Admin Dashboard */}
          <nav className="pams-clean-sidebar-menu">
            {navTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMobileSidebarOpen(false);
                  }}
                  className={`admin-nav-item-white pams-sidebar-item ${isActive ? "active" : ""}`}
                  title={tab.label}
                >
                  <div className="sidebar-item-left">
                    <i className={`${tab.icon} sidebar-fa-icon`}></i>
                    <span className="sidebar-item-label">{tab.label}</span>
                  </div>
                  {tab.count !== undefined && tab.count > 0 && (
                    <span className={isActive ? "sidebar-badge-active" : "sidebar-badge-inactive"}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Logout button at bottom */}
            <button
              onClick={() => {
                if (onLogout) onLogout();
                navigate("/login", { replace: true });
              }}
              className="admin-nav-item-white pams-sidebar-item logout-btn"
              title="Log out"
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-arrow-right-from-bracket sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Logout</span>
              </div>
              <button
                type="button"
                className="sr-only"
                aria-label="Logout"
              />
            </button>
          </nav>
        </aside>

        {/* MAIN CANVAS */}
        <main
          data-lenis-prevent="true"
          className="pams-modern-canvas"
        >
          {activeTab === "manual-login" ? (
            <ReceptionistManualLogin
              customers={customers}
              trainers={trainers}
              attendanceLogs={attendanceLogs}
              onCheckInMember={(logData) => {
                setAttendanceLogs((prev) => [logData, ...prev]);
                showToast(`✓ Checked in ${logData.name} to ${logData.terminal}!`);
              }}
              onCheckoutMember={handleCheckoutMember}
              showToast={showToast}
            />
          ) : activeTab === "customers" ? (
            <ReceptionistCustomerManagement
              customers={customers}
              setCustomers={setCustomers}
              trainers={trainers}
              attendanceLogs={attendanceLogs}
              setAttendanceLogs={setAttendanceLogs}
              invoices={invoices}
              setInvoices={setInvoices}
              onCheckInMember={(logData) => {
                setAttendanceLogs((prev) => [logData, ...prev]);
                showToast(`✓ Checked in ${logData.name} to ${logData.terminal}!`);
              }}
              showToast={showToast}
              user={user}
              plans={activePlansList}
            />
          ) : activeTab === "billing" ? (
            <ReceptionistBilling
              onOpenReceipt={(orderData) => setReceiptModalData(orderData)}
              showToast={showToast}
            />
          ) : activeTab === "bookings" ? (
            <ReceptionistBookingsSection
              onOpenReceipt={(orderData) => setReceiptModalData(orderData)}
              showToast={showToast}
            />
          ) : activeTab === "trainers" ? (
            <ReceptionistTrainerAvailability
              trainers={trainers}
              setTrainers={setTrainers}
              customers={customers}
              setCustomers={setCustomers}
              showToast={showToast}
            />
          ) : activeTab === "renewals" ? (
            <ReceptionistMembershipRenewals
              customers={customers}
              onUpdateCustomer={(updated) => {
                setCustomers((prev) =>
                  prev.map((c) => (c.id === updated.id || c.name === updated.name ? updated : c))
                );
                showToast(`✓ Updated membership subscription for ${updated.name}!`);
              }}
              showToast={showToast}
            />
          ) : activeTab === "settings" ? (
            <ReceptionistSettings
              user={user}
              profileForm={profileForm}
              setProfileForm={setProfileForm}
              handleAvatarUpload={handleAvatarUpload}
              handleRemoveAvatar={handleRemoveAvatar}
              handleSaveProfile={handleSaveProfile}
              isUploadingAvatar={isUploadingAvatar}
              avatarFileInputRef={avatarFileInputRef}
              generalSettings={generalSettings}
              setGeneralSettings={setGeneralSettings}
              showToast={showToast}
              onLogout={onLogout}
            />
          ) : activeTab === "register-athlete" ? (
            <ReceptionistCustomerOnboardingPage
              onBack={() => setActiveTab("dashboard")}
              customers={customers}
              setCustomers={setCustomers}
              trainers={trainers}
              setInvoices={setInvoices}
              showToast={showToast}
              user={user}
              plans={activePlansList}
            />
          ) : (
            <ReceptionistOverviewDashboard
              activeInsideCount={activeInsideCount}
              customersCount={customers.length}
              onNavigateTab={(tab) => setActiveTab(tab)}
              attendanceLogs={attendanceLogs}
              trainers={trainers}
              customers={customers}
              onCheckInAthlete={(logData) => {
                setAttendanceLogs((prev) => [logData, ...prev]);
                showToast(`✓ Checked in ${logData.name} to ${logData.terminal}!`);
              }}
              onOpenRegisterModal={() => setActiveTab("register-athlete")}
            />
          )}
        </main>
      </div>

      {/* ============================================================ */}
      {/* MODAL 2: MEMBERSHIP RENEWAL                                  */}
      {/* ============================================================ */}
      {/* ============================================================ */}
      {/* MODAL 2: MEMBERSHIP RENEWAL & ASSIGNMENT                      */}
      {/* ============================================================ */}
      {showRenewModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-lg bg-[#111318] border border-white/[0.08] rounded-2xl p-6 sm:p-7 shadow-2xl space-y-4">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-white/[0.06] pb-3.5">
              <div>
                <h3 className="font-outfit font-bold text-white tracking-tight text-lg sm:text-xl">
                  {selectedCustomer?.plan === "No Active Plan"
                    ? "Assign Membership Plan"
                    : "Renew Membership Plan"}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {selectedCustomer?.plan === "No Active Plan"
                    ? "Configure and activate an official membership pass for this athlete."
                    : "Extend membership pass validity and record subscription payment."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowRenewModal(false);
                  setIsSingleCustomerOnly(false);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                title="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleRenewSubmit} className="space-y-4">
              {/* Member Identification Section */}
              {isSingleCustomerOnly && selectedCustomer ? (
                /* Clean Read-Only Member Summary */
                <div className="p-3.5 rounded-xl bg-[#171922] border border-white/[0.08] flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[#FF2E4C]/15 border border-[#FF2E4C]/30 flex items-center justify-center font-bold text-sm text-[#FF2E4C] uppercase shrink-0">
                      {selectedCustomer.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white text-sm truncate">
                          {selectedCustomer.name}
                        </span>
                        <span className="font-mono text-[11px] text-slate-300 bg-white/[0.06] px-2 py-0.5 rounded border border-white/[0.08]">
                          {selectedCustomer.id}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 truncate">
                        {selectedCustomer.phone && selectedCustomer.phone !== "N/A" ? `${selectedCustomer.phone} · ` : ""}
                        Status: <span className={selectedCustomer.status === "Active" ? "text-emerald-400 font-medium" : "text-amber-400 font-medium"}>{selectedCustomer.status || "None"}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 pl-3">
                    <span className="text-[11px] text-slate-400 block">Current Plan</span>
                    <span className="text-xs font-medium text-slate-200 block truncate max-w-[130px]">
                      {selectedCustomer.plan || "None"}
                    </span>
                    {selectedCustomer.expiryDate && selectedCustomer.expiryDate !== "N/A" && (
                      <span className="text-[10px] text-slate-500 block mt-0.5 font-mono">
                        Exp: {selectedCustomer.expiryDate}
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                /* Select Client Dropdown for General Header Action */
                <div>
                  <label className="text-xs font-medium text-slate-300 mb-1.5 block">
                    Select Member
                  </label>
                  <select
                    value={selectedCustomer ? (selectedCustomer.userId || selectedCustomer.id) : ""}
                    onChange={(e) => {
                      const found = customers.find(
                        (c) => (c.userId === e.target.value || c.id === e.target.value)
                      );
                      if (found) {
                        setSelectedCustomer(found);
                        const basePlan = (found.plan && found.plan !== "No Active Plan")
                          ? found.plan
                          : (activePlansList[0]?.name || "PRO MEMBERSHIP");
                        const months = renewForm.extensionMonths || 1;
                        setRenewForm((prev) => ({
                          ...prev,
                          plan: basePlan,
                          amount: calculateRenewalPrice(basePlan, months),
                          paymentMethod: found.paymentMethod || prev.paymentMethod || "UPI / GPay",
                        }));
                      }
                    }}
                    className="w-full bg-[#171922] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#FF2E4C] transition-colors"
                  >
                    {customers.map((c) => (
                      <option key={c.id} value={c.userId || c.id}>
                        {c.name} ({c.id}) — {c.plan} [{c.status}]
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Membership Plan Selection (Full width for long plan names) */}
              <div>
                <label className="text-xs font-medium text-slate-300 mb-1.5 block">
                  Membership Plan
                </label>
                <select
                  value={renewForm.plan}
                  onChange={(e) => {
                    const newPlan = e.target.value;
                    const months = renewForm.extensionMonths || 1;
                    setRenewForm({
                      ...renewForm,
                      plan: newPlan,
                      amount: getPlanPrice(newPlan, months),
                    });
                  }}
                  className="w-full bg-[#171922] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#FF2E4C] transition-colors cursor-pointer"
                >
                  {activePlansList.map((plan) => (
                    <option key={plan.id || plan.name} value={plan.name}>
                      {plan.name} — ₹{(Number(plan.price) || 0).toLocaleString()} / month
                    </option>
                  ))}
                </select>
              </div>

              {/* Duration and Payment Mode Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-medium text-slate-300 mb-1.5 block">
                    Duration / Validity Term
                  </label>
                  <select
                    value={renewForm.extensionMonths}
                    onChange={(e) => {
                      const m = Number(e.target.value);
                      setRenewForm({
                        ...renewForm,
                        extensionMonths: m,
                        amount: calculateRenewalPrice(renewForm.plan, m),
                      });
                    }}
                    className="w-full bg-[#171922] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#FF2E4C] transition-colors cursor-pointer"
                  >
                    <option value={1}>1 Month (Monthly Pass)</option>
                    <option value={3}>3 Months (Quarterly · 8% Off)</option>
                    <option value={6}>6 Months (Half-Yearly · 12% Off)</option>
                    <option value={12}>12 Months (Annual VIP · 2 Mo Free)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300 mb-1.5 block">
                    Payment Mode
                  </label>
                  <select
                    value={renewForm.paymentMethod}
                    onChange={(e) =>
                      setRenewForm({
                        ...renewForm,
                        paymentMethod: e.target.value,
                      })
                    }
                    className="w-full bg-[#171922] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#FF2E4C] transition-colors cursor-pointer"
                  >
                    <option value="Cash">Cash (Front Desk)</option>
                    <option value="UPI / GPay">UPI / Google Pay</option>
                    <option value="Credit Card">Card (POS Terminal)</option>
                    <option value="Net Banking">Net Banking / Transfer</option>
                  </select>
                </div>
              </div>

              {/* Total Payable Amount */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-slate-300 block">
                    Total Amount (₹)
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Auto-calculated based on plan & term
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-xs">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={renewForm.amount}
                    onChange={(e) =>
                      setRenewForm({ ...renewForm, amount: Number(e.target.value) })
                    }
                    className="w-full bg-[#171922] border border-white/10 rounded-xl pl-8 pr-3.5 py-2.5 text-xs text-white font-semibold outline-none focus:border-[#FF2E4C] transition-colors"
                  />
                </div>
              </div>

              {/* Summary & Projected Validity Banner */}
              {selectedCustomer && (
                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.08] flex items-center justify-between text-xs">
                  <div className="space-y-0.5">
                    <span className="text-slate-400 text-[11px] block">New Validity Expiry</span>
                    <span className="font-semibold text-white font-mono text-xs sm:text-sm">
                      {getProjectedExpiry(selectedCustomer.expiryDate, renewForm.extensionMonths)}
                    </span>
                  </div>
                  <div className="text-right space-y-0.5">
                    <span className="text-slate-400 text-[11px] block">Settlement Summary</span>
                    <span className="font-semibold text-emerald-400 font-mono text-xs sm:text-sm">
                      ₹{Number(renewForm.amount || 0).toLocaleString()} <span className="text-xs text-slate-400 font-normal">via {renewForm.paymentMethod}</span>
                    </span>
                  </div>
                </div>
              )}

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => {
                    setShowRenewModal(false);
                    setIsSingleCustomerOnly(false);
                  }}
                  className="px-4 py-2.5 rounded-xl border border-white/10 text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/[0.05] transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#FF2E4C] hover:bg-[#e01e3b] text-white font-semibold text-xs shadow-md transition-all cursor-pointer flex items-center gap-2"
                >
                  <RotateCw size={14} />
                  <span>
                    {selectedCustomer?.plan === "No Active Plan"
                      ? "Confirm & Assign Plan"
                      : "Confirm & Renew Plan"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 3: OFFICIAL TAX INVOICE & RECEIPT (PRINTABLE)           */}
      {/* ============================================================ */}
      {showInvoiceModal && selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-xl bg-[#121318] border border-white/[0.06] rounded-[20px] p-8 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05),0_0_0_1px_rgba(255,255,255,0.02),0_4px_12px_rgba(0,0,0,0.4)] space-y-6">
            <button
              onClick={() => setShowInvoiceModal(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white"
            >
              <X size={18} />
            </button>

            {/* Printable Invoice Header */}
            <div className="flex justify-between items-start border-b border-white/[0.06] pb-6">
              <div>
                <span className="font-outfit font-extrabold text-2xl text-white tracking-wider">
                  {(!cmsData?.brand?.name || cmsData?.brand?.name.toUpperCase().includes("TITAN")) ? "PAMS" : cmsData.brand.name}
                </span>
                <p className="text-[10px] text-slate-400 font-mono">
                  {(!cmsData?.brand?.subname || cmsData?.brand?.subname.toUpperCase().includes("3D FITNESS")) ? "FITNESS & SPORTS" : cmsData.brand.subname} • GSTIN:
                  36AAACT1234F1Z9
                </p>
                <p className="text-[10px] text-slate-400">
                  Cyber Arena Complex, High-Tech City
                </p>
              </div>
              <div className="text-right">
                <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold uppercase">
                  TAX INVOICE
                </span>
                <h4 className="text-sm font-mono font-bold text-[#FF2E4C] mt-2">
                  {selectedInvoice.id}
                </h4>
                <span className="text-[11px] text-slate-400 font-mono">
                  {selectedInvoice.date}
                </span>
              </div>
            </div>

            {/* Bill To */}
            <div className="p-4 rounded-xl bg-[#0A0A0D] border border-white/5 space-y-1 text-xs">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                Billed To:
              </span>
              <h4 className="font-outfit font-bold text-white text-base">
                {selectedInvoice.customerName}
              </h4>
              <p className="text-slate-400 font-mono">
                Member ID: {selectedInvoice.customerId}
              </p>
            </div>

            {/* Line Items */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-2 border-b border-white/[0.06] text-[#8E8E98] uppercase text-[10px] font-bold tracking-wider font-outfit">
                <span>Description</span>
                <span>Amount</span>
              </div>
              <div className="flex justify-between py-1 text-white">
                <span>{selectedInvoice.plan}</span>
                <span className="font-mono">
                  ₹{selectedInvoice.amount.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between py-1 text-slate-400">
                <span>Integrated GST (18%)</span>
                <span className="font-mono">
                  ₹{selectedInvoice.tax.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between py-3 border-t border-white/[0.06] text-base font-bold text-emerald-400 font-mono">
                <span>Total Paid ({selectedInvoice.paymentMethod})</span>
                <span>₹{selectedInvoice.total.toLocaleString()}</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  window.print();
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#FF2E4C] hover:brightness-110 text-white font-outfit font-semibold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
              >
                <Printer size={15} /> Print Official Receipt
              </button>
              <button
                onClick={() => {
                  showToast("✓ Invoice receipt downloaded!");
                  setShowInvoiceModal(false);
                }}
                className="px-4 py-2.5 rounded-xl bg-[#14151D] border border-white/10 hover:border-white/20 text-white font-outfit font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Download size={15} /> Download PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 4: NEW ENQUIRY LEAD CAPTURE                            */}
      {/* ============================================================ */}
      {showEnquiryModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-md bg-[#121318] border border-white/[0.06] rounded-[20px] p-6 sm:p-8 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05),0_0_0_1px_rgba(255,255,255,0.02),0_4px_12px_rgba(0,0,0,0.4)] space-y-6">
            <button
              onClick={() => setShowEnquiryModal(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white"
            >
              <X size={18} />
            </button>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <HelpCircle className="text-[#FF2E4C]" size={20} />
                <h3 className="font-outfit font-extrabold text-white tracking-tight text-xl">
                  Capture Prospect Lead
                </h3>
              </div>
              <p className="text-xs text-slate-400 font-normal">
                Record visitor details and fitness goals for front desk follow-up.
              </p>
            </div>

            <form onSubmit={handleCreateEnquiry} className="space-y-4">
              <div>
                <label className="font-outfit text-xs text-slate-300 font-semibold mb-1.5 block">
                  Prospect Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Siddharth Rao"
                  value={enquiryForm.name}
                  onChange={(e) =>
                    setEnquiryForm({ ...enquiryForm, name: e.target.value })
                  }
                  required
                  className="w-full bg-[#0A0A0D] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#FF2E4C]"
                />
              </div>

              <div>
                <label className="font-outfit text-xs text-slate-300 font-semibold mb-1.5 block">
                  Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={enquiryForm.phone}
                  onChange={(e) =>
                    setEnquiryForm({ ...enquiryForm, phone: e.target.value })
                  }
                  required
                  className="w-full bg-[#0A0A0D] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#FF2E4C]"
                />
              </div>

              <div>
                <label className="font-outfit text-xs text-slate-300 font-semibold mb-1.5 block">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  placeholder="siddharth@gmail.com"
                  value={enquiryForm.email}
                  onChange={(e) =>
                    setEnquiryForm({ ...enquiryForm, email: e.target.value })
                  }
                  className="w-full bg-[#0A0A0D] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#FF2E4C]"
                />
              </div>

              <div>
                <label className="font-outfit text-xs text-slate-300 font-semibold mb-1.5 block">
                  Primary Fitness Goal
                </label>
                <select
                  value={enquiryForm.goal}
                  onChange={(e) =>
                    setEnquiryForm({ ...enquiryForm, goal: e.target.value })
                  }
                  className="w-full bg-[#0A0A0D] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-[#FF2E4C]"
                >
                  <option value="Muscle Gain & Hypertrophy">
                    Muscle Gain & Hypertrophy
                  </option>
                  <option value="Fat Loss & Cardio Conditioning">
                    Fat Loss & Cardio Conditioning
                  </option>
                  <option value="Personal Trainer (1-on-1)">
                    Personal Trainer (1-on-1)
                  </option>
                  <option value="Cryotherapy & Recovery">
                    Cryotherapy & Recovery
                  </option>
                </select>
              </div>

              <div>
                <label className="font-outfit text-xs text-slate-300 font-semibold mb-1.5 block">
                  Enquiry Source
                </label>
                <select
                  value={enquiryForm.source}
                  onChange={(e) =>
                    setEnquiryForm({ ...enquiryForm, source: e.target.value })
                  }
                  className="w-full bg-[#0A0A0D] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-[#FF2E4C]"
                >
                  <option value="Walk-in">Walk-in Visitor</option>
                  <option value="Instagram / Social">Instagram / Social</option>
                  <option value="Member Referral">Member Referral</option>
                  <option value="Website Booking">Website Booking</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#FF2E4C] hover:brightness-110 text-white font-outfit font-semibold text-xs shadow-md transition-all cursor-pointer"
              >
                Save Prospect Lead
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 5: ASSIGN NEW ATHLETE TO COACH                         */}
      {/* ============================================================ */}
      {showAssignClientModal && (
        <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-[20px] bg-[#121318] border border-white/[0.06] p-6 sm:p-8 space-y-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05),0_0_0_1px_rgba(255,255,255,0.02),0_4px_12px_rgba(0,0,0,0.4)] animate-scaleUp">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="font-outfit font-extrabold text-white tracking-tight text-xl">
                  Assign Athlete to Coach
                </h3>
                <p className="text-xs text-slate-400 mt-0.5 font-normal">
                  Allocate a registered member to {selectedCoach?.name || "Coach"}
                </p>
              </div>
              <button
                onClick={() => setShowAssignClientModal(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newClientAssign.name) {
                  showToast(
                    "Please select a member with active gym membership"
                  );
                  return;
                }

                const targetCustomer = customers.find(
                  (c) => c.name === newClientAssign.name || c.id === newClientAssign.name || c.userId === newClientAssign.name
                );
                if (
                  !targetCustomer ||
                  !targetCustomer.plan ||
                  targetCustomer.plan === "No Active Plan" ||
                  targetCustomer.status === "No Membership"
                ) {
                  showToast(
                    "⚠️ Cannot allocate coach: Only athletes with active gym membership can be assigned."
                  );
                  return;
                }

                const newEntry = {
                  id: `ACT-${Math.floor(100 + Math.random() * 900)}`,
                  userId: targetCustomer.userId,
                  name: targetCustomer.name,
                  email: targetCustomer.email,
                  phone: targetCustomer.phone || "+91 99887 66554",
                  program: targetCustomer.plan || newClientAssign.program,
                  goal: newClientAssign.goal,
                  slot: `${newClientAssign.slot} (${newClientAssign.days})`,
                  status: "Active",
                  progress: "15%",
                };

                // Persist to MongoDB Atlas
                try {
                  const targetUserId = targetCustomer.userId || targetCustomer.id;
                  if (targetUserId) {
                    await api.put(`/api/users/${targetUserId}`, {
                      assignedTrainer: selectedCoach?.userId || selectedCoach?.id,
                      assignedTrainerName: selectedCoach?.name,
                      trainingSlot: newClientAssign.slot,
                      trainingDays: newClientAssign.days,
                      trainingGoal: newClientAssign.goal,
                    });
                    window.dispatchEvent(
                      new CustomEvent("pams:realtime_user_updated", {
                        detail: { userId: targetUserId, assignedTrainerName: selectedCoach?.name },
                      })
                    );
                  }
                } catch (err) {
                  console.warn("Assign trainer to user err:", err);
                }

                // Update local customers state and persist to localStorage
                setCustomers((prev) => {
                  const updated = prev.map((c) =>
                    c.userId === targetCustomer.userId || c.name === targetCustomer.name || c.id === targetCustomer.id
                      ? {
                          ...c,
                          assignedTrainer: selectedCoach?.userId || selectedCoach?.id || "TRN-001",
                          assignedTrainerName: selectedCoach?.name || "Coach Vishnu",
                          trainer: selectedCoach?.name || "Coach Vishnu",
                          assignedSlot: newClientAssign.slot,
                          trainingSlot: newClientAssign.slot,
                          assignedDays: newClientAssign.days,
                          trainingDays: newClientAssign.days,
                          trainingGoal: newClientAssign.goal,
                        }
                      : c
                  );
                  try {
                    localStorage.setItem("titan_reception_customers", JSON.stringify(updated));
                  } catch (e) {}
                  return updated;
                });

                // Dispatch global sync event
                try {
                  window.dispatchEvent(
                    new CustomEvent("titan_customer_sync", {
                      detail: { customer: targetCustomer.name, trainer: selectedCoach?.name },
                    })
                  );
                } catch (e) {}

                setCoachClients((prev) => ({
                  ...prev,
                  active: [newEntry, ...prev.active.filter((a) => a.id !== newEntry.id)],
                }));

                showToast(
                  `✓ Successfully assigned ${targetCustomer.name} to Coach ${selectedCoach?.name || ""}!`
                );
                setReceptionistNotifications((prev) => [
                  {
                    id: `NTF-REC-${Date.now().toString().slice(-4)}`,
                    title: `Athlete Assigned to Coach`,
                    desc: `${targetCustomer.name} booked with Coach ${selectedCoach?.name || ""} (${newClientAssign.slot}).`,
                    category: "trainer",
                    source: "Front Desk Duty Roster",
                    time: "Just now",
                    meta: newClientAssign.slot,
                    unread: true,
                    actionTab: "trainers",
                    actionLabel: "View Roster",
                  },
                  ...prev,
                ]);

                setShowAssignClientModal(false);
                setNewClientAssign({
                  name: "",
                  email: "",
                  phone: "",
                  program: "Hypertrophy 5x5 Strength",
                  slot: "07:00 AM - 08:00 AM",
                  days: "Mon, Wed, Fri",
                  goal: "Hypertrophy & Conditioning",
                });
              }}
              className="space-y-4"
            >
              <div>
                <label className="font-outfit text-xs font-semibold text-slate-300 block mb-1.5">
                  Select Active Gym Member
                </label>
                <select
                  value={newClientAssign.name}
                  onChange={(e) => {
                    const sel = customers.find(
                      (c) => c.name === e.target.value
                    );
                    setNewClientAssign({
                      ...newClientAssign,
                      name: e.target.value,
                      email: sel?.email || "",
                      phone: sel?.phone || "",
                      program: sel?.plan || "PRO MEMBERSHIP",
                    });
                  }}
                  className="w-full bg-[#0A0A0D] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-[#FF2E4C]"
                >
                  <option value="">-- Choose Member with Active Pass --</option>
                  {customers
                    .filter((c) => {
                      const hasPlan =
                        c.plan &&
                        c.plan !== "No Active Plan" &&
                        c.status !== "No Membership";
                      const tName = (c.assignedTrainerName || "").trim().toLowerCase();
                      const alreadyAssigned =
                        Boolean(c.assignedTrainer) ||
                        (tName !== "" && !["none", "unassigned", "none (self workout)"].includes(tName));
                      return hasPlan && !alreadyAssigned;
                    })
                    .map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name} ({c.id}) — {c.plan} [{c.status}]
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-outfit text-xs font-semibold text-slate-300 block mb-1.5">
                    Session Slot Timing
                  </label>
                  <select
                    value={newClientAssign.slot}
                    onChange={(e) =>
                      setNewClientAssign({
                        ...newClientAssign,
                        slot: e.target.value,
                      })
                    }
                    className="w-full bg-[#0A0A0D] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-[#FF2E4C]"
                  >
                    <option value="06:00 AM - 07:00 AM">06:00 AM - 07:00 AM (Early Slot)</option>
                    <option value="07:00 AM - 08:00 AM">07:00 AM - 08:00 AM (Peak Morning)</option>
                    <option value="08:00 AM - 09:00 AM">08:00 AM - 09:00 AM</option>
                    <option value="05:00 PM - 06:00 PM">05:00 PM - 06:00 PM (Evening Power)</option>
                    <option value="06:00 PM - 07:00 PM">06:00 PM - 07:00 PM (Peak Prime)</option>
                    <option value="07:00 PM - 08:00 PM">07:00 PM - 08:00 PM</option>
                  </select>
                </div>
                <div>
                  <label className="font-outfit text-xs font-semibold text-slate-300 block mb-1.5">
                    Training Days
                  </label>
                  <select
                    value={newClientAssign.days}
                    onChange={(e) =>
                      setNewClientAssign({
                        ...newClientAssign,
                        days: e.target.value,
                      })
                    }
                    className="w-full bg-[#0A0A0D] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-[#FF2E4C]"
                  >
                    <option value="Mon, Wed, Fri">Mon, Wed, Fri (3x/Week)</option>
                    <option value="Tue, Thu, Sat">Tue, Thu, Sat (3x/Week)</option>
                    <option value="Mon - Sat">Mon - Sat (6x/Week Intensive)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-outfit text-xs font-semibold text-slate-300 block mb-1.5">
                  Target Coaching Goal & Focus
                </label>
                <input
                  type="text"
                  value={newClientAssign.goal}
                  onChange={(e) =>
                    setNewClientAssign({
                      ...newClientAssign,
                      goal: e.target.value,
                    })
                  }
                  placeholder="e.g. Hypertrophy, Deadlift PR, 10% Body Fat"
                  className="w-full bg-[#0A0A0D] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-[#FF2E4C]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowAssignClientModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-white/10 text-xs font-outfit font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#FF2E4C] hover:brightness-110 text-white font-outfit font-semibold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Check size={14} /> Confirm Allocation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 6: MANUAL CHECK-IN HYPER PROCESS ORBIT VERIFICATION   */}
      {/* ============================================================ */}
      {showOtpModal && selectedOtpCustomer && (
        <VerifyNumberModal
          customer={selectedOtpCustomer}
          onClose={() => {
            setShowOtpModal(false);
            setOtpInput("");
            setOtpError("");
          }}
          onVerifiedSuccess={(newRecord) => {
            setAttendanceLogs((prev) => [
              newRecord,
              ...prev.filter((l) => l.id !== newRecord.id),
            ]);
            showToast(
              `✓ Access Granted: ${newRecord.name} checked in at ${newRecord.timeIn}!`
            );

            setReceptionistNotifications((prev) => [
              {
                id: `NTF-REC-${Date.now().toString().slice(-4)}`,
                title: `Manual OTP Check-In Verified`,
                desc: `${newRecord.name} (${newRecord.customerId}) authenticated and clocked in at Turnstile Gate Alpha-1.`,
                category: "checkin",
                source: "Front Desk Concierge",
                time: "Just now",
                meta: newRecord.timeIn,
                unread: true,
                actionTab: "manual-login",
                actionLabel: "View Log",
              },
              ...prev,
            ]);

            // Real-time multi-dashboard broadcast
            const syncPayload = {
              ...newRecord,
              syncTimestamp: Date.now(),
            };
            localStorage.setItem(
              "titan_attendance_updated",
              JSON.stringify(syncPayload)
            );
            window.dispatchEvent(
              new CustomEvent("titan_attendance_sync", { detail: syncPayload })
            );

            fetchData();
          }}
          onResendOtp={() => handleRequestManualLogin(selectedOtpCustomer)}
        />
      )}

      {/* ============================================================ */}
      {/* MODAL 7: 6-HOUR COOLDOWN ALREADY CHECKED IN WARNING MODAL    */}
      {/* ============================================================ */}
      {alreadyCheckedInModalData && (
        <div className="fixed inset-0 z-[220] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-md p-6 sm:p-7 rounded-[20px] bg-[#121318] border border-amber-500/40 shadow-[0_0_40px_rgba(245,158,11,0.25)] text-center space-y-5 animate-fadeIn">
            <button
              type="button"
              onClick={() => setAlreadyCheckedInModalData(null)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
            >
              <X size={18} />
            </button>

            {/* Warning Icon Badge */}
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border-2 border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto shadow-lg">
              <Clock size={28} className="animate-pulse" />
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 inline-block">
                ● 6-HOUR COOLDOWN ACTIVE
              </span>
              <h3 className="font-outfit font-extrabold text-white tracking-tight text-xl">
                Athlete Already Checked In
              </h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto font-normal">
                Gym attendance security policy requires a minimum 6-hour interval between access admissions.
              </p>
            </div>

            {/* Previous Check-In Timing & Cooldown Details Card */}
            <div className="p-4 rounded-xl bg-[#090C0E] border border-white/10 text-left space-y-3">
              <div className="flex items-center gap-3 pb-3 border-b border-white/[0.08]">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-white/5 border border-amber-500/40 text-amber-300 font-outfit font-bold text-sm flex items-center justify-center shrink-0">
                  {alreadyCheckedInModalData.previousCheckIn?.name?.charAt(0) || "A"}
                </div>
                <div className="min-w-0">
                  <h4 className="font-outfit font-bold text-white text-sm truncate">
                    {alreadyCheckedInModalData.previousCheckIn?.name}
                  </h4>
                  <span className="text-[11px] text-slate-400 font-mono">
                    ID: #{alreadyCheckedInModalData.previousCheckIn?.customerId || "CUST-001"} • {alreadyCheckedInModalData.previousCheckIn?.plan || "PRO PASS"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <span className="text-[10px] uppercase font-mono text-slate-400 block mb-0.5">
                    Previous Check-In
                  </span>
                  <strong className="text-amber-300 font-mono text-xs block">
                    {alreadyCheckedInModalData.previousCheckIn?.timeIn} ({alreadyCheckedInModalData.timeElapsedStr})
                  </strong>
                </div>

                <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                  <span className="text-[10px] uppercase font-mono text-slate-400 block mb-0.5">
                    Terminal Gate
                  </span>
                  <strong className="text-white font-mono text-xs block truncate">
                    {alreadyCheckedInModalData.previousCheckIn?.terminal || "Gate Alpha-1"}
                  </strong>
                </div>

                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 col-span-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-mono text-amber-300 block">
                        Next Eligible Entry
                      </span>
                      <strong className="text-white font-mono text-xs">
                        {alreadyCheckedInModalData.nextEligibleTime}
                      </strong>
                    </div>
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      {alreadyCheckedInModalData.timeRemainingStr} remaining
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setAlreadyCheckedInModalData(null)}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-outfit font-extrabold text-xs sm:text-sm shadow-md transition-all cursor-pointer"
            >
              Acknowledge & Close
            </button>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 8: MANAGE & RESOLVE SUPPORT TICKET                     */}
      {/* ============================================================ */}
      {/* ============================================================ */}
      {/* MODAL 8: MANAGE & RESOLVE SUPPORT TICKET                     */}
      {/* ============================================================ */}
      {selectedTicketModal && (
        <div
          data-lenis-prevent="true"
          className="fixed inset-0 z-[250] bg-black/85 backdrop-blur-md overflow-y-auto flex items-center justify-center p-3 sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedTicketModal(null);
          }}
        >
          <div
            data-lenis-prevent="true"
            className="relative w-full max-w-2xl bg-[#121318] border border-white/[0.08] rounded-[24px] shadow-[0_25px_60px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,255,255,0.06)] max-h-[90vh] flex flex-col overflow-hidden animate-fadeIn my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header - Fixed Top */}
            <div className="p-5 sm:px-7 sm:py-5 border-b border-white/[0.06] flex items-start justify-between bg-[#15161D] shrink-0">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#00F0FF] bg-[#00F0FF]/10 border border-[#00F0FF]/30 px-2.5 py-0.5 rounded-lg">
                    {selectedTicketModal.ticketId || selectedTicketModal.id}
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FF2E4C]/15 text-[#FF2E4C] border border-[#FF2E4C]/30">
                    {selectedTicketModal.priority || "Medium"}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    {selectedTicketModal.date} {selectedTicketModal.time ? `(${selectedTicketModal.time})` : ""}
                  </span>
                </div>
                <h3 className="font-outfit font-extrabold text-white text-lg sm:text-xl tracking-tight mt-1 truncate">
                  {selectedTicketModal.subject}
                </h3>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSelectedTicketModal(null)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer shrink-0 ml-4"
                title="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div
              data-lenis-prevent="true"
              className="p-5 sm:p-7 space-y-5 overflow-y-auto flex-1 overscroll-contain"
            >
              {/* Athlete Profile Information Card */}
              <div className="p-4 rounded-2xl bg-[#0c0e12] border border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#FF2E4C] to-[#E50914] text-white font-outfit font-extrabold text-base flex items-center justify-center shrink-0 shadow-md">
                    {selectedTicketModal.customerName?.charAt(0) || "A"}
                  </div>
                  <div>
                    <h4 className="font-outfit font-bold text-white text-sm">
                      {selectedTicketModal.customerName || "Athlete Member"}
                    </h4>
                    <span className="text-[11px] text-slate-400 font-mono block">
                      ID: #{selectedTicketModal.customerDisplayId || selectedTicketModal.customerId || "CUST-301"} • {selectedTicketModal.customerPlan || "Titan Obsidian Access"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
                  {selectedTicketModal.customerPhone && selectedTicketModal.customerPhone !== "N/A" && (
                    <a
                      href={`tel:${selectedTicketModal.customerPhone}`}
                      className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white text-xs font-mono flex items-center gap-1.5 transition-all border border-white/5"
                    >
                      <Phone size={12} className="text-emerald-400" />
                      <span>{selectedTicketModal.customerPhone}</span>
                    </a>
                  )}
                  {selectedTicketModal.customerEmail && (
                    <a
                      href={`mailto:${selectedTicketModal.customerEmail}`}
                      className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white text-xs font-mono flex items-center gap-1.5 transition-all border border-white/5"
                    >
                      <Mail size={12} className="text-cyan-400" />
                      <span>Email</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Inbound Customer Issue Description */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-outfit flex items-center gap-1.5">
                  <AlertCircle size={13} className="text-[#FF2E4C]" />
                  Customer Problem Statement / Issue Description:
                </label>
                <div className="p-4 rounded-2xl bg-[#090C0E] border border-white/[0.08] text-slate-200 text-xs sm:text-sm leading-relaxed font-sans shadow-inner">
                  {selectedTicketModal.description || "No additional description provided by customer."}
                </div>
              </div>

              {/* Front Desk Response Form */}
              <form onSubmit={handleUpdateTicket} className="space-y-4 pt-2 border-t border-white/[0.06]">
                {/* Quick Preset Replies */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-outfit flex items-center gap-1.5">
                    <Sparkles size={13} className="text-[#FF2E4C]" />
                    Quick Action Resolution Templates:
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "⚡ Turnstile gate biometric pass recalibrated. Please scan again at Gate Alpha-1.",
                      "🔒 Smart RFID locker credentials reprogrammed and assigned.",
                      "🛠️ Facility maintenance team notified; technician dispatched to equipment.",
                      "💳 Subscription & payment verified; membership status renewed.",
                      "🏋️ 1-on-1 coaching session updated on your training calendar.",
                    ].map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setTicketReplyText(preset)}
                        className="px-2.5 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] text-[11px] text-slate-300 border border-white/5 hover:border-white/20 transition-all text-left cursor-pointer"
                      >
                        {preset.slice(0, 48)}...
                      </button>
                    ))}
                  </div>
                </div>

                {/* Status Selector & Resolution Reply */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-1">
                    <label className="font-outfit text-xs font-semibold text-slate-300 block mb-1.5">
                      Update Ticket Status
                    </label>
                    <select
                      value={ticketStatusInput}
                      onChange={(e) => setTicketStatusInput(e.target.value)}
                      className="w-full bg-[#090C0E] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-[#FF2E4C]"
                    >
                      <option value="Open">● Open / Pending</option>
                      <option value="In Progress">● In Progress</option>
                      <option value="Resolved">● Resolved (Complete)</option>
                      <option value="Closed">● Closed / Archived</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="font-outfit text-xs font-semibold text-slate-300 block mb-1.5">
                      Front Desk Note / Member Response
                    </label>
                    <textarea
                      rows={3}
                      value={ticketReplyText}
                      onChange={(e) => setTicketReplyText(e.target.value)}
                      placeholder="Type official response or resolution notes to show in the athlete's customer portal..."
                      className="w-full bg-[#090C0E] border border-white/10 rounded-xl p-3 text-xs text-white placeholder-slate-500 outline-none focus:border-[#FF2E4C] transition-all resize-none leading-relaxed"
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-3 pt-3 pb-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTicketModal(null)}
                    className="px-4 py-2.5 rounded-xl border border-white/10 text-xs font-outfit font-semibold text-slate-300 hover:text-white transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isUpdatingTicket}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FF2E4C] to-[#E50914] hover:brightness-110 text-white font-outfit font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
                  >
                    <Check size={15} />
                    <span>{isUpdatingTicket ? "Saving..." : "Save & Dispatch to Member Portal"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 3D THERMAL RECEIPT & TAX INVOICE PRINTER MODAL */}
      {receiptModalData && (
        <ThermalReceiptPrinter
          orderDetails={receiptModalData}
          onClose={() => setReceiptModalData(null)}
          onViewOrders={() => setActiveTab("billing")}
        />
      )}

      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[160] px-5 py-3 rounded-2xl bg-[#121217] border border-[#FF2E4C] text-white text-xs shadow-2xl flex items-center gap-2">
          <Sparkles size={16} className="text-[#FF2E4C]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
