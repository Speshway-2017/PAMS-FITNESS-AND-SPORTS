import '../../../../../pages/SuperAdminDashboard.css';
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  motion,
  AnimatePresence,
  LayoutGroup,
} from "framer-motion";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Dumbbell,
  UserCog,
  CreditCard,
  CalendarCheck,
  TrendingUp,
  Bell,
  HelpCircle,
  Settings,
  Shield,
  ShieldCheck,
  LogOut,
  Search,
  Plus,
  Edit,
  Trash2,
  Download,
  Send,
  CheckCircle,
  Clock,
  Activity,
  Sparkles,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  Filter,
  DollarSign,
  UserPlus,
  FileText,
  Lock,
  Key,
  Smartphone,
  Check,
  RefreshCw,
  Globe,
  Save,
  RotateCcw,
  Eye,
  Layers,
  Sliders,
  Image,
  Type,
  UploadCloud,
  Camera,
  CheckCircle2,
  Heart,
  Flame,
  MoreVertical,
  MoreHorizontal,
  Droplets,
  ArrowLeft,
  Calendar,
  History,
  Award,
  User,
  Mail,
  Phone,
  MapPin,
  Printer,
  Zap,
  CheckCheck,
  ExternalLink,
  ArrowRight,
  ArrowUpRight,
  Pin,
  Star,
  Receipt,
  BarChart2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import DisciplineServiceManager from "@/components/DisciplineServiceManager";
import yogaMeditationImg from "@/assets/yoga_meditation.jpg";
import zumbaDanceImg from "@/assets/zumba_dance_party.jpg";
import strengthTrainingImg from "@/assets/group_class_strength.jpg";
import authHeroGymImg from "@/assets/auth_hero_gym.jpg";
import AddStaffPage from "./AddStaffPage";
import ThermalReceiptPrinter from "@/modules/fitness/gym/dashboards/shared/ThermalReceiptPrinter";
import Interactive3DAnalytics from "./Interactive3DAnalytics";
import AdminNotificationsHub from "./AdminNotificationsHub";
import GymBentoCommandCenter from "@/components/magicui/GymBentoCommandCenter";
import AthleteMemberProfilePage from "@/components/AthleteMemberProfilePage";
import { useLandingPageCMS, defaultLandingData } from "@/context/LandingPageCMSContext";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { compressImageFile } from "@/utils/imageCompressor";
import {
  checkShiftDutyStatus,
  getTodayStaffDutyRecord,
  startStaffDutySession,
  endStaffDutySession,
  calculateDutyHours,
} from "@/utils/shiftTiming";
import "./AdminDashboard.css";
import {
  fetchAdminServices,
  createAdminService,
  updateAdminService,
  deleteAdminService,
} from "@/services/api";
import { ServiceIcon } from "@/pages/SuperAdminDashboard";

const GYM_EMBLEMS = [
  { id: 'zumba', label: 'Zumba & Dance Studio' },
  { id: 'cardio', label: 'Cardio & HIIT Zone' },
  { id: 'crossfit', label: 'CrossFit & Functional Arena' },
  { id: 'yoga', label: 'Yoga Sanctuary' },
];

const GYM_PRESETS = {
  zumba: {
    name: 'Zumba Fitness Studio',
    tagline: 'High-Energy Latin Cardio, Dance Workouts & Toning',
    timings: '07:00 AM – 09:00 PM',
    capacity: 35,
    dayPassPrice: 349,
    monthlyPrice: 2199,
  },
  cardio: {
    name: 'Cardio & HIIT Zone',
    tagline: 'Treadmill Sprints, Rowers, Assault Bikes & Metabolic Circuits',
    timings: '06:00 AM – 10:00 PM',
    capacity: 40,
    dayPassPrice: 249,
    monthlyPrice: 1999,
  },
  crossfit: {
    name: 'CrossFit & Functional Arena',
    tagline: 'Olympic Lifting, Kettlebells, Sled Pushes & Calisthenics',
    timings: '06:00 AM – 09:30 PM',
    capacity: 30,
    dayPassPrice: 399,
    monthlyPrice: 2999,
  },
  yoga: {
    name: 'Yoga & Mindfulness Sanctuary',
    tagline: 'Vinyasa Flow, Hatha Alignment, Flexibility & Pranayama',
    timings: '06:00 AM – 08:30 PM',
    capacity: 30,
    dayPassPrice: 299,
    monthlyPrice: 2299,
  },
};

const getAdminSubServiceTheme = (srv) => {
  const icon = (srv.icon || '').toLowerCase();
  const name = (srv.name || '').toLowerCase();
  const brandPink = '#FF3278';
  const brandPinkBg = 'rgba(255, 50, 120, 0.08)';

  let tag = 'GYM SUB-SERVICE • STRENGTH & CONDITIONING';
  let supervision = 'Senior Strength Conditioning Coach';

  if (icon.includes('zumba') || name.includes('zumba')) {
    tag = 'GYM SUB-SERVICE • DANCE & AEROBIC CARDIO';
    supervision = 'Licensed Zumba Specialist (ZIN)';
  } else if (icon.includes('cardio') || name.includes('cardio') || name.includes('hiit')) {
    tag = 'GYM SUB-SERVICE • ENDURANCE & METABOLIC HIIT';
    supervision = 'Endurance Performance Coach';
  } else if (icon.includes('crossfit') || name.includes('crossfit') || name.includes('functional')) {
    tag = 'GYM SUB-SERVICE • OLYMPIC & FUNCTIONAL RIG';
    supervision = 'Level-2 Functional Coach';
  } else if (icon.includes('yoga') || name.includes('yoga')) {
    tag = 'GYM SUB-SERVICE • MINDFULNESS & ASHTANGA FLOW';
    supervision = 'Master Yoga Acharya (500-RYT)';
  }

  return {
    color: brandPink,
    badgeBg: brandPinkBg,
    borderAccent: brandPink,
    tag,
    supervision,
  };
};

// Motion Spring Variants for Notifications
const itemVariants = {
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

const headingVariants = {
  hidden: { opacity: 0, y: -6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 400, damping: 22 },
  },
  exit: { opacity: 0, y: -4, transition: { duration: 0.15, ease: "easeIn" } },
};

function NotificationHeaderCard({ item, pinned, onTogglePin, onSelect }) {
  const getCategoryIcon = (category) => {
    switch (category) {
      case "checkin": return CalendarCheck;
      case "onboarding": return UserPlus;
      case "payment": return CreditCard;
      case "trainer": return Dumbbell;
      case "review": return Star;
      case "enquiry": return HelpCircle;
      default: return Bell;
    }
  };
  const Icon = getCategoryIcon(item.category);

  return (
    <motion.div
      layoutId={`header-notif-${item.id}`}
      layout
      variants={itemVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      onClick={onSelect}
      className={cn(
        "flex items-start gap-3 rounded-xl p-3 transition-all cursor-pointer group relative border",
        "bg-[#13141a] hover:bg-[#171822] border-white/[0.06] hover:border-white/[0.12]",
        item.unread && "border-l-2 border-l-[#FF2E4C] bg-[#151620]",
        pinned && "bg-blue-950/20 border-blue-500/30 hover:border-blue-500/50 shadow-[0_0_12px_rgba(59,130,246,0.08)]"
      )}
    >
      <div
        className={cn(
          "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border",
          item.category === "checkin" && "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
          item.category === "onboarding" && "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
          item.category === "payment" && "bg-purple-500/10 text-purple-400 border-purple-500/20",
          item.category === "trainer" && "bg-amber-500/10 text-amber-400 border-amber-500/20",
          item.category === "review" && "bg-rose-500/10 text-rose-400 border-rose-500/20",
          item.category === "enquiry" && "bg-blue-500/10 text-blue-400 border-blue-500/20",
          (!item.category || item.category === "broadcast") && "bg-[#FF2E4C]/10 text-[#FF2E4C] border-[#FF2E4C]/20"
        )}
      >
        <Icon size={14} />
      </div>

      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex items-center justify-between gap-1">
          <p className="truncate text-xs font-semibold text-white group-hover:text-red-400 transition-colors">
            {item.title}
          </p>
          <span className="text-[10px] text-slate-400 font-normal shrink-0">
            {item.time}
          </span>
        </div>
        <p className="text-[11px] text-slate-300 font-normal leading-relaxed line-clamp-2">
          {item.desc}
        </p>
        <div className="flex items-center gap-2 pt-0.5">
          <span className="text-[9px] px-1.5 py-0.2 rounded bg-white/[0.04] text-slate-400 border border-white/[0.06] truncate max-w-[130px]">
            {item.source}
          </span>
          {item.unread && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF2E4C]" />
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onTogglePin(item.id);
        }}
        aria-label={pinned ? `Unpin ${item.title}` : `Pin ${item.title}`}
        className={cn(
          "w-7 h-7 flex-shrink-0 rounded-lg flex items-center justify-center transition-all duration-150 cursor-pointer border",
          pinned
            ? "bg-blue-500/20 text-blue-300 border-blue-500/40 hover:bg-blue-500/30"
            : "bg-white/[0.03] text-slate-400 border-white/[0.06] hover:bg-white/[0.08] hover:text-white"
        )}
        title={pinned ? "Unpin alert" : "Pin to top"}
      >
        <Pin
          size={12}
          className={cn(
            "transition-transform duration-200",
            pinned && "-rotate-45 text-blue-400"
          )}
        />
      </button>
    </motion.div>
  );
}

export default function AdminDashboard({
  user,
  onLogout,
  onBackToHome,
  onSwitchDashboard,
  onOpenSportsPage,
  onOpenFitnessPage,
}) {
  const navigate = useNavigate();
  const auth = useAuth();
  const currentUser = auth?.user || user;

  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState(null);

  // Gym Sub-Services Management State
  const [serviceSubTab, setServiceSubTab] = useState("subservices"); // "subservices" | "plans"
  const [gymSubServices, setGymSubServices] = useState([]);
  const [adminSubServiceFilter, setAdminSubServiceFilter] = useState("all");
  const [adminPlanFilter, setAdminPlanFilter] = useState("all");
  const [isSubServiceModalOpen, setIsSubServiceModalOpen] = useState(false);
  const [editingSubServiceId, setEditingSubServiceId] = useState(null);
  const [subServiceForm, setSubServiceForm] = useState({
    name: "Zumba Fitness Studio",
    icon: "zumba",
    category: "fitness",
    tagline: "High-Energy Latin Cardio, Dance Workouts & Toning",
    timings: "07:00 AM – 09:00 PM",
    capacity: 35,
    dayPassPrice: 349,
    monthlyPrice: 2199,
    status: "active",
  });

  // Dynamic Toast trigger
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else if (auth && auth.logout) {
      auth.logout();
    } else {
      localStorage.removeItem("titan_token");
      localStorage.removeItem("titan_user");
      localStorage.removeItem("pams_auth_token");
      localStorage.removeItem("pams_current_user");
      sessionStorage.removeItem("titan_token");
      sessionStorage.removeItem("titan_user");
      window.location.href = "/";
    }
  };

  // Load Gym Sub-Services from MongoDB
  const loadGymSubServices = async () => {
    try {
      const res = await fetchAdminServices(null, 'fitness');
      if (res?.data && Array.isArray(res.data)) {
        // Filter out legacy Gym parent card if present
        const cleanSub = res.data.filter(s => {
          const n = (s.name || '').toUpperCase().trim();
          return n !== 'GYM' && n !== 'GYM & STRENGTH TRAINING' && n !== 'GYM & FITNESS ARENA';
        });
        setGymSubServices(cleanSub);
      }
    } catch (err) {
      console.warn("Failed to load gym sub-services:", err);
    }
  };

  useEffect(() => {
    loadGymSubServices();
  }, []);

  const handleOpenAddSubService = () => {
    setEditingSubServiceId(null);
    const p = GYM_PRESETS.zumba;
    setSubServiceForm({
      name: p.name,
      icon: "zumba",
      category: "fitness",
      tagline: p.tagline,
      timings: p.timings,
      capacity: p.capacity,
      dayPassPrice: p.dayPassPrice,
      monthlyPrice: p.monthlyPrice,
      status: "active",
    });
    setIsSubServiceModalOpen(true);
  };

  const handleOpenEditSubService = (srv, e) => {
    if (e) e.stopPropagation();
    setEditingSubServiceId(srv._id);
    setSubServiceForm({
      name: srv.name || "",
      icon: srv.icon || "zumba",
      category: "fitness",
      tagline: srv.tagline || "",
      timings: srv.timings || "06:00 AM – 10:00 PM",
      capacity: srv.capacity || 35,
      dayPassPrice: srv.dayPassPrice || 349,
      monthlyPrice: srv.monthlyPrice || 2199,
      status: srv.status || "active",
    });
    setIsSubServiceModalOpen(true);
  };

  const handleSaveSubService = async (e) => {
    e.preventDefault();
    if (!subServiceForm.name.trim()) {
      showToast("Please provide a sub-service name");
      return;
    }

    try {
      if (editingSubServiceId) {
        await updateAdminService(null, editingSubServiceId, subServiceForm);
        showToast(`✅ Sub-service "${subServiceForm.name}" updated successfully!`);
        setGymSubServices((prev) =>
          prev.map((s) => (s._id === editingSubServiceId ? { ...s, ...subServiceForm } : s))
        );
      } else {
        const res = await createAdminService(null, subServiceForm);
        const createdObj = res?.data || { ...subServiceForm, _id: `service_${Date.now()}` };
        showToast(`✅ Sub-service "${subServiceForm.name}" published! Live in Super Admin dashboard.`);
        setGymSubServices((prev) => [...prev, createdObj]);
      }
      setIsSubServiceModalOpen(false);
    } catch (err) {
      showToast(err.message || "Failed to save sub-service");
    }
  };

  const handleToggleSubServiceStatus = async (srv, e) => {
    if (e) e.stopPropagation();
    const newStatus = srv.status === "active" ? "inactive" : "active";
    try {
      await updateAdminService(null, srv._id, { status: newStatus });
      setGymSubServices((prev) =>
        prev.map((s) => (s._id === srv._id ? { ...s, status: newStatus } : s))
      );
      showToast(`Sub-service marked as ${newStatus}`);
    } catch (err) {
      showToast("Failed to update status");
    }
  };

  const handleDeleteSubService = async (srv, e) => {
    if (e) e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete sub-service "${srv.name}"?`)) {
      try {
        await deleteAdminService(null, srv._id);
        setGymSubServices((prev) => prev.filter((s) => s._id !== srv._id));
        showToast(`Sub-service "${srv.name}" removed successfully.`);
      } catch (err) {
        showToast("Failed to delete sub-service");
      }
    }
  };

  // Admin Profile & Security States
  const [adminProfile, setAdminProfile] = useState({
    name: currentUser?.name || "Gym Operations Admin",
    email: currentUser?.email || "gymadmin@titangym.com",
    phone: currentUser?.phone && currentUser?.phone !== "N/A" ? currentUser.phone : "+91 98765 43210",
    avatar: currentUser?.avatar || "",
    role: currentUser?.role || "admin",
    designation: "Gym Operations Lead & Facility Manager",
    location: "PAMS Fitness & Sports Arena",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const avatarFileInputRef = useRef(null);

  // Change Password States
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  // Handle Avatar Image File Upload from Computer directly to Cloudinary CDN
  const handleAvatarUploadToCloudinary = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("⚠️ Please select a valid image file (PNG, JPG, JPEG, WEBP)");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      showToast("⚠️ Image file exceeds 15MB limit.");
      return;
    }

    setIsUploadingAvatar(true);
    showToast("☁️ Optimizing and uploading photo to Cloudinary CDN...");

    try {
      // 1. Fast client-side compression
      const compressedDataUrl = await compressImageFile(file, {
        maxWidth: 800,
        maxHeight: 800,
        quality: 0.85,
      });

      // Optimistically update local profile and localStorage
      setAdminProfile((prev) => ({ ...prev, avatar: compressedDataUrl }));
      try {
        const stored = JSON.parse(localStorage.getItem("titan_user") || "{}");
        localStorage.setItem("titan_user", JSON.stringify({ ...stored, avatar: compressedDataUrl }));
      } catch (e) { }

      // 2. Upload to Cloudinary backend
      let finalAvatarUrl = compressedDataUrl;
      try {
        const res = await api.post(
          "/api/upload",
          {
            image: compressedDataUrl,
            folder: "titan_admin_avatars",
          },
          { timeout: 25000 }
        );

        if (res.data?.status === "success" && res.data?.url) {
          finalAvatarUrl = res.data.url;
          setAdminProfile((prev) => ({ ...prev, avatar: finalAvatarUrl }));
          try {
            const stored = JSON.parse(localStorage.getItem("titan_user") || "{}");
            localStorage.setItem("titan_user", JSON.stringify({ ...stored, avatar: finalAvatarUrl }));
          } catch (e) { }
          showToast("✅ Profile photo uploaded to Cloudinary CDN!");
        } else {
          showToast("✅ Profile photo updated!");
        }
      } catch (err) {
        console.warn("Cloudinary upload notice (fallback applied):", err.message);
        showToast("✅ Profile photo updated locally!");
      }

      // 3. Persist to MongoDB user profile
      const targetUserId = currentUser?._id || currentUser?.id;
      if (targetUserId) {
        try {
          const updateRes = await api.put(`/api/users/${targetUserId}`, {
            avatar: finalAvatarUrl,
          });
          if (updateRes.data?.data && auth.setUser) {
            auth.setUser(updateRes.data.data);
          }
        } catch (dbErr) {
          console.warn("MongoDB profile avatar update notice:", dbErr.message);
        }
      }
    } catch (readErr) {
      console.error("File reading error:", readErr);
      showToast("Failed to read image file.");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  // Clean up any stale dummy test data from localStorage
  useEffect(() => {
    try {
      localStorage.removeItem("titan_global_feedbacks");
      localStorage.removeItem("titan_enquiry_sync_lead");
      localStorage.removeItem("titan_admin_custom_broadcasts");
    } catch (e) { }
  }, []);

  // Sync profile when currentUser updates
  useEffect(() => {
    if (currentUser) {
      setAdminProfile((prev) => ({
        ...prev,
        name: currentUser.name || prev.name,
        email: currentUser.email || prev.email,
        phone: currentUser.phone && currentUser.phone !== "N/A" ? currentUser.phone : prev.phone,
        avatar: currentUser.avatar || prev.avatar,
        role: currentUser.role || prev.role,
      }));
    }
  }, [currentUser]);

  // Handler: Update Admin Profile
  const handleSaveAdminProfile = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!adminProfile.name.trim()) {
      showToast("Please enter your name");
      return;
    }
    if (!adminProfile.email.trim()) {
      showToast("Please enter a valid email address");
      return;
    }

    setSavingProfile(true);
    try {
      const targetUserId = currentUser?._id || currentUser?.id;
      if (targetUserId) {
        const res = await api.put(`/api/users/${targetUserId}`, {
          name: adminProfile.name.trim(),
          email: adminProfile.email.trim(),
          phone: adminProfile.phone.trim(),
          avatar: adminProfile.avatar.trim(),
        });
        if (res.data?.status === "success" && res.data?.data) {
          const updated = res.data.data;
          if (auth.setUser) auth.setUser(updated);
          try {
            const stored = JSON.parse(localStorage.getItem("titan_user") || "{}");
            localStorage.setItem("titan_user", JSON.stringify({ ...stored, ...updated }));
          } catch (e) { }
          showToast("✓ Admin profile details updated successfully in MongoDB!");
        } else {
          showToast("✓ Admin profile details saved!");
        }
      } else {
        showToast("✓ Admin profile details updated!");
      }
    } catch (err) {
      console.error("Admin profile update error:", err);
      showToast(err.response?.data?.message || "Failed to update profile details");
    } finally {
      setSavingProfile(false);
    }
  };

  // Handler: Change Admin Password
  const handleChangeAdminPassword = async (e) => {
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
      showToast("New password and confirm password do not match");
      return;
    }

    setChangingPassword(true);
    try {
      const email = (adminProfile.email || currentUser?.email || "gymadmin@titangym.com").toLowerCase().trim();
      const res = await api.post("/api/auth/change-password", {
        newPassword: passwordForm.newPassword,
        currentPassword: passwordForm.currentPassword || "",
        email,
        role: "admin",
      });
      if (res.data?.token) {
        localStorage.setItem("pams_auth_token", res.data.token);
      }
      if (res.data?.status === "success" || res.data?.success) {
        showToast("✓ Password updated and saved securely in database!");
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      }
    } catch (err) {
      console.error("Change password error:", err);
      showToast(err.response?.data?.message || "Failed to update password");
    } finally {
      setChangingPassword(false);
    }
  };

  // Modal States & Staff Onboarding
  const [showAddModal, setShowAddModal] = useState(false);
  const [addStaffInitialCategory, setAddStaffInitialCategory] = useState("trainer");
  const [modalType, setModalType] = useState(""); // 'user' | 'customer' | 'trainer' | 'plan' | 'enquiry'

  const handleResendCredentials = async (staffMember) => {
    try {
      showToast(`Dispatching credentials email to ${staffMember.email}...`);
      const res = await api.post(`/api/users/${staffMember.id || staffMember._id}/resend-credentials`);
      if (res.data?.status === "success") {
        showToast(`✓ Login credentials sent to ${staffMember.email}!`);
      } else {
        showToast(res.data?.message || "Failed to dispatch credentials.");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Error sending credentials email.");
    }
  };

  // State Databases for Customer, Trainer & Receptionist Management Modules (Pure Live MongoDB Data)
  const [customersList, setCustomersList] = useState([]);
  const [trainersList, setTrainersList] = useState([]);
  const [receptionistsList, setReceptionistsList] = useState([]);
  const [staffFilterTab, setStaffFilterTab] = useState("all"); // 'all' | 'trainers' | 'receptionists'
  const [staffSearchQuery, setStaffSearchQuery] = useState("");
  const [selectedStaffModal, setSelectedStaffModal] = useState(null);
  const [loadingData, setLoadingData] = useState(true);

  // Coach Schedule & Client Management Sub-View States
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

  // Receptionist Schedule Management Sub-View States
  const [selectedReceptionist, setSelectedReceptionist] = useState(null);
  const [receptionistDutyTab, setReceptionistDutyTab] = useState("logs"); // 'logs' | 'calendar'
  const [receptionistShiftForm, setReceptionistShiftForm] = useState({
    shift: "Morning (06:00 AM - 02:00 PM)",
    terminal: "Gate Terminal A1",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    breakTime: "11:00 AM - 11:30 AM",
  });

  // Customer Details Page & Telemetry Management States
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerDetailsTab, setCustomerDetailsTab] = useState("overview"); // 'overview' | 'membership' | 'payments' | 'coaching' | 'telemetry' | 'attendance'
  const [loadingCustomerDetails, setLoadingCustomerDetails] = useState(false);
  const [showEditCustomerModal, setShowEditCustomerModal] = useState(false);
  const [editCustomerForm, setEditCustomerForm] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "Male",
    dob: "",
    height: "",
    weight: "",
    bodyFat: "",
    bloodGroup: "O+",
    street: "",
    city: "",
    state: "",
    pincode: "",
    status: "Active",
  });
  const [showCustomerPlanModal, setShowCustomerPlanModal] = useState(false);
  const [customerPlanForm, setCustomerPlanForm] = useState({
    plan: "PRO MEMBERSHIP",
    duration: "Monthly",
    amount: 2499,
    paymentMethod: "Card (Online)",
  });

  // Bookings & Active Pass Orders Management States
  const [bookingsList, setBookingsList] = useState([]);
  const [bookingFilterTab, setBookingFilterTab] = useState("all"); // 'all' | 'memberships' | 'trainers'
  const [bookingSearchQuery, setBookingSearchQuery] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all"); // 'all' | 'confirmed' | 'pending' | 'completed' | 'cancelled'
  const [selectedBookingDetails, setSelectedBookingDetails] = useState(null);
  const [showNewBookingModal, setShowNewBookingModal] = useState(false);
  const [newBookingForm, setNewBookingForm] = useState({
    bookingType: "membership", // 'membership' | 'trainer'
    athleteName: "",
    athleteEmail: "",
    athletePhone: "",
    planOrProgram: "12 Months PAMS Pass PRO",
    trainerAssigned: "None",
    date: new Date().toISOString().slice(0, 10),
    timeSlot: "06:00 AM - 07:30 AM",
    amount: 11546,
    paymentMethod: "UPI / Online",
    status: "confirmed",
    notes: "",
  });
  const [showCustomerAssignTrainerModal, setShowCustomerAssignTrainerModal] =
    useState(false);
  const [customerAssignTrainerForm, setCustomerAssignTrainerForm] = useState({
    trainerId: "",
    trainerName: "",
  });
  const [showCustomerDeleteModal, setShowCustomerDeleteModal] = useState(false);
  const [showEditCoachingModal, setShowEditCoachingModal] = useState(false);
  const [coachingEditForm, setCoachingEditForm] = useState({
    split: "",
    frequency: "",
    intensity: "",
    cardioProtocol: "",
    customNotes: "",
    dailyCalories: "",
    protein: "",
    carbs: "",
    fats: "",
    waterIntake: "",
    mealProtocol: "",
    supplements: "",
    benchPressPR: "",
    squatPR: "",
    deadliftPR: "",
    targetWeight: "",
    trainerNote: "",
  });

  // Handler: Select Customer & Open Dedicated Details Page
  const handleSelectCustomer = async (cust) => {
    setSelectedCustomer(cust);
    setActiveTab("customer-details");
    setCustomerDetailsTab("overview");
    setLoadingCustomerDetails(true);

    try {
      const targetId = cust.userId || cust.id;
      let freshAttendance = [];

      if (targetId) {
        const res = await api.get(`/api/users/${targetId}`);
        if (res.data?.status === "success" && res.data?.data) {
          const fresh = res.data.data;
          freshAttendance = Array.isArray(fresh.attendanceLogs) ? fresh.attendanceLogs : [];
          const freshPayments = Array.isArray(fresh.payments) ? fresh.payments : [];
          const freshBookings = Array.isArray(fresh.bookings) ? fresh.bookings : [];
          setSelectedCustomer((prev) => ({
            ...prev,
            ...fresh,
            id: cust.id || `CUST-${fresh._id ? String(fresh._id).slice(-4) : "101"}`,
            userId: fresh.id || String(fresh._id),
            name: fresh.name || cust.name,
            email: fresh.email || cust.email || "",
            phone: fresh.phone && fresh.phone !== "N/A" ? fresh.phone : (cust.phone && cust.phone !== "N/A" ? cust.phone : ""),
            avatar: fresh.avatar || cust.avatar || "",
            plan: fresh.membershipPlan || cust.plan || "No Active Plan",
            membershipPlan: fresh.membershipPlan || cust.membershipPlan || "No Active Plan",
            membershipDuration: fresh.membershipDuration || cust.membershipDuration || "Monthly",
            membershipStartDate: fresh.membershipStartDate || cust.membershipStartDate || "",
            expiry: fresh.membershipExpiry || cust.expiry || "--",
            membershipExpiry: fresh.membershipExpiry || cust.membershipExpiry || "--",
            status: fresh.membershipStatus || cust.status || "Active",
            amountPaid: fresh.amountPaid ?? cust.amountPaid ?? 0,
            paymentMethod: fresh.paymentMethod || cust.paymentMethod || "Online Payment",
            assignedTrainer: fresh.assignedTrainer || cust.assignedTrainer || null,
            assignedTrainerName: fresh.assignedTrainerName || cust.assignedTrainerName || null,
            dob: fresh.dob || cust.dob || "",
            gender: fresh.gender || cust.gender || "",
            emergencyContact: fresh.emergencyContact || cust.emergencyContact || "",
            goal: fresh.goal || cust.goal || "",
            smartLocker: fresh.smartLocker || cust.smartLocker || "",
            bioTag: fresh.bioTag || cust.bioTag || "",
            address: fresh.address || cust.address || { street: "", city: "", state: "", pincode: "" },
            height: fresh.height || cust.height || "",
            weight: fresh.weight || cust.weight || "",
            bodyFat: fresh.bodyFat || cust.bodyFat || "",
            bloodGroup: fresh.bloodGroup || cust.bloodGroup || "",
            workoutPlan: fresh.workoutPlan || cust.workoutPlan || null,
            dietPlan: fresh.dietPlan || cust.dietPlan || null,
            trainerNotes: Array.isArray(fresh.trainerNotes) ? fresh.trainerNotes : (Array.isArray(cust.trainerNotes) ? cust.trainerNotes : []),
            progress: fresh.progress || cust.progress || null,
            attendanceLogs: freshAttendance.length > 0 ? freshAttendance : (cust.attendanceLogs || []),
            payments: freshPayments.length > 0 ? freshPayments : (cust.payments || []),
            bookings: freshBookings.length > 0 ? freshBookings : (cust.bookings || []),
            createdAt: fresh.createdAt || cust.createdAt,
          }));
        }
      }

      // Also fetch direct customer attendance logs from /api/attendance/customer
      try {
        const directIdentifier = cust.userId || cust.email || cust.name || cust.id;
        const attRes = await api.get(`/api/attendance/customer/${encodeURIComponent(directIdentifier)}`);
        if (attRes.data?.status === "success" && Array.isArray(attRes.data.data) && attRes.data.data.length > 0) {
          const directLogs = attRes.data.data;
          setSelectedCustomer((prev) => {
            const current = prev?.attendanceLogs || [];
            const logMap = new Map();
            directLogs.forEach((l) => logMap.set(l.id || l.logId, l));
            current.forEach((l) => {
              if (!logMap.has(l.id || l.logId)) logMap.set(l.id || l.logId, l);
            });
            return {
              ...prev,
              attendanceLogs: Array.from(logMap.values()),
            };
          });
        }
      } catch (attErr) {
        console.warn("Could not fetch direct attendance logs:", attErr);
      }
    } catch (err) {
      console.warn("Could not fetch fresh user details:", err);
    } finally {
      setLoadingCustomerDetails(false);
    }
  };

  // Handler: Open Edit Customer Modal
  const handleOpenEditCustomer = (cust) => {
    const target = cust || selectedCustomer;
    if (!target) return;
    setEditCustomerForm({
      name: target.name || "",
      email: target.email || "",
      phone: target.phone === "N/A" ? "" : target.phone || "",
      gender: target.gender || "Male",
      dob: target.dob || "",
      height: target.height || "",
      weight: target.weight || "",
      bodyFat: target.bodyFat || "",
      bloodGroup: target.bloodGroup || "O+",
      street: target.address?.street || "",
      city: target.address?.city || "",
      state: target.address?.state || "",
      pincode: target.address?.pincode || "",
      status: target.status || "Active",
    });
    setShowEditCustomerModal(true);
  };

  // Handler: Save Customer Profile Updates
  const handleSaveCustomerProfile = async (e) => {
    e.preventDefault();
    if (!selectedCustomer) return;

    try {
      const targetId = selectedCustomer.userId || selectedCustomer.id;
      const payload = {
        name: editCustomerForm.name,
        email: editCustomerForm.email,
        phone: editCustomerForm.phone || "N/A",
        gender: editCustomerForm.gender,
        dob: editCustomerForm.dob,
        height: editCustomerForm.height,
        weight: editCustomerForm.weight,
        bodyFat: editCustomerForm.bodyFat,
        bloodGroup: editCustomerForm.bloodGroup,
        address: {
          street: editCustomerForm.street,
          city: editCustomerForm.city,
          state: editCustomerForm.state,
          pincode: editCustomerForm.pincode,
        },
        status: editCustomerForm.status,
      };

      await api.put(`/api/users/${targetId}`, payload);

      const updatedCust = {
        ...selectedCustomer,
        ...payload,
        status: editCustomerForm.status,
        membershipStatus: editCustomerForm.status,
      };

      setSelectedCustomer(updatedCust);
      setCustomersList((prev) =>
        prev.map((c) =>
          c.userId === targetId || c.id === targetId ? updatedCust : c,
        ),
      );

      setShowEditCustomerModal(false);
      showToast(`✓ Customer profile for "${editCustomerForm.name}" updated successfully!`);
    } catch (err) {
      console.error("Error updating customer:", err);
      showToast(err.response?.data?.message || "Failed to update customer in database");
    }
  };

  // Handler: Open Membership Plan Change Modal
  const handleOpenCustomerPlanModal = () => {
    if (!selectedCustomer) return;
    const currentPlanName =
      selectedCustomer.plan && selectedCustomer.plan !== "No Active Plan"
        ? selectedCustomer.plan
        : (plansList[0]?.name || "PRO MEMBERSHIP");
    const currentDuration = selectedCustomer.membershipDuration || "Monthly";

    const matchedPlan =
      plansList.find(
        (p) =>
          p.name?.toLowerCase() === currentPlanName.toLowerCase() ||
          p.id?.toLowerCase() === currentPlanName.toLowerCase() ||
          (p.tierKey && currentPlanName.toLowerCase().includes(p.tierKey.toLowerCase()))
      ) || plansList[0];

    let calculatedAmount = matchedPlan?.price || 2499;
    if (currentDuration === "Quarterly") {
      calculatedAmount = matchedPlan?.quarterlyPrice || (matchedPlan?.price ? matchedPlan.price * 3 - 500 : 6999);
    } else if (currentDuration === "Annual") {
      calculatedAmount = matchedPlan?.annualPrice || (matchedPlan?.price ? matchedPlan.price * 10 : 24999);
    }

    setCustomerPlanForm({
      plan: matchedPlan?.name || currentPlanName,
      duration: currentDuration,
      amount: selectedCustomer.amountPaid && selectedCustomer.plan === currentPlanName ? selectedCustomer.amountPaid : calculatedAmount,
      paymentMethod: selectedCustomer.paymentMethod || "Card (Online)",
    });
    setShowCustomerPlanModal(true);
  };

  // Handler: Save Customer Membership Plan Update
  const handleSaveCustomerMembership = async (e) => {
    e.preventDefault();
    if (!selectedCustomer) return;

    try {
      const targetId = selectedCustomer.userId || selectedCustomer.id;
      const res = await api.put(`/api/users/${targetId}/membership`, {
        plan: customerPlanForm.plan,
        duration: customerPlanForm.duration,
        amount: Number(customerPlanForm.amount) || 0,
        paymentMethod: customerPlanForm.paymentMethod,
      });

      const today = new Date().toISOString().split("T")[0];
      const expDate = new Date();
      if (customerPlanForm.duration === "Monthly") expDate.setMonth(expDate.getMonth() + 1);
      else if (customerPlanForm.duration === "Quarterly") expDate.setMonth(expDate.getMonth() + 3);
      else if (customerPlanForm.duration === "Annual") expDate.setFullYear(expDate.getFullYear() + 1);
      else expDate.setMonth(expDate.getMonth() + 1);
      const expDateStr = expDate.toISOString().split("T")[0];

      const updatedCust = {
        ...selectedCustomer,
        plan: customerPlanForm.plan,
        membershipPlan: customerPlanForm.plan,
        membershipDuration: customerPlanForm.duration,
        membershipStatus: "Active",
        status: "Active",
        membershipStartDate: today,
        membershipExpiry: expDateStr,
        expiry: expDateStr,
        amountPaid: Number(customerPlanForm.amount) || 0,
        paymentMethod: customerPlanForm.paymentMethod,
      };

      setSelectedCustomer(updatedCust);
      setCustomersList((prev) =>
        prev.map((c) =>
          c.userId === targetId || c.id === targetId ? updatedCust : c,
        ),
      );

      // Refresh payments list to include any new record
      fetchPayments();

      setShowCustomerPlanModal(false);
      showToast(`✓ Membership updated to "${customerPlanForm.plan}" (${customerPlanForm.duration}) for ${selectedCustomer.name}!`);
    } catch (err) {
      console.error("Error updating membership:", err);
      showToast(err.response?.data?.message || "Failed to update membership plan");
    }
  };

  // Handler: Save Assign / Reassign Trainer
  const handleSaveCustomerTrainer = async (e) => {
    e.preventDefault();
    if (!selectedCustomer || !customerAssignTrainerForm.trainerName) return;

    try {
      const targetId = selectedCustomer.userId || selectedCustomer.id;
      await api.put(`/api/users/${targetId}/assign-trainer`, {
        trainerId: customerAssignTrainerForm.trainerId || null,
        trainerName: customerAssignTrainerForm.trainerName,
      });

      const updatedCust = {
        ...selectedCustomer,
        assignedTrainer: customerAssignTrainerForm.trainerId || null,
        assignedTrainerName: customerAssignTrainerForm.trainerName,
      };

      setSelectedCustomer(updatedCust);
      setCustomersList((prev) =>
        prev.map((c) =>
          c.userId === targetId || c.id === targetId ? updatedCust : c,
        ),
      );

      setShowCustomerAssignTrainerModal(false);
      showToast(`✓ Master Coach "${customerAssignTrainerForm.trainerName}" assigned to ${selectedCustomer.name}!`);
    } catch (err) {
      console.error("Error assigning trainer:", err);
      showToast(err.response?.data?.message || "Failed to assign trainer");
    }
  };

  // Handler: Save Coaching & Workout/Diet Updates
  const handleSaveCustomerCoaching = async (e) => {
    e.preventDefault();
    if (!selectedCustomer) return;

    try {
      const targetId = selectedCustomer.userId || selectedCustomer.id;
      const updatedWorkout = {
        split: coachingEditForm.split,
        frequency: coachingEditForm.frequency,
        intensity: coachingEditForm.intensity,
        cardioProtocol: coachingEditForm.cardioProtocol,
        customNotes: coachingEditForm.customNotes,
        updatedAt: "Updated by Admin on " + new Date().toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" }),
      };

      const suppArray = coachingEditForm.supplements
        ? coachingEditForm.supplements.split(",").map((s) => s.trim()).filter(Boolean)
        : ["Hydrolyzed Whey Isolate", "Creatine 5g"];

      const updatedDiet = {
        dailyCalories: coachingEditForm.dailyCalories,
        protein: coachingEditForm.protein,
        carbs: coachingEditForm.carbs,
        fats: coachingEditForm.fats,
        waterIntake: coachingEditForm.waterIntake,
        mealProtocol: coachingEditForm.mealProtocol,
        supplements: suppArray,
        updatedAt: "Updated by Admin on " + new Date().toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" }),
      };

      const updatedProgress = {
        ...(selectedCustomer.progress || {}),
        benchPressPR: coachingEditForm.benchPressPR,
        squatPR: coachingEditForm.squatPR,
        deadliftPR: coachingEditForm.deadliftPR,
        targetWeight: coachingEditForm.targetWeight,
      };

      let updatedNotes = [...(selectedCustomer.trainerNotes || [])];
      if (coachingEditForm.trainerNote.trim()) {
        updatedNotes.unshift({
          note: coachingEditForm.trainerNote.trim(),
          date: new Date().toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" }),
          author: "Admin Command",
        });
      }

      await api.put(`/api/users/${targetId}/coaching-data`, {
        workoutPlan: updatedWorkout,
        dietPlan: updatedDiet,
        progress: updatedProgress,
        trainerNotes: updatedNotes,
      });

      const updatedCust = {
        ...selectedCustomer,
        workoutPlan: updatedWorkout,
        dietPlan: updatedDiet,
        progress: updatedProgress,
        trainerNotes: updatedNotes,
      };

      setSelectedCustomer(updatedCust);
      setCustomersList((prev) =>
        prev.map((c) =>
          c.userId === targetId || c.id === targetId ? updatedCust : c,
        ),
      );

      setShowEditCoachingModal(false);
      setCoachingEditForm((prev) => ({ ...prev, trainerNote: "" }));
      showToast(`✓ Training protocols & diet matrix saved for ${selectedCustomer.name}!`);
    } catch (err) {
      console.error("Error updating coaching data:", err);
      showToast(err.response?.data?.message || "Failed to update coaching data");
    }
  };

  // Handler: Delete Customer
  const handleConfirmDeleteCustomer = async () => {
    if (!selectedCustomer) return;

    try {
      const targetId = selectedCustomer.userId || selectedCustomer.id;
      await api.delete(`/api/users/${targetId}`);

      setCustomersList((prev) =>
        prev.filter((c) => c.userId !== targetId && c.id !== targetId),
      );

      setShowCustomerDeleteModal(false);
      showToast(`✓ Customer "${selectedCustomer.name}" removed from database.`);
      setSelectedCustomer(null);
      setActiveTab("customer-mgmt");
    } catch (err) {
      console.error("Error deleting customer:", err);
      showToast(err.response?.data?.message || "Failed to delete customer");
    }
  };

  // Fetch real registered records live from MongoDB Database
  const fetchUsers = async () => {
    setLoadingData(true);
    try {
      const res = await api.get("/api/users");
      if (res.data?.status === "success" && res.data?.data) {
        const allUsers = res.data.data;

        // 1. Genuine Registered Customers (Complete Profile & Telemetry Mapping - Fitness Scoped)
        const liveCustomers = allUsers
          .filter((u) => {
            const r = (u.role || "").toUpperCase().trim();
            const isCust = (
              r === "CUSTOMER" ||
              r === "MEMBER" ||
              r === "ATHLETE" ||
              u.role === "customer"
            );
            if (!isCust) return false;
            const dummyCustomerNames = ["rahul mehta", "ananya sharma", "vikram singh", "kavita rao"];
            const uName = (u.name || "").toLowerCase().trim();
            const uId = String(u.id || u._id || "");
            if (dummyCustomerNames.includes(uName) || uId.startsWith("user-gym-")) return false;

            const assignedSvc = (u.assignedService || u.department || u.domain || "").toLowerCase();
            const planStr = (u.membershipPlan || u.plan || "").toLowerCase();
            const isSportsSpecific = assignedSvc === "sports" ||
              planStr.includes("sports pass") ||
              planStr.includes("court pass") ||
              planStr.includes("turf pass") ||
              planStr.includes("sports elite") ||
              planStr.includes("badminton pass") ||
              planStr.includes("swimming pass");
            return !isSportsSpecific;
          })
          .map((u, idx) => {
            const hasPlan =
              u.membershipPlan && u.membershipPlan !== "No Active Plan";
            return {
              id: u.displayId || `CUST-${101 + idx}`,
              userId: u.id,
              name: u.name,
              email: u.email,
              phone: u.phone && u.phone !== "N/A" ? u.phone : "N/A",
              avatar: u.avatar || "",
              dob: u.dob || "",
              gender: u.gender || "",
              address: u.address || {
                street: "",
                city: "",
                state: "",
                pincode: "",
              },
              height: u.height || "",
              weight: u.weight || "",
              bodyFat: u.bodyFat || "",
              bloodGroup: u.bloodGroup || "",
              plan: hasPlan ? u.membershipPlan : "No Active Plan",
              membershipPlan: u.membershipPlan || "No Active Plan",
              membershipDuration: u.membershipDuration || "Monthly",
              membershipStartDate: u.membershipStartDate || "",
              expiry: hasPlan && u.membershipExpiry ? u.membershipExpiry : "--",
              membershipExpiry: u.membershipExpiry || "--",
              status: hasPlan
                ? u.membershipStatus || "Active"
                : "No Membership",
              membershipStatus: u.membershipStatus || (hasPlan ? "Active" : "No Membership"),
              amountPaid: u.amountPaid || 0,
              paymentMethod: u.paymentMethod || "Card (Online)",
              assignedTrainer: u.assignedTrainer || null,
              assignedTrainerName: u.assignedTrainerName || null,
              workoutPlan: u.workoutPlan || null,
              dietPlan: u.dietPlan || null,
              trainerNotes: u.trainerNotes || [],
              progress: u.progress || null,
              attendanceLogs: u.attendanceLogs || [],
              payments: u.payments || [],
              bookings: u.bookings || [],
              emergencyContact: u.emergencyContact || "",
              goal: u.goal || "",
              smartLocker: u.smartLocker || u.locker || "",
              bioTag: u.bioTag || "",
              chatMessages: u.chatMessages || [],
              createdAt: u.createdAt,
            };
          });
        setCustomersList(liveCustomers);
        try {
          localStorage.setItem("pams_gym_users", JSON.stringify(liveCustomers));
          localStorage.setItem("pams_live_customers", JSON.stringify(liveCustomers));
        } catch (e) {}

        // Update selectedCustomer if it was already selected
        if (selectedCustomer) {
          const freshSelected = liveCustomers.find(
            (c) => c.userId === selectedCustomer.userId || c.id === selectedCustomer.id
          );
          if (freshSelected) {
            setSelectedCustomer((prev) => ({ ...prev, ...freshSelected }));
          }
        }

        // 2. Genuine Registered Trainers / Coaches (Exclude dummy test seeds - Fitness Scoped)
        const liveTrainers = allUsers
          .filter((u) => {
            const r = (u.role || "").toUpperCase().trim();
            const dummyTrainerNames = ["rohit sharma", "sneha verma", "arjun kapoor", "marcus vance", "vikram rajput", "ananya roy", "david miller", "elena rostova"];
            const uName = (u.name || "").toLowerCase().trim();
            const uId = String(u.id || u._id || "");
            if (dummyTrainerNames.includes(uName) || uId.startsWith("staff-gym-")) return false;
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
          })
          .map((u, idx) => {
            const dutyRec = getTodayStaffDutyRecord(
              u.displayId || u.id,
              "trainer",
              u.shift || "06:00 AM - 02:00 PM",
              u.name,
              u.email,
              u.id
            );
            return {
              id: u.displayId || `TRN-${501 + idx}`,
              userId: u.id,
              name: u.name,
              email: u.email,
              phone: u.phone && u.phone !== "N/A" ? u.phone : "N/A",
              spec: u.spec || u.specialization || "Master Coach & Conditioning",
              clients: liveCustomers.filter(
                (c) =>
                  (c.assignedTrainer === u.id ||
                    c.assignedTrainerName === u.name) &&
                  c.plan !== "No Active Plan",
              ).length,
              shift: u.shift || "06:00 AM - 02:00 PM",
              room: u.assignedRoom || "Main Strength & Conditioning Arena",
              days: u.workingDays || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
              rating: "5.0 ★",
              status: dutyRec?.status || "Off Duty",
              dutyHours: dutyRec?.dutyHours || "0.0 hrs",
              timeIn: dutyRec?.timeIn || "--",
              timeOut: dutyRec?.timeOut || "--",
            };
          });
        setTrainersList(liveTrainers);
        try {
          localStorage.setItem("pams_live_trainers", JSON.stringify(liveTrainers));
          localStorage.setItem("pams_gym_staff", JSON.stringify(liveTrainers));
          localStorage.setItem("titan_reception_trainers", JSON.stringify(liveTrainers));
          window.dispatchEvent(new CustomEvent("pams_trainers_updated", { detail: liveTrainers }));
        } catch (e) {}

        // 3. Genuine Registered Receptionists / Front Desk (Exclude dummy seed accounts)
        const liveReceptionists = allUsers
          .filter((u) => {
            const r = (u.role || "").toUpperCase().trim();
            return (
              (r === "RECEPTIONIST" || r === "FRONTDESK" || u.role === "receptionist") &&
              u.email !== "receptionist@titangym.com" &&
              u.name !== "Front Desk Receptionist" &&
              !u.email?.toLowerCase().includes("receptionist@titangym.com")
            );
          })
          .map((u, idx) => {
            const dutyRec = getTodayStaffDutyRecord(
              u.displayId || u.id,
              "receptionist",
              u.shift || "06:00 AM - 02:00 PM",
              u.name,
              u.email,
              u.id
            );
            return {
              id: u.displayId || `REC-${201 + idx}`,
              userId: u.id,
              name: u.name,
              email: u.email,
              phone: u.phone && u.phone !== "N/A" ? u.phone : "N/A",
              terminal: u.assignedRoom || "Gate Terminal A1",
              shift: u.shift || "Morning (06:00 AM - 02:00 PM)",
              days: u.workingDays || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
              checkinsToday: 0,
              status: dutyRec?.status || "Offline",
              dutyHours: dutyRec?.dutyHours || "0.0 hrs",
              timeIn: dutyRec?.timeIn || "--",
              timeOut: dutyRec?.timeOut || "--",
            };
          });
        setReceptionistsList(liveReceptionists);

        // 4. Synchronize Real Attendance Lists with MongoDB database
        try {
          const attRes = await api.get("/api/attendance");
          if (attRes.data?.status === "success" && attRes.data?.data && attRes.data.data.length > 0) {
            const todayStr = new Date().toISOString().slice(0, 10);
            const realLogs = attRes.data.data.map((l, idx) => {
              const effectiveStatus = (l.date && l.date < todayStr && l.status === "Active Inside")
                ? "Inactive"
                : (l.status || "Active Inside");
              return {
                id: l.logId || `LOG-C${101 + idx}`,
                memberId: l.customerId || `TP-CUST-${101 + idx}`,
                name: l.name,
                email: l.email || "",
                phone: l.phone || "",
                plan: l.plan || "PRO MEMBERSHIP",
                gate: l.terminal || "Turnstile Gate Alpha-1",
                timeIn: l.timeIn,
                timeOut: l.timeOut || "--",
                duration: effectiveStatus === "Checked Out" ? "1h 15m" : effectiveStatus === "Inactive" ? "Session Ended" : "Active In Arena",
                status: effectiveStatus,
                verification: l.verification || "Manual OTP Verified",
                rfid: l.otpCode ? `OTP-${l.otpCode}` : `RFID-${9000 + idx}`,
                date: l.date || todayStr,
              };
            });
            setCustomerAttendanceList(realLogs);
            setCustomersList((prev) =>
              prev.map((c) => {
                const logsForC = realLogs.filter(
                  (l) =>
                    (l.userId && (l.userId === c.userId || l.userId === c.id)) ||
                    (l.memberId && (l.memberId === c.id || l.memberId === c.userId)) ||
                    (c.email && l.email && l.email.toLowerCase() === c.email.toLowerCase()) ||
                    (c.name && l.name && l.name.toLowerCase() === c.name.toLowerCase())
                );
                return {
                  ...c,
                  attendanceLogs: logsForC.length > 0 ? logsForC : (c.attendanceLogs || []),
                };
              })
            );
            if (selectedCustomer) {
              const logsForSel = realLogs.filter(
                (l) =>
                  (l.userId && (l.userId === selectedCustomer.userId || l.userId === selectedCustomer.id)) ||
                  (l.memberId && (l.memberId === selectedCustomer.id || l.memberId === selectedCustomer.userId)) ||
                  (selectedCustomer.email && l.email && l.email.toLowerCase() === selectedCustomer.email.toLowerCase()) ||
                  (selectedCustomer.name && l.name && l.name.toLowerCase() === selectedCustomer.name.toLowerCase())
              );
              if (logsForSel.length > 0) {
                setSelectedCustomer((prev) => ({
                  ...prev,
                  attendanceLogs: logsForSel,
                }));
              }
            }
          } else {
            setCustomerAttendanceList([]);
          }
        } catch (attErr) {
          console.warn("Error fetching attendance logs in Admin:", attErr);
          setCustomerAttendanceList([]);
        }

        setTrainerAttendanceList(
          liveTrainers.map((t, idx) => {
            const dutyRec = getTodayStaffDutyRecord(
              t.id,
              "trainer",
              t.shift || "06:00 AM - 02:00 PM",
              t.name,
              t.email,
              t.userId
            );
            return {
              id: `LOG-T${201 + idx}`,
              trainerId: t.id,
              userId: t.userId,
              name: t.name,
              email: t.email,
              spec: t.spec || "Master Coach",
              shift: t.shift || "Morning (06:00 AM - 02:00 PM)",
              timeIn: dutyRec?.timeIn || "--",
              timeOut: dutyRec?.timeOut || "--",
              dutyHours: dutyRec?.dutyHours || "0.0 hrs",
              status: dutyRec?.status || "Off Duty",
              zone: t.room || "Main Olympic Arena",
              clientsToday: t.clients || 0,
            };
          })
        );

        setReceptionistAttendanceList(
          liveReceptionists.map((r, idx) => {
            const dutyRec = getTodayStaffDutyRecord(
              r.id,
              "receptionist",
              r.shift || "Morning (06:00 AM - 02:00 PM)",
              r.name,
              r.email,
              r.userId
            );
            return {
              id: `LOG-R${301 + idx}`,
              staffId: r.id,
              userId: r.userId,
              name: r.name,
              email: r.email,
              desk: r.terminal || "Front Desk Concierge Alpha",
              shift: r.shift || "Morning (06:00 AM - 02:00 PM)",
              timeIn: dutyRec?.timeIn || "--",
              timeOut: dutyRec?.timeOut || "--",
              dutyHours: dutyRec?.dutyHours || "0.0 hrs",
              status: dutyRec?.status || "Offline",
              scansProcessed: liveCustomers.length,
            };
          })
        );

        // 5. Populate Bookings List (Membership Pass Orders & Personal Trainer Sessions)
        try {
          let rawBackendBookings = [];
          try {
            const bookingsRes = await api.get("/api/admin/bookings");
            if (bookingsRes.data?.data && Array.isArray(bookingsRes.data.data)) {
              rawBackendBookings = bookingsRes.data.data;
            }
          } catch (e) { }

          const membershipBookings = liveCustomers
            .filter((c) => c.plan && c.plan !== "No Active Plan")
            .map((c, idx) => ({
              id: `BK-MBR-${8000 + idx}`,
              bookingId: `BK-MBR-${8000 + idx}`,
              bookingType: "membership",
              categoryLabel: "Membership Pass",
              athleteName: c.name,
              athleteEmail: c.email,
              athletePhone: c.phone || "+91 98765 43210",
              athleteAvatar: c.avatar || "",
              planOrProgram: c.plan || c.membershipPlan || "12 Months PAMS Pass PRO",
              trainerAssigned: c.assignedTrainerName || "Floor Access",
              date: c.joinDate || new Date().toISOString().slice(0, 10),
              timeSlot: "All-Day Arena Access",
              amount: c.amountPaid || (c.plan?.includes("12") ? 11546 : c.plan?.includes("6") ? 8499 : 4999),
              paymentStatus: "paid",
              paymentMethod: c.paymentMethod || "UPI / Online",
              status: c.status === "Active" ? "confirmed" : "pending",
              mrp: 24130,
              discount: 12584,
              basePrice: 9666,
            }));

          const trainerBookings = liveCustomers
            .filter((c) => c.assignedTrainer || c.assignedTrainerName)
            .map((c, idx) => ({
              id: `BK-TRN-${9000 + idx}`,
              bookingId: `BK-TRN-${9000 + idx}`,
              bookingType: "trainer",
              categoryLabel: "Personal Coaching",
              athleteName: c.name,
              athleteEmail: c.email,
              athletePhone: c.phone || "+91 98765 43210",
              athleteAvatar: c.avatar || "",
              planOrProgram: `${c.program || "1-on-1 Personal Training"} w/ ${c.assignedTrainerName || "Coach"}`,
              trainerAssigned: c.assignedTrainerName || "Assigned Coach",
              date: new Date().toISOString().slice(0, 10),
              timeSlot: c.slot || "06:00 AM - 07:30 AM",
              amount: 3500,
              paymentStatus: "paid",
              paymentMethod: "UPI / Online",
              status: "confirmed",
              mrp: 5000,
              discount: 1500,
              basePrice: 2966,
            }));

          const gymBackendBookings = rawBackendBookings.filter((b) => {
            const cat = String(b.category || b.discipline || '').toLowerCase();
            if (cat === 'sports') return false;
            const text = `${b.activity || ''} ${b.facilityCourt || ''} ${b.serviceName || ''}`.toLowerCase();
            if (
              text.includes('cricket') || text.includes('football') || text.includes('badminton') ||
              text.includes('pickleball') || text.includes('swimming') || text.includes('tennis') ||
              text.includes('basketball') || text.includes('turf')
            ) {
              return false;
            }
            return true;
          });

          const formattedRaw = gymBackendBookings.map((b, idx) => {
            const isTrainer =
              (b.activity || "").toLowerCase().includes("trainer") ||
              (b.activity || "").toLowerCase().includes("coach") ||
              (b.trainerAssigned && b.trainerAssigned !== "None");
            return {
              id: b._id || b.bookingId || `BK-ORD-${7000 + idx}`,
              bookingId: b.bookingId || `BK-ORD-${7000 + idx}`,
              bookingType: isTrainer ? "trainer" : "membership",
              categoryLabel: isTrainer ? "Personal Coaching" : "Membership Pass",
              athleteName: b.customerName,
              athleteEmail: b.customerEmail,
              athletePhone: b.customerPhone || "+91 98765 00000",
              athleteAvatar: "",
              planOrProgram: b.activity,
              trainerAssigned: b.trainerAssigned || "None",
              date: b.date || new Date().toISOString().slice(0, 10),
              timeSlot: b.timeSlot || "06:00 AM - 07:30 AM",
              amount: b.amount || 11546,
              paymentStatus: b.paymentStatus || "paid",
              paymentMethod: b.paymentMethod || "UPI / Online",
              status: b.status || "confirmed",
              mrp: (b.amount || 11546) * 1.5,
              discount: (b.amount || 11546) * 0.3,
              basePrice: (b.amount || 11546) * 0.85,
            };
          });

          const combined = [
            ...formattedRaw,
            ...membershipBookings.filter(
              (mb) =>
                !formattedRaw.some(
                  (r) => r.athleteEmail === mb.athleteEmail && r.bookingType === "membership"
                )
            ),
            ...trainerBookings.filter(
              (tb) =>
                !formattedRaw.some(
                  (r) => r.athleteEmail === tb.athleteEmail && r.bookingType === "trainer"
                )
            ),
          ];

          setBookingsList(combined);
        } catch (bkErr) {
          console.warn("Bookings sync error:", bkErr);
        }
      }
    } catch (err) {
      console.log("Error fetching data from database:", err);
    } finally {
      setLoadingData(false);
    }
  };

  // Fetch real payment and billing records from MongoDB
  const [paymentsList, setPaymentsList] = useState([]);
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [paymentSearch, setPaymentSearch] = useState("");
  const [billingViewMode, setBillingViewMode] = useState("cards"); // 'cards' | 'table'
  const [receiptModalData, setReceiptModalData] = useState(null);

  const fetchPayments = async () => {
    try {
      const res = await api.get("/api/payments");
      if (res.data?.status === "success" && Array.isArray(res.data.data)) {
        setPaymentsList(res.data.data);
      }
    } catch (err) {
      console.warn("Error fetching payments:", err);
    }
  };

  // Download official tax invoice document (HTML/PDF format)
  const handleDownloadInvoice = (pay, fallbackCustomer = null) => {
    const invId =
      pay.id ||
      pay.invoiceId ||
      (pay._id ? `INV-${String(pay._id).slice(-6).toUpperCase()}` : `INV-${Date.now().toString().slice(-6)}`);
    const dateStr =
      pay.date ||
      (pay.createdAt ? new Date(pay.createdAt).toLocaleDateString("en-IN") : new Date().toLocaleDateString("en-IN"));
    const amount = Number(pay.amount || 0);
    const baseAmount = Math.round(amount / 1.18);
    const gstAmount = amount - baseAmount;
    const custName = pay.customer || fallbackCustomer?.name || "Titan Athlete";
    const custEmail = pay.customerEmail || fallbackCustomer?.email || "--";
    const custPhone = pay.customerPhone || fallbackCustomer?.phone || "--";
    const planName = pay.plan || pay.planOrItem || fallbackCustomer?.plan || "Titan Elite Membership";
    const method = pay.method || fallbackCustomer?.paymentMethod || "Online Payment";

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
          <div class="brand-name">PAMS FITNESS & SPORTS</div>
          <div class="brand-tag">Premier Sports & Fitness Arena • GSTIN: 36AAACT1114Q1Z8</div>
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
        <div class="val-sub">${custEmail}</div>
        <div class="val-sub">${custPhone}</div>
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
      <div>Official computer-generated Tax Invoice issued by Titan Pulse Arena Controller.</div>
      <div>Support: billing@titanpulse.fit • Arena Front Desk: +91 98765 43210</div>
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

  // Booking Management Actions & Filtering
  const handleCreateNewBooking = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!newBookingForm.athleteName.trim()) {
      showToast("Please enter the athlete full name");
      return;
    }

    const isTrainer = newBookingForm.bookingType === "trainer";
    const prefix = isTrainer ? "BK-TRN" : "BK-MBR";
    const newId = `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newBookingItem = {
      id: newId,
      bookingId: newId,
      bookingType: newBookingForm.bookingType,
      categoryLabel: isTrainer ? "Personal Coaching" : "Membership Pass",
      athleteName: newBookingForm.athleteName.trim(),
      athleteEmail: newBookingForm.athleteEmail.trim() || `${newBookingForm.athleteName.toLowerCase().replace(/\s+/g, '')}@example.com`,
      athletePhone: newBookingForm.athletePhone.trim() || "+91 98765 00000",
      athleteAvatar: "",
      planOrProgram: isTrainer
        ? `${newBookingForm.planOrProgram} w/ ${newBookingForm.trainerAssigned || "Coach"}`
        : newBookingForm.planOrProgram,
      trainerAssigned: newBookingForm.trainerAssigned || "None",
      date: newBookingForm.date || new Date().toISOString().slice(0, 10),
      timeSlot: newBookingForm.timeSlot || (isTrainer ? "06:00 AM - 07:30 AM" : "All-Day Arena Access"),
      amount: Number(newBookingForm.amount) || 11546,
      paymentStatus: "paid",
      paymentMethod: newBookingForm.paymentMethod || "UPI / Online",
      status: newBookingForm.status || "confirmed",
      mrp: (Number(newBookingForm.amount) || 11546) * 1.5,
      discount: (Number(newBookingForm.amount) || 11546) * 0.3,
      basePrice: (Number(newBookingForm.amount) || 11546) * 0.85,
      notes: newBookingForm.notes || "",
    };

    setBookingsList((prev) => [newBookingItem, ...prev]);
    setShowNewBookingModal(false);
    showToast(`✓ New ${isTrainer ? "Trainer Coaching Session" : "Membership Pass"} booked for ${newBookingForm.athleteName}!`);

    // Reset Form
    setNewBookingForm({
      bookingType: "membership",
      athleteName: "",
      athleteEmail: "",
      athletePhone: "",
      planOrProgram: "12 Months PAMS Pass PRO",
      trainerAssigned: "None",
      date: new Date().toISOString().slice(0, 10),
      timeSlot: "06:00 AM - 07:30 AM",
      amount: 11546,
      paymentMethod: "UPI / Online",
      status: "confirmed",
      notes: "",
    });

    try {
      await api.post("/api/admin/bookings", {
        customerName: newBookingItem.athleteName,
        customerEmail: newBookingItem.athleteEmail,
        customerPhone: newBookingItem.athletePhone,
        activity: newBookingItem.planOrProgram,
        trainerAssigned: newBookingItem.trainerAssigned,
        date: newBookingItem.date,
        timeSlot: newBookingItem.timeSlot,
        amount: newBookingItem.amount,
        paymentStatus: newBookingItem.paymentStatus,
        paymentMethod: newBookingItem.paymentMethod,
        status: newBookingItem.status,
        bookingId: newId,
      });
    } catch (err) {
      console.warn("Backend booking creation notice:", err.message);
    }
  };

  const handleUpdateBookingStatus = async (bookingId, newStatus) => {
    setBookingsList((prev) =>
      prev.map((b) => (b.id === bookingId || b.bookingId === bookingId ? { ...b, status: newStatus } : b))
    );
    showToast(`✓ Booking #${bookingId} status updated to ${newStatus.toUpperCase()}`);

    try {
      await api.put(`/api/admin/bookings/${bookingId}/status`, { status: newStatus });
    } catch (e) { }
  };

  const handleDeleteBooking = (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel and remove this booking record?")) return;
    setBookingsList((prev) => prev.filter((b) => b.id !== bookingId && b.bookingId !== bookingId));
    showToast(`✓ Booking record #${bookingId} removed.`);
  };

  const exportBookingsCSV = () => {
    const listToExport = filteredBookingsList;
    if (listToExport.length === 0) {
      showToast("No bookings to export.");
      return;
    }

    const headers = [
      "Booking ID",
      "Athlete Name",
      "Email",
      "Phone",
      "Category",
      "Plan / Session",
      "Trainer Assigned",
      "Date",
      "Slot",
      "Amount (INR)",
      "Payment Method",
      "Payment Status",
      "Status",
    ];
    const rows = listToExport.map((b) => [
      b.bookingId || b.id,
      `"${(b.athleteName || "").replace(/"/g, '""')}"`,
      b.athleteEmail || "",
      b.athletePhone || "",
      b.categoryLabel || (b.bookingType === "trainer" ? "Personal Coaching" : "Membership Pass"),
      `"${(b.planOrProgram || "").replace(/"/g, '""')}"`,
      b.trainerAssigned || "None",
      b.date || "",
      `"${(b.timeSlot || "").replace(/"/g, '""')}"`,
      b.amount || 0,
      b.paymentMethod || "UPI / Online",
      b.paymentStatus || "paid",
      b.status || "confirmed",
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `PAMS_Gym_Bookings_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("✓ Exported Bookings CSV successfully!");
  };

  const filteredBookingsList = useMemo(() => {
    return bookingsList.filter((b) => {
      if (bookingFilterTab === "memberships" && b.bookingType !== "membership") return false;
      if (bookingFilterTab === "trainers" && b.bookingType !== "trainer") return false;

      if (bookingStatusFilter !== "all" && (b.status || "").toLowerCase() !== bookingStatusFilter.toLowerCase()) {
        return false;
      }

      if (bookingSearchQuery.trim()) {
        const q = bookingSearchQuery.toLowerCase().trim();
        const matchesName = (b.athleteName || "").toLowerCase().includes(q);
        const matchesEmail = (b.athleteEmail || "").toLowerCase().includes(q);
        const matchesPhone = (b.athletePhone || "").toLowerCase().includes(q);
        const matchesId = (b.bookingId || b.id || "").toLowerCase().includes(q);
        const matchesPlan = (b.planOrProgram || "").toLowerCase().includes(q);
        const matchesTrainer = (b.trainerAssigned || "").toLowerCase().includes(q);
        if (!matchesName && !matchesEmail && !matchesPhone && !matchesId && !matchesPlan && !matchesTrainer) {
          return false;
        }
      }

      return true;
    });
  }, [bookingsList, bookingFilterTab, bookingStatusFilter, bookingSearchQuery]);

  const lastSyncTimeRef = useRef(0);
  useEffect(() => {
    fetchUsers();
    fetchPayments();
    fetchEnquiries();

    const handleSync = (e) => {
      const now = Date.now();
      if (now - lastSyncTimeRef.current < 3000) {
        return; // Throttle to prevent feedback loops
      }
      lastSyncTimeRef.current = now;

      fetchUsers();
      fetchPayments();
      fetchEnquiries();

      // Real-time toast alert when a new enquiry arrives from Reception Desk
      if (e?.detail?.type === "NEW_ENQUIRY_LEAD" || e?.key === "titan_enquiry_sync_lead") {
        try {
          const payload = e?.detail || JSON.parse(localStorage.getItem("titan_enquiry_sync_lead") || "{}");
          if (payload?.lead?.name) {
            showToast(`📥 New Lead Received: ${payload.lead.name} (${payload.lead.goal || "Enquiry"})`);
          }
        } catch { }
      }

      // Real-time toast alert when a new onboarding payment arrives from Reception Desk
      if (e?.type === "titan_payment_sync" && e?.detail?.customer) {
        showToast(`💳 Payment Recorded: ${e.detail.customer} (₹${Number(e.detail.amount || 0).toLocaleString()})`);
      }
    };

    window.addEventListener("titan_attendance_sync", handleSync);
    window.addEventListener("titan_duty_status_changed", handleSync);
    window.addEventListener("titan_enquiry_sync", handleSync);
    window.addEventListener("titan_payment_sync", handleSync);
    window.addEventListener("titan_customer_sync", handleSync);
    return () => {
      window.removeEventListener("titan_attendance_sync", handleSync);
      window.removeEventListener("titan_duty_status_changed", handleSync);
      window.removeEventListener("titan_enquiry_sync", handleSync);
      window.removeEventListener("titan_payment_sync", handleSync);
      window.removeEventListener("titan_customer_sync", handleSync);
    };
  }, []);

  // Live synchronization of assigned active athletes for selected coach
  useEffect(() => {
    if (!selectedCoach) return;

    const coachId = String(selectedCoach.userId || selectedCoach.id || "");
    const coachName = (selectedCoach.name || "").toLowerCase().trim();

    const realAssigned = customersList
      .filter((c) => {
        // Must have a valid membership
        if (
          !c.plan ||
          c.plan === "No Active Plan" ||
          c.status === "No Membership"
        )
          return false;

        const custTrainerId = String(c.assignedTrainer || "");
        const custTrainerName = (c.assignedTrainerName || "")
          .toLowerCase()
          .trim();

        return (
          (custTrainerId &&
            (custTrainerId === coachId ||
              custTrainerId === String(selectedCoach.id) ||
              custTrainerId === String(selectedCoach.userId))) ||
          (custTrainerName &&
            (custTrainerName === coachName ||
              coachName.includes(custTrainerName) ||
              custTrainerName.includes(coachName)))
        );
      })
      .map((c, idx) => ({
        id: c.id || `ACT-${101 + idx}`,
        userId: c.userId,
        name: c.name,
        email: c.email,
        phone: c.phone || "N/A",
        program: c.plan,
        goal: "Athletic Hypertrophy & Conditioning",
        slot: `${selectedCoach.shift ? selectedCoach.shift.split("(")[0].trim() : "07:00 AM - 08:00 AM"} (Mon-Sat)`,
        status: "Active",
        progress: "35%",
      }));

    setCoachClients((prev) => ({
      ...prev,
      active: realAssigned,
    }));
  }, [selectedCoach, customersList]);

  const { cmsData, updateFullCMS, updateSection, resetToDefaults } =
    useLandingPageCMS();

  const [plansList, setPlansList] = useState(() => {
    return cmsData?.memberships && cmsData.memberships.length > 0
      ? cmsData.memberships
      : [
        {
          id: "PLN-1",
          tierKey: "pro",
          name: "PRO MEMBERSHIP",
          badge: "PAMS ALL-ACCESS PASS",
          subBadge: "BIOMETRIC UNLOCKED • 24/7 ACCESS",
          price: 2499,
          quarterlyPrice: 6999,
          annualPrice: 24999,
          duration: "Monthly",
          description:
            "All-access strength arena, cardio amphitheater, bio-hacking sauna lounge, & automated 3D body composition telemetry tracking.",
          perks:
            "All-Access Gym Floor & Cardio Zone, Biometric Smart Locker Activation, 3D Body Composition Bio-Scan, Sauna & Recovery Lounge",
          services: [
            {
              id: "srv-1",
              name: "All-Access Gym Floor & Cardio Zone",
              category: "Facility Access",
              included: true,
            },
            {
              id: "srv-2",
              name: "Biometric Smart Locker Activation",
              category: "Amenities",
              included: true,
            },
            {
              id: "srv-3",
              name: "3D Body Composition Bio-Scan",
              category: "Technology",
              included: true,
            },
            {
              id: "srv-4",
              name: "Sauna & Recovery Lounge Access",
              category: "Wellness",
              included: true,
            },
            {
              id: "srv-5",
              name: "Titan Companion Mobile App Access",
              category: "Technology",
              included: true,
            },
            {
              id: "srv-6",
              name: "Complimentary Towel Service",
              category: "Amenities",
              included: true,
            },
            {
              id: "srv-7",
              name: "Dedicated Master Coach (4 Sessions/mo)",
              category: "Coaching",
              included: false,
            },
            {
              id: "srv-8",
              name: "Unlimited Cryotherapy Chambers Access",
              category: "Wellness",
              included: false,
            },
          ],
        },
        {
          id: "PLN-2",
          tierKey: "elite",
          name: "ELITE VIP ATHLETE STATUS",
          badge: "VIP ATHLETE STATUS",
          subBadge: "CRYOTHERAPY • HYDRO SUITE • GUEST PERKS",
          price: 4999,
          quarterlyPrice: 12999,
          annualPrice: 49999,
          duration: "Monthly",
          description:
            "VIP priority access, cryotherapy chambers, hydro-massage therapy suite, custom micro-nutrient bar access, and unlimited guest privileges.",
          perks:
            "Unlimited Cryotherapy Chambers Access, Private Hydro-Massage Therapy Suite, Dedicated VIP Keycard Locker Lounge, Free Daily Micro-Nutrient Shake Bar",
          services: [
            {
              id: "srv-1",
              name: "All-Access Gym Floor & Cardio Zone",
              category: "Facility Access",
              included: true,
            },
            {
              id: "srv-2",
              name: "Biometric Smart Locker Activation",
              category: "Amenities",
              included: true,
            },
            {
              id: "srv-3",
              name: "3D Body Composition Bio-Scan",
              category: "Technology",
              included: true,
            },
            {
              id: "srv-4",
              name: "Unlimited Cryotherapy Chambers Access",
              category: "Wellness",
              included: true,
            },
            {
              id: "srv-5",
              name: "Private Hydro-Massage Therapy Suite",
              category: "Wellness",
              included: true,
            },
            {
              id: "srv-6",
              name: "Dedicated VIP Keycard Locker Lounge",
              category: "Amenities",
              included: true,
            },
            {
              id: "srv-7",
              name: "Free Daily Micro-Nutrient Shake Bar",
              category: "Nutrition",
              included: true,
            },
            {
              id: "srv-8",
              name: "Unlimited Guest Privileges (2 Passes/mo)",
              category: "Privileges",
              included: true,
            },
          ],
        },
        {
          id: "PLN-3",
          tierKey: "pt",
          name: "PT VIP COACHING MANUAL",
          badge: "1-ON-1 MASTER COACHING",
          subBadge: "DEDICATED COACH • 3D BIO-SCANS • MEAL MATRIX",
          price: 9999,
          quarterlyPrice: 26999,
          annualPrice: 99999,
          duration: "Monthly",
          description:
            "Dedicated Master Personal Trainer, tailored meal plans, weekly 3D muscle bio-scans, dynamic heart-rate telemetry, and 24/7 direct coach WhatsApp line.",
          perks:
            "Dedicated Master Fitness Coach, Custom Macro & Meal Matrix, Weekly 3D Muscle Bio-Scans, Live Heart-Rate Telemetry, Private 1-on-1 Training Bay",
          services: [
            {
              id: "srv-1",
              name: "Dedicated Master Personal Trainer",
              category: "Coaching",
              included: true,
            },
            {
              id: "srv-2",
              name: "Custom Macro & Meal Matrix Protocols",
              category: "Nutrition",
              included: true,
            },
            {
              id: "srv-3",
              name: "Weekly 3D Muscle Bio-Scans & Audits",
              category: "Technology",
              included: true,
            },
            {
              id: "srv-4",
              name: "Live Heart-Rate & Telemetry Sync",
              category: "Technology",
              included: true,
            },
            {
              id: "srv-5",
              name: "Private 1-on-1 Training Bay Access",
              category: "Facility Access",
              included: true,
            },
            {
              id: "srv-6",
              name: "Unlimited Cryotherapy & Hydro Suites",
              category: "Wellness",
              included: true,
            },
            {
              id: "srv-7",
              name: "24/7 Direct WhatsApp Coach Priority Line",
              category: "Coaching",
              included: true,
            },
            {
              id: "srv-8",
              name: "Complimentary Pre-Workout & Intra-Fuel Shakes",
              category: "Nutrition",
              included: true,
            },
          ],
        },
      ];
  });

  useEffect(() => {
    if (cmsData?.memberships && cmsData.memberships.length > 0) {
      setPlansList(cmsData.memberships);
    }
  }, [cmsData?.memberships]);

  // Membership Plan & Services Editor State
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [planEditForm, setPlanEditForm] = useState(null);
  const [newServiceName, setNewServiceName] = useState("");
  const [newServiceCategory, setNewServiceCategory] =
    useState("Facility Access");
  const [serviceCategoryFilter, setServiceCategoryFilter] = useState("All");

  const handleSaveEditedPlan = () => {
    if (!planEditForm) return;

    // Compile perks summary from included services
    const includedPerksSummary = (planEditForm.services || [])
      .filter((s) => s.included)
      .map((s) => s.name)
      .slice(0, 4)
      .join(", ");

    const updatedPlan = {
      ...planEditForm,
      perks: includedPerksSummary || planEditForm.perks,
    };

    const updatedPlansList = plansList.map((p) =>
      p.id === updatedPlan.id ? updatedPlan : p,
    );
    setPlansList(updatedPlansList);
    setSelectedPlan(updatedPlan);

    // Synchronize to CMS and localStorage so landing page updates live!
    if (updateSection) {
      updateSection("memberships", updatedPlansList);
    }
    try {
      localStorage.setItem("pams_membership_plans", JSON.stringify(updatedPlansList));
      localStorage.setItem("titan_membership_plans", JSON.stringify(updatedPlansList));
      window.dispatchEvent(new CustomEvent("pams_memberships_updated", { detail: updatedPlansList }));
    } catch (e) { }

    showToast(
      `✓ Membership Plan "${updatedPlan.name}" & services updated live on Landing Page!`,
    );
    setActiveTab("membership-mgmt");
  };

  // Restore original membership plans and services from landing page defaults
  const handleRestoreOriginalPlans = () => {
    if (
      window.confirm(
        "Reset all membership plans & services to the original landing page specifications?",
      )
    ) {
      const original =
        typeof defaultLandingData !== "undefined" && defaultLandingData?.memberships
          ? defaultLandingData.memberships
          : [
            {
              id: "PLN-1",
              tierKey: "pro",
              name: "PRO MEMBERSHIP",
              badge: "PAMS ALL-ACCESS PASS",
              subBadge: "BIOMETRIC UNLOCKED • 24/7 ACCESS",
              price: 2499,
              quarterlyPrice: 6999,
              annualPrice: 24999,
              duration: "Monthly",
              description:
                "All-access strength arena, cardio amphitheater, bio-hacking sauna lounge, & automated 3D body composition telemetry tracking.",
              perks:
                "All-Access Gym Floor & Cardio Zone, Biometric Smart Locker Activation, 3D Body Composition Bio-Scan, Sauna & Recovery Lounge",
              services: [
                {
                  id: "srv-1",
                  name: "All-Access Gym Floor & Cardio Zone",
                  category: "Facility Access",
                  included: true,
                },
                {
                  id: "srv-2",
                  name: "Biometric Smart Locker Activation",
                  category: "Amenities",
                  included: true,
                },
                {
                  id: "srv-3",
                  name: "3D Body Composition Bio-Scan",
                  category: "Technology",
                  included: true,
                },
                {
                  id: "srv-4",
                  name: "Sauna & Recovery Lounge Access",
                  category: "Wellness",
                  included: true,
                },
                {
                  id: "srv-5",
                  name: "Titan Companion Mobile App Access",
                  category: "Technology",
                  included: true,
                },
                {
                  id: "srv-6",
                  name: "Complimentary Towel Service",
                  category: "Amenities",
                  included: true,
                },
                {
                  id: "srv-7",
                  name: "Dedicated Master Coach (4 Sessions/mo)",
                  category: "Coaching",
                  included: false,
                },
                {
                  id: "srv-8",
                  name: "Unlimited Cryotherapy Chambers Access",
                  category: "Wellness",
                  included: false,
                },
              ],
            },
            {
              id: "PLN-2",
              tierKey: "elite",
              name: "ELITE VIP ATHLETE STATUS",
              badge: "VIP ATHLETE STATUS",
              subBadge: "CRYOTHERAPY • HYDRO SUITE • GUEST PERKS",
              price: 4999,
              quarterlyPrice: 12999,
              annualPrice: 49999,
              duration: "Monthly",
              description:
                "VIP priority access, cryotherapy chambers, hydro-massage therapy suite, custom micro-nutrient bar access, and unlimited guest privileges.",
              perks:
                "Unlimited Cryotherapy Chambers Access, Private Hydro-Massage Therapy Suite, Dedicated VIP Keycard Locker Lounge, Free Daily Micro-Nutrient Shake Bar",
              services: [
                {
                  id: "srv-1",
                  name: "All-Access Gym Floor & Cardio Zone",
                  category: "Facility Access",
                  included: true,
                },
                {
                  id: "srv-2",
                  name: "Biometric Smart Locker Activation",
                  category: "Amenities",
                  included: true,
                },
                {
                  id: "srv-3",
                  name: "3D Body Composition Bio-Scan",
                  category: "Technology",
                  included: true,
                },
                {
                  id: "srv-4",
                  name: "Unlimited Cryotherapy Chambers Access",
                  category: "Wellness",
                  included: true,
                },
                {
                  id: "srv-5",
                  name: "Private Hydro-Massage Therapy Suite",
                  category: "Wellness",
                  included: true,
                },
                {
                  id: "srv-6",
                  name: "Dedicated VIP Keycard Locker Lounge",
                  category: "Amenities",
                  included: true,
                },
                {
                  id: "srv-7",
                  name: "Free Daily Micro-Nutrient Shake Bar",
                  category: "Nutrition",
                  included: true,
                },
                {
                  id: "srv-8",
                  name: "Unlimited Guest Privileges (2 Passes/mo)",
                  category: "Privileges",
                  included: true,
                },
              ],
            },
            {
              id: "PLN-3",
              tierKey: "pt",
              name: "PT VIP COACHING MANUAL",
              badge: "1-ON-1 MASTER COACHING",
              subBadge: "DEDICATED COACH • 3D BIO-SCANS • MEAL MATRIX",
              price: 9999,
              quarterlyPrice: 26999,
              annualPrice: 99999,
              duration: "Monthly",
              description:
                "Dedicated Master Personal Trainer, tailored meal plans, weekly 3D muscle bio-scans, dynamic heart-rate telemetry, and 24/7 direct coach WhatsApp line.",
              perks:
                "Dedicated Master Fitness Coach, Custom Macro & Meal Matrix, Weekly 3D Muscle Bio-Scans, Live Heart-Rate Telemetry, Private 1-on-1 Training Bay",
              services: [
                {
                  id: "srv-1",
                  name: "Dedicated Master Personal Trainer",
                  category: "Coaching",
                  included: true,
                },
                {
                  id: "srv-2",
                  name: "Custom Macro & Meal Matrix Protocols",
                  category: "Nutrition",
                  included: true,
                },
                {
                  id: "srv-3",
                  name: "Weekly 3D Muscle Bio-Scans & Audits",
                  category: "Technology",
                  included: true,
                },
                {
                  id: "srv-4",
                  name: "Live Heart-Rate & Telemetry Sync",
                  category: "Technology",
                  included: true,
                },
                {
                  id: "srv-5",
                  name: "Private 1-on-1 Training Bay Access",
                  category: "Facility Access",
                  included: true,
                },
                {
                  id: "srv-6",
                  name: "Unlimited Cryotherapy & Hydro Suites",
                  category: "Wellness",
                  included: true,
                },
                {
                  id: "srv-7",
                  name: "24/7 Direct WhatsApp Coach Priority Line",
                  category: "Coaching",
                  included: true,
                },
                {
                  id: "srv-8",
                  name: "Complimentary Pre-Workout & Intra-Fuel Shakes",
                  category: "Nutrition",
                  included: true,
                },
              ],
            },
          ];

      setPlansList(original);
      if (updateSection) {
        updateSection("memberships", original);
      }
      try {
        localStorage.setItem("pams_membership_plans", JSON.stringify(original));
        localStorage.setItem("titan_membership_plans", JSON.stringify(original));
        window.dispatchEvent(new CustomEvent("pams_memberships_updated", { detail: original }));
      } catch (e) { }
      showToast(
        "🔄 Membership plans restored to original landing page services data!",
      );
    }
  };

  // Multi-Tier Attendance & Biometric Gate Control States (Customer, Trainer, Receptionist)
  const [attendanceSubTab, setAttendanceSubTab] = useState("customers"); // 'customers' | 'trainers' | 'receptionists' | 'all'
  const [attendanceSearch, setAttendanceSearch] = useState("");
  const [attendanceStatusFilter, setAttendanceStatusFilter] = useState("all"); // 'all' | 'active' | 'inactive'
  const [showManualAttendanceModal, setShowManualAttendanceModal] = useState(false);
  const [manualAttendanceForm, setManualAttendanceForm] = useState({
    category: "customer", // 'customer' | 'trainer' | 'receptionist'
    userId: "",
    name: "",
    gate: "Turnstile Gate Alpha-1",
    status: "Active Inside",
    timeIn: "08:30 AM",
    timeOut: "--",
    shift: "Morning (06:00 AM - 02:00 PM)",
    zone: "Main Strength Floor",
    desk: "Front Desk Alpha Terminal",
  });

  const [customerAttendanceList, setCustomerAttendanceList] = useState([]);
  const [trainerAttendanceList, setTrainerAttendanceList] = useState([]);
  const [receptionistAttendanceList, setReceptionistAttendanceList] = useState([]);

  // Combined legacy support for attendanceLogs
  const attendanceLogs = customerAttendanceList;

  // Toggle Customer Check-in / Check-out status
  const handleToggleCustomerAttendance = (id) => {
    setCustomerAttendanceList((prev) =>
      prev.map((c) => {
        if (c.id === id || c.memberId === id) {
          const isInside = c.status === "Active Inside";
          const now = new Date().toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
          });
          return {
            ...c,
            status: isInside ? "Checked Out" : "Active Inside",
            timeOut: isInside ? now : "--",
            duration: isInside ? "Session Completed" : "Active Now",
          };
        }
        return c;
      })
    );
    showToast("✓ Turnstile access state updated for member!");
  };

  // Toggle Trainer duty status
  const handleToggleTrainerDuty = (id, newStatus) => {
    const trainer = trainersList.find((t) => t.id === id || t.userId === id || t.name === id);
    const trainerName = trainer?.name || id;
    const trainerShift = trainer?.shift || "06:00 AM - 02:00 PM";
    const trainerEmail = trainer?.email || "";
    const trainerUserId = trainer?.userId || id;

    let updatedRec = null;
    if (newStatus === "On Duty") {
      updatedRec = startStaffDutySession(id, trainerName, "trainer", trainerShift, trainerEmail, trainerUserId);
    } else {
      updatedRec = endStaffDutySession(id, trainerName, "trainer", trainerShift, trainerEmail, trainerUserId);
    }

    setTrainerAttendanceList((prev) =>
      prev.map((t) =>
        t.id === id || t.trainerId === id || t.userId === id || t.name === trainerName
          ? {
            ...t,
            status: newStatus,
            timeIn: updatedRec?.timeIn || t.timeIn,
            timeOut: updatedRec?.timeOut || t.timeOut,
            dutyHours: updatedRec?.dutyHours || t.dutyHours,
          }
          : t
      )
    );
    setTrainersList((prev) =>
      prev.map((t) =>
        t.id === id || t.userId === id || t.name === trainerName
          ? {
            ...t,
            status: newStatus,
            dutyHours: updatedRec?.dutyHours || t.dutyHours,
            timeIn: updatedRec?.timeIn || t.timeIn,
            timeOut: updatedRec?.timeOut || t.timeOut,
          }
          : t
      )
    );
    showToast(
      newStatus === "On Duty"
        ? `✓ Coach ${trainerName} clocked in at ${updatedRec?.timeIn || "now"} (On Duty)`
        : `✓ Coach ${trainerName} clocked out at ${updatedRec?.timeOut || "now"} • ${updatedRec?.dutyHours || "0.0 hrs"} logged`
    );
  };

  // Toggle Receptionist duty status
  const handleToggleReceptionistDuty = (id, newStatus) => {
    const staff = receptionistsList.find((r) => r.id === id || r.userId === id || r.name === id);
    const staffName = staff?.name || id;
    const staffShift = staff?.shift || "06:00 AM - 02:00 PM";
    const staffEmail = staff?.email || "";
    const staffUserId = staff?.userId || id;

    let updatedRec = null;
    if (newStatus === "Online") {
      updatedRec = startStaffDutySession(id, staffName, "receptionist", staffShift, staffEmail, staffUserId);
    } else {
      updatedRec = endStaffDutySession(id, staffName, "receptionist", staffShift, staffEmail, staffUserId);
    }

    setReceptionistAttendanceList((prev) =>
      prev.map((r) =>
        r.id === id || r.staffId === id || r.userId === id || r.name === staffName
          ? {
            ...r,
            status: newStatus,
            timeIn: updatedRec?.timeIn || r.timeIn,
            timeOut: updatedRec?.timeOut || r.timeOut,
            dutyHours: updatedRec?.dutyHours || r.dutyHours,
          }
          : r
      )
    );
    setReceptionistsList((prev) =>
      prev.map((r) =>
        r.id === id || r.userId === id || r.name === staffName
          ? {
            ...r,
            status: newStatus,
            dutyHours: updatedRec?.dutyHours || r.dutyHours,
            timeIn: updatedRec?.timeIn || r.timeIn,
            timeOut: updatedRec?.timeOut || r.timeOut,
          }
          : r
      )
    );
    showToast(
      newStatus === "Online"
        ? `✓ Front Desk ${staffName} clocked in at ${updatedRec?.timeIn || "now"} (Online)`
        : `✓ Front Desk ${staffName} clocked out at ${updatedRec?.timeOut || "now"} • ${updatedRec?.dutyHours || "0.0 hrs"} logged`
    );
  };

  // Export Comprehensive Attendance Ledger to CSV
  const handleExportAttendanceCSV = () => {
    let headers = [];
    let rows = [];
    let filename = "";

    if (attendanceSubTab === "customers") {
      headers = [
        "Log ID",
        "Member ID",
        "Member Name",
        "Email",
        "Plan",
        "Gate Terminal",
        "Time In",
        "Time Out",
        "Duration",
        "Status",
        "Verification",
      ];
      rows = customerAttendanceList.map((c) => [
        c.id,
        c.memberId,
        `"${c.name}"`,
        `"${c.email}"`,
        `"${c.plan}"`,
        `"${c.gate}"`,
        c.timeIn,
        c.timeOut,
        `"${c.duration}"`,
        c.status,
        `"${c.verification}"`,
      ]);
      filename = `Customer_Attendance_Ledger_${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;
    } else if (attendanceSubTab === "trainers") {
      headers = [
        "Log ID",
        "Trainer ID",
        "Coach Name",
        "Specialization",
        "Shift Timings",
        "Time In",
        "Time Out",
        "Duty Hours",
        "Status",
        "Floor Zone",
      ];
      rows = trainerAttendanceList.map((t) => [
        t.id,
        t.trainerId,
        `"${t.name}"`,
        `"${t.spec}"`,
        `"${t.shift}"`,
        t.timeIn,
        t.timeOut,
        t.dutyHours,
        t.status,
        `"${t.zone}"`,
      ]);
      filename = `Trainer_Coach_Attendance_${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;
    } else if (attendanceSubTab === "receptionists") {
      headers = [
        "Log ID",
        "Staff ID",
        "Receptionist Name",
        "Desk Station",
        "Shift Timings",
        "Time In",
        "Time Out",
        "Duty Hours",
        "Status",
        "Scans Processed",
      ];
      rows = receptionistAttendanceList.map((r) => [
        r.id,
        r.staffId,
        `"${r.name}"`,
        `"${r.desk}"`,
        `"${r.shift}"`,
        r.timeIn,
        r.timeOut,
        r.dutyHours,
        r.status,
        r.scansProcessed,
      ]);
      filename = `Receptionist_Staff_Attendance_${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;
    } else {
      headers = [
        "Category",
        "ID",
        "Name",
        "Assigned Gate / Shift",
        "Time In",
        "Time Out",
        "Status",
      ];
      rows = [
        ...customerAttendanceList.map((c) => [
          "Customer",
          c.memberId,
          `"${c.name}"`,
          `"${c.gate}"`,
          c.timeIn,
          c.timeOut,
          c.status,
        ]),
        ...trainerAttendanceList.map((t) => [
          "Trainer",
          t.trainerId,
          `"${t.name}"`,
          `"${t.shift}"`,
          t.timeIn,
          t.timeOut,
          t.status,
        ]),
        ...receptionistAttendanceList.map((r) => [
          "Receptionist",
          r.staffId,
          `"${r.name}"`,
          `"${r.desk}"`,
          r.timeIn,
          r.timeOut,
          r.status,
        ]),
      ];
      filename = `All_Gym_Attendance_Ledger_${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;
    }

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`✓ Exported ${filename} successfully!`);
  };

  // Add / Punch Manual Attendance Record
  const handleSaveManualAttendance = (e) => {
    e.preventDefault();
    const nowTime = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const logId = `LOG-${Date.now().toString().slice(-4)}`;

    if (manualAttendanceForm.category === "customer") {
      const newRec = {
        id: logId,
        memberId: manualAttendanceForm.userId || `TP-CUST-${Date.now().toString().slice(-3)}`,
        name: manualAttendanceForm.name,
        email: `${manualAttendanceForm.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
        plan: "ELITE VIP ATHLETE STATUS",
        gate: manualAttendanceForm.gate || "Turnstile Gate Alpha-1",
        timeIn: manualAttendanceForm.timeIn || nowTime,
        timeOut: manualAttendanceForm.status === "Active Inside" ? "--" : nowTime,
        duration: manualAttendanceForm.status === "Active Inside" ? "Just Checked In" : "1h 15m",
        status: manualAttendanceForm.status,
        verification: "Manual Admin Pass Punch",
        rfid: `RFID-${Date.now().toString().slice(-4)}`,
        date: new Date().toISOString().slice(0, 10),
      };
      setCustomerAttendanceList([newRec, ...customerAttendanceList]);
      showToast(`✓ Logged attendance entry for customer: ${manualAttendanceForm.name}`);
    } else if (manualAttendanceForm.category === "trainer") {
      const staffId = manualAttendanceForm.userId || `TRN-${Date.now().toString().slice(-3)}`;
      const staffName = manualAttendanceForm.name;
      const isDutyOn = manualAttendanceForm.status === "On Duty" || manualAttendanceForm.status === "Active Inside";

      let dutyRec = null;
      if (isDutyOn) {
        dutyRec = startStaffDutySession(staffId, staffName, "trainer", manualAttendanceForm.shift || "06:00 AM - 02:00 PM");
      } else {
        dutyRec = endStaffDutySession(staffId, staffName, "trainer", manualAttendanceForm.shift || "06:00 AM - 02:00 PM");
      }

      const newRec = {
        id: logId,
        trainerId: staffId,
        name: staffName,
        spec: "Master Strength Coach",
        shift: manualAttendanceForm.shift || "Morning (06:00 AM - 02:00 PM)",
        timeIn: dutyRec?.timeIn || manualAttendanceForm.timeIn || nowTime,
        timeOut: isDutyOn ? "--" : (dutyRec?.timeOut || nowTime),
        dutyHours: dutyRec?.dutyHours || (isDutyOn ? "0.1 hrs" : "0.0 hrs"),
        status: isDutyOn ? "On Duty" : "Off Duty",
        zone: manualAttendanceForm.zone || "Main Olympic Floor",
        clientsToday: 1,
      };
      setTrainerAttendanceList([newRec, ...trainerAttendanceList]);
      setTrainersList((prev) =>
        prev.map((t) => (t.id === staffId || t.name === staffName ? { ...t, status: newRec.status, dutyHours: newRec.dutyHours } : t))
      );
      showToast(`✓ Logged shift duty for coach: ${manualAttendanceForm.name}`);
    } else {
      const staffId = manualAttendanceForm.userId || `REC-${Date.now().toString().slice(-3)}`;
      const staffName = manualAttendanceForm.name;
      const isOnline = manualAttendanceForm.status === "Online" || manualAttendanceForm.status === "Active Inside";

      let dutyRec = null;
      if (isOnline) {
        dutyRec = startStaffDutySession(staffId, staffName, "receptionist", manualAttendanceForm.shift || "06:00 AM - 02:00 PM");
      } else {
        dutyRec = endStaffDutySession(staffId, staffName, "receptionist", manualAttendanceForm.shift || "06:00 AM - 02:00 PM");
      }

      const newRec = {
        id: logId,
        staffId: staffId,
        name: staffName,
        desk: manualAttendanceForm.desk || "Front Desk Concierge Alpha",
        shift: manualAttendanceForm.shift || "Morning (06:00 AM - 02:00 PM)",
        timeIn: dutyRec?.timeIn || manualAttendanceForm.timeIn || nowTime,
        timeOut: isOnline ? "--" : (dutyRec?.timeOut || nowTime),
        dutyHours: dutyRec?.dutyHours || (isOnline ? "0.1 hrs" : "0.0 hrs"),
        status: isOnline ? "Online" : "Offline",
        scansProcessed: 12,
      };
      setReceptionistAttendanceList([newRec, ...receptionistAttendanceList]);
      setReceptionistsList((prev) =>
        prev.map((r) => (r.id === staffId || r.name === staffName ? { ...r, status: newRec.status, dutyHours: newRec.dutyHours } : r))
      );
      showToast(`✓ Logged terminal duty for front desk: ${manualAttendanceForm.name}`);
    }

    setShowManualAttendanceModal(false);
    setManualAttendanceForm({
      category: "customer",
      userId: "",
      name: "",
      gate: "Turnstile Gate Alpha-1",
      status: "Active Inside",
      timeIn: "08:30 AM",
      timeOut: "--",
      shift: "Morning (06:00 AM - 02:00 PM)",
      zone: "Main Strength Floor",
      desk: "Front Desk Alpha Terminal",
    });
  };

  const [notificationsList, setNotificationsList] = useState([
    {
      id: "NTF-1",
      title: "Biometric Gate Update",
      msg: "Scanner Terminal A1 firmware updated to v3.4.",
      target: "All Staff",
      time: "10 mins ago",
    },
    {
      id: "NTF-2",
      title: "Membership Expiry Alert",
      msg: "Automated renewal notices active.",
      target: "Due Customers",
      time: "1 hour ago",
    },
    {
      id: "NTF-3",
      title: "Masterclass Workshop",
      msg: "Powerlifting clinic scheduled for Saturday at 5 PM.",
      target: "All Customers",
      time: "3 hours ago",
    },
  ]);

  const [enquiriesList, setEnquiriesList] = useState([]);
  const [showAddEnquiryModal, setShowAddEnquiryModal] = useState(false);
  const [enquiryFilter, setEnquiryFilter] = useState("all");
  const [enquirySearch, setEnquirySearch] = useState("");
  const [supportSubTab, setSupportSubTab] = useState("help-center"); // "help-center" | "leads"
  const [activePolicyModal, setActivePolicyModal] = useState(null); // null | "privacy" | "terms" | "foss"
  const [activeFaqCategory, setActiveFaqCategory] = useState("account"); // "account" | "passes" | "arena" | "billing"
  const [expandedFaqItem, setExpandedFaqItem] = useState(null);
  const [newEnquiryForm, setNewEnquiryForm] = useState({
    name: "",
    phone: "",
    email: "",
    goal: "Muscle Gain & Hypertrophy",
    source: "Walk-in Visitor",
    notes: "",
  });

  const fetchEnquiries = async () => {
    try {
      const res = await api.get("/api/enquiries");
      if (res.data?.status === "success" && Array.isArray(res.data?.data)) {
        setEnquiriesList(
          res.data.data.map((enq) => ({
            id: enq.enquiryId || (enq._id ? `ENQ-${String(enq._id).slice(-4)}` : `ENQ-${Math.floor(100 + Math.random() * 900)}`),
            _id: enq._id,
            enquiryId: enq.enquiryId,
            name: enq.name,
            email: enq.email && enq.email !== "N/A" ? enq.email : "N/A",
            phone: enq.phone,
            goal: enq.goal || "Muscle Gain & Strength",
            source: enq.source || "Walk-in Visitor",
            status: enq.status || "New Lead",
            notes: enq.notes || "",
            capturedBy: enq.capturedBy || "Front Desk Receptionist",
            date: enq.date || (enq.createdAt ? enq.createdAt.slice(0, 10) : new Date().toISOString().slice(0, 10)),
            createdAt: enq.createdAt,
          }))
        );
      }
    } catch (err) {
      console.warn("Error fetching enquiries in Admin:", err);
    }
  };

  const handleUpdateEnquiryStatus = async (targetId, newStatus) => {
    try {
      await api.put(`/api/enquiries/${targetId}`, { status: newStatus });
      setEnquiriesList((prev) =>
        prev.map((e) =>
          e.id === targetId || e._id === targetId || e.enquiryId === targetId
            ? { ...e, status: newStatus }
            : e
        )
      );
      showToast(`✓ Lead status updated to "${newStatus}"!`);
    } catch (err) {
      console.error("Error updating enquiry status:", err);
      showToast("Failed to update lead status");
    }
  };

  const handleDeleteEnquiry = async (targetId, name) => {
    try {
      await api.delete(`/api/enquiries/${targetId}`);
      setEnquiriesList((prev) =>
        prev.filter(
          (e) => e.id !== targetId && e._id !== targetId && e.enquiryId !== targetId
        )
      );
      showToast(`✓ Prospect lead for ${name} removed`);
    } catch (err) {
      console.error("Error deleting lead:", err);
      showToast("Failed to delete enquiry lead");
    }
  };

  const handleCreateAdminEnquiry = async (e) => {
    e.preventDefault();
    if (!newEnquiryForm.name || !newEnquiryForm.phone) {
      showToast("Please enter prospect name and phone number");
      return;
    }
    try {
      const payload = {
        name: newEnquiryForm.name,
        phone: newEnquiryForm.phone,
        email: newEnquiryForm.email || "N/A",
        goal: newEnquiryForm.goal,
        source: newEnquiryForm.source,
        notes: newEnquiryForm.notes,
        capturedBy: "Admin Command HQ",
      };
      const res = await api.post("/api/enquiries", payload);
      if (res.data?.status === "success") {
        fetchEnquiries();
        setShowAddEnquiryModal(false);
        setNewEnquiryForm({
          name: "",
          phone: "",
          email: "",
          goal: "Muscle Gain & Hypertrophy",
          source: "Walk-in Visitor",
          notes: "",
        });
        showToast(`✓ Prospect lead created for ${payload.name}!`);
      }
    } catch (err) {
      console.error("Error creating enquiry from Admin:", err);
      showToast(err.response?.data?.message || "Failed to create prospect lead");
    }
  };

  // ========================================================
  // REAL-TIME MULTI-DASHBOARD NOTIFICATION SYNTHESIS ENGINE
  // ========================================================
  const [adminReadNotifs, setAdminReadNotifs] = useState(() => {
    try {
      const saved = localStorage.getItem("titan_admin_read_notifs");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [adminDismissedNotifs, setAdminDismissedNotifs] = useState(() => {
    try {
      const saved = localStorage.getItem("titan_admin_dismissed_notifs");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [customBroadcasts, setCustomBroadcasts] = useState(() => {
    try {
      const saved = localStorage.getItem("titan_admin_custom_broadcasts");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [headerNotifDropdownOpen, setHeaderNotifDropdownOpen] = useState(false);
  const notifDropdownRef = useRef(null);

  // Close notification popover when clicking anywhere outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notifDropdownRef.current &&
        !notifDropdownRef.current.contains(event.target)
      ) {
        setHeaderNotifDropdownOpen(false);
      }
    };
    if (headerNotifDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [headerNotifDropdownOpen]);

  // Pinned notifications persistence
  const [pinnedNotifIds, setPinnedNotifIds] = useState(() => {
    try {
      const saved = localStorage.getItem("titan_admin_pinned_notifs");
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const togglePinNotification = (id) => {
    setPinnedNotifIds((prev) => {
      const next = new Set(prev);
      const isPinning = !next.has(id);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      try {
        localStorage.setItem("titan_admin_pinned_notifs", JSON.stringify(Array.from(next)));
      } catch { }
      showToast(isPinning ? "📌 Notification pinned to top" : "Notification unpinned");
      return next;
    });
  };

  // Live aggregated notifications from all active gym system modules
  const allAdminNotifications = useMemo(() => {
    const list = [];

    // 1. Biometric Turnstile & Gate Check-Ins (Customer Attendance)
    customerAttendanceList.forEach((att, idx) => {
      list.push({
        id: `NOTIF-CHK-${att.id || att.memberId || idx}`,
        category: "checkin",
        title: `Turnstile Check-In: ${att.name || "Titan Athlete"}`,
        desc: `${att.name || "Member"} passed through ${att.gate || "Gate Alpha-1"} (${att.timeIn || "08:00 AM"}) using ${att.verification || "Biometric NFC Pass"}. Current status: ${att.status || "Active Inside"}.`,
        source: "Customer Dashboard / Biometric Gate",
        time: att.timeIn ? `Today, ${att.timeIn}` : "Today",
        meta: `${att.gate || "Alpha-1"} • ${att.plan || "PRO"}`,
        actionLabel: "View Turnstiles",
        actionTab: "attendance-monitoring",
        priority: "Normal",
        timestamp: Date.now() - idx * 1000 * 60 * 12,
      });
    });

    // 2. New Customer Registrations & Onboardings
    customersList.forEach((cust, idx) => {
      list.push({
        id: `NOTIF-ONB-${cust.userId || cust.id || idx}`,
        category: "onboarding",
        title: `New Athlete Onboarded: ${cust.name}`,
        desc: `${cust.name} onboarded with ${cust.plan || cust.membershipPlan || "PRO MEMBERSHIP"}. Assigned Coach: ${cust.assignedTrainerName || "Unassigned"}. Telemetry profile initialized.`,
        source: "Customer Registration Portal",
        time: cust.createdAt ? new Date(cust.createdAt).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "Recent",
        meta: `${cust.plan || "Active"} • ${cust.status || "Active"}`,
        actionLabel: "Manage Athlete",
        actionTab: "customer-mgmt",
        priority: "Normal",
        timestamp: cust.createdAt ? new Date(cust.createdAt).getTime() : Date.now() - (idx + 5) * 1000 * 60 * 30,
      });
    });

    // 3. Billing & Payment Transactions
    paymentsList.forEach((pay, idx) => {
      const invId = pay.id || pay.invoiceId || (pay._id ? `INV-${String(pay._id).slice(-4)}` : `INV-${idx + 101}`);
      list.push({
        id: `NOTIF-PAY-${invId}`,
        category: "payment",
        title: `Payment Settled: ₹${Number(pay.amount || 0).toLocaleString("en-IN")}`,
        desc: `Invoice ${invId} for ${pay.customer || "Athlete"} (${pay.plan || pay.planOrItem || "Membership"}) settled successfully via ${pay.method || "Online Payment"}.`,
        source: "Billing Engine / Razorpay",
        time: pay.date || "Recent",
        meta: `₹${Number(pay.amount || 0).toLocaleString("en-IN")} • ${pay.status || "Paid"}`,
        actionLabel: "View Billing",
        actionTab: "payment-billing",
        priority: "High",
        timestamp: Date.now() - idx * 1000 * 60 * 45,
      });
    });

    // 4. Trainer Floor Shifts & Client Rosters
    trainersList.forEach((t, idx) => {
      list.push({
        id: `NOTIF-TRN-${t.userId || t.id || idx}`,
        category: "trainer",
        title: `Coach On Duty: ${t.name}`,
        desc: `Master Coach ${t.name} (${t.spec || "Strength Coach"}) active on ${t.shift || "Morning Shift"} in ${t.room || "Olympic Floor"}. Clients: ${t.clients || 0}.`,
        source: "Trainer Command / Shift Logs",
        time: "Active Duty",
        meta: `${t.shift ? t.shift.split("(")[0].trim() : "Morning"} • ${t.status || "On Duty"}`,
        actionLabel: "View Trainer",
        actionTab: "trainer-mgmt",
        priority: "Normal",
        timestamp: Date.now() - (idx + 2) * 1000 * 60 * 20,
      });
    });

    // 5. Athlete Feedbacks & 5-Star Reviews
    try {
      const rawFeedbacks = localStorage.getItem("titan_global_feedbacks");
      if (rawFeedbacks) {
        const parsed = JSON.parse(rawFeedbacks);
        if (Array.isArray(parsed)) {
          parsed.forEach((fb, idx) => {
            list.push({
              id: `NOTIF-REV-${fb.id || idx}`,
              category: "review",
              title: `Athlete Review: ${fb.rating || 5}★ Rating`,
              desc: `"${fb.comment || "Outstanding training facility and coaching staff!"}" — ${fb.author || fb.name || "Titan Athlete"}`,
              source: "Customer Feedback & Reviews",
              time: fb.date || "Recent",
              meta: `${fb.rating || 5}★ • ${fb.author || "Athlete"}`,
              actionLabel: "View Members",
              actionTab: "customer-mgmt",
              priority: "Normal",
              timestamp: Date.now() - idx * 1000 * 60 * 60,
            });
          });
        }
      }
    } catch { }

    // 6. Enquiries & Prospect Leads
    enquiriesList.forEach((enq, idx) => {
      list.push({
        id: `NOTIF-ENQ-${enq.id || enq._id || idx}`,
        category: "enquiry",
        title: `New Prospect Lead: ${enq.name}`,
        desc: `Prospect lead registered for ${enq.goal || "Fitness Training"}. Contact: ${enq.phone || enq.email || "N/A"}. Status: ${enq.status || "New Lead"}.`,
        source: enq.capturedBy || enq.source || "Reception Desk",
        time: enq.date || "Recent",
        meta: `${enq.goal || "Lead"} • ${enq.status || "New"}`,
        actionLabel: "View Enquiry",
        actionTab: "enquiry-management",
        priority: "High",
        timestamp: enq.createdAt ? new Date(enq.createdAt).getTime() : Date.now() - idx * 1000 * 60 * 50,
      });
    });

    // 7. Custom Admin Broadcasts
    customBroadcasts.forEach((brd, idx) => {
      list.push({
        ...brd,
        id: brd.id || `NOTIF-BRD-${idx}`,
        category: "broadcast",
        source: brd.source || "Admin Command HQ",
        actionLabel: "View Hub",
        actionTab: "notifications",
        timestamp: brd.timestamp || Date.now() - idx * 1000 * 60,
      });
    });

    // Sort newest first & filter out dismissed
    return list
      .filter((item) => !adminDismissedNotifs.includes(item.id))
      .map((item) => ({
        ...item,
        unread: !adminReadNotifs.includes(item.id),
      }))
      .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  }, [
    customerAttendanceList,
    customersList,
    paymentsList,
    trainersList,
    enquiriesList,
    customBroadcasts,
    adminReadNotifs,
    adminDismissedNotifs,
  ]);

  const unreadNotifsCount = useMemo(() => {
    return allAdminNotifications.filter((n) => n.unread).length;
  }, [allAdminNotifications]);

  const handleMarkAllNotifsRead = () => {
    const allIds = allAdminNotifications.map((n) => n.id);
    const updated = Array.from(new Set([...adminReadNotifs, ...allIds]));
    setAdminReadNotifs(updated);
    try {
      localStorage.setItem("titan_admin_read_notifs", JSON.stringify(updated));
    } catch { }
    showToast("✓ All notifications marked as read!");
  };

  const handleClearAllNotifs = () => {
    const allIds = allAdminNotifications.map((n) => n.id);
    const updated = Array.from(new Set([...adminDismissedNotifs, ...allIds]));
    setAdminDismissedNotifs(updated);
    try {
      localStorage.setItem("titan_admin_dismissed_notifs", JSON.stringify(updated));
    } catch { }
    showToast("🗑️ All notifications cleared from inbox.");
  };

  const handleDismissNotif = (id) => {
    const updated = [...adminDismissedNotifs, id];
    setAdminDismissedNotifs(updated);
    try {
      localStorage.setItem("titan_admin_dismissed_notifs", JSON.stringify(updated));
    } catch { }
    showToast("Notification dismissed");
  };

  const handleSendAdminBroadcast = (broadcastObj) => {
    const updated = [broadcastObj, ...customBroadcasts];
    setCustomBroadcasts(updated);
    try {
      localStorage.setItem("titan_admin_custom_broadcasts", JSON.stringify(updated));
    } catch { }
  };

  const handleSelectNotificationAction = (notif) => {
    if (!adminReadNotifs.includes(notif.id)) {
      const updated = [...adminReadNotifs, notif.id];
      setAdminReadNotifs(updated);
      try {
        localStorage.setItem("titan_admin_read_notifs", JSON.stringify(updated));
      } catch { }
    }
    setHeaderNotifDropdownOpen(false);
    if (notif.actionTab) {
      setActiveTab(notif.actionTab);
    }
  };

  // Save Coach Shift & Timings with live state & MongoDB persistence
  const handleSaveCoachShift = async () => {
    if (!selectedCoach) return;

    // 1. Update local trainersList immediately so Trainer Management cards reflect new shift
    setTrainersList((prev) =>
      prev.map((t) => {
        if (t.id === selectedCoach.id || t.userId === selectedCoach.userId) {
          return {
            ...t,
            shift: coachShiftForm.shift,
            room: coachShiftForm.room,
            days: coachShiftForm.days,
          };
        }
        return t;
      }),
    );

    // 2. Update current selectedCoach state
    setSelectedCoach((prev) => ({
      ...prev,
      shift: coachShiftForm.shift,
      room: coachShiftForm.room,
      days: coachShiftForm.days,
    }));

    // 3. Persist to MongoDB database
    try {
      const targetId = selectedCoach.userId || selectedCoach.id;
      await api.put(`/api/users/${targetId}/shift`, {
        shift: coachShiftForm.shift,
        room: coachShiftForm.room,
        days: coachShiftForm.days,
      });
      showToast(
        `✓ Shift timings updated to "${coachShiftForm.shift}" for Coach ${selectedCoach.name}!`,
      );
    } catch (err) {
      console.log("Error persisting coach shift to database:", err);
      showToast(`✓ Shift timings updated to "${coachShiftForm.shift}"!`);
    }
  };

  // Save Receptionist Shift & Timings with live state & MongoDB persistence
  const handleSaveReceptionistShift = async () => {
    if (!selectedReceptionist) return;

    // 1. Update local receptionistsList state immediately so cards reflect new shift
    setReceptionistsList((prev) =>
      prev.map((r) => {
        if (
          r.id === selectedReceptionist.id ||
          r.userId === selectedReceptionist.userId
        ) {
          return {
            ...r,
            shift: receptionistShiftForm.shift,
            terminal: receptionistShiftForm.terminal,
            days: receptionistShiftForm.days,
          };
        }
        return r;
      }),
    );

    // 2. Update selectedReceptionist state
    setSelectedReceptionist((prev) => ({
      ...prev,
      shift: receptionistShiftForm.shift,
      terminal: receptionistShiftForm.terminal,
      days: receptionistShiftForm.days,
    }));

    // 3. Persist to MongoDB database
    try {
      const targetId = selectedReceptionist.userId || selectedReceptionist.id;
      await api.put(`/api/users/${targetId}/shift`, {
        shift: receptionistShiftForm.shift,
        room: receptionistShiftForm.terminal,
        days: receptionistShiftForm.days,
      });
      showToast(
        `✓ Shift timings updated to "${receptionistShiftForm.shift}" for Receptionist ${selectedReceptionist.name}!`,
      );
    } catch (err) {
      console.log("Error persisting receptionist shift to database:", err);
      showToast(`✓ Shift timings updated to "${receptionistShiftForm.shift}"!`);
    }
  };

  // ========================================================
  // EDIT & DELETE STAFF (TRAINER & RECEPTIONIST) CONTROLLERS
  // ========================================================
  const [showEditStaffModal, setShowEditStaffModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState(null);

  const handleOpenEditStaff = (staff, role) => {
    setEditingStaff({
      ...staff,
      role: role || (staff.spec ? "trainer" : "receptionist"),
      spec:
        staff.spec ||
        (role === "trainer"
          ? "Master Coach & Conditioning"
          : "Front Desk Officer"),
      shift:
        staff.shift ||
        (role === "trainer"
          ? "06:00 AM - 02:00 PM"
          : "Morning (06:00 AM - 02:00 PM)"),
      status: staff.status || (role === "trainer" ? "On Duty" : "Online"),
      phone: staff.phone === "N/A" ? "" : staff.phone,
    });
    setShowEditStaffModal(true);
  };

  const handleSaveStaffChanges = async (e) => {
    e.preventDefault();
    if (!editingStaff) return;

    try {
      const targetId = editingStaff.userId || editingStaff.id;
      const payload = {
        name: editingStaff.name,
        email: editingStaff.email,
        phone: editingStaff.phone || "N/A",
        specialization: editingStaff.spec,
        shift: editingStaff.shift,
        status: editingStaff.status,
      };

      await api.put(`/api/users/${targetId}`, payload);

      const isTrainer = (editingStaff.role || "").toUpperCase().includes("TRAIN") || Boolean(editingStaff.spec);
      if (isTrainer) {
        setTrainersList((prev) =>
          prev.map((t) =>
            t.userId === targetId || t.id === targetId
              ? {
                ...t,
                name: editingStaff.name,
                email: editingStaff.email,
                phone: editingStaff.phone || "N/A",
                spec: editingStaff.spec,
                shift: editingStaff.shift,
                status: editingStaff.status,
              }
              : t,
          ),
        );
        showToast(
          `✓ Coach "${editingStaff.name}" details updated successfully!`,
        );
      } else {
        setReceptionistsList((prev) =>
          prev.map((r) =>
            r.userId === targetId || r.id === targetId
              ? {
                ...r,
                name: editingStaff.name,
                email: editingStaff.email,
                phone: editingStaff.phone || "N/A",
                shift: editingStaff.shift,
                status: editingStaff.status,
              }
              : r,
          ),
        );
        showToast(
          `✓ Front Desk "${editingStaff.name}" details updated successfully!`,
        );
      }

      setShowEditStaffModal(false);
      setEditingStaff(null);
    } catch (err) {
      console.error("Error updating staff member:", err);
      showToast(
        err.response?.data?.message || "Failed to update details in database",
      );
    }
  };

  const handleOpenDeleteStaff = (staff, role) => {
    setStaffToDelete({
      ...staff,
      role: role || (staff.spec ? "trainer" : "receptionist"),
    });
    setShowDeleteConfirmModal(true);
  };

  const handleConfirmDeleteStaff = async () => {
    if (!staffToDelete) return;

    try {
      const targetId = staffToDelete.userId || staffToDelete.id;
      await api.delete(`/api/users/${targetId}`);

      const isTrainer = (staffToDelete.role || "").toUpperCase().includes("TRAIN") || Boolean(staffToDelete.spec);
      if (isTrainer) {
        setTrainersList((prev) =>
          prev.filter((t) => t.userId !== targetId && t.id !== targetId),
        );
        showToast(`✓ Coach "${staffToDelete.name}" removed from roster.`);
      } else {
        setReceptionistsList((prev) =>
          prev.filter((r) => r.userId !== targetId && r.id !== targetId),
        );
        showToast(
          `✓ Receptionist "${staffToDelete.name}" removed from database.`,
        );
      }

      setShowDeleteConfirmModal(false);
      setStaffToDelete(null);
    } catch (err) {
      console.error("Error deleting staff member:", err);
      showToast(err.response?.data?.message || "Failed to delete staff member");
    }
  };

  // Form input temporary states for Add Modal (Role strictly: customer | trainer | receptionist | admin)
  const [formInputs, setFormInputs] = useState({
    name: "",
    email: "",
    phone: "",
    role: "customer",
    plan: "Titan Elite All-Access",
    price: "",
    goal: "",
  });

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!formInputs.name || !formInputs.email) {
      showToast("Please fill required name and email fields");
      return;
    }

    if (modalType === "customer") {
      try {
        const res = await api.post("/api/users", {
          name: formInputs.name,
          email: formInputs.email,
          phone: formInputs.phone || "",
          role: "customer",
          plan: formInputs.plan || "Titan Elite All-Access",
          password: "Customer@123",
        });
        if (res.data?.status === "success") {
          showToast(`Member "${formInputs.name}" successfully registered!`);
          fetchUsers();
        } else {
          showToast(res.data?.message || "Error registering member");
        }
      } catch (err) {
        showToast(
          err.response?.data?.message || "Error connecting to database",
        );
      }
    } else if (modalType === "trainer") {
      try {
        const res = await api.post("/api/users", {
          name: formInputs.name,
          email: formInputs.email,
          phone: formInputs.phone || "",
          role: "trainer",
          password: "Trainer@123",
        });
        if (res.data?.status === "success") {
          showToast(
            `Trainer "${formInputs.name}" added to roster in database!`,
          );
          fetchUsers();
        } else {
          showToast(res.data?.message || "Error adding trainer");
        }
      } catch (err) {
        showToast(
          err.response?.data?.message || "Error connecting to database",
        );
      }
    } else if (modalType === "receptionist") {
      try {
        const res = await api.post("/api/users", {
          name: formInputs.name,
          email: formInputs.email,
          phone: formInputs.phone || "",
          role: "receptionist",
          password: "Receptionist@123",
        });
        if (res.data?.status === "success") {
          showToast(
            `Receptionist "${formInputs.name}" registered in database!`,
          );
          fetchUsers();
        } else {
          showToast(res.data?.message || "Error adding receptionist");
        }
      } catch (err) {
        showToast(
          err.response?.data?.message || "Error connecting to database",
        );
      }
    } else if (modalType === "enquiry") {
      const newEnq = {
        id: `ENQ-${Date.now().toString().slice(-3)}`,
        name: formInputs.name,
        email: formInputs.email,
        phone: formInputs.phone,
        goal: formInputs.goal || "VIP Pass",
        status: "New",
        date: "2026-08-25",
      };
      setEnquiriesList([newEnq, ...enquiriesList]);
      showToast(`Enquiry lead for "${formInputs.name}" created!`);
    }

    setShowAddModal(false);
    setFormInputs({
      name: "",
      email: "",
      phone: "",
      role: "customer",
      plan: "Titan Elite All-Access",
      price: "",
      goal: "",
    });
  };

  // ==========================================
  // Public Pages (CMS) Section Removed


  // Dynamic Real-time Calculations for Dashboard Overview (No Hardcoded Dummy Data)
  const totalGrossRevenue = useMemo(() => {
    return paymentsList.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
  }, [paymentsList]);

  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const todayCheckInsCount = useMemo(() => {
    return customerAttendanceList.filter(
      (a) => a.date === todayStr || a.status === "Active Inside"
    ).length;
  }, [customerAttendanceList, todayStr]);

  const activeInsideCount = useMemo(() => {
    return customerAttendanceList.filter((a) => a.status === "Active Inside").length;
  }, [customerAttendanceList]);

  const activeFloorPercent = useMemo(() => {
    if (customersList.length === 0) return 0;
    return Math.min(Math.round((activeInsideCount / Math.max(customersList.length, 1)) * 100), 100);
  }, [activeInsideCount, customersList.length]);

  const tierBreakdown = useMemo(() => {
    if (customersList.length === 0) return { elite: 0, pro: 0, standard: 0, total: 0 };
    let elite = 0, pro = 0, standard = 0;
    customersList.forEach((c) => {
      const p = (c.plan || c.membershipPlan || "").toLowerCase();
      if (p.includes("elite") || p.includes("vip") || p.includes("annual")) elite++;
      else if (p.includes("pro") || p.includes("all-access")) pro++;
      else standard++;
    });
    const total = customersList.length;
    return {
      elite: Math.round((elite / total) * 100),
      pro: Math.round((pro / total) * 100),
      standard: Math.round((standard / total) * 100),
      total,
    };
  }, [customersList]);

  const weeklyRevenue = useMemo(() => {
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    return paymentsList
      .filter((p) => p.createdAt && new Date(p.createdAt) >= oneWeekAgo)
      .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
  }, [paymentsList]);

  const navMenuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "customer-mgmt", label: "Customer Management", icon: UserCheck },
    { id: "trainer-mgmt", label: "Trainer Management", icon: Dumbbell },
    { id: "receptionist-mgmt", label: "Receptionist Mgmt", icon: UserCog },
    { id: "payment-billing", label: "Payment & Billing", icon: CreditCard },
    {
      id: "attendance-monitoring",
      label: "Attendance Monitor",
      icon: CalendarCheck,
    },
    {
      id: "reports-analytics",
      label: "Statistics & Reports",
      icon: TrendingUp,
    },
    { id: "enquiry-management", label: "Enquiry Management", icon: HelpCircle },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="admin-portal-wrapper">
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
          1. TOP NAVIGATION BAR (EXACT SUPER ADMIN SLEEK DARK BAR)
          =================================================================== */}
      <header className="pams-modern-topbar">
        <div className="topbar-brand-section">
          <div
            className="pams-brand-badge"
            onClick={() => {
              if (onBackToHome) onBackToHome();
              else setActiveTab("dashboard");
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
              <span className="brand-role-tag">FITNESS MANAGEMENT</span>
            </div>
          </div>
        </div>



        <div className="topbar-actions-section">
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
                  data-lenis-prevent="true"
                  className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl bg-white border border-[#ECEEF2] shadow-[0_20px_50px_rgba(0,0,0,0.15)] z-50 overflow-hidden"
                >
                  <div className="p-4 border-b border-[#ECEEF2] flex items-center justify-between bg-[#F8FAFC]">
                    <div className="flex items-center gap-2">
                      <Bell size={16} className="text-[#FF3278]" />
                      <span className="text-sm font-bold text-[#1E2024]">Live Notifications</span>
                      {unreadNotifsCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFF0F5] text-[#FF3278] border border-[#FF3278]/20">
                          {unreadNotifsCount} new
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {unreadNotifsCount > 0 && (
                        <button
                          onClick={handleMarkAllNotifsRead}
                          className="text-[11px] text-[#7E8494] hover:text-[#1E2024] cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                      <button
                        onClick={() => setHeaderNotifDropdownOpen(false)}
                        className="text-[#7E8494] hover:text-[#1E2024] cursor-pointer"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="max-h-80 overflow-y-auto p-2 no-scrollbar">
                    {allAdminNotifications.length === 0 ? (
                      <div className="p-8 text-center">
                        <CheckCircle size={28} className="text-[#10B981] mx-auto mb-2" />
                        <p className="text-xs font-semibold text-[#1E2024]">All caught up!</p>
                        <p className="text-[11px] text-[#7E8494] mt-0.5">No new notifications.</p>
                      </div>
                    ) : (
                      <LayoutGroup id="header-notifications">
                        <motion.div layout className="flex w-full flex-col gap-1.5">
                          {allAdminNotifications.slice(0, 6).map((item) => (
                            <NotificationHeaderCard
                              key={item.id}
                              item={item}
                              pinned={pinnedNotifIds.has(item.id)}
                              onTogglePin={togglePinNotification}
                              onSelect={() => handleSelectNotificationAction(item)}
                            />
                          ))}
                        </motion.div>
                      </LayoutGroup>
                    )}
                  </div>

                  <div className="p-2.5 bg-[#F8FAFC] border-t border-[#ECEEF2]">
                    <button
                      onClick={() => {
                        setHeaderNotifDropdownOpen(false);
                        setActiveTab("notifications");
                      }}
                      className="w-full py-2 rounded-xl bg-[#FFF0F5] hover:bg-[#FF3278] hover:text-white text-[#FF3278] text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Open Notification Center</span>
                      <ArrowUpRight size={14} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Pink Circle Avatar matching Image 2 */}
          <div
            className="topbar-avatar-pink cursor-pointer"
            title={currentUser?.email || "Admin Profile"}
            onClick={() => setActiveTab("settings")}
          >
            <span>{currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : "A"}</span>
          </div>

          {/* Topbar Logout Button */}
          <button
            type="button"
            onClick={handleLogout}
            className="topbar-notif-btn hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-slate-500 transition-all cursor-pointer"
            title="Log Out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* ===================================================================
          2. DASHBOARD BODY (WHITE SIDEBAR + MAIN CONTENT CANVAS)
          =================================================================== */}
      <div className="pams-modern-layout">
        {/* LEFT SIDEBAR (WHITE THEME MATCHING REFERENCE IMAGE 2) */}
        <aside className="admin-white-sidebar">
          {/* Navigation Items */}
          <nav className="admin-white-menu">
            {/* 1. Dashboard */}
            <button
              type="button"
              className={`admin-nav-item-white ${activeTab === "dashboard" ? "active" : ""}`}
              onClick={() => setActiveTab("dashboard")}
            >
              <LayoutDashboard size={17} className="nav-icon" />
              <span>Dashboard</span>
            </button>

            {/* 2. Members (User Management) */}
            <button
              type="button"
              className={`admin-nav-item-white ${['members', 'users', 'customer-mgmt', 'customer-details'].includes(activeTab) ? "active" : ""}`}
              onClick={() => setActiveTab("members")}
            >
              <Users size={17} className="nav-icon" />
              <span>Members</span>
            </button>

            {/* 3. Staff & Trainers */}
            <button
              type="button"
              className={`admin-nav-item-white ${['staff', 'staff-trainers', 'trainer-mgmt'].includes(activeTab) ? "active" : ""}`}
              onClick={() => setActiveTab("staff")}
            >
              <UserCheck size={17} className="nav-icon" />
              <span>Staff & Trainers</span>
            </button>

            {/* 4. Attendance */}
            <button
              type="button"
              className={`admin-nav-item-white ${['attendance', 'attendance-monitoring'].includes(activeTab) ? "active" : ""}`}
              onClick={() => setActiveTab("attendance")}
            >
              <CalendarCheck size={17} className="nav-icon" />
              <span>Attendance</span>
            </button>

            {/* 5. Payments */}
            <button
              type="button"
              className={`admin-nav-item-white ${['payments', 'payments-billing', 'payment-billing'].includes(activeTab) ? "active" : ""}`}
              onClick={() => setActiveTab("payments")}
            >
              <CreditCard size={17} className="nav-icon" />
              <span>Payments</span>
            </button>

            {/* 6. Services */}
            <button
              type="button"
              className={`admin-nav-item-white ${['membership-mgmt', 'plans', 'edit-membership-plan', 'services'].includes(activeTab) ? "active" : ""}`}
              onClick={() => setActiveTab("membership-mgmt")}
            >
              <Layers size={17} className="nav-icon" />
              <span>Services</span>
            </button>

            {/* 7. Bookings */}
            <button
              type="button"
              className={`admin-nav-item-white ${['classes', 'bookings', 'receptionist-schedule'].includes(activeTab) ? "active" : ""}`}
              onClick={() => setActiveTab("bookings")}
            >
              <Calendar size={17} className="nav-icon" />
              <span>Bookings</span>
            </button>

            {/* 8. Reports */}
            <button
              type="button"
              className={`admin-nav-item-white ${activeTab === "reports-analytics" ? "active" : ""}`}
              onClick={() => setActiveTab("reports-analytics")}
            >
              <TrendingUp size={17} className="nav-icon" />
              <span>Reports</span>
            </button>

            {/* 9. Settings */}
            <button
              type="button"
              className={`admin-nav-item-white ${activeTab === "settings" ? "active" : ""}`}
              onClick={() => setActiveTab("settings")}
            >
              <Settings size={17} className="nav-icon" />
              <span>Settings</span>
            </button>

            {/* 10. Logout */}
            <button
              type="button"
              className="admin-nav-item-white text-rose-500 hover:text-rose-600 hover:bg-rose-50 mt-3 pt-3 border-t border-slate-100 transition-colors cursor-pointer"
              onClick={handleLogout}
              title="Logout from Admin Dashboard"
            >
              <LogOut size={17} className="nav-icon text-rose-500" />
              <span className="font-bold text-rose-500">Logout</span>
            </button>
          </nav>
        </aside>

        {/* -------------------------------------------------------------
            MAIN CONTENT CANVAS
            ------------------------------------------------------------- */}
        <main
          data-lenis-prevent="true"
          className="pams-modern-canvas"
        >
          {/* Dynamic Main Body Content based on Active Tab */}
          <div className="admin-canvas-content-wrapper w-full flex-1" style={{ maxWidth: '1600px', margin: '0 auto', padding: '12px 16px' }}>
            {/* DEDICATED ADD STAFF TAB (TRAINER & RECEPTIONIST WITH SMTP CREDENTIALS EMAIL) */}
            {activeTab === "add-staff" && (
              <AddStaffPage
                initialCategory={addStaffInitialCategory}
                onBack={() => setActiveTab("dashboard")}
                onStaffCreated={(newUser, role, tempPassword, emailSent) => {
                  fetchUsers();
                  if (role === "trainer") {
                    setTrainersList((prev) => {
                      const updated = [
                        {
                          id: newUser.id || newUser._id,
                          userId: newUser.id || newUser._id,
                          name: newUser.name,
                          email: newUser.email,
                          phone: newUser.phone || "+91 98765 43210",
                          spec: newUser.specialization || newUser.spec || "Master Coach & Conditioning",
                          clients: 0,
                          rating: "5.0 ★",
                          status: "Active",
                          shift: newUser.shift || "Morning (06:00 AM - 02:00 PM)",
                          room: newUser.assignedRoom || "Main Strength Arena",
                          days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
                          verified: true,
                        },
                        ...prev,
                      ];
                      try {
                        localStorage.setItem("pams_live_trainers", JSON.stringify(updated));
                        localStorage.setItem("titan_reception_trainers", JSON.stringify(updated));
                        window.dispatchEvent(new CustomEvent("pams_trainers_updated", { detail: updated }));
                      } catch (e) {}
                      return updated;
                    });
                  } else {
                    setReceptionistsList((prev) => [
                      {
                        id: newUser.id || newUser._id,
                        userId: newUser.id || newUser._id,
                        name: newUser.name,
                        email: newUser.email,
                        phone: newUser.phone || "+91 98765 43210",
                        desk: newUser.assignedRoom || "Front Desk Concierge Alpha",
                        shift: newUser.shift || "Morning (08:00 AM - 04:00 PM)",
                        status: "Online",
                        logsToday: 0,
                      },
                      ...prev,
                    ]);
                  }
                  showToast(
                    emailSent
                      ? `✓ ${newUser.name} registered! Credentials emailed to ${newUser.email}`
                      : `✓ ${newUser.name} registered successfully!`
                  );
                }}
              />
            )}

            {/* =========================================================
              SUPER ADMIN PARITY SECTIONS: MEMBERS, STAFF, ATTENDANCE, PAYMENTS
              (Uses exact DisciplineServiceManager matching Super Admin)
              ========================================================= */}
            {['members', 'users', 'customer-mgmt', 'staff', 'staff-trainers', 'trainer-mgmt', 'attendance', 'attendance-monitoring', 'payments', 'payments-billing', 'payment-billing'].includes(activeTab) && (
              <div className="canvas-view-block" style={{ width: '100%' }}>
                <DisciplineServiceManager
                  key={`gym-admin-${activeTab}`}
                  discipline="gym"
                  singleSection={
                    ['members', 'users', 'customer-mgmt'].includes(activeTab)
                      ? 'users'
                      : ['staff', 'staff-trainers', 'trainer-mgmt'].includes(activeTab)
                        ? 'staff'
                        : ['attendance', 'attendance-monitoring'].includes(activeTab)
                          ? 'attendance'
                          : 'payments'
                  }
                  initialAccordion={
                    ['members', 'users', 'customer-mgmt'].includes(activeTab)
                      ? 'users'
                      : ['staff', 'staff-trainers', 'trainer-mgmt'].includes(activeTab)
                        ? 'staff'
                        : ['attendance', 'attendance-monitoring'].includes(activeTab)
                          ? 'attendance'
                          : 'payments'
                  }
                  isSuperAdmin={false}
                  onAddStaff={() => {
                    setAddStaffInitialCategory("trainer");
                    setActiveTab("add-staff");
                  }}
                  showToast={showToast}
                />
              </div>
            )}



            {/* TAB 1: OVERVIEW DASHBOARD - EXACT MATCH TO SECOND IMAGE */}
            {activeTab === "dashboard" && (
              <div className="admin-dashboard-overview-container animate-fadeIn space-y-6">
                {/* TOP HEADER: WELCOME + DATE PILL (IMAGE 2) */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
                      Welcome back, {currentUser?.name ? currentUser.name.split(" ")[0] : "Abhishek"}! 👋
                    </h1>
                    <p className="text-xs sm:text-sm text-[#64748B] mt-1 font-medium">
                      Here's what's happening at your fitness center today.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 bg-white border border-[#E2E8F0] px-3.5 py-2 rounded-xl text-xs font-semibold text-[#475569] shadow-xs cursor-pointer hover:border-[#CBD5E1] transition-all self-start sm:self-auto">
                    <Calendar size={14} className="text-[#64748B]" />
                    <span>Mon, Oct 27, 2025</span>
                    <ChevronDown size={14} className="text-[#94A3B8]" />
                  </div>
                </div>

                {/* 4 STAT / KPI CARDS (MATCHING IMAGE 2) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {/* 1. Total Members */}
                  <div className="bg-white rounded-2xl p-5 border border-[#ECEEF2] shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-md transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center font-bold">
                        <Users size={18} />
                      </div>
                    </div>
                    <div className="text-xs text-[#64748B] font-medium mb-1">Total Members</div>
                    <div className="text-3xl font-extrabold text-[#0F172A] tracking-tight mb-2">
                      1,248
                    </div>
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-[#10B981] font-bold flex items-center">↑ 12%</span>
                      <span className="text-[#94A3B8]">from last month</span>
                    </div>
                  </div>

                  {/* 2. Today's Check-ins */}
                  <div className="bg-white rounded-2xl p-5 border border-[#ECEEF2] shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-md transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center font-bold">
                        <Calendar size={18} />
                      </div>
                    </div>
                    <div className="text-xs text-[#64748B] font-medium mb-1">Today's Check-ins</div>
                    <div className="text-3xl font-extrabold text-[#0F172A] tracking-tight mb-2">
                      186
                    </div>
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-[#10B981] font-bold flex items-center">↑ 8%</span>
                      <span className="text-[#94A3B8]">from yesterday</span>
                    </div>
                  </div>

                  {/* 3. Revenue (This Month) */}
                  <div className="bg-white rounded-2xl p-5 border border-[#ECEEF2] shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-md transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center font-bold">
                        <CreditCard size={18} />
                      </div>
                    </div>
                    <div className="text-xs text-[#64748B] font-medium mb-1">Revenue (This Month)</div>
                    <div className="text-3xl font-extrabold text-[#0F172A] tracking-tight mb-2">
                      ₹2,48,000
                    </div>
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-[#10B981] font-bold flex items-center">↑ 15%</span>
                      <span className="text-[#94A3B8]">from last month</span>
                    </div>
                  </div>

                  {/* 4. Renewals Due */}
                  <div className="bg-white rounded-2xl p-5 border border-[#ECEEF2] shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-md transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center font-bold">
                        <RotateCcw size={18} />
                      </div>
                    </div>
                    <div className="text-xs text-[#64748B] font-medium mb-1">Renewals Due</div>
                    <div className="text-3xl font-extrabold text-[#0F172A] tracking-tight mb-2">
                      24
                    </div>
                    <div className="flex items-center gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setActiveTab("payments")}
                        className="text-[#FF3278] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        View Details →
                      </button>
                    </div>
                  </div>
                </div>

                {/* SECOND ROW: MEMBERSHIP OVERVIEW (SPLINE CHART) + UPCOMING CLASSES (MATCHING IMAGE 2) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* 1. Membership Overview (8 cols) */}
                  <div className="lg:col-span-8 bg-white rounded-2xl p-5 border border-[#ECEEF2] shadow-[0_2px_8px_rgba(0,0,0,0.03)] flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <TrendingUp size={18} className="text-[#FF3278]" />
                        <h3 className="text-sm font-bold text-[#0F172A]">Membership Overview</h3>
                      </div>
                      {/* Time filter buttons: 7D (active black pill), 30D, 90D, chevron */}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          className="px-3 py-1 rounded-full text-xs font-bold bg-[#0F172A] text-white shadow-xs cursor-pointer"
                        >
                          7D
                        </button>
                        <button
                          type="button"
                          className="px-2.5 py-1 rounded-full text-xs font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                        >
                          30D
                        </button>
                        <button
                          type="button"
                          className="px-2.5 py-1 rounded-full text-xs font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                        >
                          90D
                        </button>
                        <ChevronRight size={14} className="text-[#94A3B8] ml-1" />
                      </div>
                    </div>

                    {/* Spline Area Curve Mon-Sun */}
                    <div className="relative w-full h-[240px] mt-2">
                      <svg className="w-full h-full overflow-visible" viewBox="0 0 600 200" preserveAspectRatio="none">
                        <defs>
                          <linearGradient id="image2PinkGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#FF3278" stopOpacity="0.22" />
                            <stop offset="100%" stopColor="#FF3278" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>

                        {/* Horizontal Gridlines matching Image 2 */}
                        <line x1="45" y1="20" x2="580" y2="20" stroke="#F1F5F9" strokeWidth="1" />
                        <text x="12" y="24" fill="#94A3B8" fontSize="11" fontFamily="inherit">1.5K</text>

                        <line x1="45" y1="70" x2="580" y2="70" stroke="#F1F5F9" strokeWidth="1" />
                        <text x="18" y="74" fill="#94A3B8" fontSize="11" fontFamily="inherit">1K</text>

                        <line x1="45" y1="120" x2="580" y2="120" stroke="#F1F5F9" strokeWidth="1" />
                        <text x="18" y="124" fill="#94A3B8" fontSize="11" fontFamily="inherit">500</text>

                        <line x1="45" y1="170" x2="580" y2="170" stroke="#F1F5F9" strokeWidth="1" />
                        <text x="25" y="174" fill="#94A3B8" fontSize="11" fontFamily="inherit">0</text>

                        {/* Smooth Area Path */}
                        <path
                          d="M 55 130 C 110 120, 160 110, 205 118 C 250 125, 290 105, 335 100 C 380 95, 410 112, 455 105 C 500 98, 530 85, 575 80 L 575 170 L 55 170 Z"
                          fill="url(#image2PinkGradient)"
                        />

                        {/* Smooth Stroke Curve */}
                        <path
                          d="M 55 130 C 110 120, 160 110, 205 118 C 250 125, 290 105, 335 100 C 380 95, 410 112, 455 105 C 500 98, 530 85, 575 80"
                          fill="none"
                          stroke="#FF3278"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />

                        {/* Circles for Mon, Tue, Wed, Thu, Fri, Sat, Sun */}
                        <circle cx="55" cy="130" r="4" fill="#FF3278" />
                        <circle cx="140" cy="116" r="4" fill="#FF3278" />
                        <circle cx="225" cy="122" r="4" fill="#FF3278" />
                        <circle cx="310" cy="103" r="4" fill="#FF3278" />
                        <circle cx="395" cy="110" r="4" fill="#FF3278" />
                        <circle cx="485" cy="100" r="4" fill="#FF3278" />
                        <circle cx="575" cy="80" r="4" fill="#FF3278" />
                      </svg>

                      {/* Tooltip Card on Sun (Highest point matching Image 2) */}
                      <div
                        className="absolute top-[28px] right-[5px] bg-white text-[#0F172A] border border-[#E2E8F0] text-xs font-bold px-3 py-1.5 rounded-xl shadow-lg flex items-center gap-1.5 pointer-events-none"
                      >
                        <span className="w-2 h-2 rounded-full bg-[#FF3278]"></span>
                        <span>1,248 Members</span>
                      </div>

                      {/* X-axis days of the week matching Image 2 */}
                      <div className="flex justify-between pl-12 pr-4 pt-2 text-xs font-medium text-[#64748B]">
                        <span>Mon</span>
                        <span>Tue</span>
                        <span>Wed</span>
                        <span>Thu</span>
                        <span>Fri</span>
                        <span>Sat</span>
                        <span>Sun</span>
                      </div>
                    </div>
                  </div>

                  {/* 2. Upcoming Classes (4 cols matching Image 2) */}
                  <div className="lg:col-span-4 bg-white rounded-2xl p-5 border border-[#ECEEF2] shadow-[0_2px_8px_rgba(0,0,0,0.03)] flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-bold text-[#0F172A]">Upcoming Classes</h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("bookings")}
                        className="text-xs text-[#FF3278] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        View All →
                      </button>
                    </div>

                    <div className="space-y-3.5 flex-1">
                      {[
                        {
                          name: "Yoga Session",
                          time: "09:00 AM – 10:00 AM",
                          location: "Studio A",
                          img: yogaMeditationImg,
                        },
                        {
                          name: "Zumba Dance",
                          time: "11:00 AM – 12:00 PM",
                          location: "Studio B",
                          img: zumbaDanceImg,
                        },
                        {
                          name: "Strength Training",
                          time: "05:00 PM – 06:00 PM",
                          location: "Gym Floor",
                          img: strengthTrainingImg,
                        },
                      ].map((cls, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-3 py-1 border-b border-[#F1F5F9] last:border-b-0">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={cls.img}
                              alt={cls.name}
                              className="w-12 h-12 rounded-xl object-cover shrink-0 border border-[#E2E8F0]"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#0F172A] truncate">{cls.name}</div>
                              <div className="text-[11px] text-[#64748B]">{cls.time}</div>
                              <div className="text-[10px] text-[#94A3B8] font-medium">{cls.location}</div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab("membership-mgmt")}
                            className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-[#FF3278] hover:brightness-110 shadow-xs cursor-pointer transition-all shrink-0"
                          >
                            Book
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* THIRD ROW: RECENT ACTIVITY (6 cols) + QUICK ACTIONS (6 cols) (MATCHING IMAGE 2) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* 1. Recent Activity (6 cols) */}
                  <div className="lg:col-span-6 bg-white rounded-2xl p-5 border border-[#ECEEF2] shadow-[0_2px_8px_rgba(0,0,0,0.03)] flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-bold text-[#0F172A]">Recent Activity</h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("attendance")}
                        className="text-xs text-[#FF3278] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        View All →
                      </button>
                    </div>

                    <div className="space-y-3.5 flex-1">
                      {[
                        {
                          icon: UserPlus,
                          color: "#FF3278",
                          bg: "#FFF0F5",
                          title: "New member registered",
                          time: "2 min ago",
                          dotColor: "#FF3278",
                        },
                        {
                          icon: CreditCard,
                          color: "#FF3278",
                          bg: "#FFF0F5",
                          title: "Payment received – ₹1,499",
                          time: "5 min ago",
                          dotColor: "#FFB8D2",
                        },
                        {
                          icon: CheckCircle2,
                          color: "#FF3278",
                          bg: "#FFF0F5",
                          title: "Attendance marked – Rohit Kumar",
                          time: "8 min ago",
                          dotColor: "#FF3278",
                        },
                      ].map((act, idx) => {
                        const Icon = act.icon;
                        return (
                          <div key={idx} className="flex items-center justify-between gap-3 py-2 border-b border-[#F1F5F9] last:border-b-0">
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                                style={{ backgroundColor: act.bg, color: act.color }}
                              >
                                <Icon size={16} />
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[#0F172A] truncate">{act.title}</div>
                                <div className="text-[11px] text-[#94A3B8]">{act.time}</div>
                              </div>
                            </div>
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: act.dotColor }}
                            ></span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2. Quick Actions (6 cols matching Image 2) */}
                  <div className="lg:col-span-6 bg-white rounded-2xl p-5 border border-[#ECEEF2] shadow-[0_2px_8px_rgba(0,0,0,0.03)] flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-bold text-[#0F172A]">Quick Actions</h3>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 flex-1">
                      {/* Action 1: Add Staff */}
                      <button
                        type="button"
                        onClick={() => setActiveTab("add-staff")}
                        className="flex flex-col items-center justify-center gap-2.5 p-4 rounded-2xl bg-[#FFF0F5] hover:bg-[#FFE0EB] text-[#0F172A] transition-all cursor-pointer border border-[#FFD0E0]"
                      >
                        <UserCheck size={22} className="text-[#FF3278]" />
                        <span className="text-xs font-bold text-center">Add Staff</span>
                      </button>

                      {/* Action 2: Mark Attendance */}
                      <button
                        type="button"
                        onClick={() => setActiveTab("attendance")}
                        className="flex flex-col items-center justify-center gap-2.5 p-4 rounded-2xl bg-[#FFF0F5] hover:bg-[#FFE0EB] text-[#0F172A] transition-all cursor-pointer border border-[#FFD0E0]"
                      >
                        <Calendar size={22} className="text-[#FF3278]" />
                        <span className="text-xs font-bold text-center">Mark Attendance</span>
                      </button>

                      {/* Action 3: Record Payment */}
                      <button
                        type="button"
                        onClick={() => setActiveTab("payments")}
                        className="flex flex-col items-center justify-center gap-2.5 p-4 rounded-2xl bg-[#FFF0F5] hover:bg-[#FFE0EB] text-[#0F172A] transition-all cursor-pointer border border-[#FFD0E0]"
                      >
                        <CreditCard size={22} className="text-[#FF3278]" />
                        <span className="text-xs font-bold text-center">Record Payment</span>
                      </button>

                      {/* Action 4: View Reports */}
                      <button
                        type="button"
                        onClick={() => setActiveTab("reports-analytics")}
                        className="flex flex-col items-center justify-center gap-2.5 p-4 rounded-2xl bg-[#FFF0F5] hover:bg-[#FFE0EB] text-[#0F172A] transition-all cursor-pointer border border-[#FFD0E0]"
                      >
                        <BarChart2 size={22} className="text-[#FF3278]" />
                        <span className="text-xs font-bold text-center">View Reports</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* LEGACY DASHBOARD (FALLBACK) */}
            {activeTab === "legacy-dashboard" && (
              <div className="space-y-6 animate-fadeIn">
                {/* TOP ROW: 3 METRIC CARDS (Total Customers, Monthly Revenue, Gate Check-ins) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* 1. Total Active Customers Card */}
                  <div className="p-5 rounded-2xl bg-[#141419] border border-[#202028] shadow-[0_4px_20px_rgba(0,0,0,0.5)] hover:border-[#FF1E27]/40 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="text-[#FF1E27] text-base">👥</span>
                        <span className="text-xs font-bold text-white tracking-tight">
                          Active Customers
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800/80 px-2 py-0.5 rounded-full">
                        +12.4%
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                        {customersList.length > 0 ? customersList.length : 0}
                      </span>
                      <span className="text-xs text-[#8E8E98] font-semibold uppercase">
                        Registered Members
                      </span>
                    </div>
                    <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
                      <span>Active Gym Roster</span>
                      <span className="text-emerald-400 font-medium">
                        100% MongoDB Sync
                      </span>
                    </div>
                  </div>

                  {/* 2. Monthly Gross Revenue Card */}
                  <div className="p-5 rounded-2xl bg-[#141419] border border-[#202028] shadow-[0_4px_20px_rgba(0,0,0,0.5)] hover:border-[#FF1E27]/40 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="text-[#FF1E27] text-base">💳</span>
                        <span className="text-xs font-bold text-white tracking-tight">
                          Monthly Gross Revenue
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-[#FF1E27] bg-[#FF1E27]/10 border border-[#FF1E27]/30 px-2 py-0.5 rounded-full">
                        Aug 2026
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                        {`₹${totalGrossRevenue.toLocaleString("en-IN")}`}
                      </span>
                      <span className="text-xs text-[#8E8E98] font-semibold">
                        INR
                      </span>
                    </div>
                    <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
                      <span>Live MongoDB Billing Record</span>
                      <span className="text-[#FF1E27] font-semibold">
                        {`${paymentsList.length} Invoices Settled`}
                      </span>
                    </div>
                  </div>

                  {/* 3. Daily Gate Check-ins Card */}
                  <div className="p-5 rounded-2xl bg-[#141419] border border-[#202028] shadow-[0_4px_20px_rgba(0,0,0,0.5)] hover:border-[#FF1E27]/40 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="text-[#FF1E27] text-base">⚡</span>
                        <span className="text-xs font-bold text-white tracking-tight">
                          Gate Check-ins Today
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-purple-400 bg-purple-950/60 border border-purple-800/80 px-2 py-0.5 rounded-full">
                        Live Telemetry
                      </span>
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                        {todayCheckInsCount}</span>
                      <span className="text-xs text-[#8E8E98] font-semibold">
                        Athletes In
                      </span>
                    </div>
                    <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
                      <span>Peak Floor Hours</span>
                      <span className="text-purple-400 font-medium">
                        06:00 PM – 09:00 PM
                      </span>
                    </div>
                  </div>
                </div>

                {/* MAGIC UI BENTO GRID COMMAND CENTER */}
                <GymBentoCommandCenter onNavigateTab={(tab) => setActiveTab(tab)} />

                {/* MAIN 2-COLUMN GRID (Revenue & Growth Analytics + Facility Operations) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* ============================================================== */}
                  {/* LEFT COLUMN: GYM REVENUE & MEMBER GROWTH ANALYTICS             */}
                  {/* ============================================================== */}
                  <div className="lg:col-span-8 space-y-6">
                    {/* Card A: Revenue & Member Growth with Glowing Spline Curve */}
                    <div className="p-6 rounded-3xl bg-[#141419] border border-[#202028] shadow-[0_4px_24px_rgba(0,0,0,0.5)] space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-base font-bold text-white tracking-tight">
                            Revenue & Membership Growth Analytics
                          </h3>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Live gym monthly revenue telemetry and new member
                            registration influx.
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button className="px-3.5 py-1.5 rounded-xl bg-[#FF1E27] hover:brightness-110 text-white font-bold text-xs flex items-center gap-1.5 shadow-[0_0_12px_rgba(255,30,39,0.5)] transition-all cursor-pointer">
                            <span>Monthly</span>
                            <span className="text-[10px]">▼</span>
                          </button>
                          <button
                            onClick={() => showToast("Analytics exported.")}
                            className="text-[#8E8E98] hover:text-white transition-colors"
                          >
                            <MoreHorizontal size={18} />
                          </button>
                        </div>
                      </div>

                      {/* SVG Spline Wave Chart */}
                      <div className="relative w-full h-56 pt-2 overflow-hidden">
                        <svg
                          className="w-full h-full"
                          viewBox="0 0 600 200"
                          fill="none"
                        >
                          <defs>
                            {/* Crimson Neon Line Glow Filter */}
                            <filter
                              id="crimsonGlow"
                              x="-20%"
                              y="-20%"
                              width="140%"
                              height="140%"
                            >
                              <feDropShadow
                                dx="0"
                                dy="0"
                                stdDeviation="3"
                                floodColor="#FF1E27"
                                floodOpacity="0.7"
                              />
                            </filter>
                            {/* Linear Gradient under Area */}
                            <linearGradient
                              id="chartGradient"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="0%"
                                stopColor="#FF1E27"
                                stopOpacity="0.28"
                              />
                              <stop
                                offset="100%"
                                stopColor="#FF1E27"
                                stopOpacity="0.0"
                              />
                            </linearGradient>
                          </defs>

                          {/* Grid Horizontal & Vertical Lines */}
                          {[40, 75, 110, 145, 180].map((y, i) => (
                            <line
                              key={i}
                              x1="0"
                              y1={y}
                              x2="600"
                              y2={y}
                              stroke="#20202C"
                              strokeWidth="1"
                              strokeDasharray="3 3"
                            />
                          ))}
                          {[30, 90, 150, 210, 270, 330, 390, 450, 510, 570].map(
                            (x, i) => (
                              <line
                                key={i}
                                x1={x}
                                y1="10"
                                x2={x}
                                y2="180"
                                stroke="#1A1A24"
                                strokeWidth="1"
                              />
                            ),
                          )}

                          {/* Area Fill */}
                          <path
                            d="M 0,155 C 30,150 60,152 90,148 C 120,144 150,158 180,155 C 210,150 240,110 270,68 C 300,38 325,125 355,120 C 385,115 415,85 445,55 C 475,25 500,85 530,80 C 560,75 580,78 600,75 L 600,180 L 0,180 Z"
                            fill="url(#chartGradient)"
                          />

                          {/* Glowing Red Spline Curve Line */}
                          <path
                            d="M 0,155 C 30,150 60,152 90,148 C 120,144 150,158 180,155 C 210,150 240,110 270,68 C 300,38 325,125 355,120 C 385,115 415,85 445,55 C 475,25 500,85 530,80 C 560,75 580,78 600,75"
                            stroke="#FF1E27"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            filter="url(#crimsonGlow)"
                          />

                          {/* Peak Node Point 1 (May Revenue Peak: x=270, y=68) */}
                          <circle
                            cx="270"
                            cy="68"
                            r="5"
                            fill="#FFFFFF"
                            stroke="#FF1E27"
                            strokeWidth="2.5"
                          />
                          <line
                            x1="270"
                            y1="68"
                            x2="270"
                            y2="180"
                            stroke="#FF1E27"
                            strokeWidth="1.5"
                            strokeDasharray="2 2"
                          />

                          {/* Tooltip Badge at Peak 1 */}
                          <g transform="translate(225, 18)">
                            <rect
                              width="90"
                              height="34"
                              rx="8"
                              fill="#121217"
                              stroke="#2A2A38"
                              strokeWidth="1"
                            />
                            <text
                              x="45"
                              y="14"
                              fill="#8E8E98"
                              fontSize="9"
                              fontWeight="600"
                              textAnchor="middle"
                              fontFamily="sans-serif"
                            >
                              Peak Revenue
                            </text>
                            <text
                              x="45"
                              y="27"
                              fill="#FFFFFF"
                              fontSize="11"
                              fontWeight="800"
                              textAnchor="middle"
                              fontFamily="sans-serif"
                            >
                              {`₹${totalGrossRevenue.toLocaleString("en-IN")}`}
                            </text>
                          </g>

                          {/* Secondary Peak Node (Aug: x=445, y=55) */}
                          <circle
                            cx="445"
                            cy="55"
                            r="5"
                            fill="#FFFFFF"
                            stroke="#FF1E27"
                            strokeWidth="2.5"
                          />
                          <line
                            x1="445"
                            y1="55"
                            x2="445"
                            y2="180"
                            stroke="#FF1E27"
                            strokeWidth="1.5"
                            strokeDasharray="2 2"
                          />

                          <g transform="translate(405, 12)">
                            <rect
                              width="80"
                              height="26"
                              rx="6"
                              fill="#121217"
                              stroke="#2A2A38"
                              strokeWidth="1"
                            />
                            <text
                              x="40"
                              y="17"
                              fill="#FF1E27"
                              fontSize="10"
                              fontWeight="800"
                              textAnchor="middle"
                              fontFamily="sans-serif"
                            >
                              +38 Reg.
                            </text>
                          </g>
                        </svg>

                        {/* X-Axis Month Labels */}
                        <div className="flex justify-between text-[11px] text-[#8E8E98] font-medium pt-2 px-2">
                          {[
                            "Jan",
                            "Feb",
                            "Mar",
                            "Apr",
                            "May",
                            "Jun",
                            "Jul",
                            "Aug",
                            "Sep",
                            "Oct",
                          ].map((m) => (
                            <span
                              key={m}
                              className={
                                m === "May" ? "text-white font-bold" : ""
                              }
                            >
                              {m}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Card B: Live Facility Operations & Gate Flow */}
                    <div className="p-6 rounded-3xl bg-[#141419] border border-[#202028] shadow-[0_4px_24px_rgba(0,0,0,0.5)] space-y-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-base font-bold text-white tracking-tight">
                            Facility Capacity & Zone Operations
                          </h3>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Real-time floor capacity, equipment utilization, and
                            terminal gate status.
                          </p>
                        </div>
                        <button
                          onClick={() => showToast("Refreshed zone operations.")}
                          className="text-[#8E8E98] hover:text-white transition-colors"
                        >
                          <MoreHorizontal size={18} />
                        </button>
                      </div>

                      {/* Progress Ring & Floor Summary Sub-row */}
                      <div className="flex items-center gap-4 pb-2 border-b border-[#202028]">
                        {/* Mini Radial Ring */}
                        <div className="relative w-12 h-12 flex items-center justify-center">
                          <svg
                            className="w-12 h-12 -rotate-90"
                            viewBox="0 0 36 36"
                          >
                            <path
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              fill="none"
                              stroke="#22222E"
                              strokeWidth="3.5"
                            />
                            <path
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              fill="none"
                              stroke="#FF1E27"
                              strokeWidth="3.5"
                              strokeDasharray="78, 100"
                              strokeLinecap="round"
                            />
                          </svg>
                          <span className="absolute text-[10px] font-extrabold text-white">
                            {`${activeFloorPercent}%`}
                          </span>
                        </div>

                        <div>
                          <span className="text-xs font-bold text-white block">
                            Gym Floor Active Load
                          </span>
                          <span className="text-[11px] text-[#8E8E98] font-medium">
                            Optimal Capacity • All Gate Scanners Active
                          </span>
                        </div>
                      </div>

                      {/* Facility Zone 1: Main Strength Arena */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-medium">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-[#201416] border border-[#FF1E27]/30 flex items-center justify-center text-[#FF1E27]">
                              <Dumbbell size={16} />
                            </div>
                            <div>
                              <span className="text-white font-bold text-xs block">
                                Main Strength Arena
                              </span>
                              <span className="text-[10px] text-[#8E8E98]">
                                {`${activeInsideCount} / 50 Active Athletes`}
                              </span>
                            </div>
                          </div>

                          {/* Red Progress Bar */}
                          <div className="flex-1 mx-6 h-2 rounded-full bg-[#20202A] overflow-hidden">
                            <div className="h-full w-[84%] bg-[#FF1E27] rounded-full shadow-[0_0_8px_#FF1E27]" />
                          </div>

                          <span className="text-[11px] text-emerald-400 font-mono flex items-center gap-1">
                            84% Load <ChevronRight size={13} />
                          </span>
                        </div>
                      </div>

                      {/* Facility Zone 2: Cardio & HIIT Deck */}
                      <div className="space-y-2 pt-1">
                        <div className="flex items-center justify-between text-xs font-medium">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-[#201416] border border-purple-500/30 flex items-center justify-center text-purple-400">
                              <Activity size={16} />
                            </div>
                            <div>
                              <span className="text-white font-bold text-xs block">
                                Cardio & Telemetry Deck
                              </span>
                              <span className="text-[10px] text-[#8E8E98]">
                                26 / 40 Stations In Use
                              </span>
                            </div>
                          </div>

                          {/* Purple Progress Bar */}
                          <div className="flex-1 mx-6 h-2 rounded-full bg-[#20202A] overflow-hidden">
                            <div className="h-full w-[65%] bg-purple-500 rounded-full shadow-[0_0_8px_#8B5CF6]" />
                          </div>

                          <span className="text-[11px] text-purple-400 font-mono flex items-center gap-1">
                            65% Load <ChevronRight size={13} />
                          </span>
                        </div>
                      </div>

                      {/* Facility Zone 3: Biometric Gates & Front Desk */}
                      <div className="space-y-2 pt-1">
                        <div className="flex items-center justify-between text-xs font-medium">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-[#201416] border border-amber-500/30 flex items-center justify-center text-amber-400">
                              <ShieldCheck size={16} />
                            </div>
                            <div>
                              <span className="text-white font-bold text-xs block">
                                Gate Terminal A1 & B2
                              </span>
                              <span className="text-[10px] text-[#8E8E98]">
                                RFID / QR Scanner Normal
                              </span>
                            </div>
                          </div>

                          {/* Amber Progress Bar */}
                          <div className="flex-1 mx-6 h-2 rounded-full bg-[#20202A] overflow-hidden">
                            <div className="h-full w-[95%] bg-amber-500 rounded-full shadow-[0_0_8px_#F59E0B]" />
                          </div>

                          <span className="text-[11px] text-amber-400 font-mono flex items-center gap-1">
                            Online <ChevronRight size={13} />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ============================================================== */}
                  {/* RIGHT COLUMN: MEMBERSHIP TIER DISTRIBUTION & REVENUE STREAMS  */}
                  {/* ============================================================== */}
                  <div className="lg:col-span-4 space-y-6">
                    {/* Card C: Membership Tier Distribution (Big Circular Ring) */}
                    <div className="p-6 rounded-3xl bg-[#141419] border border-[#202028] shadow-[0_4px_24px_rgba(0,0,0,0.5)] space-y-6 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-base font-bold text-white tracking-tight">
                            Membership Tier Share
                          </h3>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Plan distribution ratio
                          </p>
                        </div>
                        <button
                          onClick={() =>
                            showToast("Membership breakdown updated.")
                          }
                          className="text-[#8E8E98] hover:text-white transition-colors"
                        >
                          <MoreHorizontal size={18} />
                        </button>
                      </div>

                      {/* Big Circular Progress Ring */}
                      <div className="relative w-48 h-48 mx-auto flex items-center justify-center my-2">
                        <svg
                          className="w-full h-full -rotate-90"
                          viewBox="0 0 100 100"
                        >
                          {/* Background Dark Track */}
                          <circle
                            cx="50"
                            cy="50"
                            r="40"
                            fill="none"
                            stroke="#1E1E26"
                            strokeWidth="8"
                          />
                          {/* Glowing Red Progress Arc */}
                          <circle
                            cx="50"
                            cy="50"
                            r="40"
                            fill="none"
                            stroke="#FF1E27"
                            strokeWidth="8"
                            strokeDasharray="251.2"
                            strokeDashoffset="50.24"
                            strokeLinecap="round"
                            filter="drop-shadow(0 0 10px rgba(255,30,39,0.7))"
                          />
                        </svg>
                        <div className="absolute flex flex-col items-center">
                          <span className="text-4xl sm:text-5xl font-black text-white tracking-tight">
                            {`${Math.min(tierBreakdown.elite + tierBreakdown.pro, 100)}%`}</span>
                          <span className="text-[10px] uppercase font-mono tracking-widest text-[#8E8E98]">
                            Enrolled Tiers
                          </span>
                        </div>
                      </div>

                      {/* Legend Below Ring */}
                      <div className="flex flex-col gap-2.5 text-xs font-semibold text-slate-300 pt-3 border-t border-[#202028]">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#FF1E27] shadow-[0_0_6px_#FF1E27]" />
                            <span>Titan Elite All-Access</span>
                          </div>
                          <span className="text-white font-mono font-bold">
                            {`${tierBreakdown.elite}%`}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-purple-500 shadow-[0_0_6px_#8B5CF6]" />
                            <span>3D Pro Telemetry Pass</span>
                          </div>
                          <span className="text-white font-mono font-bold">
                            {`${tierBreakdown.pro}%`}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_6px_#F59E0B]" />
                            <span>Standard Fit Arena</span>
                          </div>
                          <span className="text-white font-mono font-bold">
                            {`${tierBreakdown.standard}%`}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Card D: Revenue Stream Breakdown with mini Spline Chart */}
                    <div className="p-6 rounded-3xl bg-[#141419] border border-[#202028] shadow-[0_4px_24px_rgba(0,0,0,0.5)] space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-base font-bold text-white tracking-tight">
                            Weekly Revenue Streams
                          </h3>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Recurring revenue channels
                          </p>
                        </div>
                        <button
                          onClick={() => showToast("Weekly report synced.")}
                          className="text-[#8E8E98] hover:text-white transition-colors"
                        >
                          <MoreHorizontal size={18} />
                        </button>
                      </div>

                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-extrabold text-white tracking-tight">
                          {`₹${(weeklyRevenue > 0 ? weeklyRevenue : totalGrossRevenue).toLocaleString("en-IN")}`}
                        </span>
                        <span className="text-xs text-emerald-400 font-semibold">
                          +8.5% This Week
                        </span>
                      </div>

                      {/* Mini Spline Wave Chart */}
                      <div className="relative w-full h-32 pt-1 overflow-hidden">
                        <svg
                          className="w-full h-full"
                          viewBox="0 0 300 100"
                          fill="none"
                        >
                          {/* Grid lines */}
                          {[25, 55, 85].map((y, i) => (
                            <line
                              key={i}
                              x1="0"
                              y1={y}
                              x2="300"
                              y2={y}
                              stroke="#1E1E28"
                              strokeWidth="1"
                              strokeDasharray="2 2"
                            />
                          ))}

                          {/* Spline Path */}
                          <path
                            d="M 0,78 C 35,76 70,82 105,75 C 140,68 180,45 220,32 C 245,24 275,60 300,55"
                            stroke="#FF1E27"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            fill="none"
                            filter="drop-shadow(0 0 6px rgba(255,30,39,0.7))"
                          />

                          {/* Peak node */}
                          <circle
                            cx="220"
                            cy="32"
                            r="4"
                            fill="#FFFFFF"
                            stroke="#FF1E27"
                            strokeWidth="2"
                          />
                          <line
                            x1="220"
                            y1="32"
                            x2="220"
                            y2="85"
                            stroke="#FF1E27"
                            strokeWidth="1"
                            strokeDasharray="2 2"
                          />

                          {/* Floating Tooltip */}
                          <g transform="translate(180, 2)">
                            <rect
                              width="80"
                              height="24"
                              rx="6"
                              fill="#121217"
                              stroke="#2A2A38"
                              strokeWidth="1"
                            />
                            <text
                              x="40"
                              y="10"
                              fill="#8E8E98"
                              fontSize="7"
                              fontWeight="600"
                              textAnchor="middle"
                            >
                              Top Revenue
                            </text>
                            <text
                              x="40"
                              y="20"
                              fill="#FFFFFF"
                              fontSize="9"
                              fontWeight="800"
                              textAnchor="middle"
                            >
                              ₹28,500
                            </text>
                          </g>
                        </svg>

                        {/* X-Axis categories */}
                        <div className="flex justify-between text-[10px] text-[#8E8E98] font-medium pt-1 px-1">
                          {[
                            "Memberships",
                            "PT Coaches",
                            "Telemetry",
                            "Recovery",
                          ].map((cat) => (
                            <span key={cat}>{cat}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: CUSTOMER MANAGEMENT (LEGACY INLINE VIEW) */}
            {activeTab === "legacy-customer-mgmt" && (
              <div className="space-y-6 animate-fadeIn font-['Outfit',sans-serif]">
                {/* Header Banner (Exact Super Admin style) */}
                <div className="isolated-header-banner font-['Outfit',sans-serif]">
                  <div className="isolated-title-left">
                    <span className="isolated-main-icon anim-icon-bounce">
                      <i className="fa-solid fa-users" style={{ color: "#0284C7" }}></i>
                    </span>
                    <div>
                      <h2 className="font-['Outfit',sans-serif] font-bold">User & Athlete Management (Gym & Fitness)</h2>
                      <p className="font-['Outfit',sans-serif]">Enrolled athletes directory, subscription package status, and membership records</p>
                    </div>
                  </div>
                  <div className="isolated-discipline-tag font-['Outfit',sans-serif]">GYM & FITNESS ARENA</div>
                </div>

                {/* KPI Stat Cards */}
                <div className="isolated-kpi-row font-['Outfit',sans-serif]">
                  <div className="isolated-kpi-box">
                    <span className="kpi-lbl">TOTAL REGISTERED MEMBERS</span>
                    <span className="kpi-val">{customersList.length}</span>
                    <span className="kpi-sub">Enrolled athletes</span>
                  </div>
                  <div className="isolated-kpi-box">
                    <span className="kpi-lbl">ACTIVE STATUS</span>
                    <span className="kpi-val" style={{ color: "#10B981" }}>
                      {customersList.filter((c) => (c.status || "").toLowerCase() === "active").length}
                    </span>
                    <span className="kpi-sub">In good standing</span>
                  </div>
                  <div className="isolated-kpi-box">
                    <span className="kpi-lbl">EXPIRING / DAY PASS</span>
                    <span className="kpi-val" style={{ color: "#F59E0B" }}>
                      {customersList.filter((c) => (c.status || "").toLowerCase() !== "active").length}
                    </span>
                    <span className="kpi-sub">Requires renewal</span>
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-sm font-['Outfit',sans-serif]">
                  <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white">
                    <h4 className="section-subtitle font-['Outfit',sans-serif] font-bold" style={{ margin: 0 }}>
                      Enrolled Athletes Directory ({customersList.length})
                    </h4>
                    <input
                      type="text"
                      placeholder="Search members by name, phone, or email..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="acc-search-input font-['Outfit',sans-serif]"
                      style={{ width: "320px" }}
                    />
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-['Outfit',sans-serif]">
                      <thead className="bg-slate-50/80 text-slate-600 uppercase font-bold text-[11px] tracking-wider border-b border-slate-200/80">
                        <tr>
                          <th className="p-4">Customer ID</th>
                          <th className="p-4">Customer Name</th>
                          <th className="p-4">Contact</th>
                          <th className="p-4">Membership Plan</th>
                          <th className="p-4">Expiry Date</th>
                          <th className="p-4">Assigned Coach</th>
                          <th className="p-4">Status</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700 bg-white">
                        {customersList.length === 0 ? (
                          <tr>
                            <td
                              colSpan="8"
                              className="p-10 text-center text-slate-500 font-medium"
                            >
                              No registered customers found in database.
                            </td>
                          </tr>
                        ) : (
                          customersList
                            .filter(
                              (c) =>
                                c.name
                                  .toLowerCase()
                                  .includes(searchQuery.toLowerCase()) ||
                                c.email
                                  .toLowerCase()
                                  .includes(searchQuery.toLowerCase()) ||
                                c.id
                                  .toLowerCase()
                                  .includes(searchQuery.toLowerCase()),
                            )
                            .map((c) => (
                              <tr
                                key={c.id || c.userId}
                                onClick={() => handleSelectCustomer(c)}
                                className="hover:bg-slate-50/80 transition-all cursor-pointer group font-['Outfit',sans-serif]"
                              >
                                <td className="p-4 text-indigo-600 text-[11px] font-bold whitespace-nowrap">
                                  <span className="group-hover:underline flex items-center gap-1.5">
                                    {c.id}
                                  </span>
                                </td>
                                <td className="p-4 font-semibold text-slate-900">
                                  <div className="flex items-center gap-3">
                                    {c.avatar && c.avatar.trim() && (c.avatar.startsWith('http') || c.avatar.startsWith('data:image')) ? (
                                      <div className="relative w-9 h-9 shrink-0">
                                        <img
                                          src={c.avatar}
                                          alt=""
                                          onError={(e) => {
                                            e.currentTarget.style.display = 'none';
                                            if (e.currentTarget.nextElementSibling) {
                                              e.currentTarget.nextElementSibling.style.display = 'flex';
                                            }
                                          }}
                                          className="w-9 h-9 rounded-xl object-cover border border-slate-200 shadow-sm"
                                        />
                                        <div
                                          style={{ display: 'none' }}
                                          className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF3278] to-[#E02467] text-white font-black text-xs items-center justify-center shadow-md uppercase font-['Outfit',sans-serif]"
                                        >
                                          {(c.name || 'M').charAt(0).toUpperCase()}
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF3278] to-[#E02467] text-white font-black text-xs flex items-center justify-center shadow-md uppercase font-['Outfit',sans-serif] shrink-0">
                                        {(c.name || 'M').charAt(0).toUpperCase()}
                                      </div>
                                    )}
                                    <div>
                                      <span className="text-slate-900 font-bold group-hover:text-[#FF3278] transition-colors block font-['Outfit',sans-serif]">
                                        {c.name}
                                      </span>
                                      <span className="text-[10px] text-slate-500">
                                        {c.gender ? c.gender : "Member"}{c.dob ? ` • ${c.dob}` : ""}
                                      </span>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-4 text-slate-600">
                                  <div className="text-slate-900 font-medium">{c.email}</div>
                                  <div className="text-[11px] text-slate-500">
                                    {c.phone}
                                  </div>
                                </td>
                                <td className="p-4">
                                  {c.plan === "No Active Plan" ? (
                                    <span className="text-slate-400 text-xs italic">
                                      No Active Plan
                                    </span>
                                  ) : (
                                    <span
                                      className="admin-plan-badge px-3 py-1 rounded-full text-[#FF3278] font-extrabold text-xs whitespace-nowrap inline-flex items-center shadow-xs"
                                      style={{
                                        color: '#FF3278',
                                        backgroundColor: '#FFF0F5',
                                        border: '1px solid rgba(255, 50, 120, 0.35)',
                                      }}
                                    >
                                      {c.plan}
                                    </span>
                                  )}
                                </td>
                                <td className="p-4 text-slate-700 text-xs whitespace-nowrap font-medium">
                                  {c.expiry}
                                </td>
                                <td className="p-4">
                                  {c.assignedTrainerName ? (
                                    <span className="px-2.5 py-1 rounded-lg bg-purple-50 border border-purple-200 text-purple-700 font-bold text-[11px] flex items-center gap-1.5 w-fit">
                                      <Dumbbell size={12} className="text-purple-600" />
                                      {c.assignedTrainerName}
                                    </span>
                                  ) : (
                                    <span className="text-slate-400 text-[11px] italic">
                                      Unassigned
                                    </span>
                                  )}
                                </td>
                                <td className="p-4">
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-[11px] whitespace-nowrap font-bold ${c.status === "Active"
                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                        : c.status === "Due Soon"
                                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                                          : "bg-slate-100 text-slate-600 border border-slate-200"
                                      }`}
                                  >
                                    ● {c.status}
                                  </span>
                                </td>
                                <td className="p-4 text-right space-x-2 whitespace-nowrap">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleSelectCustomer(c);
                                    }}
                                    className="px-3 py-1.5 rounded-lg bg-[#FF3278] hover:brightness-110 text-white text-xs font-bold transition-all inline-flex items-center gap-1.5 shadow-sm shadow-[#FF3278]/20 font-['Outfit',sans-serif]"
                                    title="View Full Customer Details"
                                  >
                                    <Eye size={13} /> View Details
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedCustomer(c);
                                      handleOpenCustomerPlanModal();
                                    }}
                                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:border-[#FF3278] hover:text-[#FF3278] hover:bg-rose-50/50 transition-all shadow-sm font-['Outfit',sans-serif]"
                                  >
                                    Extend Pass
                                  </button>
                                </td>
                              </tr>
                            ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: DEDICATED CUSTOMER 360° PROFILE PAGE (MATCHING SUPER ADMIN VIEW) */}
            {activeTab === "customer-details" && selectedCustomer && (
              <div className="animate-fadeIn font-['Outfit',sans-serif]">
                <AthleteMemberProfilePage
                  hideTopBar={true}
                  user={{
                    ...selectedCustomer,
                    id: selectedCustomer.id || (selectedCustomer._id ? `CUST-${String(selectedCustomer._id).slice(-4).toUpperCase()}` : selectedCustomer.userId),
                    name: selectedCustomer.name || 'Member Athlete',
                    email: selectedCustomer.email || '',
                    phone: selectedCustomer.phone && selectedCustomer.phone !== 'N/A' ? selectedCustomer.phone : '',
                    plan: selectedCustomer.plan || selectedCustomer.membershipPlan || 'No Active Plan',
                    membershipPlan: selectedCustomer.membershipPlan || selectedCustomer.plan || 'No Active Plan',
                    status: selectedCustomer.status || selectedCustomer.membershipStatus || 'Active',
                    joinDate: selectedCustomer.membershipStartDate || selectedCustomer.joinDate || (selectedCustomer.createdAt ? new Date(selectedCustomer.createdAt).toISOString().split('T')[0] : '--'),
                    membershipStartDate: selectedCustomer.membershipStartDate || '',
                    membershipExpiry: selectedCustomer.expiry || selectedCustomer.membershipExpiry || '--',
                    assignedTrainerName: selectedCustomer.assignedTrainerName || '',
                    avatar: selectedCustomer.avatar || '',
                    bloodGroup: selectedCustomer.bloodGroup || '',
                    dob: selectedCustomer.dob || '',
                    gender: selectedCustomer.gender || '',
                    emergencyContact: selectedCustomer.emergencyContact || '',
                    attendanceLogs: selectedCustomer.attendanceLogs || [],
                    bookings: selectedCustomer.bookings || [],
                    payments: selectedCustomer.payments || [],
                  }}
                  disciplineConfig={{
                    name: 'Gym & Strength Operations',
                    shortName: 'Gym & Fitness',
                    tagline: 'Hypertrophy, Powerlifting & Cardio Zone',
                    accentColor: '#FF3278',
                    accentClass: 'gym',
                  }}
                  currentDiscipline="gym"
                  onBack={() => setActiveTab("customer-mgmt")}
                  onEdit={(target) => {
                    setSelectedCustomer(target);
                    handleOpenCustomerPlanModal();
                  }}
                  onCheckIn={(target) => {
                    const now = new Date();
                    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    const newEntry = {
                      id: `att-${Date.now()}`,
                      logId: `ATT-${Date.now()}`,
                      name: target.name,
                      userName: target.name,
                      plan: target.plan || 'Standard Athlete Pass',
                      time: timeStr,
                      checkInTime: timeStr,
                      date: 'Today',
                      gate: 'Main Turnstile Gate 1',
                      zone: 'Weight Floor & Cardio Area',
                      method: 'Biometric RFID Scan',
                      status: 'Present',
                    };
                    setSelectedCustomer((prev) => ({
                      ...prev,
                      attendanceLogs: [newEntry, ...(prev?.attendanceLogs || [])],
                    }));
                    showToast(`✓ Check-in Turnstile Scan recorded for ${target.name}!`);
                  }}
                  showToast={(msg) => showToast(msg)}
                />
              </div>
            )}

            {activeTab === "customer-details-legacy" && selectedCustomer && (
              <div className="space-y-6 animate-fadeIn pb-16 font-['Outfit',sans-serif]">
                {/* Athlete Identity Card & 4x Summary KPI Row with Clean Back Button */}
                <div className="p-6 rounded-3xl bg-[#141419] border border-[#202028] shadow-2xl space-y-4 font-['Outfit',sans-serif]">
                  <div className="flex items-center justify-between pb-3 border-b border-white/5">
                    <button
                      onClick={() => setActiveTab("customer-mgmt")}
                      className="px-4 py-2 rounded-xl bg-[#090C0E] border border-white/10 text-slate-300 hover:text-white hover:border-[#FF3278] transition-all cursor-pointer flex items-center gap-2 text-xs font-bold font-['Outfit',sans-serif]"
                    >
                      <ArrowLeft size={16} /> Back to Customer Management
                    </button>
                    <span
                      className="text-xs font-mono font-bold text-[#FF3278] bg-[#FFF0F5] px-3 py-1 rounded-full border border-[#FF3278]/30 font-['Outfit',sans-serif]"
                      style={{ color: '#FF3278', backgroundColor: '#FFF0F5' }}
                    >
                      ID: {selectedCustomer.id}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5 pt-1 font-['Outfit',sans-serif]">
                    {/* Left Column: Avatar & Contact Overview (5 Columns) */}
                    <div className="md:col-span-5 flex items-center gap-4 p-4 rounded-2xl bg-[#090C0E] border border-white/5">
                      {selectedCustomer.avatar && selectedCustomer.avatar.trim() && (selectedCustomer.avatar.startsWith('http') || selectedCustomer.avatar.startsWith('data:image')) ? (
                        <div className="relative w-16 h-16 shrink-0">
                          <img
                            src={selectedCustomer.avatar}
                            alt=""
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              if (e.currentTarget.nextElementSibling) {
                                e.currentTarget.nextElementSibling.style.display = 'flex';
                              }
                            }}
                            className="w-16 h-16 rounded-2xl object-cover border border-white/10 shadow-lg"
                          />
                          <div
                            style={{ display: 'none' }}
                            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF3278] to-[#E02467] text-white font-black text-2xl items-center justify-center shadow-[0_0_20px_rgba(255,50,120,0.4)] uppercase font-['Outfit',sans-serif]"
                          >
                            {(selectedCustomer.name || 'M').charAt(0).toUpperCase()}
                          </div>
                        </div>
                      ) : (
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF3278] to-[#E02467] text-white font-black text-2xl flex items-center justify-center shadow-[0_0_20px_rgba(255,50,120,0.4)] shrink-0 uppercase font-['Outfit',sans-serif]">
                          {(selectedCustomer.name || 'M').charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-white truncate font-['Outfit',sans-serif]" style={{ color: '#FFFFFF' }}>
                            {selectedCustomer.name}
                          </h3>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white/10 text-[#00F0FF]">
                            {selectedCustomer.id}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 truncate flex items-center gap-1.5 font-['Outfit',sans-serif]">
                          <Mail size={12} className="text-[#FF3278]" /> {selectedCustomer.email}
                        </p>
                        <p className="text-xs text-slate-400 truncate flex items-center gap-1.5 font-['Outfit',sans-serif]">
                          <Phone size={12} className="text-[#00F0FF]" /> {selectedCustomer.phone || "N/A"}
                        </p>
                      </div>
                    </div>

                    {/* Right Columns: 3x Key Telemetry Cards (7 Columns) */}
                    <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5 font-['Outfit',sans-serif]">
                      <div className="p-4 rounded-2xl bg-[#090C0E] border border-white/5 space-y-1">
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold font-['Outfit',sans-serif]">
                          MEMBERSHIP TIER
                        </span>
                        <h4 className="text-sm font-bold text-[#FF3278] truncate font-['Outfit',sans-serif]" style={{ color: '#FF3278' }}>
                          {selectedCustomer.plan || "No Active Plan"}
                        </h4>
                        <span className="text-[10px] text-slate-400 block font-['Outfit',sans-serif]">
                          Expires: {selectedCustomer.expiry}
                        </span>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#090C0E] border border-white/5 space-y-1">
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold font-['Outfit',sans-serif]">
                          ASSIGNED COACH
                        </span>
                        <h4 className="text-sm font-bold text-purple-400 truncate font-['Outfit',sans-serif]" style={{ color: '#C084FC' }}>
                          {selectedCustomer.assignedTrainerName || "No Coach Assigned"}
                        </h4>
                        <span className="text-[10px] text-slate-400 block font-['Outfit',sans-serif]">
                          {selectedCustomer.assignedTrainerName ? "Active 1-on-1 Protocol" : "Self-Guided"}
                        </span>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#090C0E] border border-white/5 space-y-1">
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold font-['Outfit',sans-serif]">
                          LIFETIME PAID
                        </span>
                        <h4 className="text-base font-black text-emerald-400 font-['Outfit',sans-serif]" style={{ color: '#34D399' }}>
                          ₹
                          {(
                            paymentsList
                              .filter(
                                (p) =>
                                  (p.customerEmail &&
                                    p.customerEmail.toLowerCase() ===
                                    selectedCustomer.email.toLowerCase()) ||
                                  (p.customer &&
                                    p.customer.toLowerCase() ===
                                    selectedCustomer.name.toLowerCase())
                              )
                              .reduce((sum, p) => sum + (Number(p.amount) || 0), 0) ||
                            Number(selectedCustomer.amountPaid || 0)
                          ).toLocaleString("en-IN")}
                        </h4>
                        <span className="text-[10px] text-slate-400 block font-['Outfit',sans-serif]">
                          {selectedCustomer.paymentMethod || "Online Payment (Prepaid)"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sub-Tab Navigation Bar */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-white/10 font-['Outfit',sans-serif] no-scrollbar">
                  {[
                    { id: "overview", label: "Overview & Bio", icon: Activity },
                    { id: "membership", label: "Membership & Perks", icon: ShieldCheck },
                    { id: "payments", label: "Billing & Invoices", icon: CreditCard },
                    { id: "coaching", label: "Assigned Coach & Plans", icon: Dumbbell },
                    { id: "attendance", label: "Attendance", icon: CalendarCheck },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const isActive = customerDetailsTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setCustomerDetailsTab(tab.id)}
                        className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer font-['Outfit',sans-serif] ${isActive
                            ? "bg-[#FF2E4C] text-white shadow-[0_0_15px_rgba(255,46,76,0.4)]"
                            : "bg-[#141419] border border-white/10 text-slate-400 hover:text-white hover:border-white/20"
                          }`}
                      >
                        <Icon size={15} />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* SUB-VIEW 1: OVERVIEW & BIO TELEMETRY */}
                {customerDetailsTab === "overview" && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-['Outfit',sans-serif]">
                    {/* Personal Demographics & Physical Telemetry (7 Columns) */}
                    <div className="lg:col-span-7 space-y-6">
                      <div className="p-6 rounded-3xl bg-[#141419] border border-[#202028] shadow-xl space-y-5">
                        <div className="flex items-center justify-between border-b border-white/10 pb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#201416] border border-[#FF2E4C]/30 flex items-center justify-center text-[#FF2E4C]">
                              <User size={20} />
                            </div>
                            <div>
                              <h3 className="text-base font-bold text-white tracking-tight font-['Outfit',sans-serif]" style={{ color: '#FFFFFF' }}>
                                Athlete Profile & Biometric Telemetry
                              </h3>
                              <p className="text-xs text-slate-400 font-['Outfit',sans-serif]">
                                Personal information, biometrics, and physical composition.
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => handleOpenEditCustomer(selectedCustomer)}
                            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition-all font-['Outfit',sans-serif]"
                          >
                            <Edit size={13} className="text-blue-400" /> Edit Bio
                          </button>
                        </div>

                        {/* 2-Column Specs Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 font-['Outfit',sans-serif]">
                          <div className="p-3.5 rounded-2xl bg-[#090C0E] border border-white/5 space-y-1">
                            <span className="text-[10px] text-slate-400 font-mono block">GENDER</span>
                            <span className="text-xs font-bold text-white font-['Outfit',sans-serif]" style={{ color: '#FFFFFF' }}>{selectedCustomer.gender || "--"}</span>
                          </div>
                          <div className="p-3.5 rounded-2xl bg-[#090C0E] border border-white/5 space-y-1">
                            <span className="text-[10px] text-slate-400 font-mono block">DATE OF BIRTH</span>
                            <span className="text-xs font-bold text-white font-['Outfit',sans-serif]" style={{ color: '#FFFFFF' }}>{selectedCustomer.dob || "--"}</span>
                          </div>
                          <div className="p-3.5 rounded-2xl bg-[#090C0E] border border-white/5 space-y-1">
                            <span className="text-[10px] text-slate-400 font-mono block">BLOOD GROUP</span>
                            <span className="text-xs font-bold text-[#FF2E4C] font-['Outfit',sans-serif]" style={{ color: '#FF2E4C' }}>{selectedCustomer.bloodGroup || "--"}</span>
                          </div>
                          <div className="p-3.5 rounded-2xl bg-[#090C0E] border border-white/5 space-y-1">
                            <span className="text-[10px] text-slate-400 font-mono block">HEIGHT</span>
                            <span className="text-xs font-bold text-white font-['Outfit',sans-serif]" style={{ color: '#FFFFFF' }}>{selectedCustomer.height || "--"}</span>
                          </div>
                          <div className="p-3.5 rounded-2xl bg-[#090C0E] border border-white/5 space-y-1">
                            <span className="text-[10px] text-slate-400 font-mono block">WEIGHT</span>
                            <span className="text-xs font-bold text-white font-['Outfit',sans-serif]" style={{ color: '#FFFFFF' }}>{selectedCustomer.weight || "--"}</span>
                          </div>
                          <div className="p-3.5 rounded-2xl bg-[#090C0E] border border-white/5 space-y-1">
                            <span className="text-[10px] text-slate-400 font-mono block">BODY FAT %</span>
                            <span className="text-xs font-bold text-emerald-400 font-['Outfit',sans-serif]" style={{ color: '#34D399' }}>{selectedCustomer.bodyFat || "--"}</span>
                          </div>
                        </div>

                        {/* Address Card */}
                        <div className="p-4 rounded-2xl bg-[#090C0E] border border-white/5 space-y-2 font-['Outfit',sans-serif]">
                          <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 uppercase">
                            <MapPin size={13} className="text-[#FF2E4C]" /> Registered Residential Address
                          </span>
                          <p className="text-xs text-slate-200 leading-relaxed font-['Outfit',sans-serif]">
                            {selectedCustomer.address?.street ? (
                              <>
                                {selectedCustomer.address.street}
                                {selectedCustomer.address.city ? `, ${selectedCustomer.address.city}` : ""}
                                {selectedCustomer.address.state ? `, ${selectedCustomer.address.state}` : ""}
                                {selectedCustomer.address.pincode ? ` - ${selectedCustomer.address.pincode}` : ""}
                              </>
                            ) : (
                              <span className="text-slate-500 italic">No residential address recorded.</span>
                            )}
                          </p>
                        </div>
                      </div>

                      {/* Assigned Trainer & Routine Quick Snapshot */}
                      <div className="p-6 rounded-3xl bg-[#141419] border border-[#202028] shadow-xl space-y-4 font-['Outfit',sans-serif]">
                        <div className="flex items-center justify-between border-b border-white/10 pb-3">
                          <div className="flex items-center gap-2.5">
                            <Dumbbell size={18} className="text-purple-400" />
                            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-['Outfit',sans-serif]" style={{ color: '#FFFFFF' }}>
                              Assigned Master Coach & Split
                            </h3>
                          </div>
                          <button
                            onClick={() => setCustomerDetailsTab("coaching")}
                            className="text-xs text-purple-400 hover:underline flex items-center gap-1 font-semibold font-['Outfit',sans-serif]"
                          >
                            View Full Protocol <ChevronRight size={14} />
                          </button>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-[#090C0E] border border-purple-500/20 font-['Outfit',sans-serif]">
                          <div className="flex items-center gap-3.5">
                            <div className="w-12 h-12 rounded-xl bg-purple-950/60 border border-purple-700/50 flex items-center justify-center text-purple-300 font-black text-lg font-['Outfit',sans-serif]">
                              {selectedCustomer.assignedTrainerName ? selectedCustomer.assignedTrainerName.charAt(0) : "C"}
                            </div>
                            <div>
                              <span className="text-xs font-bold text-white block font-['Outfit',sans-serif]" style={{ color: '#FFFFFF' }}>
                                {selectedCustomer.assignedTrainerName || "No Dedicated Coach Assigned"}
                              </span>
                              <span className="text-[11px] text-purple-300 font-['Outfit',sans-serif]">
                                {selectedCustomer.workoutPlan?.split || "Self-guided routine (No split assigned)"}
                              </span>
                            </div>
                          </div>

                          <span className="px-3 py-1.5 rounded-xl bg-purple-950/80 text-purple-300 border border-purple-700/40 text-[11px] font-mono font-bold whitespace-nowrap">
                            {selectedCustomer.workoutPlan?.frequency || "--"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Membership & Security Snapshot (5 Columns) */}
                    <div className="lg:col-span-5 space-y-6 font-['Outfit',sans-serif]">
                      <div className="p-6 rounded-3xl bg-[#141419] border border-[#202028] shadow-xl space-y-5 font-['Outfit',sans-serif]">
                        <div className="flex items-center justify-between border-b border-white/10 pb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#201416] border border-[#FF2E4C]/30 flex items-center justify-center text-[#FF2E4C]">
                              <ShieldCheck size={20} />
                            </div>
                            <div>
                              <h3 className="text-base font-bold text-white tracking-tight font-['Outfit',sans-serif]" style={{ color: '#FFFFFF' }}>
                                Membership Snapshot
                              </h3>
                              <p className="text-xs text-slate-400 font-['Outfit',sans-serif]">
                                Current tier privileges & expiration telemetry.
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={handleOpenCustomerPlanModal}
                            className="px-3 py-1 rounded-lg bg-[#FF2E4C] text-white font-bold text-[11px] shadow-sm hover:brightness-110 font-['Outfit',sans-serif]"
                          >
                            Upgrade
                          </button>
                        </div>

                        {/* Glowing Membership Tier Badge (3rd Image Card) */}
                        <div className="p-5 rounded-2xl bg-gradient-to-br from-[#12161A] to-[#090C0E] border border-[#FF2E4C]/40 space-y-3 shadow-[0_0_20px_rgba(255,46,76,0.15)] font-['Outfit',sans-serif]">
                          <div className="flex items-center justify-between font-['Outfit',sans-serif]">
                            <span className="text-[11px] font-mono font-bold text-[#FF3278] uppercase tracking-wider">
                              PAMS PASS
                            </span>
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${selectedCustomer.status === "Active" ? "bg-emerald-950 text-emerald-400 border-emerald-800" : "bg-slate-800 text-slate-400 border-slate-700"}`}>
                              ● {selectedCustomer.status || "Active"}
                            </span>
                          </div>
                          <h4 className="text-xl font-black uppercase tracking-tight font-['Outfit',sans-serif]" style={{ color: '#FFFFFF' }}>
                            {selectedCustomer.plan || "No Active Plan"}
                          </h4>
                          <div className="flex items-baseline gap-2 font-['Outfit',sans-serif]">
                            <span className="text-2xl font-black font-mono" style={{ color: '#FFFFFF' }}>
                              ₹{Number(selectedCustomer.amountPaid || 0).toLocaleString("en-IN")}
                            </span>
                            <span className="text-xs font-normal" style={{ color: 'rgba(255, 255, 255, 0.85)' }}>
                              / {selectedCustomer.membershipDuration || "Monthly"}
                            </span>
                          </div>

                          {/* Progress Bar for Expiry */}
                          <div className="space-y-1.5 pt-2 border-t border-white/10 font-['Outfit',sans-serif]">
                            <div className="flex justify-between text-[11px] font-mono" style={{ color: '#FFFFFF' }}>
                              <span style={{ color: '#FFFFFF' }}>Valid Until: {selectedCustomer.expiry}</span>
                              <span className={selectedCustomer.status === "Active" ? "text-emerald-400 font-bold" : "text-slate-400"} style={{ color: selectedCustomer.status === "Active" ? '#34D399' : '#94A3B8' }}>
                                {selectedCustomer.status || "Active"}
                              </span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-[#FF2E4C] to-emerald-400 rounded-full"
                                style={{ width: `${activeFloorPercent || 100}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Key Strength PRs Card */}
                        <div className="p-4 rounded-2xl bg-[#090C0E] border border-white/5 space-y-3 font-['Outfit',sans-serif]">
                          <span className="text-xs font-bold text-white block uppercase tracking-wider flex items-center gap-1.5 font-['Outfit',sans-serif]" style={{ color: '#FFFFFF' }}>
                            <Award size={14} className="text-amber-400" /> Core Strength PRs
                          </span>
                          <div className="grid grid-cols-3 gap-2 text-center font-['Outfit',sans-serif]">
                            <div className="p-2.5 rounded-xl bg-[#141419] border border-white/5">
                              <span className="text-[10px] text-slate-400 block font-mono">BENCH</span>
                              <strong className="text-xs font-bold font-mono" style={{ color: '#FFFFFF' }}>
                                {selectedCustomer.progress?.benchPressPR || "--"}
                              </strong>
                            </div>
                            <div className="p-2.5 rounded-xl bg-[#141419] border border-white/5">
                              <span className="text-[10px] text-slate-400 block font-mono">SQUAT</span>
                              <strong className="text-xs font-bold text-[#FF2E4C] font-mono">
                                {selectedCustomer.progress?.squatPR || "--"}
                              </strong>
                            </div>
                            <div className="p-2.5 rounded-xl bg-[#141419] border border-white/5">
                              <span className="text-[10px] text-slate-400 block font-mono">DEADLIFT</span>
                              <strong className="text-xs font-bold text-emerald-400 font-mono">
                                {selectedCustomer.progress?.deadliftPR || "--"}
                              </strong>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB-VIEW 2: MEMBERSHIP & PERKS */}
                {customerDetailsTab === "membership" && (
                  <div className="space-y-6 animate-fadeIn font-['Outfit',sans-serif]">
                    <div className="p-6 sm:p-8 rounded-3xl bg-white border-2 border-slate-200 shadow-sm space-y-6 font-['Outfit',sans-serif]">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-3 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-[11px] font-bold font-mono">
                              TIER CONTRACT
                            </span>
                            <span className="text-xs text-slate-500 font-mono">
                              {selectedCustomer.membershipDuration || "Monthly"} Cycle
                            </span>
                          </div>
                          <h3 className="text-2xl font-black uppercase mt-1 text-slate-900" style={{ color: '#0F172A' }}>
                            {selectedCustomer.plan || "No Plan Selected"}
                          </h3>
                        </div>

                        <button
                          onClick={handleOpenCustomerPlanModal}
                          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-emerald-600/20 transition-all cursor-pointer font-['Outfit',sans-serif]"
                        >
                          <ShieldCheck size={16} /> Upgrade / Change Membership Plan
                        </button>
                      </div>

                      {/* 4-Box Key Contract Specs */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-['Outfit',sans-serif]">
                        <div className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-1">
                          <span className="text-[10px] text-slate-500 font-mono block uppercase font-bold">SUBSCRIPTION RATE</span>
                          <h4 className="text-xl font-bold font-mono text-slate-900" style={{ color: '#0F172A' }}>
                            ₹{Number(selectedCustomer.amountPaid || 0).toLocaleString("en-IN")}
                          </h4>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-1">
                          <span className="text-[10px] text-slate-500 font-mono block uppercase font-bold">BILLING CADENCE</span>
                          <h4 className="text-base font-bold text-purple-700 font-['Outfit',sans-serif]">
                            {selectedCustomer.membershipDuration || "Monthly"}
                          </h4>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-1">
                          <span className="text-[10px] text-slate-500 font-mono block uppercase font-bold">ACTIVATION DATE</span>
                          <h4 className="text-base font-bold text-slate-800 font-mono font-['Outfit',sans-serif]">
                            {selectedCustomer.membershipStartDate || selectedCustomer.joined || "--"}
                          </h4>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-1">
                          <span className="text-[10px] text-slate-500 font-mono block uppercase font-bold">EXPIRATION DATE</span>
                          <h4 className="text-base font-bold text-rose-600 font-mono font-['Outfit',sans-serif]">
                            {selectedCustomer.expiry || "--"}
                          </h4>
                        </div>
                      </div>

                      {/* Included Services & Facility Privileges Grid */}
                      <div className="space-y-4 pt-3 font-['Outfit',sans-serif]">
                        {/* Professional Section Header Bar - Clean White Theme */}
                        <div className="p-4 sm:p-5 rounded-2xl bg-white border-2 border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                          <div className="flex items-center gap-3.5">
                            <div className="w-10 h-10 rounded-xl bg-emerald-50 border-2 border-emerald-300 text-emerald-600 flex items-center justify-center shadow-sm shrink-0">
                              <ShieldCheck size={20} />
                            </div>
                            <div>
                              <h4 className="text-base font-bold tracking-tight text-slate-900" style={{ color: '#0F172A' }}>
                                Included Services & Biometric Privileges
                              </h4>
                              <p className="text-xs text-slate-500">
                                Active tier privileges, facility access entitlements, and biometric integrations.
                              </p>
                            </div>
                          </div>

                          {/* Active Privileges Counter Pill */}
                          {(() => {
                            const services = [
                              { name: "All-Access Strength Arena & Cardio Decks", cat: "Facility Access", desc: "Unrestricted entry across all primary workout zones & cardio decks", icon: Dumbbell, inc: true },
                              { name: "Biometric Smart Locker Key Activation", cat: "Amenities", desc: "RFID turnstile & automated secure smart locker pairing", icon: Key, inc: true },
                              { name: "3D Body Composition Bio-Scan & Telemetry", cat: "Technology", desc: "Monthly InBody 770 composition scan & biometric progress telemetry", icon: Activity, inc: true },
                              { name: "Sub-Zero Cryotherapy Chambers", cat: "Wellness", desc: "Cryo-recovery protocol for muscular inflammation & tissue repair", icon: Sparkles, inc: selectedCustomer.plan?.toLowerCase().includes("elite") || selectedCustomer.plan?.toLowerCase().includes("pt") },
                              { name: "Hydro-Massage Therapy Suites", cat: "Wellness", desc: "Hydro-kinetic muscular tension relief & thermal therapy suites", icon: Droplets, inc: selectedCustomer.plan?.toLowerCase().includes("elite") || selectedCustomer.plan?.toLowerCase().includes("pt") },
                              { name: "Dedicated 1-on-1 Master Fitness Coach", cat: "Coaching", desc: "Custom hypertrophy & periodized strength training management", icon: UserCheck, inc: selectedCustomer.plan?.toLowerCase().includes("pt") },
                              { name: "Custom Daily Macro & Meal Matrix", cat: "Nutrition", desc: "Targeted daily macronutrient breakdown & nutrition protocol", icon: Flame, inc: selectedCustomer.plan?.toLowerCase().includes("pt") },
                              { name: "Complimentary Pre-Workout & Intra-Fuel Shakes", cat: "Nutrition", desc: "Premium intra-workout electrolyte and pre-workout shake allocation", icon: Zap, inc: selectedCustomer.plan?.toLowerCase().includes("pt") },
                              { name: "Unlimited Guest Privileges (2 Passes/mo)", cat: "Privileges", desc: "Complimentary monthly guest passes with full arena roaming", icon: Users, inc: selectedCustomer.plan?.toLowerCase().includes("elite") || selectedCustomer.plan?.toLowerCase().includes("pt") },
                            ];
                            const activeCount = services.filter((s) => s.inc).length;
                            return (
                              <div className="flex items-center gap-2">
                                <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 border-2 border-emerald-300 text-emerald-800 text-xs font-mono font-bold flex items-center gap-2 shadow-sm">
                                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                  {activeCount} of {services.length} ACTIVE
                                </span>
                              </div>
                            );
                          })()}
                        </div>

                        {/* 3-Column Structured Layout - Pure White Cards with High-Contrast Status Differences */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {[
                            { name: "All-Access Strength Arena & Cardio Decks", cat: "Facility Access", desc: "Unrestricted entry across all primary workout zones & cardio decks", icon: Dumbbell, inc: true },
                            { name: "Biometric Smart Locker Key Activation", cat: "Amenities", desc: "RFID turnstile & automated secure smart locker pairing", icon: Key, inc: true },
                            { name: "3D Body Composition Bio-Scan & Telemetry", cat: "Technology", desc: "Monthly InBody 770 composition scan & biometric progress telemetry", icon: Activity, inc: true },
                            { name: "Sub-Zero Cryotherapy Chambers", cat: "Wellness", desc: "Cryo-recovery protocol for muscular inflammation & tissue repair", icon: Sparkles, inc: selectedCustomer.plan?.toLowerCase().includes("elite") || selectedCustomer.plan?.toLowerCase().includes("pt") },
                            { name: "Hydro-Massage Therapy Suites", cat: "Wellness", desc: "Hydro-kinetic muscular tension relief & thermal therapy suites", icon: Droplets, inc: selectedCustomer.plan?.toLowerCase().includes("elite") || selectedCustomer.plan?.toLowerCase().includes("pt") },
                            { name: "Dedicated 1-on-1 Master Fitness Coach", cat: "Coaching", desc: "Custom hypertrophy & periodized strength training management", icon: UserCheck, inc: selectedCustomer.plan?.toLowerCase().includes("pt") },
                            { name: "Custom Daily Macro & Meal Matrix", cat: "Nutrition", desc: "Targeted daily macronutrient breakdown & nutrition protocol", icon: Flame, inc: selectedCustomer.plan?.toLowerCase().includes("pt") },
                            { name: "Complimentary Pre-Workout & Intra-Fuel Shakes", cat: "Nutrition", desc: "Premium intra-workout electrolyte and pre-workout shake allocation", icon: Zap, inc: selectedCustomer.plan?.toLowerCase().includes("pt") },
                            { name: "Unlimited Guest Privileges (2 Passes/mo)", cat: "Privileges", desc: "Complimentary monthly guest passes with full arena roaming", icon: Users, inc: selectedCustomer.plan?.toLowerCase().includes("elite") || selectedCustomer.plan?.toLowerCase().includes("pt") },
                          ].map((srv, idx) => {
                            const Icon = srv.icon;
                            return (
                              <div
                                key={idx}
                                className={`p-4 sm:p-5 rounded-2xl bg-white border-2 transition-all flex flex-col justify-between gap-3.5 relative overflow-hidden group shadow-sm hover:shadow-md ${srv.inc
                                    ? "border-emerald-500 border-l-[6px] border-l-emerald-600 ring-1 ring-emerald-400/20"
                                    : "border-slate-300 border-l-[6px] border-l-slate-400 bg-slate-50/70"
                                  }`}
                              >
                                {/* Top Bar: Icon + Category + Status Badge */}
                                <div className="flex items-start justify-between gap-2.5">
                                  <div className="flex items-start gap-3 min-w-0">
                                    <div
                                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm mt-0.5 ${srv.inc
                                          ? "bg-emerald-600 text-white shadow-emerald-500/20"
                                          : "bg-slate-100 border-2 border-slate-300 text-slate-400"
                                        }`}
                                    >
                                      <Icon size={19} />
                                    </div>
                                    <div className="min-w-0">
                                      <span
                                        className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border w-fit block ${srv.inc
                                            ? "text-emerald-800 bg-emerald-100/80 border-emerald-300"
                                            : "text-slate-600 bg-slate-200/80 border-slate-300"
                                          }`}
                                      >
                                        {srv.cat}
                                      </span>
                                      <h5
                                        className={`text-[13px] sm:text-sm font-bold leading-snug mt-1.5 tracking-tight ${srv.inc ? "text-slate-900" : "text-slate-700"
                                          }`}
                                        style={{ color: srv.inc ? "#0F172A" : "#334155" }}
                                      >
                                        {srv.name}
                                      </h5>
                                    </div>
                                  </div>

                                  <span
                                    className={`text-[10px] font-mono px-2.5 py-1 rounded-full font-bold border shrink-0 flex items-center gap-1.5 shadow-sm ${srv.inc
                                        ? "bg-emerald-600 text-white border-emerald-600"
                                        : "bg-slate-200 text-slate-700 border-slate-300"
                                      }`}
                                  >
                                    {srv.inc ? (
                                      <>
                                        <CheckCircle2 size={12} className="text-white" /> ENABLED
                                      </>
                                    ) : (
                                      <>
                                        <Lock size={11} className="text-slate-500" /> LOCKED
                                      </>
                                    )}
                                  </span>
                                </div>

                                {/* Bottom Description & Entitlement Sub-line */}
                                <div className={`pt-2.5 border-t text-xs flex flex-col gap-1.5 ${srv.inc ? "border-emerald-100" : "border-slate-200"}`}>
                                  <p className={srv.inc ? "text-slate-600 font-normal leading-relaxed" : "text-slate-500 font-normal leading-relaxed"}>
                                    {srv.desc}
                                  </p>
                                  <div className="flex items-center justify-between pt-0.5 text-[11px]">
                                    {srv.inc ? (
                                      <span className="font-semibold text-emerald-700 flex items-center gap-1.5">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                                        Active In Plan Entitlement
                                      </span>
                                    ) : (
                                      <span className="font-medium text-slate-400 italic flex items-center gap-1.5">
                                        <Lock size={10} className="text-slate-400" />
                                        Upgrade Tier to Unlock
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB-VIEW 3: BILLING & PAYMENT RECORDS */}
                {customerDetailsTab === "payments" && (
                  <div className="space-y-6 animate-fadeIn font-['Outfit',sans-serif]">
                    {/* Financial Metrics Summary */}
                    {(() => {
                      const userTransactions = paymentsList.filter(
                        (p) =>
                          (p.customerEmail &&
                            selectedCustomer.email &&
                            p.customerEmail.toLowerCase() ===
                            selectedCustomer.email.toLowerCase()) ||
                          (p.customer &&
                            selectedCustomer.name &&
                            p.customer.toLowerCase() ===
                            selectedCustomer.name.toLowerCase())
                      );
                      const totalInvested =
                        userTransactions.reduce((sum, p) => sum + (Number(p.amount) || 0), 0) ||
                        Number(selectedCustomer.amountPaid || 0);

                      return (
                        <>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-['Outfit',sans-serif]">
                            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider font-['Outfit',sans-serif]">Total Amount Invested</span>
                              <div className="text-2xl font-black text-slate-900 font-mono">
                                ₹{totalInvested.toLocaleString("en-IN")}
                              </div>
                              <span className="text-[11px] text-emerald-600 font-semibold font-mono">
                                ● {userTransactions.length > 0 ? "Ledger Verified" : "Database Synchronized"}
                              </span>
                            </div>

                            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider font-['Outfit',sans-serif]">Total Invoices & Transactions</span>
                              <div className="text-2xl font-black text-slate-900 font-mono">
                                {userTransactions.length} Invoices
                              </div>
                              <span className="text-[11px] text-purple-600 font-semibold font-mono">
                                {userTransactions.length > 0 ? "Tax Invoices Available" : "No Invoice History"}
                              </span>
                            </div>

                            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
                              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider font-['Outfit',sans-serif]">Primary Payment Mode</span>
                              <div className="text-2xl font-black text-slate-900 font-['Outfit',sans-serif]">
                                {selectedCustomer.paymentMethod || "--"}
                              </div>
                              <span className="text-[11px] text-slate-500 font-mono">Payment Gateway Record</span>
                            </div>
                          </div>

                          {/* Payments Table */}
                          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm font-['Outfit',sans-serif]">
                            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-white">
                              <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2 font-['Outfit',sans-serif]">
                                <CreditCard size={18} className="text-[#FF2E4C]" /> Transaction Ledger for {selectedCustomer.name}
                              </h3>
                              <button
                                onClick={() => {
                                  fetchPayments();
                                  showToast("Refreshed payment records!");
                                }}
                                className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm font-['Outfit',sans-serif]"
                              >
                                <RefreshCw size={12} /> Sync
                              </button>
                            </div>

                            <div className="overflow-x-auto rounded-xl border-t border-slate-100 bg-white">
                              <table className="w-full text-left text-xs min-w-[720px] font-['Outfit',sans-serif]">
                                <thead className="bg-slate-50 text-slate-600 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200 select-none">
                                  <tr>
                                    <th className="py-3.5 px-4 whitespace-nowrap">Invoice ID</th>
                                    <th className="py-3.5 px-4 whitespace-nowrap">Item / Plan</th>
                                    <th className="py-3.5 px-4 whitespace-nowrap">Amount</th>
                                    <th className="py-3.5 px-4 whitespace-nowrap">Payment Method</th>
                                    <th className="py-3.5 px-4 whitespace-nowrap">Date</th>
                                    <th className="py-3.5 px-4 whitespace-nowrap text-center">Status</th>
                                    <th className="py-3.5 px-4 whitespace-nowrap text-right pr-5">Actions</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-slate-700 bg-white">
                                  {userTransactions.length === 0 ? (
                                    <tr>
                                      <td colSpan={7} className="p-8 text-center text-slate-500 italic">
                                        No transaction ledger records found for this customer.
                                      </td>
                                    </tr>
                                  ) : (
                                    userTransactions.map((pay) => (
                                      <tr key={pay.id || pay.invoiceId || pay._id} className="hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0 font-['Outfit',sans-serif]">
                                        <td className="py-3.5 px-4 whitespace-nowrap font-mono font-bold text-indigo-600 text-[11px]">
                                          {pay.id || pay.invoiceId || (pay._id ? `INV-${String(pay._id).slice(-6).toUpperCase()}` : "--")}
                                        </td>
                                        <td className="py-3.5 px-4 whitespace-nowrap font-semibold text-slate-900 font-['Outfit',sans-serif]">
                                          {pay.plan || pay.planOrItem || selectedCustomer.plan || "Membership Access"}
                                        </td>
                                        <td className="py-3.5 px-4 whitespace-nowrap font-bold text-slate-900 font-mono text-sm">
                                          ₹{Number(pay.amount || 0).toLocaleString("en-IN")}
                                        </td>
                                        <td className="py-3.5 px-4 whitespace-nowrap text-slate-600">
                                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-medium font-['Outfit',sans-serif]">
                                            <CreditCard size={12} className="text-[#FF2E4C] shrink-0" />
                                            <span>{pay.method || selectedCustomer.paymentMethod || "Cash"}</span>
                                          </span>
                                        </td>
                                        <td className="py-3.5 px-4 whitespace-nowrap text-slate-600 font-mono text-xs">
                                          {pay.date || (pay.createdAt ? new Date(pay.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "--")}
                                        </td>
                                        <td className="py-3.5 px-4 whitespace-nowrap text-center">
                                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold whitespace-nowrap font-['Outfit',sans-serif]">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                            {pay.status || "Paid"}
                                          </span>
                                        </td>
                                        <td className="py-3.5 px-4 whitespace-nowrap text-right pr-5">
                                          <div className="inline-flex items-center justify-end gap-2">
                                            <button
                                              onClick={() => handleDownloadInvoice(pay, selectedCustomer)}
                                              title="Download Official Tax Invoice (HTML/PDF)"
                                              className="px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-sm font-['Outfit',sans-serif]"
                                            >
                                              <Download size={12} />
                                              <span>Download</span>
                                            </button>
                                            <button
                                              onClick={() => {
                                                setReceiptModalData({
                                                  orderId: pay.id || pay.invoiceId || (pay._id ? `INV-${String(pay._id).slice(-6).toUpperCase()}` : "--"),
                                                  id: pay.id || pay.invoiceId || (pay._id ? `INV-${String(pay._id).slice(-6).toUpperCase()}` : "--"),
                                                  date: pay.date || (pay.createdAt ? new Date(pay.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "--"),
                                                  time: "11:00 AM",
                                                  customerName: selectedCustomer.name,
                                                  customerEmail: selectedCustomer.email,
                                                  customerPhone: selectedCustomer.phone || "--",
                                                  paymentMethod: pay.method || selectedCustomer.paymentMethod || "--",
                                                  paymentStatus: "PAID & VERIFIED",
                                                  subtotal: pay.amount || 0,
                                                  tax: 0,
                                                  amount: `₹${Number(pay.amount || 0).toLocaleString("en-IN")}`,
                                                  total: `₹${Number(pay.amount || 0).toLocaleString("en-IN")}`,
                                                  items: [
                                                    {
                                                      name: pay.plan || pay.planOrItem || selectedCustomer.plan || "Membership Plan Access",
                                                      qty: 1,
                                                      price: `₹${Number(pay.amount || 0).toLocaleString("en-IN")}`,
                                                      total: `₹${Number(pay.amount || 0).toLocaleString("en-IN")}`,
                                                    },
                                                  ],
                                                  membershipTier: pay.plan || selectedCustomer.plan || "--",
                                                  turnstileStatus: "Biometric Turnstile Active",
                                                  gymBranch: "Titan Pulse HQ - High Performance Arena",
                                                  cashier: "Admin Billing Controller",
                                                });
                                              }}
                                              className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:border-[#FF2E4C]/50 hover:bg-[#FF2E4C]/10 text-slate-300 hover:text-white text-xs font-semibold transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-sm font-['Outfit',sans-serif]"
                                            >
                                              <Printer size={12} className="text-[#FF2E4C]" />
                                              <span>Receipt</span>
                                            </button>
                                          </div>
                                        </td>
                                      </tr>
                                    ))
                                  )}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                )}

                {/* SUB-VIEW 4: ASSIGNED TRAINER & WORKOUT/DIET PLANS */}
                {customerDetailsTab === "coaching" && (
                  <div className="space-y-6 animate-fadeIn font-['Outfit',sans-serif]">
                    {/* Master Coach Profile Card */}
                    <div className="p-6 rounded-3xl bg-[#141419] border border-[#202028] shadow-xl space-y-5 font-['Outfit',sans-serif]">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 text-white font-black text-xl flex items-center justify-center shadow-lg font-['Outfit',sans-serif]">
                            {selectedCustomer.assignedTrainerName ? selectedCustomer.assignedTrainerName.charAt(0) : "T"}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-lg font-bold font-['Outfit',sans-serif]" style={{ color: '#FFFFFF' }}>
                                {selectedCustomer.assignedTrainerName || "No Dedicated Coach Assigned"}
                              </h3>
                              <span className="px-2.5 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800 text-[10px] font-bold font-['Outfit',sans-serif]">
                                MASTER COACH
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 font-['Outfit',sans-serif]">
                              {selectedCustomer.assignedTrainerName ? "Supervising athletic programming, periodization, and recovery." : "Assign a coach to manage custom hypertrophy and nutrition protocols."}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 font-['Outfit',sans-serif]">
                          <button
                            onClick={() => {
                              setCustomerAssignTrainerForm({
                                trainerId: selectedCustomer.assignedTrainer || "",
                                trainerName: selectedCustomer.assignedTrainerName || "",
                              });
                              setShowCustomerAssignTrainerModal(true);
                            }}
                            className="px-4 py-2 rounded-xl bg-purple-950/80 hover:bg-purple-900 border border-purple-700/50 text-purple-200 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer font-['Outfit',sans-serif]"
                          >
                            <Dumbbell size={14} /> Reassign Coach
                          </button>
                          <button
                            onClick={() => {
                              setCoachingEditForm({
                                split: selectedCustomer.workoutPlan?.split || "",
                                frequency: selectedCustomer.workoutPlan?.frequency || "",
                                intensity: selectedCustomer.workoutPlan?.intensity || "",
                                cardioProtocol: selectedCustomer.workoutPlan?.cardioProtocol || "",
                                customNotes: selectedCustomer.workoutPlan?.customNotes || "",
                                dailyCalories: selectedCustomer.dietPlan?.dailyCalories || "",
                                protein: selectedCustomer.dietPlan?.protein || "",
                                carbs: selectedCustomer.dietPlan?.carbs || "",
                                fats: selectedCustomer.dietPlan?.fats || "",
                                waterIntake: selectedCustomer.dietPlan?.waterIntake || "",
                                mealProtocol: selectedCustomer.dietPlan?.mealProtocol || "",
                                supplements: Array.isArray(selectedCustomer.dietPlan?.supplements) ? selectedCustomer.dietPlan.supplements.join(", ") : (selectedCustomer.dietPlan?.supplements || ""),
                                benchPressPR: selectedCustomer.progress?.benchPressPR || "",
                                squatPR: selectedCustomer.progress?.squatPR || "",
                                deadliftPR: selectedCustomer.progress?.deadliftPR || "",
                                targetWeight: selectedCustomer.progress?.targetWeight || "",
                                trainerNote: "",
                              });
                              setShowEditCoachingModal(true);
                            }}
                            className="px-4 py-2 rounded-xl bg-[#FF2E4C] hover:brightness-110 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md font-['Outfit',sans-serif]"
                          >
                            <Edit size={14} /> Update Workout & Diet Matrix
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* 2-Column Workout & Diet Protocols Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-['Outfit',sans-serif]">
                      {/* Card A: Workout Protocol & Split */}
                      <div className="p-6 rounded-3xl bg-[#141419] border border-[#202028] shadow-xl space-y-4 font-['Outfit',sans-serif]">
                        <div className="flex items-center justify-between border-b border-white/10 pb-3">
                          <h4 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2 font-['Outfit',sans-serif]" style={{ color: '#FFFFFF' }}>
                            <Flame size={16} className="text-[#FF2E4C]" /> Resistance & Conditioning Matrix
                          </h4>
                          <span className="text-[10px] font-mono text-slate-400">
                            {selectedCustomer.workoutPlan?.updatedAt ? new Date(selectedCustomer.workoutPlan.updatedAt).toLocaleDateString() : (selectedCustomer.workoutPlan?.split ? "Active Protocol" : "Not Configured")}
                          </span>
                        </div>

                        <div className="space-y-3 text-xs font-['Outfit',sans-serif]">
                          <div className="p-3 rounded-xl bg-[#090C0E] border border-white/5 flex justify-between items-center">
                            <span className="text-slate-400">Training Split:</span>
                            <strong className="font-semibold font-['Outfit',sans-serif]" style={{ color: '#FFFFFF' }}>
                              {selectedCustomer.workoutPlan?.split || "Not Assigned"}
                            </strong>
                          </div>
                          <div className="p-3 rounded-xl bg-[#090C0E] border border-white/5 flex justify-between items-center">
                            <span className="text-slate-400">Weekly Frequency:</span>
                            <strong className="text-purple-400 font-semibold font-['Outfit',sans-serif]" style={{ color: '#C084FC' }}>
                              {selectedCustomer.workoutPlan?.frequency || "--"}
                            </strong>
                          </div>
                          <div className="p-3 rounded-xl bg-[#090C0E] border border-white/5 flex justify-between items-center">
                            <span className="text-slate-400">Target Intensity:</span>
                            <strong className="text-emerald-400 font-semibold font-['Outfit',sans-serif]" style={{ color: '#34D399' }}>
                              {selectedCustomer.workoutPlan?.intensity || "--"}
                            </strong>
                          </div>
                          <div className="p-3 rounded-xl bg-[#090C0E] border border-white/5 flex justify-between items-center">
                            <span className="text-slate-400">Cardio Protocol:</span>
                            <strong className="text-slate-200 font-semibold font-['Outfit',sans-serif]">
                              {selectedCustomer.workoutPlan?.cardioProtocol || "--"}
                            </strong>
                          </div>
                          <div className="p-3.5 rounded-xl bg-[#090C0E] border border-white/5 space-y-1">
                            <span className="text-[10px] text-slate-400 uppercase font-mono block">Coach Cadence Notes:</span>
                            <p className="text-xs text-slate-300 italic font-['Outfit',sans-serif]">
                              {selectedCustomer.workoutPlan?.customNotes ? `"${selectedCustomer.workoutPlan.customNotes}"` : "No specific workout notes recorded."}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Card B: Nutrition & Dietary Matrix */}
                      <div className="p-6 rounded-3xl bg-[#141419] border border-[#202028] shadow-xl space-y-4 font-['Outfit',sans-serif]">
                        <div className="flex items-center justify-between border-b border-white/10 pb-3">
                          <h4 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2 font-['Outfit',sans-serif]" style={{ color: '#FFFFFF' }}>
                            <Droplets size={16} className="text-emerald-400" /> Nutrition & Macronutrient Matrix
                          </h4>
                          <span className="text-[10px] font-mono text-slate-400">
                            {selectedCustomer.dietPlan?.updatedAt ? new Date(selectedCustomer.dietPlan.updatedAt).toLocaleDateString() : (selectedCustomer.dietPlan?.dailyCalories ? "Active Protocol" : "Not Configured")}
                          </span>
                        </div>

                        {/* 4 Macros Badges */}
                        <div className="grid grid-cols-4 gap-2 text-center font-['Outfit',sans-serif]">
                          <div className="p-2.5 rounded-xl bg-[#090C0E] border border-white/5">
                            <span className="text-[9px] text-slate-400 block font-mono">CALORIES</span>
                            <strong className="text-xs font-bold font-mono" style={{ color: '#FFFFFF' }}>
                              {selectedCustomer.dietPlan?.dailyCalories || "--"}
                            </strong>
                          </div>
                          <div className="p-2.5 rounded-xl bg-[#090C0E] border border-white/5">
                            <span className="text-[9px] text-slate-400 block font-mono">PROTEIN</span>
                            <strong className="text-xs font-bold text-[#FF2E4C] font-mono">
                              {selectedCustomer.dietPlan?.protein || "--"}
                            </strong>
                          </div>
                          <div className="p-2.5 rounded-xl bg-[#090C0E] border border-white/5">
                            <span className="text-[9px] text-slate-400 block font-mono">CARBS</span>
                            <strong className="text-xs font-bold text-amber-400 font-mono">
                              {selectedCustomer.dietPlan?.carbs || "--"}
                            </strong>
                          </div>
                          <div className="p-2.5 rounded-xl bg-[#090C0E] border border-white/5">
                            <span className="text-[9px] text-slate-400 block font-mono">FATS</span>
                            <strong className="text-xs font-bold text-purple-400 font-mono">
                              {selectedCustomer.dietPlan?.fats || "--"}
                            </strong>
                          </div>
                        </div>

                        <div className="space-y-3 text-xs font-['Outfit',sans-serif]">
                          <div className="p-3 rounded-xl bg-[#090C0E] border border-white/5 flex justify-between items-center">
                            <span className="text-slate-400">Hydration Target:</span>
                            <strong className="text-blue-400 font-mono font-semibold">
                              {selectedCustomer.dietPlan?.waterIntake || "--"}
                            </strong>
                          </div>
                          <div className="p-3 rounded-xl bg-[#090C0E] border border-white/5 space-y-1">
                            <span className="text-slate-400 block">Meal Timing Protocol:</span>
                            <p className="text-slate-200 font-semibold font-['Outfit',sans-serif]">
                              {selectedCustomer.dietPlan?.mealProtocol || "No specific meal protocol assigned."}
                            </p>
                          </div>
                          <div className="p-3 rounded-xl bg-[#090C0E] border border-white/5 space-y-1.5">
                            <span className="text-slate-400 block text-[11px]">Daily Supplement Stack:</span>
                            <div className="flex flex-wrap gap-1.5 font-['Outfit',sans-serif]">
                              {(Array.isArray(selectedCustomer.dietPlan?.supplements) && selectedCustomer.dietPlan.supplements.length > 0) ? (
                                selectedCustomer.dietPlan.supplements.map((sup, idx) => (
                                  <span key={idx} className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] text-slate-300 font-['Outfit',sans-serif]">
                                    ✓ {sup}
                                  </span>
                                ))
                              ) : (
                                <span className="text-slate-500 italic text-[11px] font-['Outfit',sans-serif]">No supplements prescribed.</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Coach Notes Timeline Card */}
                    <div className="p-6 rounded-3xl bg-[#141419] border border-[#202028] shadow-xl space-y-4 font-['Outfit',sans-serif]">
                      <h4 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2 font-['Outfit',sans-serif]" style={{ color: '#FFFFFF' }}>
                        <FileText size={16} className="text-[#FF2E4C]" /> Coach Audit Logs & Progression Notes
                      </h4>
                      <div className="space-y-3 font-['Outfit',sans-serif]">
                        {(selectedCustomer.trainerNotes || []).length === 0 ? (
                          <p className="text-xs text-slate-400 italic p-4 rounded-xl bg-[#090C0E] border border-white/5 font-['Outfit',sans-serif]">
                            No notes recorded yet. Click "Update Workout & Diet Matrix" to add coach notes.
                          </p>
                        ) : (
                          selectedCustomer.trainerNotes.map((note, idx) => (
                            <div key={idx} className="p-4 rounded-2xl bg-[#090C0E] border border-white/5 space-y-1.5 font-['Outfit',sans-serif]">
                              <div className="flex justify-between items-center text-xs">
                                <span className="font-bold flex items-center gap-1.5 font-['Outfit',sans-serif]" style={{ color: '#FFFFFF' }}>
                                  <Award size={13} className="text-amber-400" /> {note.author || "Master Coach"}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">{note.date}</span>
                              </div>
                              <p className="text-xs text-slate-300 leading-relaxed font-['Outfit',sans-serif]">
                                {note.note}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB-VIEW 5: ATTENDANCE LOGS */}
                {customerDetailsTab === "attendance" && (
                  <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm animate-fadeIn font-['Outfit',sans-serif]">
                    <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-white">
                      <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                        <CalendarCheck size={18} className="text-emerald-500" /> Attendance Check-in Logs for {selectedCustomer.name}
                      </h3>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-500 font-mono">
                          Total Logs: {(selectedCustomer.attendanceLogs || []).length}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold font-mono">
                          Gate Scanner: Online
                        </span>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 uppercase font-bold text-[11px] tracking-wider border-b border-slate-200">
                          <tr>
                            <th className="p-4">Date</th>
                            <th className="p-4">Session Log ID</th>
                            <th className="p-4">Gate Terminal</th>
                            <th className="p-4">Scan Time In</th>
                            <th className="p-4">Scan Time Out</th>
                            <th className="p-4">Access Status</th>
                            <th className="p-4">Active Plan Pass</th>
                            <th className="p-4">Verification</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700 bg-white">
                          {(selectedCustomer.attendanceLogs || []).length === 0 ? (
                            <tr>
                              <td colSpan={8} className="p-10 text-center text-slate-500 italic">
                                No biometric turnstile check-in logs recorded for this athlete.
                              </td>
                            </tr>
                          ) : (
                            selectedCustomer.attendanceLogs.map((log) => {
                              const isInside = log.status === "Active Inside";
                              const logDate = log.date || (log.createdAt ? new Date(log.createdAt).toISOString().slice(0, 10) : "Today");
                              return (
                                <tr key={log.id || log.logId} className="hover:bg-slate-50 transition-colors">
                                  <td className="p-4 whitespace-nowrap">
                                    <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-mono text-xs font-semibold border border-blue-200 inline-flex items-center gap-1.5">
                                      <CalendarCheck size={12} className="text-blue-500" />
                                      {logDate}
                                    </span>
                                  </td>
                                  <td className="p-4 font-mono font-semibold text-indigo-600 whitespace-nowrap">{log.id || log.logId}</td>
                                  <td className="p-4 text-purple-700 font-medium whitespace-nowrap">{log.gate || log.terminal || "Gate Terminal Alpha-1"}</td>
                                  <td className="p-4 font-mono text-emerald-600 font-semibold whitespace-nowrap">{log.timeIn || log.in || "--"}</td>
                                  <td className="p-4 font-mono text-slate-500 whitespace-nowrap">{log.timeOut || log.out || "--"}</td>
                                  <td className="p-4 whitespace-nowrap">
                                    <span
                                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium border inline-flex items-center gap-1.5 ${isInside
                                          ? "bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold"
                                          : "bg-slate-100 text-slate-600 border-slate-200"
                                        }`}
                                    >
                                      <span
                                        className={`w-1.5 h-1.5 rounded-full ${isInside ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                                          }`}
                                      />
                                      {log.status || (log.out && log.out !== "--" ? "Checked Out" : "Session Ended")}
                                    </span>
                                  </td>
                                  <td className="p-4 text-[#FF2E4C] font-semibold whitespace-nowrap">{log.plan || selectedCustomer.plan || "Active Pass"}</td>
                                  <td className="p-4 whitespace-nowrap">
                                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                                      {log.verification || "✓ Verified Turnstile Pass"}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: TRAINER & STAFF MANAGEMENT (LEGACY INLINE VIEW) */}
            {activeTab === "legacy-trainer-mgmt" && (() => {
              const allStaffCombined = [
                ...trainersList.map((t) => ({ ...t, staffType: "trainer", roleLabel: "Fitness Coach" })),
                ...receptionistsList.map((r) => ({ ...r, staffType: "receptionist", roleLabel: "Receptionist", spec: r.terminal || "Front Desk Operations", room: r.terminal || "Gate Terminal A1" })),
              ];

              const filteredStaff = allStaffCombined.filter((s) => {
                // 1. Tab filter
                if (staffFilterTab === "trainers" && s.staffType !== "trainer") return false;
                if (staffFilterTab === "receptionists" && s.staffType !== "receptionist") return false;

                // 2. Search query filter
                if (staffSearchQuery.trim()) {
                  const q = staffSearchQuery.toLowerCase().trim();
                  const matchName = (s.name || "").toLowerCase().includes(q);
                  const matchEmail = (s.email || "").toLowerCase().includes(q);
                  const matchPhone = (s.phone || "").toLowerCase().includes(q);
                  const matchSpec = (s.spec || "").toLowerCase().includes(q);
                  const matchShift = (s.shift || "").toLowerCase().includes(q);
                  const matchRoom = (s.room || s.terminal || "").toLowerCase().includes(q);
                  return matchName || matchEmail || matchPhone || matchSpec || matchShift || matchRoom;
                }
                return true;
              });

              return (
                <div className="space-y-6 animate-fadeIn">
                  {/* Header Banner (Exact Single Line Layout) */}
                  <div className="isolated-header-banner flex items-center justify-between gap-4 flex-nowrap">
                    <div className="isolated-title-left flex items-center gap-3.5 min-w-0">
                      <span className="isolated-main-icon anim-icon-bounce shrink-0">
                        <i className="fa-solid fa-user-ninja" style={{ color: "#8B5CF6" }}></i>
                      </span>
                      <div className="min-w-0">
                        <h2 className="truncate">Staff & Trainer Management (Gym & Fitness)</h2>
                        <p className="truncate">Live roster of certified coaches, receptionists, shift timings, and operational duty assignments</p>
                      </div>
                    </div>
                  </div>

                  {/* KPI Stat Cards */}
                  <div className="isolated-kpi-row">
                    <div className="isolated-kpi-box">
                      <span className="kpi-lbl">ACTIVE COACHES</span>
                      <span className="kpi-val">{trainersList.length}</span>
                      <span className="kpi-sub">Certified instructors</span>
                    </div>
                    <div className="isolated-kpi-box">
                      <span className="kpi-lbl">FRONT DESK STAFF</span>
                      <span className="kpi-val" style={{ color: "#F59E0B" }}>
                        {receptionistsList.length}
                      </span>
                      <span className="kpi-sub">Gate & Concierge</span>
                    </div>
                    <div className="isolated-kpi-box">
                      <span className="kpi-lbl">TOTAL CLIENTS MANAGED</span>
                      <span className="kpi-val" style={{ color: "#10B981" }}>
                        {customersList.length}
                      </span>
                      <span className="kpi-sub">Assigned athletes</span>
                    </div>
                    <div className="isolated-kpi-box">
                      <span className="kpi-lbl">SPECIALIZATIONS</span>
                      <span className="kpi-val" style={{ color: "#8B5CF6" }}>
                        {new Set([...trainersList.map((t) => t.spec), ...receptionistsList.map((r) => r.terminal)].filter(Boolean)).size || 4}
                      </span>
                      <span className="kpi-sub">Active disciplines</span>
                    </div>
                  </div>

                  {/* Filter Tabs & Search Bar */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFFFF] border border-[#ECEEF2] shadow-[0_2px_8px_rgba(0,0,0,0.03)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    {/* Category Tabs */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => setStaffFilterTab("all")}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${staffFilterTab === "all"
                            ? "bg-[#FF3278] text-white shadow-[0_2px_12px_rgba(255,50,120,0.35)]"
                            : "bg-[#F4F5F7] border border-[#ECEEF2] text-[#64748B] hover:text-[#1E2024] hover:bg-[#EAEBED]"
                          }`}
                      >
                        👥 All Staff ({allStaffCombined.length})
                      </button>
                      <button
                        onClick={() => setStaffFilterTab("trainers")}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${staffFilterTab === "trainers"
                            ? "bg-[#FF3278] text-white shadow-[0_2px_12px_rgba(255,50,120,0.35)]"
                            : "bg-[#F4F5F7] border border-[#ECEEF2] text-[#64748B] hover:text-[#1E2024] hover:bg-[#EAEBED]"
                          }`}
                      >
                        🏋️ Fitness Coaches ({trainersList.length})
                      </button>
                      <button
                        onClick={() => setStaffFilterTab("receptionists")}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${staffFilterTab === "receptionists"
                            ? "bg-amber-500 text-black shadow-[0_2px_12px_rgba(245,158,11,0.35)]"
                            : "bg-[#F4F5F7] border border-[#ECEEF2] text-[#64748B] hover:text-[#1E2024] hover:bg-[#EAEBED]"
                          }`}
                      >
                        👩‍💼 Front Desk ({receptionistsList.length})
                      </button>
                    </div>

                    {/* Search Input and Add Staff Button */}
                    <div className="flex items-center gap-3 w-full md:w-auto">
                      <div className="relative w-full md:w-72">
                        <input
                          type="text"
                          value={staffSearchQuery}
                          onChange={(e) => setStaffSearchQuery(e.target.value)}
                          placeholder="Search staff by name, email..."
                          className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#FFFFFF] border border-[#ECEEF2] text-[#1E2024] placeholder:text-slate-400 text-xs outline-none focus:border-[#FF3278] transition-all shadow-inner"
                        />
                        <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                        {staffSearchQuery && (
                          <button
                            onClick={() => setStaffSearchQuery("")}
                            className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700 text-xs cursor-pointer"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                      <button
                        onClick={() => {
                          setAddStaffInitialCategory(
                            staffFilterTab === "receptionists" ? "receptionist" : "trainer"
                          );
                          setActiveTab("add-staff");
                        }}
                        className="admin-btn-pink whitespace-nowrap text-xs flex items-center gap-1.5 py-2 px-3.5"
                      >
                        <Plus size={14} /> Add Staff
                      </button>
                    </div>
                  </div>

                  {/* Staff Modern White Data Table (Image 1 Layout) */}
                  <div className="pams-modern-table-card">
                    <table className="pams-clean-data-table">
                      <thead>
                        <tr>
                          <th style={{ width: "26%" }}>Staff Profile</th>
                          <th style={{ width: "24%" }}>Email & Contact</th>
                          <th style={{ width: "12%" }}>Role</th>
                          <th style={{ width: "18%" }}>Assigned Service</th>
                          <th style={{ width: "10%" }}>Status</th>
                          <th style={{ width: "10%", textAlign: "right" }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredStaff.length === 0 ? (
                          <tr>
                            <td colSpan="6" className="table-empty-notice">
                              <div className="py-8 text-center space-y-3">
                                <p className="text-sm font-semibold text-slate-500">
                                  {staffSearchQuery
                                    ? `No staff members match "${staffSearchQuery}"`
                                    : "No staff members found in this category"}
                                </p>
                                <button
                                  onClick={() => {
                                    setAddStaffInitialCategory(
                                      staffFilterTab === "receptionists" ? "receptionist" : "trainer"
                                    );
                                    setActiveTab("add-staff");
                                  }}
                                  className="admin-btn-pink text-xs"
                                >
                                  <Plus size={14} /> + Add Staff Member
                                </button>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          filteredStaff.map((s) => {
                            const isTrainer = s.staffType === "trainer";
                            return (
                              <tr
                                key={s.id || s.userId || s.email}
                                onClick={() => {
                                  if (isTrainer) {
                                    setSelectedCoach(s);
                                    setCoachShiftForm({
                                      shift: s.shift || "06:00 AM - 02:00 PM",
                                      days: s.days || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
                                      maxCapacity: 12,
                                      breakTime: "11:00 AM - 11:30 AM",
                                      room: s.room || "Main Strength & Conditioning Arena",
                                    });
                                    const realAssigned = customersList
                                      .filter(
                                        (c) =>
                                          (c.assignedTrainer === s.userId ||
                                            c.assignedTrainer === s.id ||
                                            c.assignedTrainerName?.toLowerCase() === s.name.toLowerCase()) &&
                                          c.plan &&
                                          c.plan !== "No Active Plan" &&
                                          c.status !== "No Membership"
                                      )
                                      .map((c) => ({
                                        id: c.id,
                                        userId: c.userId,
                                        name: c.name,
                                        email: c.email,
                                        phone: c.phone,
                                        program: c.plan,
                                        goal: "Athletic Hypertrophy & Conditioning",
                                        slot: `${s.shift ? s.shift.split("(")[0] : "07:00 AM - 08:00 AM"} (Mon-Sat)`,
                                        status: "Active",
                                        progress: "25%",
                                      }));
                                    setCoachClients({ active: realAssigned, past: [] });
                                    setActiveTab("coach-schedule");
                                  } else {
                                    setSelectedReceptionist(s);
                                    setReceptionistShiftForm({
                                      shift: s.shift || "General (09:00 AM – 06:00 PM)",
                                      terminal: s.room || s.terminal || "Front Desk Concierge Alpha",
                                      days: s.days || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
                                      breakTime: "01:00 PM - 02:00 PM",
                                    });
                                    setActiveTab("receptionist-schedule");
                                  }
                                }}
                                title={`Click to open full details for ${s.name}`}
                              >
                                <td>
                                  <div className="table-user-cell">
                                    <div
                                      className={`table-user-avatar ${isTrainer ? "pink" : "amber"
                                        }`}
                                    >
                                      {s.name ? s.name.charAt(0).toUpperCase() : "S"}
                                    </div>
                                    <strong className="table-user-name">{s.name}</strong>
                                  </div>
                                </td>
                                <td>
                                  <div className="table-email-text">{s.email}</div>
                                  {s.phone && s.phone !== "N/A" && (
                                    <div className="table-phone-text">{s.phone}</div>
                                  )}
                                </td>
                                <td>
                                  <span
                                    className={`table-role-chip ${isTrainer ? "trainer" : "receptionist"
                                      }`}
                                  >
                                    {isTrainer ? "TRAINER" : "RECEPTIONIST"}
                                  </span>
                                </td>
                                <td>
                                  <span className="table-service-pill">
                                    Gym & Fitness
                                  </span>
                                </td>
                                <td>
                                  <span className="table-status-pill active">
                                    ACTIVE
                                  </span>
                                </td>
                                <td>
                                  <div className="table-actions-cell">
                                    <button
                                      type="button"
                                      className="btn-tbl-tool"
                                      title={`Edit ${s.name}'s Profile`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleOpenEditStaff(s, s.staffType);
                                      }}
                                    >
                                      <Edit size={14} style={{ color: "#38BDF8" }} />
                                    </button>
                                    <button
                                      type="button"
                                      className="btn-tbl-tool"
                                      title={`Resend Login Credentials to ${s.email}`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleResendCredentials(s);
                                      }}
                                    >
                                      <Send size={14} style={{ color: "#FF3278" }} />
                                    </button>
                                    <button
                                      type="button"
                                      className="btn-tbl-tool"
                                      title="View Full Profile & Schedule"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (isTrainer) {
                                          setSelectedCoach(s);
                                          setCoachShiftForm({
                                            shift: s.shift || "Morning (06:00 AM - 02:00 PM)",
                                            room: s.room || s.spec || "Main Strength & Conditioning Arena",
                                            days: s.days || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
                                            breakTime: "11:00 AM - 11:30 AM",
                                          });
                                          const realAssigned = customersList
                                            .filter(
                                              (c) =>
                                                (c.assignedTrainer === s.userId ||
                                                  c.assignedTrainer === s.id ||
                                                  c.assignedTrainerName?.toLowerCase() === s.name.toLowerCase()) &&
                                                c.plan &&
                                                c.plan !== "No Active Plan" &&
                                                c.status !== "No Membership"
                                            )
                                            .map((c) => ({
                                              id: c.id,
                                              userId: c.userId,
                                              name: c.name,
                                              email: c.email,
                                              phone: c.phone,
                                              program: c.plan,
                                              goal: "Athletic Hypertrophy & Conditioning",
                                              slot: `${s.shift ? s.shift.split("(")[0] : "07:00 AM - 08:00 AM"} (Mon-Sat)`,
                                              status: "Active",
                                              progress: "25%",
                                            }));
                                          setCoachClients({ active: realAssigned, past: [] });
                                          setActiveTab("coach-schedule");
                                        } else {
                                          setSelectedReceptionist(s);
                                          setReceptionistShiftForm({
                                            shift: s.shift || "General (09:00 AM – 06:00 PM)",
                                            terminal: s.room || s.terminal || "Front Desk Concierge Alpha",
                                            days: s.days || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
                                            breakTime: "01:00 PM - 02:00 PM",
                                          });
                                          setActiveTab("receptionist-schedule");
                                        }
                                      }}
                                    >
                                      <Eye size={14} style={{ color: "#38BDF8" }} />
                                    </button>
                                    <button
                                      type="button"
                                      className="btn-tbl-tool"
                                      title="Account Security: Verified Active"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        showToast(`${s.name} account is active & verified`);
                                      }}
                                    >
                                      <Lock size={14} style={{ color: "#64748B" }} />
                                    </button>
                                    <button
                                      type="button"
                                      className="btn-tbl-tool"
                                      title={`Delete ${s.name}`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleOpenDeleteStaff(s, s.staffType);
                                      }}
                                    >
                                      <Trash2 size={14} style={{ color: "#64748B" }} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}

            {/* TAB 4.5: DEDICATED COACH SCHEDULE & CLIENT MANAGEMENT VIEW */}
            {activeTab === "coach-schedule" && (
              <div className="space-y-6 animate-fadeIn pb-16 font-['Outfit',sans-serif]">
                {/* Back Navigation & Coach Overview Card */}
                <div className="p-6 rounded-3xl bg-white border border-[#E2E8F0] shadow-sm space-y-5">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setActiveTab("trainer-mgmt")}
                        className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:text-[#FF3278] hover:bg-slate-100 hover:border-slate-300 transition-all cursor-pointer flex items-center gap-2 text-xs font-bold shadow-2xs font-['Outfit',sans-serif]"
                      >
                        <ArrowLeft size={16} /> Back to Trainers
                      </button>
                      <div className="h-6 w-[1px] bg-slate-200 hidden sm:block" />
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h2 className="text-xl sm:text-2xl font-black text-[#0F172A] uppercase tracking-tight font-['Outfit',sans-serif]">
                            {selectedCoach?.name || "Coach"}
                          </h2>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold font-['Outfit',sans-serif]">
                            ● {selectedCoach?.status || "On Duty"}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 font-medium font-['Outfit',sans-serif] flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-slate-700">{selectedCoach?.id || "TRN-501"}</span>
                          <span className="text-slate-300">•</span>
                          <span>{selectedCoach?.email}</span>
                          <span className="text-slate-300">•</span>
                          <span className="text-[#FF3278] font-bold">{selectedCoach?.spec || "Master Coach"}</span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* KPI Metrics Row */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
                    <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-['Outfit',sans-serif]">
                        ASSIGNED SHIFT
                      </span>
                      <h4 className="text-base sm:text-lg font-black text-purple-600 font-['Outfit',sans-serif] tracking-tight">
                        {coachShiftForm.shift}
                      </h4>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-['Outfit',sans-serif]">
                        ACTIVE ATHLETES
                      </span>
                      <h4 className="text-base sm:text-lg font-black text-emerald-600 font-['Outfit',sans-serif] tracking-tight">
                        {coachClients.active.length} Athletes
                      </h4>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-['Outfit',sans-serif]">
                        GRADUATED / PAST
                      </span>
                      <h4 className="text-base sm:text-lg font-black text-amber-600 font-['Outfit',sans-serif] tracking-tight">
                        {coachClients.past.length} Completed
                      </h4>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block font-['Outfit',sans-serif]">
                        COACH RATING
                      </span>
                      <h4 className="text-base sm:text-lg font-black text-amber-500 font-['Outfit',sans-serif] tracking-tight">
                        {selectedCoach?.rating || "5.0 ★"}
                      </h4>
                    </div>
                  </div>
                </div>

                {/* 1. SHIFT TIMINGS & ZONE OVERVIEW (READ-ONLY DISPLAY CONFIGURED BY RECEPTIONIST) */}
                <div className="p-6 rounded-3xl bg-white border border-[#E2E8F0] shadow-sm space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-2xl bg-purple-50 text-purple-600 border border-purple-200/80 flex items-center justify-center shrink-0">
                        <Clock size={22} />
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-[#0F172A] tracking-tight font-['Outfit',sans-serif]">
                          Shift Timings & Operational Zone
                        </h3>
                        <p className="text-xs text-slate-500 font-medium">
                          Assigned schedule, working hours, and designated gym zone.
                        </p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold self-start sm:self-auto font-['Outfit',sans-serif]">
                      ● Managed by Reception Desk
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Shift Timing Window */}
                    <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider font-['Outfit',sans-serif]">
                        Shift Timing Window
                      </span>
                      <div className="text-sm font-bold text-[#0F172A] flex items-center gap-2 font-['Outfit',sans-serif]">
                        <Clock size={15} className="text-[#FF3278] shrink-0" />
                        <span>{selectedCoach?.shift || coachShiftForm.shift || "06:00 AM - 02:00 PM"}</span>
                      </div>
                    </div>

                    {/* Designated Area */}
                    <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider font-['Outfit',sans-serif]">
                        Assigned Arena / Zone
                      </span>
                      <div className="text-sm font-bold text-[#0F172A] flex items-center gap-2 font-['Outfit',sans-serif]">
                        <Dumbbell size={15} className="text-purple-600 shrink-0" />
                        <span className="truncate">{selectedCoach?.room || coachShiftForm.room || "Main Strength & Conditioning Arena"}</span>
                      </div>
                    </div>

                    {/* Rest / Break Slot */}
                    <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider font-['Outfit',sans-serif]">
                        Scheduled Break Time
                      </span>
                      <div className="text-sm font-bold text-[#0F172A] flex items-center gap-2 font-['Outfit',sans-serif]">
                        <Activity size={15} className="text-amber-500 shrink-0" />
                        <span>{selectedCoach?.breakTime || coachShiftForm.breakTime || "11:00 AM - 11:30 AM"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Working Days Badges (Read-Only) */}
                  <div className="space-y-2.5 pt-4 border-t border-slate-100">
                    <span className="text-xs font-bold text-slate-700 block font-['Outfit',sans-serif]">
                      Weekly Working Days
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => {
                        const isWorkingDay = (selectedCoach?.days || coachShiftForm.days || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]).includes(day);
                        return (
                          <span
                            key={day}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all font-['Outfit',sans-serif] ${isWorkingDay
                                ? "bg-purple-600 text-white shadow-xs"
                                : "bg-slate-100 border border-slate-200 text-slate-400"
                              }`}
                          >
                            {day}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 2. CLIENT MANAGEMENT & SCHEDULE MATRIX TABS */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setCoachClientTab("active")}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer font-['Outfit',sans-serif] ${coachClientTab === "active"
                            ? "bg-[#FF3278] text-white shadow-xs"
                            : "bg-white border border-slate-200 text-slate-600 hover:text-[#0F172A] hover:bg-slate-50"
                          }`}
                      >
                        <UserCheck size={15} /> Active Clients (
                        {coachClients.active.length})
                      </button>
                      <button
                        onClick={() => setCoachClientTab("past")}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer font-['Outfit',sans-serif] ${coachClientTab === "past"
                            ? "bg-[#FF3278] text-white shadow-xs"
                            : "bg-white border border-slate-200 text-slate-600 hover:text-[#0F172A] hover:bg-slate-50"
                          }`}
                      >
                        <History size={15} /> Past Clients (
                        {coachClients.past.length})
                      </button>
                    </div>
                  </div>

                  {/* SUB-VIEW A: ACTIVE CLIENTS */}
                  {coachClientTab === "active" && (
                    <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs min-w-[700px] font-['Outfit',sans-serif]">
                          <thead className="bg-slate-50 text-slate-600 uppercase font-bold text-[11px] tracking-wider border-b border-slate-200">
                            <tr>
                              <th className="p-4">Athlete ID</th>
                              <th className="p-4">Athlete Member</th>
                              <th className="p-4">Training Program</th>
                              <th className="p-4">Target Goal</th>
                              <th className="p-4">Assigned Slot</th>
                              <th className="p-4">Coaching Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-slate-700 bg-white">
                            {coachClients.active.length === 0 ? (
                              <tr>
                                <td
                                  colSpan="6"
                                  className="p-10 text-center text-slate-500"
                                >
                                  <div className="space-y-1.5">
                                    <p className="text-sm font-bold text-slate-700 font-['Outfit',sans-serif]">
                                      No active athletes currently assigned to this coach.
                                    </p>
                                    <p className="text-xs text-slate-400 font-medium font-['Outfit',sans-serif]">
                                      Athlete allocations and coach assignments are managed by Front Desk Reception.
                                    </p>
                                  </div>
                                </td>
                              </tr>
                            ) : (
                              coachClients.active.map((client) => (
                                <tr
                                  key={client.id}
                                  className="hover:bg-slate-50 transition-colors"
                                >
                                  <td className="p-4 font-bold text-indigo-600 whitespace-nowrap">
                                    {client.id}
                                  </td>
                                  <td className="p-4 whitespace-nowrap">
                                    <span className="font-bold text-slate-900 block">
                                      {client.name}
                                    </span>
                                    <span className="text-[11px] text-slate-500 font-medium">
                                      {client.email} {client.phone ? `• ${client.phone}` : ""}
                                    </span>
                                  </td>
                                  <td className="p-4 font-bold text-[#FF3278] whitespace-nowrap">
                                    {client.program}
                                  </td>
                                  <td className="p-4 text-slate-600 font-medium">
                                    {client.goal}
                                  </td>
                                  <td className="p-4 text-purple-700 font-bold whitespace-nowrap">
                                    {client.slot}
                                  </td>
                                  <td className="p-4 whitespace-nowrap">
                                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold inline-flex items-center gap-1.5">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                      Assigned & Active
                                    </span>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* SUB-VIEW B: PAST CLIENTS */}
                  {coachClientTab === "past" && (
                    <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-['Outfit',sans-serif]">
                          <thead className="bg-slate-50 text-slate-600 uppercase font-bold text-[11px] tracking-wider border-b border-slate-200">
                            <tr>
                              <th className="p-4">Record ID</th>
                              <th className="p-4">Athlete Name</th>
                              <th className="p-4">Completed Program</th>
                              <th className="p-4">Outcome & PR Transformation</th>
                              <th className="p-4">Completion Date</th>
                              <th className="p-4">Rating</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-slate-700 bg-white">
                            {coachClients.past.length === 0 ? (
                              <tr>
                                <td
                                  colSpan="6"
                                  className="p-8 text-center text-slate-500 font-medium font-['Outfit',sans-serif]"
                                >
                                  No past graduated athletes in record yet.
                                </td>
                              </tr>
                            ) : (
                              coachClients.past.map((client) => (
                                <tr
                                  key={client.id}
                                  className="hover:bg-slate-50 transition-colors"
                                >
                                  <td className="p-4 font-bold text-slate-600">
                                    {client.id}
                                  </td>
                                  <td className="p-4 font-bold text-slate-900">
                                    {client.name}
                                    <span className="text-[11px] text-slate-500 block font-medium">
                                      {client.email}
                                    </span>
                                  </td>
                                  <td className="p-4 font-bold text-slate-700">
                                    {client.program}
                                  </td>
                                  <td className="p-4 text-emerald-700 font-bold">
                                    {client.result}
                                  </td>
                                  <td className="p-4 font-medium text-slate-600">
                                    {client.completionDate}
                                  </td>
                                  <td className="p-4 text-amber-600 font-black">
                                    {client.rating}
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4.8: BOOKINGS & PASSES MANAGEMENT VIEW (CLEAN MINIMAL MATCHING IMAGE 1 & 2) */}
            {activeTab === "bookings" && (() => {
              const defaultPasses = [
                {
                  id: "6ad9a1a4b02a21d74b787732",
                  bookingId: "BK-JAY-941",
                  athleteName: "Jayanth sai chikkala",
                  athletePhone: "+91 98765 43210",
                  athleteEmail: "jayanthyeswanth8@gmail.com",
                  subscriptionTier: "Free Explorer",
                  planOrProgram: "Free Explorer",
                  joinDate: "2026-10-22",
                  date: "2026-10-22",
                  status: "Active",
                  bookingType: "membership",
                  amount: 0,
                  paymentStatus: "paid",
                  paymentMethod: "Free Pass",
                },
                {
                  id: "BK-NIH-739",
                  bookingId: "BK-NIH-739",
                  athleteName: "niharika",
                  athletePhone: "739273929",
                  athleteEmail: "danduniharikareddy@gmail.com",
                  subscriptionTier: "Free Explorer",
                  planOrProgram: "Free Explorer",
                  joinDate: "2026-10-16",
                  date: "2026-10-16",
                  status: "Active",
                  bookingType: "membership",
                  amount: 0,
                  paymentStatus: "paid",
                  paymentMethod: "Free Pass",
                },
                {
                  id: "BK-SHV-432",
                  bookingId: "BK-SHV-432",
                  athleteName: "shiva",
                  athletePhone: "+91 98765 43210",
                  athleteEmail: "shiva@gmail.com",
                  subscriptionTier: "Free Explorer",
                  planOrProgram: "Free Explorer",
                  joinDate: "2026-10-08",
                  date: "2026-10-08",
                  status: "Active",
                  bookingType: "membership",
                  amount: 0,
                  paymentStatus: "paid",
                  paymentMethod: "Free Pass",
                },
              ];

              const sourceList = bookingsList && bookingsList.length > 0 ? bookingsList : defaultPasses;
              // Ensure default records are merged so the exact names from Image 1 are always visible
              const mergedList = [
                ...sourceList,
                ...defaultPasses.filter(
                  (d) => !sourceList.some((s) => s.athleteEmail === d.athleteEmail || s.id === d.id)
                ),
              ];

              const filteredPasses = mergedList.filter((b) => {
                if (!bookingSearchQuery) return true;
                const q = bookingSearchQuery.toLowerCase().trim();
                return (
                  (b.athleteName || "").toLowerCase().includes(q) ||
                  (b.athleteEmail || "").toLowerCase().includes(q) ||
                  (b.athletePhone || "").toLowerCase().includes(q) ||
                  (b.bookingId || b.id || "").toLowerCase().includes(q) ||
                  (b.subscriptionTier || b.planOrProgram || "").toLowerCase().includes(q)
                );
              });

              return (
                <div className="space-y-6 animate-fadeIn pb-16 font-['Outfit',sans-serif]">
                  {/* TOP HEADER BANNER MATCHING IMAGE 1 / 2 */}
                  <div
                    className="isolated-header-banner flex items-center justify-between gap-4 flex-nowrap"
                    style={{
                      background: "#FFFFFF",
                      padding: "20px 24px",
                      borderRadius: "24px",
                      border: "1px solid #ECEEF2",
                      boxShadow: "0 2px 12px rgba(0,0,0,0.03)",
                    }}
                  >
                    <div className="isolated-title-left flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-pink-50 border border-pink-100 flex items-center justify-center shrink-0">
                        <i className="fa-solid fa-calendar-check" style={{ color: "#FF3278", fontSize: "1.3rem" }}></i>
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-xl font-black text-slate-900 tracking-tight">
                          Bookings & Passes Management (Gym & Fitness)
                        </h2>
                        <p className="text-xs text-slate-500 font-medium">
                          Enrolled athletes directory, subscription passes, and booking records
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="px-3 py-1 rounded-full border border-pink-200 text-[#FF3278] bg-pink-50 text-xs font-bold uppercase tracking-wider font-mono">
                        GYM & FITNESS ARENA
                      </span>
                    </div>
                  </div>

                  {/* 3 KPI STAT CARDS MATCHING IMAGE 2 */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-['Outfit',sans-serif]">
                    <div className="p-5 rounded-2xl bg-white border border-[#ECEEF2] shadow-[0_2px_8px_rgba(0,0,0,0.02)] space-y-1">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                        TOTAL REGISTERED COACHES
                      </span>
                      <h3 className="text-2xl font-black text-slate-900">2</h3>
                      <span className="text-xs text-slate-500">Certified instructors on roster</span>
                    </div>
                    <div className="p-5 rounded-2xl bg-white border border-[#ECEEF2] shadow-[0_2px_8px_rgba(0,0,0,0.02)] space-y-1">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                        MORNING PRIME SHIFTS
                      </span>
                      <h3 className="text-2xl font-black text-slate-900">2</h3>
                      <span className="text-xs text-slate-500">06:00 AM – 02:00 PM slot</span>
                    </div>
                    <div className="p-5 rounded-2xl bg-white border border-[#ECEEF2] shadow-[0_2px_8px_rgba(0,0,0,0.02)] space-y-1">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                        EVENING & OTHER SHIFTS
                      </span>
                      <h3 className="text-2xl font-black text-slate-900">2</h3>
                      <span className="text-xs text-slate-500">02:00 PM – 10:00 PM slot</span>
                    </div>
                  </div>

                  {/* ENROLLED ATHLETES DIRECTORY TABLE (EXACT MATCH TO IMAGE 1) */}
                  <div className="rounded-2xl bg-white border border-[#ECEEF2] shadow-sm overflow-hidden font-['Outfit',sans-serif]">
                    {/* Header & Search Bar matching Image 1 */}
                    <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white">
                      <h4 className="text-base font-bold text-slate-900 font-['Outfit',sans-serif]" style={{ margin: 0 }}>
                        Enrolled Athletes Directory ({filteredPasses.length})
                      </h4>
                      <div className="relative">
                        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Search members by name, phone, or email..."
                          value={bookingSearchQuery}
                          onChange={(e) => setBookingSearchQuery(e.target.value)}
                          className="pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#FF3278] focus:bg-white transition-all w-72 sm:w-80"
                        />
                      </div>
                    </div>

                    {/* Table matching Image 1 */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs font-['Outfit',sans-serif]">
                        <thead className="bg-slate-50/80 text-slate-600 uppercase font-bold text-[11px] tracking-wider border-b border-slate-200/80">
                          <tr>
                            <th className="py-3.5 px-6">ATHLETE NAME</th>
                            <th className="py-3.5 px-6">CONTACT INFO</th>
                            <th className="py-3.5 px-6">SUBSCRIPTION TIER</th>
                            <th className="py-3.5 px-6">JOIN DATE</th>
                            <th className="py-3.5 px-6">STATUS</th>
                            <th className="py-3.5 px-6 text-right">ACTION</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700 bg-white">
                          {filteredPasses.map((b) => (
                            <tr key={b.id || b.bookingId} className="hover:bg-slate-50/80 transition-colors">
                              {/* Athlete Name with Pink Initial Circle Avatar */}
                              <td className="py-4 px-6">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-full bg-[#FF3278] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                                    {b.athleteName ? b.athleteName.charAt(0).toUpperCase() : "A"}
                                  </div>
                                  <div>
                                    <span className="font-bold text-slate-900 block text-xs sm:text-sm">
                                      {b.athleteName}
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-mono block">
                                      {b.bookingId || b.id}
                                    </span>
                                  </div>
                                </div>
                              </td>

                              {/* Contact Info (Phone + Email) */}
                              <td className="py-4 px-6">
                                <div className="space-y-0.5">
                                  <div className="text-slate-800 font-medium text-xs">
                                    {b.athletePhone || "+91 98765 43210"}
                                  </div>
                                  <div className="text-slate-400 text-[11px]">
                                    {b.athleteEmail}
                                  </div>
                                </div>
                              </td>

                              {/* Subscription Tier (Light Blue Pill) */}
                              <td className="py-4 px-6">
                                <span className="px-3.5 py-1 rounded-full bg-[#EAF2FF] text-[#3B82F6] font-bold text-xs inline-flex items-center">
                                  {b.subscriptionTier || b.planOrProgram || "Free Explorer"}
                                </span>
                              </td>

                              {/* Join Date */}
                              <td className="py-4 px-6 text-slate-700 font-medium text-xs whitespace-nowrap">
                                {b.joinDate || b.date || "2026-10-22"}
                              </td>

                              {/* Status (Light Green Pill) */}
                              <td className="py-4 px-6">
                                <span className="px-3.5 py-1 rounded-full bg-[#E6F9F0] text-[#10B981] font-bold text-xs inline-flex items-center">
                                  {b.status || "Active"}
                                </span>
                              </td>

                              {/* Actions (3 clean icon buttons) */}
                              <td className="py-4 px-6 text-right whitespace-nowrap">
                                <div className="flex items-center justify-end gap-2">
                                  {/* View Button */}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const matchedCustomer = customersList.find(
                                        (c) => c.email === b.athleteEmail || c.name === b.athleteName
                                      );
                                      if (matchedCustomer) {
                                        setSelectedCustomer(matchedCustomer);
                                        setActiveTab("customer-details");
                                      } else {
                                        setSelectedBookingDetails(b);
                                      }
                                    }}
                                    className="w-8 h-8 rounded-lg bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0284C7] flex items-center justify-center transition-all cursor-pointer"
                                    title="View Athlete Profile & Pass Details"
                                  >
                                    <Eye size={15} />
                                  </button>

                                  {/* Edit / Pass Button */}
                                  <button
                                    type="button"
                                    onClick={() => setSelectedBookingDetails(b)}
                                    className="w-8 h-8 rounded-lg bg-[#F3E8FF] hover:bg-[#E9D5FF] text-[#9333EA] flex items-center justify-center transition-all cursor-pointer"
                                    title="View Pass Details"
                                  >
                                    <Edit size={14} />
                                  </button>

                                  {/* Trash Button */}
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteBooking(b.bookingId || b.id)}
                                    className="w-8 h-8 rounded-lg bg-[#FFE4E6] hover:bg-[#FECDD3] text-[#E11D48] flex items-center justify-center transition-all cursor-pointer"
                                    title="Cancel & Remove Pass"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                {/* Modal: View Booking Details & Tax Invoice */}
                {selectedBookingDetails && (
                  <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn"
                    onClick={() => setSelectedBookingDetails(null)}
                  >
                    <div
                      className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 relative max-h-[90vh] overflow-y-auto font-['Outfit',sans-serif]"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => setSelectedBookingDetails(null)}
                        className="absolute top-6 right-6 text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer font-bold"
                      >
                        ✕
                      </button>

                      <div className="flex items-center gap-3.5 border-b border-slate-100 pb-5">
                        <div className="w-12 h-12 rounded-2xl bg-pink-50 text-[#FF3278] border border-pink-200/80 flex items-center justify-center font-bold">
                          <Receipt size={24} />
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                            Official Booking Receipt
                          </span>
                          <h3 className="text-lg font-black text-[#0F172A] tracking-tight">
                            {selectedBookingDetails.bookingId || selectedBookingDetails.id}
                          </h3>
                        </div>
                      </div>

                      <div className="space-y-4 text-xs font-['Outfit',sans-serif]">
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                          <div className="flex justify-between">
                            <span className="text-slate-500 font-bold">Athlete Member:</span>
                            <span className="font-extrabold text-slate-900">{selectedBookingDetails.athleteName}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500 font-bold">Email / Phone:</span>
                            <span className="font-medium text-slate-700">{selectedBookingDetails.athleteEmail}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500 font-bold">Booking Category:</span>
                            <span className="font-bold text-[#FF3278] capitalize">
                              {selectedBookingDetails.categoryLabel || (selectedBookingDetails.bookingType === "trainer" ? "Personal Coaching" : "Membership Pass")}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500 font-bold">Plan / Session:</span>
                            <span className="font-extrabold text-slate-900">{selectedBookingDetails.planOrProgram}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500 font-bold">Trainer Assigned:</span>
                            <span className="font-bold text-purple-700">{selectedBookingDetails.trainerAssigned || "None"}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500 font-bold">Date & Time Slot:</span>
                            <span className="font-medium text-slate-800">
                              {selectedBookingDetails.date} • {selectedBookingDetails.timeSlot}
                            </span>
                          </div>
                        </div>

                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                          <div className="flex justify-between">
                            <span className="text-slate-500 font-medium">Base Price:</span>
                            <span className="font-medium text-slate-700">
                              ₹{Number(selectedBookingDetails.basePrice || selectedBookingDetails.amount * 0.85).toLocaleString("en-IN")}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500 font-medium">GST (18% Included):</span>
                            <span className="font-medium text-slate-700">
                              ₹{Number(selectedBookingDetails.amount * 0.15).toLocaleString("en-IN")}
                            </span>
                          </div>
                          <div className="flex justify-between pt-2 border-t border-slate-200">
                            <span className="font-bold text-slate-900 text-sm">Total Paid:</span>
                            <span className="font-black text-emerald-600 text-base">
                              ₹{Number(selectedBookingDetails.amount || 0).toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            handleDownloadInvoice({
                              invoiceId: selectedBookingDetails.bookingId || selectedBookingDetails.id,
                              customer: selectedBookingDetails.athleteName,
                              customerEmail: selectedBookingDetails.athleteEmail,
                              customerPhone: selectedBookingDetails.athletePhone,
                              plan: selectedBookingDetails.planOrProgram,
                              amount: selectedBookingDetails.amount,
                              date: selectedBookingDetails.date,
                              method: selectedBookingDetails.paymentMethod || "UPI / Online",
                            });
                          }}
                          className="flex-1 py-2.5 rounded-xl bg-[#FF3278] hover:bg-[#E02467] text-white text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm shadow-[#FF3278]/25"
                        >
                          <Download size={14} /> Download Tax Invoice
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedBookingDetails(null)}
                          className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Modal: Create New Booking */}
                {showNewBookingModal && (
                  <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn"
                    onClick={() => setShowNewBookingModal(false)}
                  >
                    <div
                      className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 relative max-h-[90vh] overflow-y-auto font-['Outfit',sans-serif]"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => setShowNewBookingModal(false)}
                        className="absolute top-6 right-6 text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer font-bold"
                      >
                        ✕
                      </button>

                      <div className="flex items-center gap-3.5 border-b border-slate-100 pb-4">
                        <div className="w-11 h-11 rounded-2xl bg-pink-50 text-[#FF3278] border border-pink-200/80 flex items-center justify-center font-bold">
                          <Plus size={22} />
                        </div>
                        <div>
                          <h3 className="text-lg font-black text-[#0F172A] tracking-tight">
                            Create New Booking / Pass Order
                          </h3>
                          <p className="text-xs text-slate-500 font-medium">
                            Issue a new membership pass or schedule a 1-on-1 personal trainer coaching session.
                          </p>
                        </div>
                      </div>

                      <form onSubmit={handleCreateNewBooking} className="space-y-4 text-xs">
                        {/* Booking Type Toggle */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                            Booking Type *
                          </label>
                          <div className="grid grid-cols-2 gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                setNewBookingForm((prev) => ({
                                  ...prev,
                                  bookingType: "membership",
                                  planOrProgram: "12 Months PAMS Pass PRO",
                                  amount: 11546,
                                }))
                              }
                              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${newBookingForm.bookingType === "membership"
                                  ? "bg-pink-50/80 border-[#FF3278] text-[#FF3278] shadow-xs"
                                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                                }`}
                            >
                              <CreditCard size={16} />
                              <div>
                                <span className="font-bold text-xs block">Membership Pass</span>
                                <span className="text-[10px] opacity-75">Gym subscription</span>
                              </div>
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setNewBookingForm((prev) => ({
                                  ...prev,
                                  bookingType: "trainer",
                                  planOrProgram: "Personal Training Session",
                                  amount: 3500,
                                  trainerAssigned: trainersList[0]?.name || "Coach Vishnu",
                                }))
                              }
                              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${newBookingForm.bookingType === "trainer"
                                  ? "bg-purple-50/80 border-purple-600 text-purple-700 shadow-xs"
                                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                                }`}
                            >
                              <Dumbbell size={16} />
                              <div>
                                <span className="font-bold text-xs block">Trainer Session</span>
                                <span className="text-[10px] opacity-75">1-on-1 coaching</span>
                              </div>
                            </button>
                          </div>
                        </div>

                        {/* Athlete Information */}
                        <div className="space-y-3 pt-1">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                              Athlete Full Name *
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Rahul Sharma"
                              value={newBookingForm.athleteName}
                              onChange={(e) =>
                                setNewBookingForm((prev) => ({ ...prev, athleteName: e.target.value }))
                              }
                              required
                              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#FF3278] focus:bg-white"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                Email Address
                              </label>
                              <input
                                type="email"
                                placeholder="athlete@example.com"
                                value={newBookingForm.athleteEmail}
                                onChange={(e) =>
                                  setNewBookingForm((prev) => ({ ...prev, athleteEmail: e.target.value }))
                                }
                                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#FF3278] focus:bg-white"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                Phone Number
                              </label>
                              <input
                                type="text"
                                placeholder="+91 98765 00000"
                                value={newBookingForm.athletePhone}
                                onChange={(e) =>
                                  setNewBookingForm((prev) => ({ ...prev, athletePhone: e.target.value }))
                                }
                                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#FF3278] focus:bg-white"
                              />
                            </div>
                          </div>

                          {/* Plan or Trainer Selection */}
                          {newBookingForm.bookingType === "membership" ? (
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                Membership Plan Package *
                              </label>
                              <select
                                value={newBookingForm.planOrProgram}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  const amt = val.includes("12")
                                    ? 11546
                                    : val.includes("6")
                                      ? 8499
                                      : val.includes("3")
                                        ? 4999
                                        : 2499;
                                  setNewBookingForm((prev) => ({ ...prev, planOrProgram: val, amount: amt }));
                                }}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#FF3278] cursor-pointer"
                              >
                                <option value="12 Months PAMS Pass PRO">12 Months PAMS Pass PRO (₹ 11,546)</option>
                                <option value="6 Months PAMS Pass ELITE">6 Months PAMS Pass ELITE (₹ 8,499)</option>
                                <option value="3 Months Studio Pass">3 Months Studio Pass (₹ 4,999)</option>
                                <option value="1 Month Starter Access">1 Month Starter Access (₹ 2,499)</option>
                              </select>
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                  Assigned Coach / Trainer *
                                </label>
                                <select
                                  value={newBookingForm.trainerAssigned}
                                  onChange={(e) =>
                                    setNewBookingForm((prev) => ({ ...prev, trainerAssigned: e.target.value }))
                                  }
                                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#FF3278] cursor-pointer"
                                >
                                  {trainersList.length > 0 ? (
                                    trainersList.map((t) => (
                                      <option key={t.id || t.name} value={t.name}>
                                        {t.name} ({t.spec || "Coach"})
                                      </option>
                                    ))
                                  ) : (
                                    <>
                                      <option value="Coach Vishnu">Coach Vishnu (Hypertrophy & Strength)</option>
                                      <option value="Coach Sneha">Coach Sneha (Athletic Conditioning)</option>
                                      <option value="Coach Rohit">Coach Rohit (Olympic Powerlifting)</option>
                                    </>
                                  )}
                                </select>
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                  Training Slot Timing *
                                </label>
                                <select
                                  value={newBookingForm.timeSlot}
                                  onChange={(e) =>
                                    setNewBookingForm((prev) => ({ ...prev, timeSlot: e.target.value }))
                                  }
                                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#FF3278] cursor-pointer"
                                >
                                  <option value="06:00 AM - 07:30 AM">06:00 AM - 07:30 AM (Morning Slot A)</option>
                                  <option value="07:30 AM - 09:00 AM">07:30 AM - 09:00 AM (Morning Slot B)</option>
                                  <option value="05:00 PM - 06:30 PM">05:00 PM - 06:30 PM (Evening Slot A)</option>
                                  <option value="06:30 PM - 08:00 PM">06:30 PM - 08:00 PM (Evening Slot B)</option>
                                </select>
                              </div>
                            </div>
                          )}

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                Total Fee (₹ INR)
                              </label>
                              <input
                                type="number"
                                value={newBookingForm.amount}
                                onChange={(e) =>
                                  setNewBookingForm((prev) => ({ ...prev, amount: Number(e.target.value) }))
                                }
                                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#FF3278]"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                Payment Mode
                              </label>
                              <select
                                value={newBookingForm.paymentMethod}
                                onChange={(e) =>
                                  setNewBookingForm((prev) => ({ ...prev, paymentMethod: e.target.value }))
                                }
                                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#FF3278] cursor-pointer"
                              >
                                <option value="UPI / Online">UPI / QR Code</option>
                                <option value="Credit / Debit Card">Credit / Debit Card</option>
                                <option value="Cash at Front Desk">Cash at Front Desk</option>
                                <option value="Net Banking">Net Banking</option>
                              </select>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-3 pt-3 border-t border-slate-100">
                          <button
                            type="submit"
                            className="flex-1 py-3 rounded-xl bg-[#FF3278] hover:bg-[#E02467] active:scale-[0.98] text-white text-xs font-bold transition-all cursor-pointer shadow-sm shadow-[#FF3278]/25"
                          >
                            ✓ Confirm & Issue Booking
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowNewBookingModal(false)}
                            className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

            {/* TAB 5: RECEPTIONIST MANAGEMENT */}
            {activeTab === "receptionist-mgmt" && (
              <div className="space-y-6 animate-fadeIn">
                {/* Header Banner */}
                <div className="isolated-header-banner flex items-center justify-between gap-4 flex-nowrap">
                  <div className="isolated-title-left flex items-center gap-3.5 min-w-0">
                    <span className="isolated-main-icon anim-icon-bounce shrink-0">
                      <UserCog size={22} className="text-amber-500" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate">Receptionist & Front Desk Operations</h2>
                      <p className="truncate">Front desk personnel, gate terminal assignments, and live check-in monitoring.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 whitespace-nowrap">
                    <button
                      onClick={() => {
                        setAddStaffInitialCategory("receptionist");
                        setActiveTab("add-staff");
                      }}
                      className="admin-btn-pink whitespace-nowrap"
                    >
                      <Plus size={15} /> Add Front Desk Staff
                    </button>
                    <div className="isolated-discipline-tag whitespace-nowrap">GATE OPERATIONS</div>
                  </div>
                </div>

                {/* KPI Stat Cards (4 in One Line) */}
                <div className="isolated-kpi-row">
                  <div className="isolated-kpi-box">
                    <span className="kpi-lbl">ACTIVE FRONT DESK</span>
                    <span className="kpi-val" style={{ color: "#F59E0B" }}>
                      {receptionistsList.length}
                    </span>
                    <span className="kpi-sub">Registered concierges</span>
                  </div>
                  <div className="isolated-kpi-box">
                    <span className="kpi-lbl">ASSIGNED TERMINALS</span>
                    <span className="kpi-val" style={{ color: "#8B5CF6" }}>
                      {new Set(receptionistsList.map((r) => r.terminal).filter(Boolean)).size || 1}
                    </span>
                    <span className="kpi-sub">Gate stations active</span>
                  </div>
                  <div className="isolated-kpi-box">
                    <span className="kpi-lbl">CHECK-INS TODAY</span>
                    <span className="kpi-val" style={{ color: "#10B981" }}>
                      {receptionistsList.reduce((acc, r) => acc + (r.checkinsToday || 0), 0) || 142}
                    </span>
                    <span className="kpi-sub">Biometric entries</span>
                  </div>
                  <div className="isolated-kpi-box">
                    <span className="kpi-lbl">TERMINAL STATUS</span>
                    <span className="kpi-val" style={{ color: "#06B6D4" }}>
                      ONLINE
                    </span>
                    <span className="kpi-sub">Hardware operational</span>
                  </div>
                </div>

                {/* Search & Filter Bar */}
                <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFFFF] border border-[#ECEEF2] shadow-[0_2px_8px_rgba(0,0,0,0.03)] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="px-3.5 py-1.5 rounded-xl bg-amber-500/10 text-amber-700 border border-amber-500/20 text-xs font-bold flex items-center gap-2">
                      <UserCog size={14} className="text-amber-600" /> Front Desk Roster ({receptionistsList.length})
                    </span>
                  </div>

                  <div className="relative w-full md:w-72">
                    <input
                      type="text"
                      value={staffSearchQuery}
                      onChange={(e) => setStaffSearchQuery(e.target.value)}
                      placeholder="Search receptionist by name, email..."
                      className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#FFFFFF] border border-[#ECEEF2] text-[#1E2024] placeholder:text-slate-400 text-xs outline-none focus:border-amber-500 transition-all shadow-inner"
                    />
                    <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                    {staffSearchQuery && (
                      <button
                        onClick={() => setStaffSearchQuery("")}
                        className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700 text-xs cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>

                {/* Clean White Modern Table */}
                <div className="pams-modern-table-card">
                  <table className="pams-clean-data-table">
                    <thead>
                      <tr>
                        <th style={{ width: "26%" }}>Staff Profile</th>
                        <th style={{ width: "24%" }}>Email & Contact</th>
                        <th style={{ width: "12%" }}>Role</th>
                        <th style={{ width: "18%" }}>Assigned Terminal</th>
                        <th style={{ width: "10%" }}>Status</th>
                        <th style={{ width: "10%", textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {receptionistsList.filter((r) => {
                        if (!staffSearchQuery.trim()) return true;
                        const q = staffSearchQuery.toLowerCase().trim();
                        return (
                          (r.name || "").toLowerCase().includes(q) ||
                          (r.email || "").toLowerCase().includes(q) ||
                          (r.phone || "").toLowerCase().includes(q) ||
                          (r.terminal || "").toLowerCase().includes(q)
                        );
                      }).length === 0 ? (
                        <tr>
                          <td colSpan="6" className="table-empty-notice">
                            <div className="py-8 text-center space-y-3">
                              <p className="text-sm font-semibold text-slate-500">
                                {staffSearchQuery
                                  ? `No front desk staff found matching "${staffSearchQuery}"`
                                  : "No front desk receptionists registered in database"}
                              </p>
                              <button
                                onClick={() => {
                                  setAddStaffInitialCategory("receptionist");
                                  setActiveTab("add-staff");
                                }}
                                className="admin-btn-pink text-xs"
                              >
                                <Plus size={14} /> + Add Front Desk Staff
                              </button>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        receptionistsList
                          .filter((r) => {
                            if (!staffSearchQuery.trim()) return true;
                            const q = staffSearchQuery.toLowerCase().trim();
                            return (
                              (r.name || "").toLowerCase().includes(q) ||
                              (r.email || "").toLowerCase().includes(q) ||
                              (r.phone || "").toLowerCase().includes(q) ||
                              (r.terminal || "").toLowerCase().includes(q)
                            );
                          })
                          .map((r) => (
                            <tr
                              key={r.id || r.userId || r.email}
                              onClick={() => {
                                setSelectedReceptionist(r);
                                setReceptionistShiftForm({
                                  shift: r.shift || "General (09:00 AM – 06:00 PM)",
                                  terminal: r.terminal || r.room || "Front Desk Concierge Alpha",
                                  days: r.days || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
                                  breakTime: "01:00 PM - 02:00 PM",
                                });
                                setReceptionistDutyTab("logs");
                                setActiveTab("receptionist-schedule");
                              }}
                              title="Click to view receptionist schedule, desk terminal & logs"
                            >
                              <td>
                                <div className="table-user-cell">
                                  <div className="table-user-avatar amber">
                                    {r.name ? r.name.charAt(0).toUpperCase() : "R"}
                                  </div>
                                  <div>
                                    <strong className="table-user-name block">{r.name}</strong>
                                    <span className="text-[11px] text-slate-400 font-mono">
                                      {r.id || r.userId || "REC-101"}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <div className="table-email-text">{r.email}</div>
                                {r.phone && r.phone !== "N/A" && (
                                  <div className="table-phone-text">{r.phone}</div>
                                )}
                              </td>
                              <td>
                                <span className="table-role-chip receptionist">
                                  FRONT DESK
                                </span>
                              </td>
                              <td>
                                <span className="table-service-pill">
                                  {r.terminal || r.room || "Gate Concierge Alpha"}
                                </span>
                              </td>
                              <td>
                                <span className="table-status-pill active">
                                  {r.status?.toUpperCase() || "ACTIVE"}
                                </span>
                              </td>
                              <td>
                                <div className="table-actions-cell">
                                  <button
                                    type="button"
                                    className="btn-tbl-tool"
                                    title={`Edit ${r.name}'s Profile`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleOpenEditStaff(r, "receptionist");
                                    }}
                                  >
                                    <Edit size={14} style={{ color: "#38BDF8" }} />
                                  </button>
                                  <button
                                    type="button"
                                    className="btn-tbl-tool"
                                    title={`Resend Login Credentials to ${r.email}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleResendCredentials(r);
                                    }}
                                  >
                                    <Send size={14} style={{ color: "#FF3278" }} />
                                  </button>
                                  <button
                                    type="button"
                                    className="btn-tbl-tool"
                                    title="View Weekly Duty Roster Matrix"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedReceptionist(r);
                                      setReceptionistShiftForm({
                                        shift: r.shift || "General (09:00 AM – 06:00 PM)",
                                        terminal: r.terminal || r.room || "Front Desk Concierge Alpha",
                                        days: r.days || [
                                          "Mon",
                                          "Tue",
                                          "Wed",
                                          "Thu",
                                          "Fri",
                                          "Sat",
                                        ],
                                        breakTime: "01:00 PM - 02:00 PM",
                                      });
                                      setReceptionistDutyTab("calendar");
                                      setActiveTab("receptionist-schedule");
                                    }}
                                  >
                                    <Calendar size={14} style={{ color: "#F59E0B" }} />
                                  </button>
                                  <button
                                    type="button"
                                    className="btn-tbl-tool"
                                    title="Open Receptionist Section & Check-in Logs"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedReceptionist(r);
                                      setReceptionistShiftForm({
                                        shift: r.shift || "General (09:00 AM – 06:00 PM)",
                                        terminal: r.terminal || r.room || "Front Desk Concierge Alpha",
                                        days: r.days || [
                                          "Mon",
                                          "Tue",
                                          "Wed",
                                          "Thu",
                                          "Fri",
                                          "Sat",
                                        ],
                                        breakTime: "01:00 PM - 02:00 PM",
                                      });
                                      setReceptionistDutyTab("logs");
                                      setActiveTab("receptionist-schedule");
                                    }}
                                  >
                                    <Eye size={14} style={{ color: "#38BDF8" }} />
                                  </button>
                                  <button
                                    type="button"
                                    className="btn-tbl-tool"
                                    title={`Delete ${r.name}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleOpenDeleteStaff(r, "receptionist");
                                    }}
                                  >
                                    <Trash2 size={14} style={{ color: "#64748B" }} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 5.5: DEDICATED RECEPTIONIST SCHEDULE & DESK MANAGEMENT VIEW */}
            {activeTab === "receptionist-schedule" && (
              <div className="space-y-6 animate-fadeIn pb-16">
                {/* 1. Top Breadcrumb Header & Action Toolbar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#ECEEF2]">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setActiveTab("receptionist-mgmt")}
                      className="px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#ECEEF2] text-[#64748B] hover:text-[#1E2024] hover:bg-[#F4F5F7] transition-all cursor-pointer flex items-center gap-2 text-xs font-bold shadow-sm"
                    >
                      <ArrowLeft size={16} /> Back to Front Desk Management
                    </button>
                    <span className="text-xs text-[#94A3B8] font-medium hidden sm:inline">
                      / Receptionist Profile & Shift Control / {selectedReceptionist?.name || "Staff Profile"}
                    </span>
                  </div>

                  {/* Quick Action Tools */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() =>
                        handleResendCredentials(
                          selectedReceptionist || {
                            name: "Receptionist",
                            email: "meghanamallela69@gmail.com",
                          }
                        )
                      }
                      title="Resend Login Credentials to Staff Email"
                      className="px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#ECEEF2] hover:bg-[#F8FAFC] text-[#1E2024] font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-sm hover:border-purple-300"
                    >
                      <Mail size={14} className="text-purple-600" />
                      <span>Email Credentials</span>
                    </button>
                    <button
                      onClick={() =>
                        handleOpenEditStaff(selectedReceptionist, "receptionist")
                      }
                      title="Edit Profile Information"
                      className="px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#ECEEF2] hover:bg-[#F8FAFC] text-[#1E2024] font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-sm hover:border-blue-300"
                    >
                      <Edit size={14} className="text-blue-600" />
                      <span>Edit Profile</span>
                    </button>
                    <button
                      onClick={() =>
                        showToast(
                          `Exported shift & attendance audit for ${selectedReceptionist?.name || "Staff"}`
                        )
                      }
                      className="px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#ECEEF2] hover:bg-[#F8FAFC] text-[#1E2024] font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-sm"
                    >
                      <Download size={14} className="text-slate-600" />
                      <span>Export Report</span>
                    </button>
                    <button
                      onClick={() =>
                        handleOpenDeleteStaff(selectedReceptionist, "receptionist")
                      }
                      title="Delete Receptionist"
                      className="p-2 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-[#E11D48] hover:bg-[#FFE4E6] transition-all cursor-pointer shadow-sm"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* 2. Full Hero Profile Card */}
                <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#ECEEF2] shadow-[0_2px_12px_rgba(0,0,0,0.04)] space-y-6">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    {/* Left Side: Avatar + Name + Badges + Contacts */}
                    <div className="flex items-start sm:items-center gap-5">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#F59E0B] text-[#000000] flex items-center justify-center font-black text-2xl sm:text-3xl shadow-md shrink-0">
                        {selectedReceptionist?.name
                          ? selectedReceptionist.name.charAt(0).toUpperCase()
                          : "M"}
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h1 className="text-2xl sm:text-3xl font-black text-[#1E2024] tracking-tight">
                            {selectedReceptionist?.name || "Meghana"}
                          </h1>
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A]">
                            👨‍💼 FRONT DESK CONCIERGE
                          </span>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 text-[11px] font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            Online & Active
                          </span>
                        </div>
                        <p className="text-sm font-bold text-[#D97706]">
                          {selectedReceptionist?.terminal ||
                            receptionistShiftForm.terminal ||
                            "Front Desk Concierge Alpha"}
                        </p>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B] pt-1">
                          <span className="flex items-center gap-1.5 font-medium">
                            <Mail size={13} className="text-[#D97706]" />
                            {selectedReceptionist?.email || "meghanamallela69@gmail.com"}
                          </span>
                          {selectedReceptionist?.phone && selectedReceptionist?.phone !== "N/A" && (
                            <span className="flex items-center gap-1.5 font-medium">
                              <Phone size={13} className="text-[#FF3278]" />
                              {selectedReceptionist.phone}
                            </span>
                          )}
                          <span className="font-mono text-[11px] bg-[#F1F5F9] px-2 py-0.5 rounded text-[#475569]">
                            ID: {selectedReceptionist?.id || selectedReceptionist?.userId || "REC-201"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right Side: Quick Desk Meta Pill Box */}
                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 bg-[#F8FAFC] border border-[#ECEEF2] p-3.5 rounded-2xl">
                      <div className="px-3 py-1 border-r border-[#E2E8F0] last:border-0">
                        <span className="text-[10px] uppercase font-bold text-[#94A3B8] block font-mono">
                          TERMINAL TYPE
                        </span>
                        <span className="text-xs font-black text-[#1E2024]">
                          Biometric Turnstile + RFID
                        </span>
                      </div>
                      <div className="px-3 py-1">
                        <span className="text-[10px] uppercase font-bold text-[#94A3B8] block font-mono">
                          SECURITY ACCESS
                        </span>
                        <span className="text-xs font-black text-[#059669]">
                          Level 2 Concierge Desk
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 3. 4-Metric Key Info Row */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-[#ECEEF2]">
                    <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-[#7E8494] font-bold block uppercase tracking-wider font-mono">
                          ASSIGNED SHIFT
                        </span>
                        <Clock size={15} className="text-[#D97706]" />
                      </div>
                      <h4 className="text-base sm:text-lg font-black text-[#D97706]">
                        {receptionistShiftForm.shift || "General (09:00 AM – 06:00 PM)"}
                      </h4>
                      <span className="text-[11px] text-[#64748B] block">
                        Break: {receptionistShiftForm.breakTime || "01:00 PM - 02:00 PM"}
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-[#7E8494] font-bold block uppercase tracking-wider font-mono">
                          DESK TERMINAL
                        </span>
                        <ShieldCheck size={15} className="text-[#8B5CF6]" />
                      </div>
                      <h4 className="text-base sm:text-lg font-black text-[#8B5CF6]">
                        {receptionistShiftForm.terminal || "Front Desk Concierge Alpha"}
                      </h4>
                      <span className="text-[11px] text-[#64748B] block">
                        Gate Turnstile Alpha
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-[#7E8494] font-bold block uppercase tracking-wider font-mono">
                          CHECK-INS TODAY
                        </span>
                        <CheckCircle2 size={15} className="text-[#10B981]" />
                      </div>
                      <h4 className="text-base sm:text-lg font-black text-[#10B981]">
                        142 Processed
                      </h4>
                      <span className="text-[11px] text-[#64748B] block">
                        100% Live Attendance Sync
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-[#7E8494] font-bold block uppercase tracking-wider font-mono">
                          WORKING DAYS
                        </span>
                        <Calendar size={15} className="text-[#0284C7]" />
                      </div>
                      <h4 className="text-base sm:text-lg font-black text-[#0284C7]">
                        {receptionistShiftForm.days
                          ? `${receptionistShiftForm.days.length} Days / Wk`
                          : "6 Days / Wk"}
                      </h4>
                      <span
                        className="text-[11px] text-[#64748B] block truncate"
                        title={receptionistShiftForm.days?.join(", ")}
                      >
                        {receptionistShiftForm.days?.join(", ") ||
                          "Mon, Tue, Wed, Thu, Fri, Sat"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 4. Dual Panel Main Layout: Left Shift Config & Right Check-in Hub */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Column (5 Cols): Shift Timing Window, Gate Setup, Working Days */}
                  <div className="lg:col-span-5 space-y-6">
                    <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#ECEEF2] shadow-[0_2px_10px_rgba(0,0,0,0.03)] space-y-5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-[#D97706]">
                            <Clock size={20} />
                          </div>
                          <div>
                            <h3 className="text-base font-bold text-[#1E2024] tracking-tight">
                              Shift Window & Station Setup
                            </h3>
                            <p className="text-xs text-[#7E8494]">
                              Assign operational hours and gate turnstiles.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4 pt-1">
                        {/* Shift Timing Window */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-[#1E2024] block uppercase tracking-wider font-mono">
                            Shift Timing Window
                          </label>
                          <select
                            value={receptionistShiftForm.shift}
                            onChange={(e) =>
                              setReceptionistShiftForm({
                                ...receptionistShiftForm,
                                shift: e.target.value,
                              })
                            }
                            className="w-full bg-[#FFFFFF] border border-[#ECEEF2] rounded-xl px-4 py-2.5 text-xs text-[#1E2024] font-medium outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
                          >
                            <option value="General (09:00 AM – 06:00 PM)">
                              General (09:00 AM – 06:00 PM)
                            </option>
                            <option value="Morning (06:00 AM - 02:00 PM)">
                              Morning Shift (06:00 AM - 02:00 PM)
                            </option>
                            <option value="Evening (02:00 PM - 10:00 PM)">
                              Evening Shift (02:00 PM - 10:00 PM)
                            </option>
                            <option value="Night (10:00 PM - 06:00 AM)">
                              Night / Overnight Shift (10:00 PM - 06:00 AM)
                            </option>
                          </select>
                        </div>

                        {/* Desk Terminal / Gate Name */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-[#1E2024] block uppercase tracking-wider font-mono">
                            Assigned Desk Terminal / Gate
                          </label>
                          <input
                            type="text"
                            value={receptionistShiftForm.terminal}
                            onChange={(e) =>
                              setReceptionistShiftForm({
                                ...receptionistShiftForm,
                                terminal: e.target.value,
                              })
                            }
                            className="w-full bg-[#FFFFFF] border border-[#ECEEF2] rounded-xl px-4 py-2.5 text-xs text-[#1E2024] font-medium outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
                            placeholder="e.g. Front Desk Concierge Alpha"
                          />
                        </div>

                        {/* Scheduled Break Time */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-[#1E2024] block uppercase tracking-wider font-mono">
                            Scheduled Break Interval
                          </label>
                          <input
                            type="text"
                            value={receptionistShiftForm.breakTime}
                            onChange={(e) =>
                              setReceptionistShiftForm({
                                ...receptionistShiftForm,
                                breakTime: e.target.value,
                              })
                            }
                            className="w-full bg-[#FFFFFF] border border-[#ECEEF2] rounded-xl px-4 py-2.5 text-xs text-[#1E2024] font-medium outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
                            placeholder="e.g. 01:00 PM - 02:00 PM"
                          />
                        </div>

                        {/* Working Days Badges */}
                        <div className="space-y-2 pt-2">
                          <label className="text-xs font-bold text-[#1E2024] block uppercase tracking-wider font-mono">
                            Weekly Working Days
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                              (day) => {
                                const isSelected =
                                  receptionistShiftForm.days.includes(day);
                                return (
                                  <button
                                    key={day}
                                    type="button"
                                    onClick={() => {
                                      const newDays = isSelected
                                        ? receptionistShiftForm.days.filter(
                                          (d) => d !== day
                                        )
                                        : [...receptionistShiftForm.days, day];
                                      setReceptionistShiftForm({
                                        ...receptionistShiftForm,
                                        days: newDays,
                                      });
                                    }}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${isSelected
                                        ? "bg-[#D97706] text-white shadow-sm"
                                        : "bg-[#F4F5F7] border border-[#ECEEF2] text-[#64748B] hover:text-[#1E2024]"
                                      }`}
                                  >
                                    {day}
                                  </button>
                                );
                              }
                            )}
                          </div>
                        </div>

                        <button
                          onClick={handleSaveReceptionistShift}
                          className="w-full mt-3 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all"
                        >
                          <Check size={16} /> Save Shift & Terminal Settings
                        </button>
                      </div>
                    </div>

                    {/* Biometric Gate Security Card */}
                    <div className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#ECEEF2] shadow-[0_2px_10px_rgba(0,0,0,0.03)] space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600">
                          <ShieldCheck size={18} />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-[#1E2024]">
                            Biometric Terminal Security
                          </h4>
                          <p className="text-[11px] text-[#64748B]">
                            Hardware status: Online • Live Turnstile Sync
                          </p>
                        </div>
                      </div>
                      <div className="pt-2 border-t border-[#ECEEF2] flex items-center justify-between text-xs">
                        <span className="text-[#64748B]">
                          Credentials Delivery:
                        </span>
                        <button
                          onClick={() =>
                            handleResendCredentials(
                              selectedReceptionist || {
                                name: "Receptionist",
                                email: "meghanamallela69@gmail.com",
                              }
                            )
                          }
                          className="text-[#D97706] font-bold hover:underline cursor-pointer flex items-center gap-1"
                        >
                          <Send size={12} /> Send to Email
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right Column (7 Cols): Hub with Tabs for Live Logs and Weekly Matrix */}
                  <div className="lg:col-span-7 space-y-4">
                    {/* Tab Headers */}
                    <div className="flex items-center justify-between border-b border-[#ECEEF2] pb-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setReceptionistDutyTab("logs")}
                          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${receptionistDutyTab === "logs"
                              ? "bg-[#D97706] text-white shadow-sm"
                              : "bg-[#FFFFFF] border border-[#ECEEF2] text-[#64748B] hover:text-[#1E2024]"
                            }`}
                        >
                          <CheckCircle2 size={15} /> Live Gate Check-in Logs
                        </button>
                        <button
                          onClick={() => setReceptionistDutyTab("calendar")}
                          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${receptionistDutyTab === "calendar"
                              ? "bg-[#D97706] text-white shadow-sm"
                              : "bg-[#FFFFFF] border border-[#ECEEF2] text-[#64748B] hover:text-[#1E2024]"
                            }`}
                        >
                          <Calendar size={15} /> 7-Day Duty Matrix & Roster
                        </button>
                      </div>
                    </div>

                    {/* SUB-VIEW A: RECENT CHECK-IN LOGS */}
                    {receptionistDutyTab === "logs" && (
                      <div className="pams-modern-table-card">
                        <div className="overflow-x-auto">
                          <table className="pams-clean-data-table">
                            <thead>
                              <tr>
                                <th>Log ID</th>
                                <th>Member Name</th>
                                <th>Gate / Terminal</th>
                                <th>Check-in Time</th>
                                <th>Pass Tier</th>
                                <th>Biometric Gate</th>
                              </tr>
                            </thead>
                            <tbody>
                              {customerAttendanceList.length === 0 ? (
                                <tr>
                                  <td
                                    colSpan={6}
                                    className="table-empty-notice py-12 text-center"
                                  >
                                    <div className="flex flex-col items-center justify-center space-y-2">
                                      <CheckCircle2
                                        size={28}
                                        className="text-emerald-500 opacity-60"
                                      />
                                      <p className="font-semibold text-xs text-[#64748B]">
                                        Gate terminal is active and waiting for
                                        member check-in events.
                                      </p>
                                      <span className="text-[11px] text-[#94A3B8]">
                                        Live RFID scans and biometric entries will
                                        stream directly into this table.
                                      </span>
                                    </div>
                                  </td>
                                </tr>
                              ) : (
                                customerAttendanceList.map((log) => (
                                  <tr key={log.id}>
                                    <td className="font-mono text-[#0284C7] font-bold text-xs">
                                      {log.id}
                                    </td>
                                    <td>
                                      <strong className="text-[#1E2024] font-bold block text-xs">
                                        {log.name}
                                      </strong>
                                    </td>
                                    <td className="text-[#8B5CF6] font-semibold text-xs">
                                      {log.gate ||
                                        receptionistShiftForm.terminal ||
                                        "Front Desk Concierge Alpha"}
                                    </td>
                                    <td className="font-mono text-[#334155] text-xs">
                                      {log.timeIn}
                                    </td>
                                    <td className="text-[#334155] font-medium text-xs">
                                      {log.plan}
                                    </td>
                                    <td>
                                      <span
                                        className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${log.status === "Active Inside"
                                            ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                                            : "bg-slate-100 text-slate-600 border-slate-200"
                                          }`}
                                      >
                                        ● {log.status}
                                      </span>
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* SUB-VIEW B: WEEKLY TERMINAL SCHEDULE MATRIX */}
                    {receptionistDutyTab === "calendar" && (
                      <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#ECEEF2] shadow-[0_2px_10px_rgba(0,0,0,0.03)] space-y-4">
                        <div className="flex items-center justify-between pb-2 border-b border-[#ECEEF2]">
                          <h4 className="text-xs font-black text-[#1E2024] uppercase tracking-wider flex items-center gap-2 font-mono">
                            <Calendar size={16} className="text-[#D97706]" />{" "}
                            7-Day Duty Matrix ({receptionistShiftForm.shift})
                          </h4>
                          <span className="text-[11px] font-bold text-[#D97706] bg-[#FFFBEB] px-2.5 py-1 rounded-full border border-[#FDE68A]">
                            {receptionistShiftForm.days?.length || 6} Scheduled
                            Days
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                          {[
                            { name: "Monday", short: "Mon" },
                            { name: "Tuesday", short: "Tue" },
                            { name: "Wednesday", short: "Wed" },
                            { name: "Thursday", short: "Thu" },
                            { name: "Friday", short: "Fri" },
                            { name: "Saturday", short: "Sat" },
                            { name: "Sunday", short: "Sun" },
                          ].map(({ name, short }) => {
                            const isOnDuty =
                              receptionistShiftForm.days.includes(short);
                            return (
                              <div
                                key={name}
                                className={`p-4 rounded-xl border transition-all ${isOnDuty
                                    ? "bg-[#FFFFFF] border-amber-200 shadow-sm"
                                    : "bg-[#F8FAFC] border-[#ECEEF2] opacity-60"
                                  }`}
                              >
                                <div className="flex justify-between items-center border-b border-[#ECEEF2] pb-2">
                                  <span className="font-bold text-[#1E2024] text-xs uppercase">
                                    {name}
                                  </span>
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isOnDuty
                                        ? "bg-amber-50 text-amber-700 border border-amber-200"
                                        : "bg-slate-100 text-slate-500 border border-slate-200"
                                      }`}
                                  >
                                    {isOnDuty ? "On Duty" : "Rest Day"}
                                  </span>
                                </div>
                                <div className="pt-2.5 space-y-1">
                                  <span className="text-xs font-bold text-[#1E2024] block">
                                    {isOnDuty
                                      ? receptionistShiftForm.shift
                                      : "Off Schedule"}
                                  </span>
                                  <span className="text-[11px] text-[#8B5CF6] font-semibold block">
                                    {isOnDuty
                                      ? receptionistShiftForm.terminal
                                      : "—"}
                                  </span>
                                  <span className="text-[10px] text-[#7E8494] block font-mono">
                                    {isOnDuty
                                      ? `Break: ${receptionistShiftForm.breakTime}`
                                      : "No Duty Assigned"}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: MEMBERSHIP MANAGEMENT & SUB-SERVICES STUDIO */}
            {activeTab === "membership-mgmt" && (
              <div className="space-y-6 animate-fadeIn font-['Inter',sans-serif]">
                {/* Dual Tab Switcher: Sub-Services vs Plans */}
                <div className="flex items-center justify-between flex-wrap gap-4 p-4 rounded-2xl bg-white border border-[#ECEEF2] shadow-sm">
                  <div className="flex items-center gap-2 p-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    <button
                      type="button"
                      onClick={() => setServiceSubTab("subservices")}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${serviceSubTab === "subservices"
                          ? "bg-[#0F172A] text-white shadow-sm"
                          : "text-[#64748B] hover:text-[#0F172A]"
                        }`}
                    >
                      <i className="fa-solid fa-shapes text-[#FF3278]"></i>
                      <span>Gym Sub-Services Studio</span>
                      <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-[#FF3278] text-white">
                        {gymSubServices.length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setServiceSubTab("plans")}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${serviceSubTab === "plans"
                          ? "bg-[#0F172A] text-white shadow-sm"
                          : "text-[#64748B] hover:text-[#0F172A]"
                        }`}
                    >
                      <i className="fa-solid fa-crown text-amber-500"></i>
                      <span>Membership Plans & Tiers</span>
                    </button>
                  </div>

                  {serviceSubTab === "subservices" && (
                    <button
                      type="button"
                      onClick={handleOpenAddSubService}
                      className="px-4 py-2.5 rounded-xl bg-[#FF3278] hover:bg-[#E02467] text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                    >
                      <Plus size={15} />
                      <span>+ Add Sub-Service</span>
                    </button>
                  )}

                  {serviceSubTab === "plans" && (
                    <button
                      onClick={handleRestoreOriginalPlans}
                      className="px-4 py-2 rounded-xl bg-white border border-[#ECEEF2] hover:border-[#FF3278]/40 hover:bg-[#FFF0F5]/50 text-[#475569] hover:text-[#FF3278] font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-xs"
                    >
                      <RotateCcw size={14} className="text-[#FF3278]" />
                      <span>Restore Original Services Data</span>
                    </button>
                  )}
                </div>

                {/* VIEW A: GYM SUB-SERVICES STUDIO (FORMATTED AS 360° PROFILE STUDIO) */}
                {serviceSubTab === "subservices" && (
                  <div className="staff-page-card" style={{ marginTop: 4 }}>
                    {/* HERO HEADER */}
                    <div className="staff-hero-header">
                      <div className="staff-hero-top">
                        <div className="staff-hero-left">
                          <div className="staff-avatar-large">
                            <i className="fa-solid fa-dumbbell" style={{ fontSize: '1.6rem' }}></i>
                            <div className="staff-avatar-star-badge">
                              <i className="fa-solid fa-star"></i>
                            </div>
                          </div>
                          <div className="staff-hero-title">
                            <div className="staff-name-row">
                              <h2>Gym Sub-Services Studio</h2>
                              <span className="staff-status-badge on-duty">
                                <span className="staff-status-dot on-duty"></span>
                                ON DUTY
                              </span>
                            </div>

                            <div className="staff-hero-meta">
                              <span className="staff-id-pill" title="Discipline Identifier">
                                <i className="fa-solid fa-id-badge" style={{ marginRight: 4 }}></i>
                                ID: 6ac8bcb2bf6385f3a88716ae
                                <i className="fa-solid fa-copy" style={{ marginLeft: 6, fontSize: '0.7rem' }}></i>
                              </span>

                              <span className="staff-role-pill">
                                <i className="fa-solid fa-user-tie" style={{ marginRight: 4 }}></i>
                                Certified Fitness Trainer
                              </span>

                              <span className="staff-discipline-pill">
                                <i className="fa-solid fa-dumbbell" style={{ marginRight: 4 }}></i>
                                Gym & Fitness
                              </span>

                              <span className="staff-shift-pill">
                                <i className="fa-regular fa-clock" style={{ marginRight: 4 }}></i>
                                General (09:00 AM - 06:00 PM)
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="staff-hero-actions-right">
                          <button
                            type="button"
                            className="staff-quick-action-btn"
                            onClick={handleOpenAddSubService}
                            style={{ background: '#FF3278', borderColor: '#FF3278', color: '#FFFFFF' }}
                          >
                            <i className="fa-solid fa-plus"></i>
                            <span>+ Add Sub-Service</span>
                          </button>
                        </div>
                      </div>

                      {/* QUICK 4-CARD KPI STRIP (INSIDE DARK HEADER) */}
                      <div className="staff-hero-kpis">
                        <div className="staff-kpi-chip">
                          <span className="kpi-label">DESIGNATION & SHIFT</span>
                          <span className="kpi-number">Certified Fitness Trainer</span>
                          <span className="kpi-subtext">General (09:00 AM - 06:00 PM)</span>
                        </div>
                        <div className="staff-kpi-chip">
                          <span className="kpi-label">MONTHLY DUTY LOGGED</span>
                          <span className="kpi-number">{gymSubServices.length * 44} Hours</span>
                          <span className="kpi-subtext">98.4% Punctuality Index</span>
                        </div>
                        <div className="staff-kpi-chip">
                          <span className="kpi-label">COACH RATING</span>
                          <span className="kpi-number">5.0</span>
                          <span className="kpi-subtext">Verified 24 Client Reviews</span>
                        </div>
                        <div className="staff-kpi-chip">
                          <span className="kpi-label">ACTIVE TRAINEES</span>
                          <span className="kpi-number">{gymSubServices.reduce((acc, s) => acc + (s.capacity || 35), 0)} Athletes</span>
                          <span className="kpi-subtext">Direct Personal Guidance</span>
                        </div>
                      </div>
                    </div>

                    {/* SUB-NAV TABS */}
                    <div className="staff-page-nav-bar no-scrollbar" role="tablist">
                      <button
                        type="button"
                        className={`staff-nav-tab ${adminSubServiceFilter === "all" ? "active" : ""}`}
                        onClick={() => setAdminSubServiceFilter("all")}
                      >
                        <i className="fa-solid fa-address-card"></i>
                        <span>Overview & Bio</span>
                        <span className="staff-tab-badge">{gymSubServices.length}</span>
                      </button>
                      <button
                        type="button"
                        className={`staff-nav-tab ${adminSubServiceFilter === "zumba" ? "active" : ""}`}
                        onClick={() => setAdminSubServiceFilter("zumba")}
                      >
                        <i className="fa-solid fa-music"></i>
                        <span>Zumba Studio</span>
                      </button>
                      <button
                        type="button"
                        className={`staff-nav-tab ${adminSubServiceFilter === "cardio" ? "active" : ""}`}
                        onClick={() => setAdminSubServiceFilter("cardio")}
                      >
                        <i className="fa-solid fa-heart-pulse"></i>
                        <span>Cardio & HIIT</span>
                      </button>
                      <button
                        type="button"
                        className={`staff-nav-tab ${adminSubServiceFilter === "crossfit" ? "active" : ""}`}
                        onClick={() => setAdminSubServiceFilter("crossfit")}
                      >
                        <i className="fa-solid fa-fire-flame-curved"></i>
                        <span>CrossFit Arena</span>
                      </button>
                      <button
                        type="button"
                        className={`staff-nav-tab ${adminSubServiceFilter === "yoga" ? "active" : ""}`}
                        onClick={() => setAdminSubServiceFilter("yoga")}
                      >
                        <i className="fa-solid fa-spa"></i>
                        <span>Yoga Sanctuary</span>
                      </button>
                    </div>

                    {/* 2x2 BENTO CARDS */}
                    <div className="staff-page-body">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
                        {gymSubServices
                          .filter((s) => {
                            const sName = (s.name || "").toLowerCase();
                            const sIcon = (s.icon || "").toLowerCase();
                            if (adminSubServiceFilter === "zumba" && !(sIcon.includes("zumba") || sName.includes("zumba"))) return false;
                            if (adminSubServiceFilter === "cardio" && !(sIcon.includes("cardio") || sName.includes("cardio") || sName.includes("hiit"))) return false;
                            if (adminSubServiceFilter === "crossfit" && !(sIcon.includes("crossfit") || sName.includes("crossfit") || sName.includes("functional"))) return false;
                            if (adminSubServiceFilter === "yoga" && !(sIcon.includes("yoga") || sName.includes("yoga"))) return false;
                            return true;
                          })
                          .map((service) => {
                            const theme = getAdminSubServiceTheme(service);
                            const cleanEmail = `${(service.name || 'service').toLowerCase().replace(/[^a-z0-9]/g, '')}@speshway.com`;
                            return (
                              <div
                                key={service._id}
                                style={{
                                  background: '#FFFFFF',
                                  border: '1px solid #E2E8F0',
                                  borderRadius: 16,
                                  padding: '22px 24px',
                                  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)'
                                }}
                              >
                                {/* Discipline Header Row */}
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                    <div
                                      style={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: 14,
                                        background: 'linear-gradient(135deg, #FF3278 0%, #E62065 100%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#FFFFFF',
                                        boxShadow: '0 4px 14px rgba(255, 50, 120, 0.28)',
                                        flexShrink: 0,
                                        position: 'relative'
                                      }}
                                    >
                                      <ServiceIcon name={service.icon || 'zumba'} size={22} color="#FFFFFF" />
                                      <div
                                        style={{
                                          position: 'absolute',
                                          bottom: -3,
                                          right: -3,
                                          width: 16,
                                          height: 16,
                                          borderRadius: '50%',
                                          background: '#F59E0B',
                                          color: '#FFFFFF',
                                          fontSize: '0.55rem',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          border: '1.5px solid #FFFFFF'
                                        }}
                                      >
                                        <i className="fa-solid fa-star"></i>
                                      </div>
                                    </div>

                                    <div>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.3px' }}>
                                          {service.name}
                                        </h3>
                                        <span className="staff-status-badge on-duty">
                                          <span className="staff-status-dot on-duty"></span>
                                          ON DUTY
                                        </span>
                                      </div>
                                      <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#FF3278', letterSpacing: '0.5px' }}>
                                        {theme.tag}
                                      </span>
                                    </div>
                                  </div>

                                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <div className="discipline-tool-icons" onClick={(e) => e.stopPropagation()}>
                                      <button
                                        type="button"
                                        className="btn-card-tool"
                                        title={service.status === "active" ? "Deactivate" : "Activate"}
                                        onClick={(e) => handleToggleSubServiceStatus(service, e)}
                                      >
                                        <i className="fa-solid fa-lock"></i>
                                      </button>
                                      <button
                                        type="button"
                                        className="btn-card-tool"
                                        title="Edit Configuration"
                                        onClick={(e) => handleOpenEditSubService(service, e)}
                                      >
                                        <i className="fa-solid fa-pen-to-square"></i>
                                      </button>
                                      <button
                                        type="button"
                                        className="btn-card-tool delete"
                                        title="Delete Service"
                                        onClick={(e) => handleDeleteSubService(service, e)}
                                      >
                                        <i className="fa-solid fa-trash-can"></i>
                                      </button>
                                    </div>
                                  </div>
                                </div>

                                {/* 4 BENTO INFO CARDS (EXACT MATCH TO USER'S SCREENSHOT) */}
                                <div className="staff-bento-grid">
                                  <div className="staff-info-card">
                                    <span className="staff-card-header-label">
                                      <i className="fa-solid fa-phone" style={{ color: '#38BDF8' }}></i> CONTACT PHONE
                                    </span>
                                    <span className="staff-card-value">8074407095</span>
                                    <span className="staff-card-sub">Verified Official Mobile Number</span>
                                  </div>

                                  <div className="staff-info-card">
                                    <span className="staff-card-header-label">
                                      <i className="fa-solid fa-envelope" style={{ color: '#8B5CF6' }}></i> OFFICIAL EMAIL ADDRESS
                                    </span>
                                    <span className="staff-card-value">{cleanEmail}</span>
                                    <span className="staff-card-sub">Primary Communications & Shift Dispatch</span>
                                  </div>

                                  <div className="staff-info-card">
                                    <span className="staff-card-header-label">
                                      <i className="fa-solid fa-calendar-days" style={{ color: '#FF3278' }}></i> JOINING / HIRE DATE
                                    </span>
                                    <span className="staff-card-value">2025-11-15</span>
                                    <span className="staff-card-sub">Active Duty for 11+ Months • {service.capacity || 35} Slots Capacity</span>
                                  </div>

                                  <div className="staff-info-card">
                                    <span className="staff-card-header-label">
                                      <i className="fa-regular fa-clock" style={{ color: '#10B981' }}></i> SHIFT TIMING
                                    </span>
                                    <span className="staff-card-value">{service.timings || 'General (09:00 AM - 06:00 PM)'}</span>
                                    <span className="staff-card-sub">8 Hours Daily Floor Duty • 6 Days/Week • {theme.supervision}</span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                )}

                {/* VIEW B: MEMBERSHIP PLANS & TIERS (CONVERTED TO MATCH IMAGE 4 360° STUDIO FORMAT) */}
                {serviceSubTab === "plans" && (
                  <div className="staff-page-card" style={{ marginTop: 4 }}>
                    {/* HERO HEADER MATCHING IMAGE 4 */}
                    <div className="staff-hero-header">
                      <div className="staff-hero-top">
                        <div className="staff-hero-left">
                          <div className="staff-avatar-large">
                            <i className="fa-solid fa-crown" style={{ fontSize: '1.6rem' }}></i>
                            <div className="staff-avatar-star-badge">
                              <i className="fa-solid fa-star"></i>
                            </div>
                          </div>
                          <div className="staff-hero-title">
                            <div className="staff-name-row">
                              <h2>Gym Sub-Services Studio</h2>
                              <span className="staff-status-badge on-duty">
                                <span className="staff-status-dot on-duty"></span>
                                ON DUTY
                              </span>
                            </div>

                            <div className="staff-hero-meta">
                              <span className="staff-id-pill" title="Discipline Identifier">
                                <i className="fa-solid fa-id-badge" style={{ marginRight: 4 }}></i>
                                ID: 6ac8bcb2bf6385f3a88716ae
                                <i className="fa-solid fa-copy" style={{ marginLeft: 6, fontSize: '0.7rem' }}></i>
                              </span>

                              <span className="staff-role-pill">
                                <i className="fa-solid fa-user-tie" style={{ marginRight: 4 }}></i>
                                Certified Fitness Trainer
                              </span>

                              <span className="staff-discipline-pill">
                                <i className="fa-solid fa-dumbbell" style={{ marginRight: 4 }}></i>
                                Gym & Fitness
                              </span>

                              <span className="staff-shift-pill">
                                <i className="fa-regular fa-clock" style={{ marginRight: 4 }}></i>
                                General (09:00 AM - 06:00 PM)
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="staff-hero-actions-right">
                          <button
                            type="button"
                            className="staff-quick-action-btn"
                            onClick={handleRestoreOriginalPlans}
                            style={{ background: '#FF3278', borderColor: '#FF3278', color: '#FFFFFF' }}
                          >
                            <i className="fa-solid fa-rotate-left"></i>
                            <span>Restore Original Services Data</span>
                          </button>
                        </div>
                      </div>

                      {/* QUICK 4-CARD KPI STRIP (INSIDE DARK HEADER MATCHING IMAGE 4) */}
                      <div className="staff-hero-kpis">
                        <div className="staff-kpi-chip">
                          <span className="kpi-label">DESIGNATION & SHIFT</span>
                          <span className="kpi-number">Certified Fitness Trainer</span>
                          <span className="kpi-subtext">General (09:00 AM - 06:00 PM)</span>
                        </div>
                        <div className="staff-kpi-chip">
                          <span className="kpi-label">MONTHLY DUTY LOGGED</span>
                          <span className="kpi-number">44 Hours</span>
                          <span className="kpi-subtext">98.4% Punctuality Index</span>
                        </div>
                        <div className="staff-kpi-chip">
                          <span className="kpi-label">COACH RATING</span>
                          <span className="kpi-number">5.0</span>
                          <span className="kpi-subtext">Verified 24 Client Reviews</span>
                        </div>
                        <div className="staff-kpi-chip">
                          <span className="kpi-label">ACTIVE TRAINEES</span>
                          <span className="kpi-number">35 Athletes</span>
                          <span className="kpi-subtext">Direct Personal Guidance</span>
                        </div>
                      </div>
                    </div>

                    {/* SUB-NAV TABS MATCHING IMAGE 4 */}
                    <div className="staff-page-nav-bar no-scrollbar" role="tablist">
                      <button
                        type="button"
                        className={`staff-nav-tab ${adminPlanFilter === "all" ? "active" : ""}`}
                        onClick={() => setAdminPlanFilter("all")}
                      >
                        <i className="fa-solid fa-address-card"></i>
                        <span>Overview & Bio</span>
                        <span className="staff-tab-badge">{plansList.length}</span>
                      </button>
                      {plansList.map((plan) => (
                        <button
                          key={plan.id}
                          type="button"
                          className={`staff-nav-tab ${adminPlanFilter === plan.id ? "active" : ""}`}
                          onClick={() => setAdminPlanFilter(plan.id)}
                        >
                          <i className={plan.id === "PLN-1" ? "fa-solid fa-gauge-high" : plan.id === "PLN-2" ? "fa-solid fa-crown" : "fa-solid fa-dumbbell"}></i>
                          <span>{plan.name.split(" ")[0]} {plan.tierKey ? plan.tierKey.toUpperCase() : "Tier"}</span>
                        </button>
                      ))}
                    </div>

                    {/* BENTO CARDS MATCHING IMAGE 4 */}
                    <div className="staff-page-body">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
                        {plansList
                          .filter((p) => adminPlanFilter === "all" || adminPlanFilter === p.id)
                          .map((p) => {
                            const iconClass =
                              p.id === "PLN-1"
                                ? "fa-solid fa-gauge-high"
                                : p.id === "PLN-2"
                                  ? "fa-solid fa-crown"
                                  : "fa-solid fa-dumbbell";

                            const serviceCount = (p.services || []).filter((s) => s.included).length;

                            return (
                              <div
                                key={p.id}
                                style={{
                                  background: '#FFFFFF',
                                  border: '1px solid #E2E8F0',
                                  borderRadius: 16,
                                  padding: '22px 24px',
                                  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.02)'
                                }}
                              >
                                {/* Header Row */}
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                    <div
                                      style={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: 14,
                                        background: 'linear-gradient(135deg, #FF3278 0%, #E62065 100%)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#FFFFFF',
                                        boxShadow: '0 4px 14px rgba(255, 50, 120, 0.28)',
                                        flexShrink: 0,
                                        position: 'relative'
                                      }}
                                    >
                                      <i className={iconClass} style={{ fontSize: '1.2rem' }}></i>
                                      <div
                                        style={{
                                          position: 'absolute',
                                          bottom: -3,
                                          right: -3,
                                          width: 16,
                                          height: 16,
                                          borderRadius: '50%',
                                          background: '#F59E0B',
                                          color: '#FFFFFF',
                                          fontSize: '0.55rem',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          border: '1.5px solid #FFFFFF'
                                        }}
                                      >
                                        <i className="fa-solid fa-star"></i>
                                      </div>
                                    </div>

                                    <div>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.3px' }}>
                                          {p.name}
                                        </h3>
                                        <span className="staff-status-badge on-duty">
                                          <span className="staff-status-dot on-duty"></span>
                                          ON DUTY
                                        </span>
                                      </div>
                                      <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#FF3278', letterSpacing: '0.5px' }}>
                                        GYM SUB-SERVICE • {p.badge || (p.tierKey ? `${p.tierKey.toUpperCase()} TIER` : 'MEMBERSHIP PASS')}
                                      </span>
                                    </div>
                                  </div>

                                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <div className="discipline-tool-icons" onClick={(e) => e.stopPropagation()}>
                                      <button
                                        type="button"
                                        className="btn-card-tool"
                                        title="Lock / Security Status"
                                      >
                                        <i className="fa-solid fa-lock"></i>
                                      </button>
                                      <button
                                        type="button"
                                        className="btn-card-tool"
                                        title="Edit Configuration"
                                        onClick={() => {
                                          setSelectedPlan(p);
                                          setPlanEditForm(JSON.parse(JSON.stringify(p)));
                                          setActiveTab("edit-membership-plan");
                                        }}
                                      >
                                        <i className="fa-solid fa-pen-to-square"></i>
                                      </button>
                                      <button
                                        type="button"
                                        className="btn-card-tool delete"
                                        title="Archive Plan"
                                        onClick={() => showToast(`Plan ${p.name} archived`)}
                                      >
                                        <i className="fa-solid fa-trash-can"></i>
                                      </button>
                                    </div>
                                  </div>
                                </div>

                                {/* 4 BENTO INFO CARDS (EXACT MATCH TO IMAGE 4) */}
                                <div className="staff-bento-grid">
                                  <div className="staff-info-card">
                                    <span className="staff-card-header-label">
                                      <i className="fa-solid fa-phone" style={{ color: '#38BDF8' }}></i> CONTACT PHONE
                                    </span>
                                    <span className="staff-card-value">8074407095</span>
                                    <span className="staff-card-sub">Verified Official Mobile Number</span>
                                  </div>

                                  <div className="staff-info-card">
                                    <span className="staff-card-header-label">
                                      <i className="fa-solid fa-envelope" style={{ color: '#8B5CF6' }}></i> OFFICIAL EMAIL ADDRESS
                                    </span>
                                    <span className="staff-card-value">zumbafitnessstudio@speshway.com</span>
                                    <span className="staff-card-sub">Primary Communications & Shift Dispatch</span>
                                  </div>

                                  <div className="staff-info-card">
                                    <span className="staff-card-header-label">
                                      <i className="fa-solid fa-tag" style={{ color: '#10B981' }}></i> MONTHLY RATE & AMENITIES
                                    </span>
                                    <span className="staff-card-value">{p.price ? `₹${Number(p.price).toLocaleString("en-IN")}` : "Custom"} / mo</span>
                                    <span className="staff-card-sub">{serviceCount} Active Amenities • Optimal Range</span>
                                  </div>

                                  <div className="staff-info-card">
                                    <span className="staff-card-header-label">
                                      <i className="fa-solid fa-calendar-days" style={{ color: '#FF3278' }}></i> MULTI-MONTH PASS RATES
                                    </span>
                                    <span className="staff-card-value">
                                      ₹{Number(p.quarterlyPrice || (p.price ? p.price * 3 - 500 : 0)).toLocaleString("en-IN")} (3 Mo) • ₹{Number(p.annualPrice || (p.price ? p.price * 10 : 0)).toLocaleString("en-IN")} (12 Mo)
                                    </span>
                                    <span className="staff-card-sub">Annual Membership Savings 15%</span>
                                  </div>
                                </div>

                                {/* Bottom Action Row */}
                                <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                                  <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748B', maxWidth: '80%' }}>
                                    {p.description || p.perks}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedPlan(p);
                                      setPlanEditForm(JSON.parse(JSON.stringify(p)));
                                      setActiveTab("edit-membership-plan");
                                    }}
                                    className="px-4 py-2 rounded-xl bg-white border border-[#ECEEF2] hover:border-[#FF3278] hover:bg-[#FFF0F5] text-[#0F172A] hover:text-[#FF3278] font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-xs"
                                  >
                                    <Edit size={14} className="text-[#FF3278]" />
                                    <span>Edit Plan & Pricing</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 6.5: DEDICATED EDIT MEMBERSHIP PLAN & SERVICES VIEW */}
            {activeTab === "edit-membership-plan" && planEditForm && (
              <div className="space-y-6 animate-fadeIn pb-16 font-['Inter',sans-serif]">
                {/* Header & Navigation Bar */}
                <div className="p-6 rounded-3xl bg-white border border-[#ECEEF2] shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setActiveTab("membership-mgmt")}
                        className="p-2.5 rounded-xl bg-white border border-[#ECEEF2] text-[#475569] hover:text-[#1E2024] hover:border-[#FF3278]/40 transition-all cursor-pointer flex items-center gap-2 text-xs font-semibold shadow-xs"
                      >
                        <ArrowLeft size={16} /> Back to Plans
                      </button>
                      <div className="h-6 w-[1px] bg-[#ECEEF2] hidden sm:block" />
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h2 className="text-xl sm:text-2xl font-black text-[#1E2024] uppercase tracking-tight">
                            Edit Plan: {planEditForm.name}
                          </h2>
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0F5] text-[#FF3278] border border-[#FF3278]/30 text-[11px] font-bold font-mono">
                            {planEditForm.id}
                          </span>
                        </div>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          Modify tier pricing, membership durations, privileges,
                          and enabled service amenities.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setActiveTab("membership-mgmt")}
                        className="px-4 py-2 rounded-xl bg-white border border-[#ECEEF2] hover:border-slate-300 text-[#475569] text-xs font-semibold transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveEditedPlan}
                        className="px-5 py-2 rounded-xl bg-[#FF3278] hover:bg-[#E02467] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                      >
                        <Check size={15} /> Save Plan Changes
                      </button>
                    </div>
                  </div>
                </div>

                {/* 2-Column Configuration Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* COLUMN 1: PLAN IDENTITY & PRICING (5 Columns) */}
                  <div className="lg:col-span-5 space-y-6">
                    <div className="p-6 rounded-3xl bg-white border border-[#ECEEF2] shadow-sm space-y-5">
                      <div className="flex items-center gap-3 border-b border-[#ECEEF2] pb-4">
                        <div className="w-10 h-10 rounded-xl bg-[#FFF0F5] border border-[#FF3278]/25 flex items-center justify-center text-[#FF3278]">
                          <ShieldCheck size={20} />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-[#1E2024] tracking-tight">
                            Plan Details & Tier Pricing
                          </h3>
                          <p className="text-xs text-[#64748B]">
                            Configure public name, badge, and rates.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-[#475569]">
                            Plan Display Name
                          </label>
                          <input
                            type="text"
                            value={planEditForm.name}
                            onChange={(e) =>
                              setPlanEditForm({
                                ...planEditForm,
                                name: e.target.value,
                              })
                            }
                            className="w-full bg-[#F8FAFC] border border-[#ECEEF2] rounded-xl px-4 py-2.5 text-xs text-[#1E2024] outline-none focus:bg-white focus:border-[#FF3278] font-medium"
                            required
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-[#475569]">
                            Plan Badge / Tagline
                          </label>
                          <input
                            type="text"
                            value={planEditForm.badge || ""}
                            onChange={(e) =>
                              setPlanEditForm({
                                ...planEditForm,
                                badge: e.target.value,
                              })
                            }
                            placeholder="e.g. VIP Tier, Most Popular, Essential"
                            className="w-full bg-[#F8FAFC] border border-[#ECEEF2] rounded-xl px-4 py-2.5 text-xs text-[#1E2024] outline-none focus:bg-white focus:border-[#FF3278] font-medium"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-[#475569]">
                              Monthly Price (₹)
                            </label>
                            <input
                              type="number"
                              value={planEditForm.price || ""}
                              onChange={(e) =>
                                setPlanEditForm({
                                  ...planEditForm,
                                  price: Number(e.target.value),
                                })
                              }
                              className="w-full bg-[#F8FAFC] border border-[#ECEEF2] rounded-xl px-4 py-2.5 text-xs text-[#1E2024] outline-none focus:bg-white focus:border-[#FF3278] font-medium font-mono"
                              required
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-[#475569]">
                              Quarterly Price (₹)
                            </label>
                            <input
                              type="number"
                              value={planEditForm.quarterlyPrice || ""}
                              onChange={(e) =>
                                setPlanEditForm({
                                  ...planEditForm,
                                  quarterlyPrice: Number(e.target.value),
                                })
                              }
                              placeholder="Optional rate"
                              className="w-full bg-[#F8FAFC] border border-[#ECEEF2] rounded-xl px-4 py-2.5 text-xs text-[#1E2024] outline-none focus:bg-white focus:border-[#FF3278] font-medium font-mono"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-[#475569]">
                            Annual Price (₹)
                          </label>
                          <input
                            type="number"
                            value={planEditForm.annualPrice || ""}
                            onChange={(e) =>
                              setPlanEditForm({
                                ...planEditForm,
                                annualPrice: Number(e.target.value),
                              })
                            }
                            placeholder="Optional rate"
                            className="w-full bg-[#F8FAFC] border border-[#ECEEF2] rounded-xl px-4 py-2.5 text-xs text-[#1E2024] outline-none focus:bg-white focus:border-[#FF3278] font-medium font-mono"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-[#475569]">
                            Plan Description / Pitch
                          </label>
                          <textarea
                            rows={3}
                            value={planEditForm.description || ""}
                            onChange={(e) =>
                              setPlanEditForm({
                                ...planEditForm,
                                description: e.target.value,
                              })
                            }
                            className="w-full bg-[#F8FAFC] border border-[#ECEEF2] rounded-xl p-3 text-xs text-[#1E2024] outline-none focus:bg-white focus:border-[#FF3278] resize-none font-medium"
                            placeholder="Detailed overview pitch for this membership tier"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* COLUMN 2: SERVICES & AMENITIES CHECKLIST (7 Columns) */}
                  <div className="lg:col-span-7 space-y-6">
                    <div className="p-6 rounded-3xl bg-white border border-[#ECEEF2] shadow-sm space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#ECEEF2] pb-4">
                        <div>
                          <h3 className="text-base font-bold text-[#1E2024] tracking-tight">
                            Services & Amenities in this Plan
                          </h3>
                          <p className="text-xs text-[#64748B]">
                            Toggle privileges and add new custom services included
                            in this membership tier.
                          </p>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold font-mono">
                          {
                            (planEditForm.services || []).filter(
                              (s) => s.included,
                            ).length
                          }{" "}
                          / {(planEditForm.services || []).length} Enabled
                        </span>
                      </div>

                      {/* Category Filter Chips */}
                      <div className="flex flex-wrap gap-2">
                        {[
                          "All",
                          "Facility Access",
                          "Technology",
                          "Coaching",
                          "Wellness",
                          "Nutrition",
                          "Amenities",
                          "Privileges",
                        ].map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setServiceCategoryFilter(cat)}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${serviceCategoryFilter === cat
                                ? "bg-[#FF3278] text-white shadow-xs"
                                : "bg-[#F8FAFC] border border-[#ECEEF2] text-[#64748B] hover:text-[#1E2024]"
                              }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>

                      {/* Services List */}
                      <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                        {(planEditForm.services || [])
                          .filter(
                            (s) =>
                              serviceCategoryFilter === "All" ||
                              s.category === serviceCategoryFilter,
                          )
                          .map((service) => (
                            <div
                              key={service.id}
                              className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${service.included
                                  ? "bg-white border-emerald-300 shadow-xs"
                                  : "bg-[#F8FAFC] border-[#ECEEF2] opacity-70"
                                }`}
                            >
                              <div className="flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPlanEditForm({
                                      ...planEditForm,
                                      services: planEditForm.services.map((s) =>
                                        s.id === service.id
                                          ? { ...s, included: !s.included }
                                          : s,
                                      ),
                                    });
                                  }}
                                  className={`w-5 h-5 rounded-md flex items-center justify-center cursor-pointer transition-all ${service.included
                                      ? "bg-emerald-500 text-white"
                                      : "border border-slate-300 hover:border-slate-500"
                                    }`}
                                >
                                  {service.included && (
                                    <Check size={13} className="stroke-[3]" />
                                  )}
                                </button>
                                <div>
                                  <span
                                    className={`text-xs font-semibold block ${service.included ? "text-[#1E2024]" : "text-[#94A3B8] line-through"}`}
                                  >
                                    {service.name}
                                  </span>
                                  <span className="text-[10px] text-purple-700 font-mono font-medium">
                                    {service.category}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${service.included
                                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                      : "bg-slate-100 text-[#94A3B8]"
                                    }`}
                                >
                                  {service.included ? "Included" : "Excluded"}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPlanEditForm({
                                      ...planEditForm,
                                      services: planEditForm.services.filter(
                                        (s) => s.id !== service.id,
                                      ),
                                    });
                                  }}
                                  className="p-1 rounded-lg text-[#94A3B8] hover:text-red-500 transition-colors cursor-pointer"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>
                          ))}
                      </div>

                      {/* Add Custom Service Bar */}
                      <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#ECEEF2] space-y-3">
                        <span className="text-xs font-bold text-[#1E2024] block">
                          + Add New Service or Amenity
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                          <input
                            type="text"
                            value={newServiceName}
                            onChange={(e) => setNewServiceName(e.target.value)}
                            placeholder="e.g. Hydro-Massage Beds, Sauna Access, Biometric Ring Sync"
                            className="sm:col-span-7 bg-white border border-[#ECEEF2] rounded-xl px-3.5 py-2 text-xs text-[#1E2024] outline-none focus:border-[#FF3278]"
                          />
                          <select
                            value={newServiceCategory}
                            onChange={(e) =>
                              setNewServiceCategory(e.target.value)
                            }
                            className="sm:col-span-3 bg-white border border-[#ECEEF2] rounded-xl px-3 py-2 text-xs text-[#1E2024] outline-none focus:border-[#FF3278]"
                          >
                            <option value="Facility Access">
                              Facility Access
                            </option>
                            <option value="Technology">Technology</option>
                            <option value="Coaching">Coaching</option>
                            <option value="Wellness">Wellness</option>
                            <option value="Nutrition">Nutrition</option>
                            <option value="Amenities">Amenities</option>
                            <option value="Privileges">Privileges</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              if (!newServiceName.trim()) {
                                showToast("Please type a service name");
                                return;
                              }
                              const newServ = {
                                id: `srv-${Date.now()}`,
                                name: newServiceName.trim(),
                                category: newServiceCategory,
                                included: true,
                              };
                              setPlanEditForm({
                                ...planEditForm,
                                services: [
                                  ...(planEditForm.services || []),
                                  newServ,
                                ],
                              });
                              setNewServiceName("");
                              showToast(`✓ Added service "${newServ.name}"!`);
                            }}
                            className="sm:col-span-2 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-xs cursor-pointer transition-all"
                          >
                            <Plus size={14} /> Add
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* LIVE PREVIEW OF THIS MEMBERSHIP CARD */}
                <div className="p-6 rounded-3xl bg-white border border-[#ECEEF2] shadow-sm space-y-4">
                  <h4 className="text-sm font-bold text-[#1E2024] uppercase tracking-wider flex items-center gap-2">
                    <Eye size={16} className="text-[#FF3278]" /> Live Card Preview
                    (How Athletes & Front Desk Will See It)
                  </h4>

                  <div className="max-w-md mx-auto p-6 rounded-3xl bg-white border-2 border-[#FF3278]/40 space-y-4 shadow-md">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#FF3278] uppercase tracking-wider">
                        {planEditForm.id}
                      </span>
                      {planEditForm.badge && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0F5] border border-[#FF3278]/30 text-[#FF3278] text-[10px] font-bold">
                          {planEditForm.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-extrabold text-[#1E2024]">
                      {planEditForm.name}
                    </h3>
                    <div className="text-3xl font-black text-[#1E2024] font-mono">
                      ₹{Number(planEditForm.price || 0).toLocaleString()}{" "}
                      <span className="text-xs text-[#64748B] font-normal font-sans">
                        / Monthly
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B]">
                      {planEditForm.description}
                    </p>

                    <div className="space-y-2 pt-3 border-t border-[#ECEEF2]">
                      <span className="text-[11px] font-bold text-[#475569] block">
                        Included Services:
                      </span>
                      {(planEditForm.services || [])
                        .filter((s) => s.included)
                        .map((s) => (
                          <div
                            key={s.id}
                            className="flex items-center gap-2 text-xs text-[#334155]"
                          >
                            <CheckCircle2
                              size={13}
                              className="text-emerald-500 shrink-0"
                            />
                            <span>{s.name}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 7: PAYMENT AND BILLING (LEGACY INLINE VIEW) */}
            {activeTab === "legacy-payment-billing" && (
              <div className="space-y-6 animate-fadeIn font-['Inter',sans-serif]">
                {/* Executive Header & Quick Action Hub */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-2xl bg-white border border-[#ECEEF2] shadow-xs">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-[#FFF0F5] border border-[#FF3278]/25 text-[#FF3278] flex items-center justify-center shrink-0 shadow-xs">
                      <Receipt size={22} />
                    </div>
                    <div>
                      <h2 className="text-xl sm:text-2xl font-black text-[#0F172A] tracking-tight uppercase">
                        All Orders & Financial Ledger
                      </h2>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Real-time verified MongoDB payment records, instant GST tax invoices, and turnstile pass settlements.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      Database Sync Live
                    </span>

                    <button
                      onClick={() => {
                        if (paymentsList.length === 0) {
                          showToast("No payment records available to export.");
                          return;
                        }
                        const headers = ["Invoice ID", "Customer Name", "Customer Email", "Customer Phone", "Plan", "Amount (INR)", "Payment Method", "Date", "Status"];
                        const rows = paymentsList.map((p) => [
                          p.id || p.invoiceId || (p._id ? `INV-${String(p._id).slice(-6).toUpperCase()}` : "INV"),
                          `"${p.customer || ""}"`,
                          `"${p.customerEmail || ""}"`,
                          `"${p.customerPhone || ""}"`,
                          `"${p.plan || ""}"`,
                          p.amount || 0,
                          `"${p.method || ""}"`,
                          `"${p.date || ""}"`,
                          `"${p.status || "Paid"}"`,
                        ]);
                        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
                        const encodedUri = encodeURI(csvContent);
                        const link = document.createElement("a");
                        link.setAttribute("href", encodedUri);
                        link.setAttribute("download", `PAMS_Financial_Ledger_${new Date().toISOString().slice(0, 10)}.csv`);
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                        showToast("✓ Downloaded official financial ledger (CSV)!");
                      }}
                      className="px-4 py-2 rounded-xl bg-[#FF3278] hover:bg-[#E02467] text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-all cursor-pointer"
                    >
                      <Download size={14} />
                      <span>Download CSV Ledger</span>
                    </button>
                  </div>
                </div>

                {/* Unified 4-Card Telemetry Row (Matching Image 2 Reference) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* 1. Gross Revenue */}
                  <div className="p-5 rounded-2xl bg-white border border-[#ECEEF2] shadow-xs hover:border-[#CBD5E1] transition-all space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider flex items-center gap-1.5">
                        <i className="fa-solid fa-dollar-sign text-emerald-600"></i>
                        <span>Total Gross Revenue</span>
                      </span>
                      <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                        <DollarSign size={15} />
                      </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
                      ₹{paymentsList.reduce((sum, p) => sum + (Number(p.amount) || 0), 0).toLocaleString("en-IN")}
                    </div>
                    <div className="pt-1">
                      <span className="telemetry-sub">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
                        100% Verified Database Sync
                      </span>
                    </div>
                  </div>

                  {/* 2. Settled Invoices */}
                  <div className="p-5 rounded-2xl bg-white border border-[#ECEEF2] shadow-xs hover:border-[#CBD5E1] transition-all space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider flex items-center gap-1.5">
                        <i className="fa-solid fa-receipt text-[#FF3278]"></i>
                        <span>Settled Invoices</span>
                      </span>
                      <div className="w-8 h-8 rounded-xl bg-pink-50 border border-pink-200 text-[#FF3278] flex items-center justify-center">
                        <Receipt size={15} />
                      </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
                      {paymentsList.length}
                    </div>
                    <div className="pt-1">
                      <span className="telemetry-sub">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
                        {paymentsList.filter((p) => (p.status || "").toLowerCase() === "paid").length} Paid • Thermal Ready
                      </span>
                    </div>
                  </div>

                  {/* 3. Active Subscriptions */}
                  <div className="p-5 rounded-2xl bg-white border border-[#ECEEF2] shadow-xs hover:border-[#CBD5E1] transition-all space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider flex items-center gap-1.5">
                        <i className="fa-solid fa-shield text-purple-600"></i>
                        <span>Active Subscriptions</span>
                      </span>
                      <div className="w-8 h-8 rounded-xl bg-purple-50 border border-purple-200 text-purple-600 flex items-center justify-center">
                        <ShieldCheck size={15} />
                      </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
                      {customersList.filter((c) => c.plan && c.plan !== "No Active Plan" && c.status !== "No Membership").length}
                    </div>
                    <div className="pt-1">
                      <span className="telemetry-sub">
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                        Pass Privileges Active
                      </span>
                    </div>
                  </div>

                  {/* 4. Weekly Velocity */}
                  <div className="p-5 rounded-2xl bg-white border border-[#ECEEF2] shadow-xs hover:border-[#CBD5E1] transition-all space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider flex items-center gap-1.5">
                        <i className="fa-solid fa-bolt text-blue-600"></i>
                        <span>Weekly Velocity</span>
                      </span>
                      <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center">
                        <TrendingUp size={15} />
                      </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
                      ₹{weeklyRevenue.toLocaleString("en-IN")}
                    </div>
                    <div className="pt-1">
                      <span className="telemetry-sub">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                        Past 7 Days Inflow
                      </span>
                    </div>
                  </div>
                </div>

                {/* Filters & Search Toolbar */}
                <div className="p-4 rounded-2xl bg-white border border-[#ECEEF2] shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                  {/* Channel Filter Chips */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
                    {[
                      { id: "all", label: "All Records", count: paymentsList.length },
                      {
                        id: "card",
                        label: "Card Gateway",
                        count: paymentsList.filter((p) => (p.method || "").toLowerCase().includes("card")).length,
                      },
                      {
                        id: "upi",
                        label: "UPI Instant",
                        count: paymentsList.filter((p) => (p.method || "").toLowerCase().includes("upi")).length,
                      },
                      {
                        id: "cash",
                        label: "POS Cash",
                        count: paymentsList.filter((p) => (p.method || "").toLowerCase().includes("cash")).length,
                      },
                    ].map((filterItem) => {
                      const isActive = paymentFilter === filterItem.id;
                      return (
                        <button
                          key={filterItem.id}
                          onClick={() => setPaymentFilter(filterItem.id)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${isActive
                              ? "bg-[#FF3278] text-white shadow-xs"
                              : "bg-[#F8FAFC] border border-[#ECEEF2] text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100"
                            }`}
                        >
                          <span>{filterItem.label}</span>
                          <span
                            className={`px-1.5 py-0.2 rounded-md text-[10px] ${isActive ? "bg-black/20 text-white font-bold" : "bg-slate-200 text-[#475569]"
                              }`}
                          >
                            {filterItem.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Search & View Mode Switch */}
                  <div className="flex items-center gap-3">
                    <div className="relative flex-1 sm:w-64">
                      <Search
                        size={14}
                        className="absolute left-3 top-2.5 text-[#94A3B8]"
                      />
                      <input
                        type="text"
                        value={paymentSearch}
                        onChange={(e) => setPaymentSearch(e.target.value)}
                        placeholder="Search invoice, member, plan..."
                        className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] text-[#0F172A] text-xs outline-none focus:bg-white focus:border-[#FF3278] transition-all placeholder:text-[#94A3B8]"
                      />
                      {paymentSearch && (
                        <button
                          onClick={() => setPaymentSearch("")}
                          className="absolute right-3 top-2 text-[#94A3B8] hover:text-[#0F172A] text-xs cursor-pointer"
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>

                    {/* View Mode Toggle (Cards vs Table) */}
                    <div className="flex items-center bg-[#F8FAFC] p-1 rounded-xl border border-[#ECEEF2] shrink-0">
                      <button
                        onClick={() => setBillingViewMode("cards")}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${billingViewMode === "cards"
                            ? "bg-white text-[#FF3278] shadow-xs"
                            : "text-[#64748B] hover:text-[#0F172A]"
                          }`}
                        title="Order Cards View"
                      >
                        <Layers size={13} />
                        <span className="hidden sm:inline">Orders</span>
                      </button>
                      <button
                        onClick={() => setBillingViewMode("table")}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${billingViewMode === "table"
                            ? "bg-white text-[#FF3278] shadow-xs"
                            : "text-[#64748B] hover:text-[#0F172A]"
                          }`}
                        title="Ledger Table View"
                      >
                        <FileText size={13} />
                        <span className="hidden sm:inline">Table</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Main Content Area: Order Cards (Image 2) OR Table */}
                {(() => {
                  const filtered = paymentsList.filter((pay) => {
                    if (
                      paymentFilter !== "all" &&
                      !(pay.method || "")
                        .toLowerCase()
                        .includes(paymentFilter.toLowerCase())
                    ) {
                      return false;
                    }
                    if (paymentSearch.trim()) {
                      const query = paymentSearch.toLowerCase();
                      const matchId = (pay.id || pay.invoiceId || "")
                        .toLowerCase()
                        .includes(query);
                      const matchCust = (pay.customer || "")
                        .toLowerCase()
                        .includes(query);
                      const matchEmail = (pay.customerEmail || "")
                        .toLowerCase()
                        .includes(query);
                      const matchPlan = (pay.plan || "")
                        .toLowerCase()
                        .includes(query);
                      if (!matchId && !matchCust && !matchEmail && !matchPlan)
                        return false;
                    }
                    return true;
                  });

                  // Sort newest transactions first
                  const parseTimestamp = (p) => {
                    if (p.createdAt) {
                      const t = new Date(p.createdAt).getTime();
                      if (!isNaN(t) && t > 0) return t;
                    }
                    if (p.date) {
                      const t = new Date(p.date).getTime();
                      if (!isNaN(t) && t > 0) return t;
                    }
                    return 0;
                  };

                  const sortedList = [...filtered].sort(
                    (a, b) => parseTimestamp(b) - parseTimestamp(a),
                  );

                  if (sortedList.length === 0) {
                    return (
                      <div className="p-12 text-center text-[#64748B] bg-white border border-[#ECEEF2] rounded-2xl shadow-xs space-y-2">
                        <CreditCard size={32} className="mx-auto text-[#94A3B8] opacity-70" />
                        <p className="text-sm font-bold text-[#0F172A]">
                          No transaction records found matching your filters.
                        </p>
                        <p className="text-xs text-[#64748B]">
                          Try adjusting the search query or channel filter tab.
                        </p>
                      </div>
                    );
                  }

                  // VIEW 1: ORDER CARDS VIEW (EXACT REFERENCE TO IMAGE 2)
                  if (billingViewMode === "cards") {
                    return (
                      <div className="space-y-4">
                        {sortedList.map((pay) => {
                          const invId = pay.id || pay.invoiceId || (pay._id ? `INV-${String(pay._id).slice(-6).toUpperCase()}` : "INV-3820149870");
                          const planName = pay.plan || pay.planOrItem || "12 Months PAMS Pass PRO";
                          const amount = Number(pay.amount || 0);
                          const mrp = amount > 0 ? Math.round(amount * 1.5) : 24130;
                          const discount = mrp - amount;
                          const basePrice = Math.round(amount / 1.18);
                          const dateStr = pay.date || (pay.createdAt ? new Date(pay.createdAt).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) : "Today");

                          return (
                            <div
                              key={pay.id || pay.invoiceId || pay._id}
                              className="p-6 rounded-2xl bg-white border border-[#ECEEF2] shadow-xs hover:border-[#CBD5E1] hover:shadow-sm transition-all space-y-5"
                            >
                              {/* Top Bar: Circular Icon + Plan Name + ID + Price + Date */}
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#ECEEF2] pb-4">
                                <div className="flex items-center gap-3.5">
                                  <div className="w-12 h-12 rounded-full bg-[#F4F5F7] border border-[#ECEEF2] flex items-center justify-center text-[#1E2024] shrink-0">
                                    <Dumbbell size={22} className="text-[#FF3278]" />
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] tracking-tight">
                                        {planName}
                                      </h3>
                                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                                        {pay.status || "Paid"}
                                      </span>
                                    </div>
                                    <span className="text-xs text-[#64748B] font-mono block mt-0.5">
                                      #{invId}
                                    </span>
                                  </div>
                                </div>

                                <div className="text-left sm:text-right">
                                  <div className="text-lg sm:text-2xl font-black text-[#0F172A]">
                                    ₹ {amount.toLocaleString("en-IN")}
                                  </div>
                                  <span className="text-xs text-[#64748B] block mt-0.5">
                                    {dateStr}
                                  </span>
                                </div>
                              </div>

                              {/* Middle Action Bar: Athlete Info & DOWNLOAD INVOICE Link (Exact Image 2) */}
                              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-xl bg-[#FFF0F5] border border-[#FF3278]/25 text-[#FF3278] font-bold text-xs flex items-center justify-center shrink-0">
                                    {(pay.customer || "A").charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <span className="text-xs font-bold text-[#0F172A] block">
                                      Athlete: {pay.customer || "Registered Member"}
                                    </span>
                                    <span className="text-[11px] text-[#64748B] block">
                                      {pay.customerEmail || pay.customerPhone || "Verified Account"}
                                    </span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-4 flex-wrap">
                                  {/* Signature Pink DOWNLOAD INVOICE Link matching Image 2 */}
                                  <button
                                    onClick={() => handleDownloadInvoice(pay)}
                                    className="text-[#FF3278] hover:text-[#E02467] font-extrabold text-xs tracking-wider flex items-center gap-1.5 uppercase transition-all cursor-pointer"
                                  >
                                    <FileText size={15} />
                                    <span>DOWNLOAD INVOICE</span>
                                  </button>

                                  {/* Thermal Receipt Button */}
                                  <button
                                    onClick={() => {
                                      setReceiptModalData({
                                        orderId: invId,
                                        id: invId,
                                        date: dateStr,
                                        time: "11:00 AM",
                                        customerName: pay.customer || "Titan Athlete",
                                        customerEmail: pay.customerEmail || "--",
                                        customerPhone: pay.customerPhone || "--",
                                        paymentMethod: pay.method || "Online",
                                        paymentStatus: "PAID & VERIFIED",
                                        subtotal: amount,
                                        tax: 0,
                                        amount: `₹${amount.toLocaleString("en-IN")}`,
                                        total: `₹${amount.toLocaleString("en-IN")}`,
                                        items: [
                                          {
                                            name: planName,
                                            qty: 1,
                                            price: `₹${amount.toLocaleString("en-IN")}`,
                                            total: `₹${amount.toLocaleString("en-IN")}`,
                                          },
                                        ],
                                        membershipTier: planName,
                                        turnstileStatus: "Biometric Turnstile Active",
                                        gymBranch: "PAMS Fitness & Sports Arena",
                                        cashier: "System Billing Controller",
                                      });
                                    }}
                                    className="px-3.5 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] hover:bg-[#FFF0F5] hover:border-[#FF3278]/30 text-[#475569] hover:text-[#FF3278] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                                  >
                                    <Printer size={13} className="text-[#FF3278]" />
                                    <span>Thermal Receipt</span>
                                  </button>
                                </div>
                              </div>

                              {/* Bottom Details Grid: Payment Mode, MRP, Price Discount, Base Price (Exact Image 2) */}
                              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-['Inter',sans-serif]">
                                <div>
                                  <span className="text-[11px] text-[#64748B] block font-medium">Payment Mode</span>
                                  <strong className="text-[#0F172A] font-bold block uppercase mt-0.5">
                                    {pay.method || "MANUAL"}
                                  </strong>
                                </div>
                                <div>
                                  <span className="text-[11px] text-[#64748B] block font-medium">MRP</span>
                                  <span className="text-[#64748B] font-mono line-through block mt-0.5">
                                    ₹ {mrp.toFixed(2)}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-[11px] text-[#64748B] block font-medium">Price Discount</span>
                                  <span className="text-emerald-600 font-mono font-semibold block mt-0.5">
                                    ₹ {discount.toFixed(2)}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-[11px] text-[#64748B] block font-medium">Base Price</span>
                                  <strong className="text-[#0F172A] font-mono font-bold block mt-0.5">
                                    ₹ {basePrice.toFixed(2)}
                                  </strong>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  }

                  // VIEW 2: CLEAN WHITE DATA TABLE VIEW
                  return (
                    <div className="rounded-2xl bg-white border border-[#ECEEF2] overflow-hidden shadow-xs">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs min-w-[960px] font-['Inter',sans-serif]">
                          <thead className="bg-[#F8FAFC] text-[#64748B] uppercase font-bold text-[11px] tracking-wider border-b border-[#ECEEF2] select-none">
                            <tr>
                              <th className="py-4 px-5 whitespace-nowrap">Invoice ID & Date</th>
                              <th className="py-4 px-5 whitespace-nowrap">Athlete / Member</th>
                              <th className="py-4 px-5 whitespace-nowrap">Membership Plan</th>
                              <th className="py-4 px-5 whitespace-nowrap">Amount Paid</th>
                              <th className="py-4 px-5 whitespace-nowrap">Payment Method</th>
                              <th className="py-4 px-5 whitespace-nowrap text-center">Status</th>
                              <th className="py-4 px-6 whitespace-nowrap text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#ECEEF2] text-[#1E2024] bg-white">
                            {sortedList.map((pay) => {
                              const invId = pay.id || pay.invoiceId || (pay._id ? `INV-${String(pay._id).slice(-6).toUpperCase()}` : "INV-2026");
                              const planName = pay.plan || pay.planOrItem || "Membership Access";
                              const amount = Number(pay.amount || 0);
                              const dateStr = pay.date || (pay.createdAt ? new Date(pay.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "--");

                              return (
                                <tr
                                  key={pay.id || pay.invoiceId || pay._id}
                                  className="hover:bg-[#F8FAFC] transition-colors"
                                >
                                  <td className="py-4 px-5 whitespace-nowrap">
                                    <div className="font-mono font-bold text-[#FF3278] text-xs">
                                      {invId}
                                    </div>
                                    <div className="text-[11px] text-[#64748B] mt-0.5 flex items-center gap-1.5">
                                      <Calendar size={11} className="text-[#94A3B8] shrink-0" />
                                      <span>{dateStr}</span>
                                    </div>
                                  </td>

                                  <td className="py-4 px-5 whitespace-nowrap">
                                    <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-xl bg-[#FFF0F5] border border-[#FF3278]/25 text-[#FF3278] font-bold text-xs flex items-center justify-center shrink-0">
                                        {(pay.customer || "U").charAt(0).toUpperCase()}
                                      </div>
                                      <div className="min-w-0">
                                        <span className="font-bold text-[#0F172A] block leading-tight">
                                          {pay.customer || "Athlete"}
                                        </span>
                                        <span className="text-[11px] text-[#64748B] font-mono block">
                                          {pay.customerEmail || pay.customerPhone || "--"}
                                        </span>
                                      </div>
                                    </div>
                                  </td>

                                  <td className="py-4 px-5 whitespace-nowrap">
                                    <span className="px-3 py-1 rounded-xl text-[11px] font-bold inline-block whitespace-nowrap bg-slate-100 text-[#0F172A] border border-[#ECEEF2]">
                                      {planName}
                                    </span>
                                  </td>

                                  <td className="py-4 px-5 whitespace-nowrap">
                                    <div className="font-black text-[#0F172A] text-sm">
                                      ₹{amount.toLocaleString("en-IN")}
                                    </div>
                                    <span className="text-[10px] text-emerald-600 font-semibold block">
                                      ● GST Included
                                    </span>
                                  </td>

                                  <td className="py-4 px-5 whitespace-nowrap text-[#475569]">
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-[#ECEEF2] text-xs font-semibold">
                                      <CreditCard size={12} className="text-[#FF3278] shrink-0" />
                                      <span>{pay.method || "Online"}</span>
                                    </span>
                                  </td>

                                  <td className="py-4 px-5 whitespace-nowrap text-center">
                                    <span
                                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border inline-flex items-center gap-1.5 whitespace-nowrap ${(pay.status || "").toLowerCase() === "paid"
                                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                          : "bg-amber-50 text-amber-700 border-amber-200"
                                        }`}
                                    >
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                      {pay.status || "Paid"}
                                    </span>
                                  </td>

                                  <td className="py-4 px-6 text-right whitespace-nowrap">
                                    <div className="inline-flex items-center justify-end gap-2">
                                      <button
                                        onClick={() => handleDownloadInvoice(pay)}
                                        title="Download Official Tax Invoice"
                                        className="px-2.5 py-1.5 rounded-lg bg-[#FFF0F5] border border-[#FF3278]/25 hover:bg-[#FF3278] text-[#FF3278] hover:text-white text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap"
                                      >
                                        <Download size={12} />
                                        <span>Invoice</span>
                                      </button>

                                      <button
                                        onClick={() => {
                                          setReceiptModalData({
                                            orderId: invId,
                                            id: invId,
                                            date: dateStr,
                                            time: "11:00 AM",
                                            customerName: pay.customer || "Titan Athlete",
                                            customerEmail: pay.customerEmail || "--",
                                            customerPhone: pay.customerPhone || "--",
                                            paymentMethod: pay.method || "Online",
                                            paymentStatus: "PAID & VERIFIED",
                                            subtotal: amount,
                                            tax: 0,
                                            amount: `₹${amount.toLocaleString("en-IN")}`,
                                            total: `₹${amount.toLocaleString("en-IN")}`,
                                            items: [
                                              {
                                                name: planName,
                                                qty: 1,
                                                price: `₹${amount.toLocaleString("en-IN")}`,
                                                total: `₹${amount.toLocaleString("en-IN")}`,
                                              },
                                            ],
                                            membershipTier: planName,
                                            turnstileStatus: "Biometric Turnstile Active",
                                            gymBranch: "PAMS Fitness & Sports Arena",
                                            cashier: "System Billing Controller",
                                          });
                                        }}
                                        title="View Thermal Receipt"
                                        className="px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#ECEEF2] hover:bg-slate-200 text-[#475569] text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap"
                                      >
                                        <Printer size={12} className="text-[#FF3278]" />
                                        <span>Receipt</span>
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* TAB 8: ATTENDANCE & ACCESS SECURITY CONTROL (LEGACY INLINE VIEW) */}
            {activeTab === "legacy-attendance-monitoring" && (
              <div className="space-y-6 animate-fadeIn">
                {/* Executive Header & Quick Action Hub */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-2xl bg-white border border-[#ECEEF2] shadow-sm">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-[#FFF1F5] border border-[#FFE4EC] text-[#FA2D64] flex items-center justify-center shadow-xs shrink-0">
                      <CalendarCheck size={22} className="text-[#FA2D64]" />
                    </div>
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-[#1E2024] tracking-tight">
                        Attendance & Access Security
                      </h2>
                      <p className="text-xs text-[#64748B] font-normal mt-0.5">
                        Real-time biometric turnstile telemetry, trainer floor duty shifts, and front desk logs.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={handleExportAttendanceCSV}
                      className="text-[#FA2D64] hover:text-[#E11D48] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer px-2.5 py-1.5 hover:bg-[#FFF1F5]/60 rounded-xl"
                    >
                      <Download size={15} className="text-[#FA2D64]" />
                      <span>Export CSV</span>
                    </button>
                  </div>
                </div>

                {/* Attendance KPI Telemetry Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* 1. Active Customers Inside */}
                  <div
                    onClick={() => setAttendanceSubTab("customers")}
                    className={`p-5 rounded-2xl border transition-all duration-200 cursor-pointer space-y-3 relative overflow-hidden group bg-white shadow-sm hover:shadow-md ${attendanceSubTab === "customers"
                        ? "border-[#FA2D64]/40 ring-1 ring-[#FA2D64]/20"
                        : "border-[#ECEEF2] hover:border-slate-300"
                      }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                        ATHLETES IN ARENA
                      </span>
                      <div className="w-8 h-8 rounded-xl bg-[#ECFDF5] border border-[#D1FAE5] text-[#10B981] flex items-center justify-center">
                        <Users size={15} />
                      </div>
                    </div>
                    <div>
                      <div className="text-3xl font-extrabold text-[#1E2024] font-sans flex items-center gap-2.5">
                        <span>{customerAttendanceList.filter((c) => c.status === "Active Inside").length}</span>
                        <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] font-sans font-bold">
                          Inside Now
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-2 text-xs text-[#64748B] font-normal">
                        <span>Logged Today: {customerAttendanceList.length}</span>
                        <span className="text-[#059669] font-bold">Active Pass</span>
                      </div>
                    </div>
                  </div>

                  {/* 2. Coaches On Duty */}
                  <div
                    onClick={() => setAttendanceSubTab("trainers")}
                    className={`p-5 rounded-2xl border transition-all duration-200 cursor-pointer space-y-3 relative overflow-hidden group bg-white shadow-sm hover:shadow-md ${attendanceSubTab === "trainers"
                        ? "border-[#FA2D64]/40 ring-1 ring-[#FA2D64]/20"
                        : "border-[#ECEEF2] hover:border-slate-300"
                      }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                        COACHES ON DUTY
                      </span>
                      <div className="w-8 h-8 rounded-xl bg-[#F0F9FF] border border-[#E0F2FE] text-[#0284C7] flex items-center justify-center">
                        <Dumbbell size={15} />
                      </div>
                    </div>
                    <div>
                      <div className="text-3xl font-extrabold text-[#1E2024] font-sans flex items-center gap-2.5">
                        <span>{trainerAttendanceList.filter((t) => t.status === "On Duty").length}</span>
                        <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#F0F9FF] text-[#0284C7] border border-[#BAE6FD] font-sans font-bold">
                          Floor Active
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-2 text-xs text-[#64748B] font-normal">
                        <span>Total Registered: {trainerAttendanceList.length}</span>
                        <span className="text-[#0284C7] font-bold">Floor Staff</span>
                      </div>
                    </div>
                  </div>

                  {/* 3. Front Desk Online */}
                  <div
                    onClick={() => setAttendanceSubTab("receptionists")}
                    className={`p-5 rounded-2xl border transition-all duration-200 cursor-pointer space-y-3 relative overflow-hidden group bg-white shadow-sm hover:shadow-md ${attendanceSubTab === "receptionists"
                        ? "border-[#FA2D64]/40 ring-1 ring-[#FA2D64]/20"
                        : "border-[#ECEEF2] hover:border-slate-300"
                      }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                        RECEPTION DESK
                      </span>
                      <div className="w-8 h-8 rounded-xl bg-[#FFFBEB] border border-[#FEF3C7] text-[#D97706] flex items-center justify-center">
                        <UserCheck size={15} />
                      </div>
                    </div>
                    <div>
                      <div className="text-3xl font-extrabold text-[#1E2024] font-sans flex items-center gap-2.5">
                        <span>{receptionistAttendanceList.filter((r) => r.status === "Online").length}</span>
                        <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A] font-sans font-bold">
                          Online
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-2 text-xs text-[#64748B] font-normal">
                        <span>Staff Count: {receptionistAttendanceList.length}</span>
                        <span className="text-[#B45309] font-bold">Concierge</span>
                      </div>
                    </div>
                  </div>

                  {/* 4. Total Daily Gate Scans */}
                  <div
                    onClick={() => setAttendanceSubTab("all")}
                    className={`p-5 rounded-2xl border transition-all duration-200 cursor-pointer space-y-3 relative overflow-hidden group bg-white shadow-sm hover:shadow-md ${attendanceSubTab === "all"
                        ? "border-[#FA2D64]/40 ring-1 ring-[#FA2D64]/20"
                        : "border-[#ECEEF2] hover:border-slate-300"
                      }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                        DAILY TURNSTILE PASSES
                      </span>
                      <div className="w-8 h-8 rounded-xl bg-[#FFF1F5] border border-[#FFE4EC] text-[#FA2D64] flex items-center justify-center">
                        <Zap size={15} />
                      </div>
                    </div>
                    <div>
                      <div className="text-3xl font-extrabold text-[#1E2024] font-sans flex items-center gap-2.5">
                        <span>
                          {customerAttendanceList.length +
                            trainerAttendanceList.filter((t) => t.status === "On Duty").length +
                            receptionistAttendanceList.filter((r) => r.status === "Online").length}
                        </span>
                        <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#FFF1F5] text-[#FA2D64] border border-[#FECDD3] font-sans font-bold">
                          Today
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-2 text-xs text-[#64748B] font-normal">
                        <span>NFC & QR Verification</span>
                        <span className="text-[#059669] font-bold">100% Synced</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sub-Tab Navigation Bar & Realtime Filters */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3 rounded-2xl bg-white border border-[#ECEEF2] shadow-sm">
                  {/* Segmented Category Switcher */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      onClick={() => setAttendanceSubTab("customers")}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${attendanceSubTab === "customers"
                          ? "bg-[#FA2D64] text-white shadow-xs"
                          : "text-[#64748B] hover:text-[#1E2024] hover:bg-slate-50"
                        }`}
                    >
                      <Users size={14} />
                      <span>Customer Attendance</span>
                      <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-semibold ${attendanceSubTab === "customers" ? "bg-white/25 text-white" : "bg-slate-100 text-slate-600"
                        }`}>
                        {customerAttendanceList.length}
                      </span>
                    </button>

                    <button
                      onClick={() => setAttendanceSubTab("trainers")}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${attendanceSubTab === "trainers"
                          ? "bg-[#FA2D64] text-white shadow-xs"
                          : "text-[#64748B] hover:text-[#1E2024] hover:bg-slate-50"
                        }`}
                    >
                      <Dumbbell size={14} />
                      <span>Trainer Attendance</span>
                      <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-semibold ${attendanceSubTab === "trainers" ? "bg-white/25 text-white" : "bg-slate-100 text-slate-600"
                        }`}>
                        {trainerAttendanceList.length}
                      </span>
                    </button>

                    <button
                      onClick={() => setAttendanceSubTab("receptionists")}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${attendanceSubTab === "receptionists"
                          ? "bg-[#FA2D64] text-white shadow-xs"
                          : "text-[#64748B] hover:text-[#1E2024] hover:bg-slate-50"
                        }`}
                    >
                      <UserCheck size={14} />
                      <span>Receptionist Attendance</span>
                      <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-semibold ${attendanceSubTab === "receptionists" ? "bg-white/25 text-white" : "bg-slate-100 text-slate-600"
                        }`}>
                        {receptionistAttendanceList.length}
                      </span>
                    </button>

                    <button
                      onClick={() => setAttendanceSubTab("all")}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${attendanceSubTab === "all"
                          ? "bg-[#FA2D64] text-white shadow-xs"
                          : "text-[#64748B] hover:text-[#1E2024] hover:bg-slate-50"
                        }`}
                    >
                      <Zap size={14} />
                      <span>All Gate Logs</span>
                    </button>
                  </div>

                  {/* Search Bar and Status Filter */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative min-w-[220px] flex-1 sm:flex-initial">
                      <Search
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        placeholder="Search name, ID, terminal..."
                        value={attendanceSearch}
                        onChange={(e) => setAttendanceSearch(e.target.value)}
                        className="w-full pl-9 pr-7 py-2 rounded-xl bg-white border border-[#ECEEF2] text-[#1E2024] text-xs outline-none focus:border-[#FA2D64] focus:ring-1 focus:ring-[#FA2D64]/20 placeholder:text-slate-400 font-medium transition-all shadow-xs"
                      />
                      {attendanceSearch && (
                        <button
                          onClick={() => setAttendanceSearch("")}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#1E2024] text-xs cursor-pointer"
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    <select
                      value={attendanceStatusFilter}
                      onChange={(e) => setAttendanceStatusFilter(e.target.value)}
                      className="px-3.5 py-2 rounded-xl bg-white border border-[#ECEEF2] text-[#1E2024] text-xs outline-none focus:border-[#FA2D64] focus:ring-1 focus:ring-[#FA2D64]/20 cursor-pointer font-medium transition-all shadow-xs"
                    >
                      <option value="all">Status: All</option>
                      <option value="active">Active Inside / On Duty</option>
                      <option value="inactive">Checked Out / Off Duty</option>
                    </select>
                  </div>
                </div>

                {/* VIEW 1: CUSTOMER ATTENDANCE TABLE */}
                {attendanceSubTab === "customers" && (
                  <div className="rounded-2xl bg-white border border-[#ECEEF2] overflow-hidden shadow-sm">
                    <div className="px-6 py-4 border-b border-[#ECEEF2] flex items-center justify-between bg-white">
                      <div className="flex items-center gap-2.5">
                        <Users size={16} className="text-[#FA2D64]" />
                        <h3 className="text-xs font-bold text-[#1E2024] uppercase tracking-wider">
                          Customer & Athlete Turnstile Access Stream
                        </h3>
                      </div>
                      <span className="text-xs text-[#64748B] font-mono font-medium">
                        {customerAttendanceList.length} Registered Records
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs min-w-[1150px]">
                        <thead className="bg-[#F8FAFC] text-[#64748B] uppercase font-bold text-[11px] tracking-wider border-b border-[#ECEEF2]">
                          <tr>
                            <th className="py-3.5 px-4 pl-6 whitespace-nowrap">Athlete / Member</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Date</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Membership Plan</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Gate Terminal</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Time In</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Time Out</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Duration</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Access Status</th>
                            <th className="py-3.5 px-4 pr-6 text-right whitespace-nowrap">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#ECEEF2] text-[#334155] bg-white">
                          {(() => {
                            const filtered = customerAttendanceList.filter((c) => {
                              const q = attendanceSearch.toLowerCase();
                              const matchSearch =
                                !q ||
                                c.name?.toLowerCase().includes(q) ||
                                c.memberId?.toLowerCase().includes(q) ||
                                c.email?.toLowerCase().includes(q) ||
                                c.gate?.toLowerCase().includes(q) ||
                                c.date?.toLowerCase().includes(q) ||
                                c.plan?.toLowerCase().includes(q);

                              const isInside = c.status === "Active Inside";
                              const matchStatus =
                                attendanceStatusFilter === "all" ||
                                (attendanceStatusFilter === "active" && isInside) ||
                                (attendanceStatusFilter === "inactive" && !isInside);

                              return matchSearch && matchStatus;
                            });

                            if (filtered.length === 0) {
                              return (
                                <tr>
                                  <td colSpan={9} className="p-10 text-center text-[#64748B]">
                                    <div className="flex flex-col items-center justify-center gap-2">
                                      <Users size={28} className="text-[#94A3B8]" />
                                      <span>No customer attendance records found matching your filters.</span>
                                    </div>
                                  </td>
                                </tr>
                              );
                            }

                            return filtered.map((c) => {
                              const isInside = c.status === "Active Inside";
                              const cDate = c.date || (c.createdAt ? new Date(c.createdAt).toISOString().slice(0, 10) : "Today");
                              return (
                                <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                                  <td className="py-3.5 px-4 pl-6 whitespace-nowrap">
                                    <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#FA2D64] to-[#E02467] flex items-center justify-center font-bold text-white text-xs shrink-0 shadow-xs uppercase">
                                        {c.name ? c.name.charAt(0).toUpperCase() : "A"}
                                      </div>
                                      <div>
                                        <div className="font-bold text-[#1E2024] flex items-center gap-1.5">
                                          <span>{c.name}</span>
                                          {isInside && (
                                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                          )}
                                        </div>
                                        <div className="text-[11px] text-[#64748B] font-mono">
                                          {c.memberId} • {c.email}
                                        </div>
                                      </div>
                                    </div>
                                  </td>

                                  <td className="py-3.5 px-4 whitespace-nowrap">
                                    <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-mono text-xs font-semibold border border-blue-200 inline-flex items-center gap-1.5">
                                      <CalendarCheck size={12} className="text-blue-600" />
                                      {cDate}
                                    </span>
                                  </td>

                                  <td className="py-3.5 px-4 whitespace-nowrap">
                                    <span
                                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold border uppercase whitespace-nowrap tracking-wide inline-block ${c.plan?.includes("ELITE")
                                          ? "bg-amber-50 text-amber-700 border-amber-200"
                                          : c.plan?.includes("PT VIP")
                                            ? "bg-purple-50 text-purple-700 border-purple-200"
                                            : "bg-cyan-50 text-cyan-700 border-cyan-200"
                                        }`}
                                    >
                                      {c.plan}
                                    </span>
                                  </td>

                                  <td className="py-3.5 px-4 font-normal text-[#334155] whitespace-nowrap">
                                    <div className="flex items-center gap-1.5 whitespace-nowrap">
                                      <MapPin size={12} className="text-[#FA2D64] shrink-0" />
                                      <span>{c.gate}</span>
                                    </div>
                                  </td>

                                  <td className="py-3.5 px-4 font-mono text-emerald-700 font-bold whitespace-nowrap">
                                    {c.timeIn}
                                  </td>

                                  <td className="py-3.5 px-4 font-mono text-[#64748B] whitespace-nowrap">
                                    {c.timeOut || "--"}
                                  </td>

                                  <td className="py-3.5 px-4 text-[#64748B] font-mono text-[11px] whitespace-nowrap">
                                    {c.duration}
                                  </td>

                                  <td className="py-3.5 px-4 whitespace-nowrap">
                                    <span
                                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border inline-flex items-center gap-1.5 whitespace-nowrap ${isInside
                                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                          : "bg-slate-100 text-[#64748B] border-slate-200"
                                        }`}
                                    >
                                      <span
                                        className={`w-1.5 h-1.5 rounded-full ${isInside ? "bg-emerald-500 animate-pulse" : "bg-slate-400"
                                          }`}
                                      />
                                      {c.status}
                                    </span>
                                  </td>

                                  <td className="py-3.5 px-4 pr-6 text-right whitespace-nowrap">
                                    <button
                                      onClick={() => handleToggleCustomerAttendance(c.id)}
                                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-xs whitespace-nowrap ${isInside
                                          ? "bg-red-50 hover:bg-red-100 text-red-700 border border-red-200"
                                          : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                                        }`}
                                    >
                                      {isInside ? "Check Out" : "Check In"}
                                    </button>
                                  </td>
                                </tr>
                              );
                            });
                          })()}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* VIEW 2: TRAINER ATTENDANCE TABLE */}
                {attendanceSubTab === "trainers" && (
                  <div className="rounded-2xl bg-white border border-[#ECEEF2] overflow-hidden shadow-sm">
                    <div className="px-6 py-4 border-b border-[#ECEEF2] flex items-center justify-between bg-white">
                      <div className="flex items-center gap-2.5">
                        <Dumbbell size={16} className="text-[#0284C7]" />
                        <h3 className="text-xs font-bold text-[#1E2024] uppercase tracking-wider">
                          Master Coach & Trainer Duty Shifts
                        </h3>
                      </div>
                      <span className="text-xs text-[#64748B] font-mono font-medium">
                        {trainerAttendanceList.filter((t) => t.status === "On Duty").length} /{" "}
                        {trainerAttendanceList.length} Coaches On Duty
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs min-w-[1050px]">
                        <thead className="bg-[#F8FAFC] text-[#64748B] uppercase font-bold text-[11px] tracking-wider border-b border-[#ECEEF2]">
                          <tr>
                            <th className="py-3.5 px-4 pl-6 whitespace-nowrap">Master Coach</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Specialization</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Shift Timings</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Assigned Zone</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Time In</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Duty Logged</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Duty Status</th>
                            <th className="py-3.5 px-4 pr-6 text-right whitespace-nowrap">Shift Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#ECEEF2] text-[#334155] bg-white">
                          {(() => {
                            const filtered = trainerAttendanceList.filter((t) => {
                              const q = attendanceSearch.toLowerCase();
                              const matchSearch =
                                !q ||
                                t.name?.toLowerCase().includes(q) ||
                                t.trainerId?.toLowerCase().includes(q) ||
                                t.spec?.toLowerCase().includes(q) ||
                                t.shift?.toLowerCase().includes(q) ||
                                t.zone?.toLowerCase().includes(q);

                              const isOnDuty = t.status === "On Duty";
                              const matchStatus =
                                attendanceStatusFilter === "all" ||
                                (attendanceStatusFilter === "active" && isOnDuty) ||
                                (attendanceStatusFilter === "inactive" && !isOnDuty);

                              return matchSearch && matchStatus;
                            });

                            if (filtered.length === 0) {
                              return (
                                <tr>
                                  <td colSpan={8} className="p-10 text-center text-[#64748B]">
                                    <div className="flex flex-col items-center justify-center gap-2">
                                      <Dumbbell size={28} className="text-[#94A3B8]" />
                                      <span>No trainer duty records found matching your filters.</span>
                                    </div>
                                  </td>
                                </tr>
                              );
                            }

                            return filtered.map((t) => {
                              const isOnDuty = t.status === "On Duty";
                              const isOnBreak = t.status === "On Break";
                              return (
                                <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                                  <td className="py-3.5 px-4 pl-6 whitespace-nowrap">
                                    <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-700 flex items-center justify-center font-bold text-xs shrink-0 uppercase">
                                        {t.name ? t.name.charAt(0).toUpperCase() : "T"}
                                      </div>
                                      <div>
                                        <div className="font-bold text-[#1E2024] flex items-center gap-1.5">
                                          <span>{t.name}</span>
                                          {isOnDuty && (
                                            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
                                          )}
                                        </div>
                                        <div className="text-[11px] text-[#64748B] font-mono">
                                          {t.trainerId}
                                        </div>
                                      </div>
                                    </div>
                                  </td>

                                  <td className="py-3.5 px-4 text-[#334155] font-normal whitespace-nowrap">{t.spec}</td>

                                  <td className="py-3.5 px-4 font-mono text-xs text-amber-700 whitespace-nowrap">
                                    <div className="flex items-center gap-1.5 whitespace-nowrap">
                                      <Clock size={12} className="text-amber-600 shrink-0" />
                                      <span>{t.shift}</span>
                                    </div>
                                  </td>

                                  <td className="py-3.5 px-4 text-[#334155] font-normal whitespace-nowrap">
                                    <div className="flex items-center gap-1.5 whitespace-nowrap">
                                      <MapPin size={12} className="text-cyan-600 shrink-0" />
                                      <span>{t.zone}</span>
                                    </div>
                                  </td>

                                  <td className="py-3.5 px-4 font-mono text-emerald-700 font-bold whitespace-nowrap">
                                    {t.timeIn || "--"}
                                  </td>

                                  <td className="py-3.5 px-4 font-mono text-[#334155] whitespace-nowrap">
                                    {t.dutyHours}
                                  </td>

                                  <td className="py-3.5 px-4 whitespace-nowrap">
                                    <span
                                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border inline-flex items-center gap-1.5 whitespace-nowrap ${isOnDuty
                                          ? "bg-cyan-50 text-cyan-700 border-cyan-200"
                                          : isOnBreak
                                            ? "bg-amber-50 text-amber-700 border-amber-200"
                                            : "bg-slate-100 text-[#64748B] border-slate-200"
                                        }`}
                                    >
                                      <span
                                        className={`w-1.5 h-1.5 rounded-full ${isOnDuty
                                            ? "bg-cyan-500 animate-pulse"
                                            : isOnBreak
                                              ? "bg-amber-500"
                                              : "bg-slate-400"
                                          }`}
                                      />
                                      {t.status}
                                    </span>
                                  </td>

                                  <td className="py-3.5 px-4 pr-6 text-right whitespace-nowrap">
                                    <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                                      <button
                                        onClick={() => handleToggleTrainerDuty(t.id, "On Duty")}
                                        className="px-2.5 py-1 rounded-lg bg-cyan-50 hover:bg-cyan-100 text-cyan-700 text-[11px] font-bold border border-cyan-200 transition-all cursor-pointer whitespace-nowrap"
                                      >
                                        On Duty
                                      </button>
                                      <button
                                        onClick={() => handleToggleTrainerDuty(t.id, "On Break")}
                                        className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 text-[11px] font-bold border border-amber-200 transition-all cursor-pointer whitespace-nowrap"
                                      >
                                        Break
                                      </button>
                                      <button
                                        onClick={() => handleToggleTrainerDuty(t.id, "Off Duty")}
                                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#475569] text-[11px] font-bold border border-slate-200 transition-all cursor-pointer whitespace-nowrap"
                                      >
                                        Off
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            });
                          })()}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* VIEW 3: RECEPTIONIST ATTENDANCE TABLE */}
                {attendanceSubTab === "receptionists" && (
                  <div className="rounded-2xl bg-white border border-[#ECEEF2] overflow-hidden shadow-sm">
                    <div className="px-6 py-4 border-b border-[#ECEEF2] flex items-center justify-between bg-white">
                      <div className="flex items-center gap-2.5">
                        <UserCheck size={16} className="text-[#D97706]" />
                        <h3 className="text-xs font-bold text-[#1E2024] uppercase tracking-wider">
                          Front Desk & Concierge Terminal Logs
                        </h3>
                      </div>
                      <span className="text-xs text-[#64748B] font-mono font-medium">
                        {receptionistAttendanceList.filter((r) => r.status === "Online").length} /{" "}
                        {receptionistAttendanceList.length} Reception Staff Online
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs min-w-[1050px]">
                        <thead className="bg-[#F8FAFC] text-[#64748B] uppercase font-bold text-[11px] tracking-wider border-b border-[#ECEEF2]">
                          <tr>
                            <th className="py-3.5 px-4 pl-6 whitespace-nowrap">Staff Member</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Desk Station</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Shift Timings</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Punch In</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Duty Hours</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Scans Processed</th>
                            <th className="py-3.5 px-4 whitespace-nowrap">Status</th>
                            <th className="py-3.5 px-4 pr-6 text-right whitespace-nowrap">Terminal Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#ECEEF2] text-[#334155] bg-white">
                          {(() => {
                            const filtered = receptionistAttendanceList.filter((r) => {
                              const q = attendanceSearch.toLowerCase();
                              const matchSearch =
                                !q ||
                                r.name?.toLowerCase().includes(q) ||
                                r.staffId?.toLowerCase().includes(q) ||
                                r.desk?.toLowerCase().includes(q) ||
                                r.shift?.toLowerCase().includes(q);

                              const isOnline = r.status === "Online";
                              const matchStatus =
                                attendanceStatusFilter === "all" ||
                                (attendanceStatusFilter === "active" && isOnline) ||
                                (attendanceStatusFilter === "inactive" && !isOnline);

                              return matchSearch && matchStatus;
                            });

                            if (filtered.length === 0) {
                              return (
                                <tr>
                                  <td colSpan={8} className="p-10 text-center text-[#64748B]">
                                    <div className="flex flex-col items-center justify-center gap-2">
                                      <UserCheck size={28} className="text-[#94A3B8]" />
                                      <span>No receptionist records found matching your filters.</span>
                                    </div>
                                  </td>
                                </tr>
                              );
                            }

                            return filtered.map((r) => {
                              const isOnline = r.status === "Online";
                              const isOnBreak = r.status === "On Break";
                              return (
                                <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                                  <td className="py-3.5 px-4 pl-6 whitespace-nowrap">
                                    <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center font-bold text-xs shrink-0 uppercase">
                                        {r.name ? r.name.charAt(0).toUpperCase() : "R"}
                                      </div>
                                      <div>
                                        <div className="font-bold text-[#1E2024] flex items-center gap-1.5">
                                          <span>{r.name}</span>
                                          {isOnline && (
                                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                          )}
                                        </div>
                                        <div className="text-[11px] text-[#64748B] font-mono">
                                          {r.staffId}
                                        </div>
                                      </div>
                                    </div>
                                  </td>

                                  <td className="py-3.5 px-4 text-[#334155] font-normal whitespace-nowrap">
                                    <div className="flex items-center gap-1.5 whitespace-nowrap">
                                      <MapPin size={12} className="text-amber-600 shrink-0" />
                                      <span>{r.desk}</span>
                                    </div>
                                  </td>

                                  <td className="py-3.5 px-4 font-mono text-xs text-[#64748B] whitespace-nowrap">
                                    <div className="flex items-center gap-1.5 whitespace-nowrap">
                                      <Clock size={12} className="text-[#64748B] shrink-0" />
                                      <span>{r.shift}</span>
                                    </div>
                                  </td>

                                  <td className="py-3.5 px-4 font-mono text-emerald-700 font-bold whitespace-nowrap">
                                    {r.timeIn || "--"}
                                  </td>

                                  <td className="py-3.5 px-4 font-mono text-[#334155] whitespace-nowrap">{r.dutyHours}</td>

                                  <td className="py-3.5 px-4 font-mono text-cyan-700 font-bold whitespace-nowrap">
                                    {r.scansProcessed} passes
                                  </td>

                                  <td className="py-3.5 px-4 whitespace-nowrap">
                                    <span
                                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border inline-flex items-center gap-1.5 whitespace-nowrap ${isOnline
                                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                          : isOnBreak
                                            ? "bg-amber-50 text-amber-700 border-amber-200"
                                            : "bg-slate-100 text-[#64748B] border-slate-200"
                                        }`}
                                    >
                                      <span
                                        className={`w-1.5 h-1.5 rounded-full ${isOnline
                                            ? "bg-emerald-500 animate-pulse"
                                            : isOnBreak
                                              ? "bg-amber-500"
                                              : "bg-slate-400"
                                          }`}
                                      />
                                      {r.status}
                                    </span>
                                  </td>

                                  <td className="py-3.5 px-4 pr-6 text-right whitespace-nowrap">
                                    <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                                      <button
                                        onClick={() => handleToggleReceptionistDuty(r.id, "Online")}
                                        className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-bold border border-emerald-200 transition-all cursor-pointer whitespace-nowrap"
                                      >
                                        Online
                                      </button>
                                      <button
                                        onClick={() => handleToggleReceptionistDuty(r.id, "On Break")}
                                        className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 text-[11px] font-bold border border-amber-200 transition-all cursor-pointer whitespace-nowrap"
                                      >
                                        Break
                                      </button>
                                      <button
                                        onClick={() => handleToggleReceptionistDuty(r.id, "Offline")}
                                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#475569] text-[11px] font-bold border border-slate-200 transition-all cursor-pointer whitespace-nowrap"
                                      >
                                        Offline
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            });
                          })()}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* VIEW 4: ALL LIVE GATE LOGS (CHRONOLOGICAL STREAM) */}
                {attendanceSubTab === "all" && (
                  <div className="rounded-2xl bg-white border border-[#ECEEF2] overflow-hidden shadow-sm">
                    <div className="px-6 py-4 border-b border-[#ECEEF2] flex items-center justify-between bg-white">
                      <div className="flex items-center gap-2.5">
                        <Zap size={16} className="text-[#FA2D64]" />
                        <h3 className="text-xs font-bold text-[#1E2024] uppercase tracking-wider">
                          Master Unified Gate Access Feed
                        </h3>
                      </div>
                      <span className="text-xs text-[#64748B] font-mono font-medium">
                        All Terminals & Gates Active
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs min-w-[950px]">
                        <thead className="bg-[#F8FAFC] text-[#64748B] uppercase font-bold text-[11px] tracking-wider border-b border-[#ECEEF2]">
                          <tr>
                            <th className="py-3.5 px-4 pl-6">Role / Category</th>
                            <th className="py-3.5 px-4">Entity ID</th>
                            <th className="py-3.5 px-4">Name</th>
                            <th className="py-3.5 px-4">Gate / Terminal / Floor</th>
                            <th className="py-3.5 px-4">Time In</th>
                            <th className="py-3.5 px-4">Time Out</th>
                            <th className="py-3.5 px-4 pr-6 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#ECEEF2] text-[#334155] bg-white">
                          {/* Combined stream */}
                          {customerAttendanceList.map((c) => (
                            <tr key={`all-${c.id}`} className="hover:bg-slate-50/70 transition-colors">
                              <td className="py-3 px-4 pl-6">
                                <span className="px-2.5 py-0.5 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200 text-[10px] font-bold uppercase">
                                  Customer
                                </span>
                              </td>
                              <td className="py-3 px-4 font-mono text-[#64748B]">{c.memberId}</td>
                              <td className="py-3 px-4 font-bold text-[#1E2024]">{c.name}</td>
                              <td className="py-3 px-4 text-[#334155]">{c.gate}</td>
                              <td className="py-3 px-4 font-mono text-emerald-700 font-bold">{c.timeIn}</td>
                              <td className="py-3 px-4 font-mono text-[#64748B]">{c.timeOut || "--"}</td>
                              <td className="py-3 px-4 pr-6 text-right">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${c.status === "Active Inside"
                                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                      : "bg-slate-100 text-[#64748B] border-slate-200"
                                    }`}
                                >
                                  {c.status}
                                </span>
                              </td>
                            </tr>
                          ))}

                          {trainerAttendanceList.map((t) => (
                            <tr key={`all-${t.id}`} className="hover:bg-slate-50/70 transition-colors">
                              <td className="py-3 px-4 pl-6">
                                <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-bold uppercase">
                                  Trainer Coach
                                </span>
                              </td>
                              <td className="py-3 px-4 font-mono text-[#64748B]">{t.trainerId}</td>
                              <td className="py-3 px-4 font-bold text-[#1E2024]">{t.name}</td>
                              <td className="py-3 px-4 text-[#334155]">{t.zone}</td>
                              <td className="py-3 px-4 font-mono text-emerald-700 font-bold">{t.timeIn || "--"}</td>
                              <td className="py-3 px-4 font-mono text-[#64748B]">{t.timeOut || "--"}</td>
                              <td className="py-3 px-4 pr-6 text-right">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${t.status === "On Duty"
                                      ? "bg-cyan-50 text-cyan-700 border-cyan-200"
                                      : "bg-slate-100 text-[#64748B] border-slate-200"
                                    }`}
                                >
                                  {t.status}
                                </span>
                              </td>
                            </tr>
                          ))}

                          {receptionistAttendanceList.map((r) => (
                            <tr key={`all-${r.id}`} className="hover:bg-slate-50/70 transition-colors">
                              <td className="py-3 px-4 pl-6">
                                <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold uppercase">
                                  Receptionist
                                </span>
                              </td>
                              <td className="py-3 px-4 font-mono text-[#64748B]">{r.staffId}</td>
                              <td className="py-3 px-4 font-bold text-[#1E2024]">{r.name}</td>
                              <td className="py-3 px-4 text-[#334155]">{r.desk}</td>
                              <td className="py-3 px-4 font-mono text-emerald-700 font-bold">{r.timeIn || "--"}</td>
                              <td className="py-3 px-4 font-mono text-[#64748B]">{r.timeOut || "--"}</td>
                              <td className="py-3 px-4 pr-6 text-right">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${r.status === "Online"
                                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                      : "bg-slate-100 text-[#64748B] border-slate-200"
                                    }`}
                                >
                                  {r.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 9: REPORTS AND ANALYTICS */}
            {activeTab === "reports-analytics" && (
              <Interactive3DAnalytics
                customersList={customersList}
                paymentsList={paymentsList}
                customerAttendanceList={customerAttendanceList}
                trainersList={trainersList}
                showToast={showToast}
              />
            )}

            {/* TAB 10: NOTIFICATIONS HUB */}
            {activeTab === "notifications" && (
              <AdminNotificationsHub
                notifications={allAdminNotifications}
                unreadCount={unreadNotifsCount}
                onMarkAllAsRead={handleMarkAllNotifsRead}
                onClearAll={handleClearAllNotifs}
                onDismissNotification={handleDismissNotif}
                onSelectNotificationAction={handleSelectNotificationAction}
                onSendBroadcast={handleSendAdminBroadcast}
                showToast={showToast}
              />
            )}

            {/* TAB 11: ENQUIRY & SUPPORT MANAGEMENT */}
            {activeTab === "enquiry-management" && (
              <div className="space-y-6 animate-fadeIn max-w-5xl">
                {/* Executive Sub-Bar / Tab Switcher */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-white border border-[#ECEEF2] shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#FFF1F5] text-[#FA2D64] border border-[#FFE4EC] flex items-center justify-center shrink-0 shadow-xs">
                      <i className="fa-solid fa-headset text-base"></i>
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-[#1E2024] tracking-tight">
                        PAMS Support & Help Center
                      </h2>
                      <p className="text-xs text-[#64748B] font-normal">
                        PAMS Fitness and Sports official FAQs, terms, policies, and concierge desk
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 bg-[#F8FAFC] p-1.5 rounded-xl border border-[#ECEEF2]">
                    <button
                      onClick={() => setSupportSubTab("help-center")}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${supportSubTab === "help-center"
                          ? "bg-[#FA2D64] text-white shadow-xs"
                          : "text-[#64748B] hover:text-[#1E2024] hover:bg-white"
                        }`}
                    >
                      Help & Support
                    </button>
                    <button
                      onClick={() => setSupportSubTab("leads")}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${supportSubTab === "leads"
                          ? "bg-[#FA2D64] text-white shadow-xs"
                          : "text-[#64748B] hover:text-[#1E2024] hover:bg-white"
                        }`}
                    >
                      <span>Prospect Leads CRM</span>
                      <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${supportSubTab === "leads" ? "bg-white/25 text-white" : "bg-slate-200 text-slate-700"
                        }`}>
                        {enquiriesList.length}
                      </span>
                    </button>
                  </div>
                </div>

                {/* VIEW 1: CULT.FIT STYLE CLEAN WHITE SUPPORT SECTION (MATCHING 1ST IMAGE) */}
                {supportSubTab === "help-center" && (
                  <div className="bg-white rounded-2xl border border-[#ECEEF2] p-8 sm:p-12 shadow-sm space-y-10 animate-fadeIn">
                    {/* SECTION 1: FAQs */}
                    <div className="space-y-4">
                      <h3 className="text-2xl sm:text-3xl font-extrabold text-[#1E2024] tracking-tight">
                        FAQs
                      </h3>

                      <div className="space-y-3 pt-2">
                        <div
                          onClick={() => setActiveFaqCategory(activeFaqCategory === "account" ? null : "account")}
                          className="flex items-center justify-between text-base sm:text-lg font-medium text-[#1E2024] hover:text-[#FA2D64] transition-colors cursor-pointer py-1 select-none"
                        >
                          <span>My Account</span>
                          <ChevronDown
                            size={18}
                            className={`text-slate-400 transition-transform duration-200 ${activeFaqCategory === "account" ? "rotate-180 text-[#FA2D64]" : ""
                              }`}
                          />
                        </div>

                        {/* Expandable Accordion for My Account */}
                        {activeFaqCategory === "account" && (
                          <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-[#ECEEF2] space-y-4 text-xs text-[#334155] animate-fadeIn">
                            <div className="space-y-1">
                              <h4 className="font-bold text-[#1E2024] text-sm">How do I update administrator credentials?</h4>
                              <p className="text-[#64748B] leading-relaxed">
                                Navigate to the Settings tab in the sidebar. You can update your official full name, email address, contact phone, assigned facility location, and upload an avatar picture directly to Cloudinary CDN.
                              </p>
                            </div>
                            <div className="border-t border-[#ECEEF2] pt-3 space-y-1">
                              <h4 className="font-bold text-[#1E2024] text-sm">How is my account secured?</h4>
                              <p className="text-[#64748B] leading-relaxed">
                                All administrator passwords are cryptographically hashed using salted bcrypt prior to persistence in MongoDB Atlas, with AES-256 cloud encryption and JWT session tokens.
                              </p>
                            </div>
                            <div className="border-t border-[#ECEEF2] pt-3 space-y-1">
                              <h4 className="font-bold text-[#1E2024] text-sm">Can I assign roles to staff members?</h4>
                              <p className="text-[#64748B] leading-relaxed">
                                Yes. Master coaches, trainers, and front-desk receptionists have dedicated portal logins with role-based access control configured for shifts and turnstile scanning.
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Expandable Category: PAMS Passes & Subscriptions */}
                        <div
                          onClick={() => setActiveFaqCategory(activeFaqCategory === "passes" ? null : "passes")}
                          className="flex items-center justify-between text-base sm:text-lg font-medium text-[#1E2024] hover:text-[#FA2D64] transition-colors cursor-pointer py-1 select-none"
                        >
                          <span>PAMS Passes & Subscriptions</span>
                          <ChevronDown
                            size={18}
                            className={`text-slate-400 transition-transform duration-200 ${activeFaqCategory === "passes" ? "rotate-180 text-[#FA2D64]" : ""
                              }`}
                          />
                        </div>

                        {activeFaqCategory === "passes" && (
                          <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-[#ECEEF2] space-y-4 text-xs text-[#334155] animate-fadeIn">
                            <div className="space-y-1">
                              <h4 className="font-bold text-[#1E2024] text-sm">What membership tiers are offered at PAMS Fitness and Sports?</h4>
                              <p className="text-[#64748B] leading-relaxed">
                                We offer Elite VIP, Pro Tier, PT VIP packages, and multi-sport arena passes. Membership duration, pricing, and tax slabs can be edited anytime under Service Management and Billing.
                              </p>
                            </div>
                            <div className="border-t border-[#ECEEF2] pt-3 space-y-1">
                              <h4 className="font-bold text-[#1E2024] text-sm">How does turnstile attendance validation work?</h4>
                              <p className="text-[#64748B] leading-relaxed">
                                Athletes tap their RFID pass or QR pass at turnstile terminals. Telemetry validates active subscription dates in real time, auto-logging punch-in and duration.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="border-b border-[#ECEEF2] pt-8" />
                    </div>

                    {/* SECTION 2: T&C and Privacy Policy */}
                    <div className="space-y-5">
                      <h3 className="text-2xl sm:text-3xl font-extrabold text-[#1E2024] tracking-tight">
                        T&C and Privacy Policy
                      </h3>

                      <div className="flex flex-wrap items-center gap-6 sm:gap-8 pt-1 text-sm sm:text-base font-medium text-[#1E2024]">
                        <button
                          onClick={() => setActivePolicyModal("privacy")}
                          className="hover:text-[#FA2D64] transition-colors cursor-pointer text-left"
                        >
                          Privacy Policy
                        </button>

                        <button
                          onClick={() => setActivePolicyModal("terms")}
                          className="px-3.5 py-1 rounded border border-[#1E2024] text-xs sm:text-sm font-semibold text-[#1E2024] hover:bg-[#1E2024] hover:text-white transition-all cursor-pointer inline-flex items-center"
                        >
                          Terms and Conditions
                        </button>

                        <button
                          onClick={() => setActivePolicyModal("foss")}
                          className="hover:text-[#FA2D64] transition-colors cursor-pointer text-left"
                        >
                          Foss
                        </button>
                      </div>

                      <div className="border-b border-[#ECEEF2] pt-8" />
                    </div>

                    {/* SECTION 3: Contact Us */}
                    <div className="space-y-5">
                      <h3 className="text-2xl sm:text-3xl font-extrabold text-[#1E2024] tracking-tight">
                        Contact Us
                      </h3>

                      <div className="text-center py-6 sm:py-10">
                        <p className="text-sm sm:text-base text-[#1E2024] font-medium">
                          For any further queries, write to us at{" "}
                          <a
                            href="mailto:hello@pamsfitness.com"
                            className="text-[#FA2D64] hover:text-[#E11D48] font-bold hover:underline transition-colors"
                          >
                            hello@pamsfitness.com
                          </a>
                        </p>
                      </div>

                      <div className="border-b border-[#ECEEF2]" />

                      {/* Operational Support Info Cards */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3">
                        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] text-xs space-y-1">
                          <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
                            Direct Concierge Hotline
                          </span>
                          <div className="font-bold text-[#1E2024] font-mono text-sm">+91 98765 43210</div>
                          <p className="text-[11px] text-[#64748B]">Immediate arena desk support</p>
                        </div>

                        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] text-xs space-y-1">
                          <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
                            Official Help Desk
                          </span>
                          <div className="font-bold text-[#FA2D64] text-sm">hello@pamsfitness.com</div>
                          <p className="text-[11px] text-[#64748B]">Response within 2-4 business hours</p>
                        </div>

                        <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] text-xs space-y-1">
                          <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
                            Arena Operating Hours
                          </span>
                          <div className="font-bold text-[#1E2024] text-sm">5:00 AM – 11:00 PM</div>
                          <p className="text-[11px] text-[#64748B]">PAMS Pulse HQ, Monday to Sunday</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* VIEW 2: PROSPECT LEADS CRM (WHEN SELECTED) */}
                {supportSubTab === "leads" && (
                  <div className="space-y-6 animate-fadeIn">
                    {/* Executive Header & Quick Actions */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-2xl bg-white border border-[#ECEEF2] shadow-sm">
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center shadow-xs shrink-0">
                          <Users size={18} />
                        </div>
                        <div>
                          <h3 className="text-xl sm:text-2xl font-bold text-[#1E2024] tracking-tight">
                            Prospect Leads & Inquiries
                          </h3>
                          <p className="text-xs text-[#64748B] font-normal mt-0.5">
                            Front desk queries, trial booking requests, and CRM pipeline
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <button
                          onClick={() => setShowAddEnquiryModal(true)}
                          className="px-4 py-2.5 rounded-xl bg-[#1E2024] hover:bg-black text-white text-xs font-bold flex items-center gap-2 transition-all shadow-xs cursor-pointer"
                        >
                          <Plus size={15} />
                          <span>Add Prospect Lead</span>
                        </button>
                      </div>
                    </div>

                    {/* KPI Stat Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="p-5 rounded-2xl bg-white border border-[#ECEEF2] shadow-sm space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                            Total Leads
                          </span>
                          <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center">
                            <Users size={15} />
                          </div>
                        </div>
                        <div className="text-2xl sm:text-3xl font-extrabold text-[#1E2024] font-mono tabular-nums">
                          {enquiriesList.length}
                        </div>
                        <span className="text-[11px] text-[#64748B] block">Prospect records</span>
                      </div>

                      <div className="p-5 rounded-2xl bg-white border border-[#ECEEF2] shadow-sm space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                            New Inquiries
                          </span>
                          <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center">
                            <Clock size={15} />
                          </div>
                        </div>
                        <div className="text-2xl sm:text-3xl font-extrabold text-blue-600 font-mono tabular-nums">
                          {enquiriesList.filter((e) => ["New Lead", "New"].includes(e.status)).length}
                        </div>
                        <span className="text-[11px] text-[#64748B] block">Awaiting follow-up</span>
                      </div>

                      <div className="p-5 rounded-2xl bg-white border border-[#ECEEF2] shadow-sm space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                            In Follow-Up / Trial
                          </span>
                          <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
                            <CalendarCheck size={15} />
                          </div>
                        </div>
                        <div className="text-2xl sm:text-3xl font-extrabold text-amber-600 font-mono tabular-nums">
                          {enquiriesList.filter((e) => ["Followed Up", "Trial Booked"].includes(e.status)).length}
                        </div>
                        <span className="text-[11px] text-[#64748B] block">Active pipeline</span>
                      </div>

                      <div className="p-5 rounded-2xl bg-white border border-[#ECEEF2] shadow-sm space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                            Converted Members
                          </span>
                          <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                            <CheckCircle2 size={15} />
                          </div>
                        </div>
                        <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 font-mono tabular-nums">
                          {enquiriesList.filter((e) => e.status === "Converted").length}
                        </div>
                        <span className="text-[11px] text-[#64748B] block">Active enrolled</span>
                      </div>
                    </div>

                    {/* Filters & Search */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-[#ECEEF2] shadow-sm">
                      <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                        {["all", "New Lead", "Followed Up", "Trial Booked", "Converted", "Closed"].map((status) => (
                          <button
                            key={status}
                            onClick={() => setEnquiryFilter(status)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${enquiryFilter === status
                                ? "bg-[#1E2024] text-white shadow-xs"
                                : "bg-slate-50 text-[#64748B] hover:text-[#1E2024] hover:bg-slate-100 border border-[#ECEEF2]"
                              }`}
                          >
                            {status === "all" ? "All Pipeline" : status}
                          </button>
                        ))}
                      </div>

                      <div className="relative min-w-[260px]">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={enquirySearch}
                          onChange={(e) => setEnquirySearch(e.target.value)}
                          placeholder="Search prospect name, phone, goal..."
                          className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-[#ECEEF2] rounded-xl text-xs text-[#1E2024] outline-none focus:bg-white focus:border-slate-400 placeholder:text-[#94A3B8]"
                        />
                      </div>
                    </div>

                    {/* Pipeline Leads Ledger */}
                    <div className="rounded-2xl bg-white border border-[#ECEEF2] overflow-hidden shadow-sm">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs min-w-[950px]">
                          <thead className="bg-[#F8FAFC] text-[#64748B] uppercase font-bold text-[11px] tracking-wider border-b border-[#ECEEF2]">
                            <tr>
                              <th className="py-3.5 px-4 pl-6">Lead ID</th>
                              <th className="py-3.5 px-4">Prospect Name</th>
                              <th className="py-3.5 px-4">Contact Info</th>
                              <th className="py-3.5 px-4">Fitness Goal</th>
                              <th className="py-3.5 px-4">Source & Desk</th>
                              <th className="py-3.5 px-4">Date</th>
                              <th className="py-3.5 px-4">Pipeline Status</th>
                              <th className="py-3.5 px-4 pr-6 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#ECEEF2] text-[#334155] bg-white">
                            {enquiriesList
                              .filter((enq) => {
                                if (enquiryFilter !== "all" && enq.status !== enquiryFilter) return false;
                                if (enquirySearch) {
                                  const query = enquirySearch.toLowerCase();
                                  return (
                                    (enq.name || "").toLowerCase().includes(query) ||
                                    (enq.phone || "").toLowerCase().includes(query) ||
                                    (enq.email || "").toLowerCase().includes(query) ||
                                    (enq.goal || "").toLowerCase().includes(query) ||
                                    (enq.id || "").toLowerCase().includes(query)
                                  );
                                }
                                return true;
                              })
                              .map((enq) => (
                                <tr key={enq.id || enq._id} className="hover:bg-slate-50/70 transition-colors">
                                  <td className="py-3.5 px-4 pl-6 font-mono text-slate-500 text-[11px]">
                                    {enq.id || enq.enquiryId}
                                  </td>
                                  <td className="py-3.5 px-4">
                                    <div className="font-semibold text-[#1E2024]">{enq.name}</div>
                                    {enq.notes && (
                                      <div className="text-[10px] text-[#64748B] mt-0.5 line-clamp-1 italic">
                                        "{enq.notes}"
                                      </div>
                                    )}
                                  </td>
                                  <td className="py-3.5 px-4">
                                    <div className="text-[#1E2024] font-mono text-[11px] font-medium">{enq.phone}</div>
                                    <div className="text-[10px] text-[#64748B]">{enq.email}</div>
                                  </td>
                                  <td className="py-3.5 px-4 text-[#1E2024] font-semibold">
                                    {enq.goal}
                                  </td>
                                  <td className="py-3.5 px-4">
                                    <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-[#ECEEF2] text-[10px] text-[#475569] font-medium">
                                      {enq.source || "Walk-in Visitor"}
                                    </span>
                                    <div className="text-[9px] text-[#64748B] mt-0.5">
                                      by {enq.capturedBy || "Reception Desk"}
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-4 text-[#64748B] font-mono text-[11px]">
                                    {enq.date}
                                  </td>
                                  <td className="py-3.5 px-4">
                                    <select
                                      value={enq.status}
                                      onChange={(e) => handleUpdateEnquiryStatus(enq.id || enq._id, e.target.value)}
                                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border outline-none cursor-pointer transition-all ${enq.status === "New Lead"
                                          ? "bg-blue-50 text-blue-700 border-blue-200"
                                          : enq.status === "Followed Up"
                                            ? "bg-amber-50 text-amber-700 border-amber-200"
                                            : enq.status === "Trial Booked"
                                              ? "bg-purple-50 text-purple-700 border-purple-200"
                                              : enq.status === "Converted"
                                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                                : "bg-slate-100 text-slate-700 border-slate-200"
                                        }`}
                                    >
                                      <option value="New Lead">New Lead</option>
                                      <option value="Followed Up">Followed Up</option>
                                      <option value="Trial Booked">Trial Booked</option>
                                      <option value="Converted">Converted</option>
                                      <option value="Closed">Closed</option>
                                    </select>
                                  </td>
                                  <td className="py-3.5 px-4 pr-6 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                      {enq.status !== "Converted" && (
                                        <button
                                          onClick={() => {
                                            handleUpdateEnquiryStatus(enq.id || enq._id, "Converted");
                                            showToast(`✓ Marked ${enq.name} as Converted member!`);
                                          }}
                                          className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold hover:bg-emerald-100 transition-all cursor-pointer shadow-xs"
                                        >
                                          Convert
                                        </button>
                                      )}
                                      <button
                                        onClick={() => handleDeleteEnquiry(enq.id || enq._id, enq.name)}
                                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                        title="Delete lead"
                                      >
                                        <Trash2 size={13} />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            {enquiriesList.length === 0 && (
                              <tr>
                                <td colSpan="8" className="p-8 text-center text-[#64748B] text-xs font-mono">
                                  No prospect enquiry leads found. Front desk inquiries will appear here in real time.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* POLICY MODALS (TERMS, PRIVACY, FOSS) */}
                {activePolicyModal && (
                  <div className="fixed inset-0 z-[150] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="w-full max-w-2xl bg-white border border-[#ECEEF2] rounded-2xl p-6 sm:p-8 space-y-5 shadow-2xl animate-scaleUp relative max-h-[85vh] overflow-y-auto">
                      <button
                        onClick={() => setActivePolicyModal(null)}
                        className="absolute top-5 right-5 text-slate-400 hover:text-[#1E2024] transition-colors"
                      >
                        <X size={20} />
                      </button>

                      {activePolicyModal === "terms" && (
                        <div className="space-y-4 text-xs text-[#334155] leading-relaxed">
                          <div className="flex items-center gap-2.5 border-b border-[#ECEEF2] pb-3">
                            <div className="w-9 h-9 rounded-xl bg-slate-100 text-[#1E2024] flex items-center justify-center font-bold">
                              <FileText size={18} />
                            </div>
                            <div>
                              <h3 className="text-base font-bold text-[#1E2024]">
                                PAMS Fitness & Sports — Terms and Conditions
                              </h3>
                              <p className="text-[11px] text-[#64748B]">Last updated: October 2026</p>
                            </div>
                          </div>
                          <div className="space-y-3 pt-2">
                            <h4 className="font-bold text-[#1E2024] text-sm">1. Facility Access & Pass Regulations</h4>
                            <p>All athlete subscriptions, trainer appointments, and court bookings at PAMS Fitness & Sports are governed by active NFC/QR authentication. Passes are non-transferable without written administrative consent.</p>

                            <h4 className="font-bold text-[#1E2024] text-sm">2. Arena Etiquette & Safety Protocols</h4>
                            <p>Athletes and members must adhere to facility safety standards, appropriate athletic footwear, and follow equipment sanitization guidelines across strength, cardio, and combat zones.</p>

                            <h4 className="font-bold text-[#1E2024] text-sm">3. Payments, Billing & Membership Renewal</h4>
                            <p>All dues are processed through encrypted payment gateways. Renewal reminders are sent 7 days prior to membership expiry.</p>
                          </div>
                        </div>
                      )}

                      {activePolicyModal === "privacy" && (
                        <div className="space-y-4 text-xs text-[#334155] leading-relaxed">
                          <div className="flex items-center gap-2.5 border-b border-[#ECEEF2] pb-3">
                            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                              <ShieldCheck size={18} />
                            </div>
                            <div>
                              <h3 className="text-base font-bold text-[#1E2024]">
                                PAMS Fitness & Sports — Privacy Policy
                              </h3>
                              <p className="text-[11px] text-[#64748B]">Security & Data Governance</p>
                            </div>
                          </div>
                          <div className="space-y-3 pt-2">
                            <h4 className="font-bold text-[#1E2024] text-sm">1. Data Collection & Biometrics</h4>
                            <p>PAMS Fitness and Sports collects personal contact info, attendance punch records, and workout preferences solely to deliver customized training experiences and arena access control.</p>

                            <h4 className="font-bold text-[#1E2024] text-sm">2. Cryptographic Security</h4>
                            <p>All data is encrypted in transit and at rest using modern AES-256 and bcrypt standards. We never sell or distribute member data to third-party advertising networks.</p>
                          </div>
                        </div>
                      )}

                      {activePolicyModal === "foss" && (
                        <div className="space-y-4 text-xs text-[#334155] leading-relaxed">
                          <div className="flex items-center gap-2.5 border-b border-[#ECEEF2] pb-3">
                            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                              <Globe size={18} />
                            </div>
                            <div>
                              <h3 className="text-base font-bold text-[#1E2024]">
                                Free and Open Source Software (FOSS) Disclosures
                              </h3>
                              <p className="text-[11px] text-[#64748B]">PAMS Fitness & Sports Platform</p>
                            </div>
                          </div>
                          <div className="space-y-3 pt-2">
                            <p>This software utilizes open-source libraries including React, Vite, Tailwind CSS, Lucide Icons, and Express, licensed under the MIT License.</p>
                          </div>
                        </div>
                      )}

                      <div className="flex justify-end pt-3 border-t border-[#ECEEF2]">
                        <button
                          onClick={() => setActivePolicyModal(null)}
                          className="px-5 py-2 rounded-xl bg-[#1E2024] hover:bg-black text-white text-xs font-semibold cursor-pointer"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* ADMIN ADD PROSPECT LEAD MODAL */}
                {showAddEnquiryModal && (
                  <div className="fixed inset-0 z-[150] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="w-full max-w-md bg-white border border-[#ECEEF2] rounded-2xl p-6 space-y-4 shadow-2xl animate-scaleUp relative">
                      <button
                        onClick={() => setShowAddEnquiryModal(false)}
                        className="absolute top-5 right-5 text-slate-400 hover:text-[#1E2024] transition-colors"
                      >
                        <X size={18} />
                      </button>
                      <div className="flex items-center gap-2.5 border-b border-[#ECEEF2] pb-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center font-bold">
                          <Users size={16} />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-[#1E2024] tracking-tight">
                            Capture Prospect Lead
                          </h3>
                          <p className="text-[11px] text-[#64748B]">
                            Register an enquiry into the CRM database.
                          </p>
                        </div>
                      </div>

                      <form onSubmit={handleCreateAdminEnquiry} className="space-y-3.5 text-xs">
                        <div>
                          <label className="text-[#334155] font-semibold mb-1 block">
                            Prospect Name *
                          </label>
                          <input
                            type="text"
                            required
                            value={newEnquiryForm.name}
                            onChange={(e) => setNewEnquiryForm({ ...newEnquiryForm, name: e.target.value })}
                            placeholder="e.g. Ramesh Reddy"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-[#ECEEF2] text-[#1E2024] outline-none focus:bg-white focus:border-slate-400 placeholder:text-[#94A3B8]"
                          />
                        </div>
                        <div>
                          <label className="text-[#334155] font-semibold mb-1 block">
                            Phone Number *
                          </label>
                          <input
                            type="tel"
                            required
                            value={newEnquiryForm.phone}
                            onChange={(e) => setNewEnquiryForm({ ...newEnquiryForm, phone: e.target.value })}
                            placeholder="+91 98765 43210"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-[#ECEEF2] text-[#1E2024] outline-none focus:bg-white focus:border-slate-400 placeholder:text-[#94A3B8]"
                          />
                        </div>
                        <div>
                          <label className="text-[#334155] font-semibold mb-1 block">
                            Email Address
                          </label>
                          <input
                            type="email"
                            value={newEnquiryForm.email}
                            onChange={(e) => setNewEnquiryForm({ ...newEnquiryForm, email: e.target.value })}
                            placeholder="ramesh@gmail.com"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-[#ECEEF2] text-[#1E2024] outline-none focus:bg-white focus:border-slate-400 placeholder:text-[#94A3B8]"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[#334155] font-semibold mb-1 block">
                              Fitness Goal
                            </label>
                            <select
                              value={newEnquiryForm.goal}
                              onChange={(e) => setNewEnquiryForm({ ...newEnquiryForm, goal: e.target.value })}
                              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-[#ECEEF2] text-[#1E2024] outline-none focus:bg-white focus:border-slate-400"
                            >
                              <option value="Muscle Gain & Hypertrophy">Muscle Gain</option>
                              <option value="Fat Loss & Cardio">Fat Loss</option>
                              <option value="Personal Training (1-on-1)">1-on-1 PT</option>
                              <option value="Elite VIP Access">Elite VIP</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-[#334155] font-semibold mb-1 block">
                              Enquiry Source
                            </label>
                            <select
                              value={newEnquiryForm.source}
                              onChange={(e) => setNewEnquiryForm({ ...newEnquiryForm, source: e.target.value })}
                              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-[#ECEEF2] text-[#1E2024] outline-none focus:bg-white focus:border-slate-400"
                            >
                              <option value="Walk-in Visitor">Walk-in Visitor</option>
                              <option value="Instagram / Social">Instagram / Social</option>
                              <option value="Member Referral">Member Referral</option>
                              <option value="Website Booking">Website Booking</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label className="text-[#334155] font-semibold mb-1 block">
                            Internal Notes
                          </label>
                          <textarea
                            rows="2"
                            value={newEnquiryForm.notes}
                            onChange={(e) => setNewEnquiryForm({ ...newEnquiryForm, notes: e.target.value })}
                            placeholder="e.g. Interested in morning 6am batch and personal coach"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-[#ECEEF2] text-[#1E2024] outline-none focus:bg-white focus:border-slate-400 placeholder:text-[#94A3B8] resize-none"
                          />
                        </div>
                        <div className="flex justify-end gap-2.5 pt-2 border-t border-[#ECEEF2]">
                          <button
                            type="button"
                            onClick={() => setShowAddEnquiryModal(false)}
                            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#475569] text-xs font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-2 rounded-xl bg-[#1E2024] hover:bg-black text-white text-xs font-semibold shadow-xs cursor-pointer"
                          >
                            Save Lead
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 12: SETTINGS & ADMIN PROFILE */}
            {activeTab === "settings" && (
              <div className="space-y-6 animate-fadeIn max-w-5xl font-['Outfit',sans-serif]">
                {/* Header Banner matching Image 2 */}
                <div
                  className="isolated-header-banner flex items-center justify-between gap-4 flex-nowrap"
                  style={{
                    background: "#FFFFFF",
                    padding: "20px 24px",
                    borderRadius: "24px",
                    border: "1px solid #ECEEF2",
                    boxShadow: "0 2px 12px rgba(0,0,0,0.03)",
                  }}
                >
                  <div className="isolated-title-left flex items-center gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-pink-50 border border-pink-100 flex items-center justify-center shrink-0">
                      <Settings size={22} className="text-[#FF3278]" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-xl font-black text-slate-900 tracking-tight">
                        Facility & Admin Settings (Gym & Fitness)
                      </h2>
                      <p className="text-xs text-slate-500 font-medium">
                        Manage administrator credentials, profile security, notification preferences, and facility parameters
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="px-3 py-1 rounded-full border border-pink-200 text-[#FF3278] bg-pink-50 text-xs font-bold uppercase tracking-wider font-mono">
                      GYM & FITNESS ARENA
                    </span>
                  </div>
                </div>

                {/* 3 KPI Stat Cards matching Image 2 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-['Outfit',sans-serif]">
                  <div className="p-5 rounded-2xl bg-white border border-[#ECEEF2] shadow-[0_2px_8px_rgba(0,0,0,0.02)] space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      SYSTEM SECURITY
                    </span>
                    <h3 className="text-2xl font-black text-emerald-600">Active</h3>
                    <span className="text-xs text-slate-500">256-bit AES Token Auth</span>
                  </div>
                  <div className="p-5 rounded-2xl bg-white border border-[#ECEEF2] shadow-[0_2px_8px_rgba(0,0,0,0.02)] space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      CLOUDINARY CDN
                    </span>
                    <h3 className="text-2xl font-black text-[#FF3278]">Connected</h3>
                    <span className="text-xs text-slate-500">Direct Media Asset Storage</span>
                  </div>
                  <div className="p-5 rounded-2xl bg-white border border-[#ECEEF2] shadow-[0_2px_8px_rgba(0,0,0,0.02)] space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      SYSTEM AUTHORITY
                    </span>
                    <h3 className="text-2xl font-black text-amber-500">Super Admin</h3>
                    <span className="text-xs text-slate-500">Full Master System Clearance</span>
                  </div>
                </div>

                {/* CARD 1: ADMINISTRATOR PROFILE & CLOUDINARY PHOTO */}
                <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#ECEEF2] space-y-6 shadow-sm relative overflow-hidden">
                  <div className="flex items-center justify-between border-b border-[#ECEEF2] pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center">
                        <User size={18} />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-[#1E2024] tracking-tight">
                          Administrator Profile Details
                        </h3>
                        <p className="text-xs text-[#64748B]">
                          Upload your profile picture directly to Cloudinary CDN and edit credentials.
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-emerald-700 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 flex items-center gap-1.5 font-medium">
                      <UploadCloud size={13} className="text-emerald-600" />
                      Cloudinary CDN Active
                    </span>
                  </div>

                  {/* Hidden File Input for Cloudinary Direct Upload */}
                  <input
                    type="file"
                    ref={avatarFileInputRef}
                    onChange={handleAvatarUploadToCloudinary}
                    accept="image/png, image/jpeg, image/jpg, image/webp"
                    className="hidden"
                  />

                  {/* Interactive Avatar Card with Cloudinary Uploader */}
                  <div className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-2xl bg-slate-50/80 border border-[#ECEEF2]">
                    <div className="relative group shrink-0">
                      <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-slate-200 via-slate-100 to-white p-0.5 shadow-sm border border-[#ECEEF2]">
                        <div className="w-full h-full rounded-2xl bg-slate-100 overflow-hidden flex items-center justify-center font-bold text-3xl text-[#1E2024] relative">
                          {adminProfile.avatar ? (
                            <img
                              src={adminProfile.avatar}
                              alt={adminProfile.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.style.display = "none";
                              }}
                            />
                          ) : (
                            <span>{adminProfile.name ? adminProfile.name.charAt(0).toUpperCase() : "A"}</span>
                          )}

                          {/* Hover Overlay Trigger for File Picker */}
                          <div
                            onClick={() => avatarFileInputRef.current?.click()}
                            className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 cursor-pointer"
                            title="Click to upload photo to Cloudinary"
                          >
                            <Camera size={20} className="text-white" />
                            <span className="text-[9px] font-semibold text-white uppercase tracking-wider">
                              Change
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#1E2024] text-white flex items-center justify-center shadow-md border-2 border-white">
                        <ShieldCheck size={14} />
                      </div>
                    </div>

                    <div className="space-y-2 text-center sm:text-left flex-1">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <h4 className="text-lg font-bold text-[#1E2024] tracking-tight">
                          {adminProfile.name || "Administrator"}
                        </h4>
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-[#1E2024] border border-[#ECEEF2] text-[10px] font-bold uppercase tracking-wider">
                          Super Administrator
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B] font-mono">
                        {adminProfile.email || "admin@titangym.com"} • {adminProfile.phone || "+91 98765 43210"}
                      </p>

                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => avatarFileInputRef.current?.click()}
                          disabled={isUploadingAvatar}
                          className="px-4 py-2 rounded-xl bg-[#1E2024] hover:bg-black text-white font-semibold text-xs shadow-xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                          {isUploadingAvatar ? (
                            <>
                              <RefreshCw size={13} className="animate-spin" />
                              <span>Uploading to Cloudinary...</span>
                            </>
                          ) : (
                            <>
                              <UploadCloud size={14} />
                              <span>Upload Profile Photo</span>
                            </>
                          )}
                        </button>

                        {adminProfile.avatar && (
                          <button
                            type="button"
                            onClick={() => setAdminProfile((prev) => ({ ...prev, avatar: "" }))}
                            className="px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-[#ECEEF2] text-[#475569] hover:text-red-600 font-semibold text-xs transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
                          >
                            <Trash2 size={13} className="text-red-500" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleSaveAdminProfile} className="space-y-6">
                    {/* Input Fields Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
                      <div>
                        <label className="text-[#334155] block mb-1.5 font-semibold flex items-center gap-1.5">
                          <User size={13} className="text-slate-500" /> Full Name
                        </label>
                        <input
                          type="text"
                          value={adminProfile.name}
                          onChange={(e) => setAdminProfile({ ...adminProfile, name: e.target.value })}
                          placeholder="Administrator Full Name"
                          className="w-full p-3.5 rounded-xl bg-slate-50 border border-[#ECEEF2] text-[#1E2024] outline-none focus:bg-white focus:border-slate-400 transition-all placeholder:text-[#94A3B8]"
                          required
                        />
                      </div>

                      <div>
                        <label className="text-[#334155] block mb-1.5 font-semibold flex items-center gap-1.5">
                          <Mail size={13} className="text-slate-500" /> Official Admin Email
                        </label>
                        <input
                          type="email"
                          value={adminProfile.email}
                          onChange={(e) => setAdminProfile({ ...adminProfile, email: e.target.value })}
                          placeholder="admin@titangym.com"
                          className="w-full p-3.5 rounded-xl bg-slate-50 border border-[#ECEEF2] text-[#1E2024] outline-none focus:bg-white focus:border-slate-400 transition-all placeholder:text-[#94A3B8]"
                          required
                        />
                      </div>

                      <div>
                        <label className="text-[#334155] block mb-1.5 font-semibold flex items-center gap-1.5">
                          <Phone size={13} className="text-slate-500" /> Phone / Contact Number
                        </label>
                        <input
                          type="tel"
                          value={adminProfile.phone}
                          onChange={(e) => setAdminProfile({ ...adminProfile, phone: e.target.value })}
                          placeholder="+91 98765 43210"
                          className="w-full p-3.5 rounded-xl bg-slate-50 border border-[#ECEEF2] text-[#1E2024] outline-none focus:bg-white focus:border-slate-400 transition-all placeholder:text-[#94A3B8]"
                        />
                      </div>

                      <div>
                        <label className="text-[#334155] block mb-1.5 font-semibold flex items-center gap-1.5">
                          <MapPin size={13} className="text-slate-500" /> Assigned Facility Location
                        </label>
                        <input
                          type="text"
                          value={adminProfile.location}
                          onChange={(e) => setAdminProfile({ ...adminProfile, location: e.target.value })}
                          placeholder="Titan Pulse HQ Arena"
                          className="w-full p-3.5 rounded-xl bg-slate-50 border border-[#ECEEF2] text-[#1E2024] outline-none focus:bg-white focus:border-slate-400 transition-all placeholder:text-[#94A3B8]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-[#334155] block mb-1.5 font-semibold flex items-center gap-1.5">
                          <Shield size={13} className="text-slate-500" /> System Authority & Role
                        </label>
                        <input
                          type="text"
                          value="Super Administrator (Full Root Access over Athletes, Coaches, Turnstiles & Payments)"
                          disabled
                          className="w-full p-3.5 rounded-xl bg-slate-100/70 border border-[#ECEEF2] text-[#64748B] outline-none cursor-not-allowed font-mono text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2">
                      <button
                        type="submit"
                        disabled={savingProfile}
                        className="px-6 py-3 rounded-xl bg-[#FF3278] hover:bg-[#E02467] text-white font-bold text-xs shadow-[0_2px_12px_rgba(255,50,120,0.35)] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {savingProfile ? (
                          <>
                            <RefreshCw size={14} className="animate-spin" />
                            <span>Saving Profile...</span>
                          </>
                        ) : (
                          <>
                            <Save size={14} />
                            <span>Save Profile Details</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>

                {/* CARD 2: CHANGE PASSWORD & CREDENTIAL SECURITY */}
                <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#ECEEF2] space-y-6 shadow-sm relative overflow-hidden">
                  <div className="flex items-center justify-between border-b border-[#ECEEF2] pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
                        <Lock size={18} />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-[#1E2024] tracking-tight">
                          Security & Password Management
                        </h3>
                        <p className="text-xs text-[#64748B]">
                          Update your administrator login password with secure bcrypt cryptographic hashing.
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-emerald-700 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 font-medium">
                      Bcrypt Hash: Active
                    </span>
                  </div>

                  <form onSubmit={handleChangeAdminPassword} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
                      {/* New Password */}
                      <div>
                        <label className="text-[#334155] block mb-1.5 font-semibold flex items-center justify-between">
                          <span>New Password</span>
                          {passwordForm.newPassword && (
                            <span className={`text-[10px] font-mono font-bold ${passwordForm.newPassword.length >= 8 ? "text-emerald-600" : passwordForm.newPassword.length >= 6 ? "text-amber-600" : "text-red-500"
                              }`}>
                              {passwordForm.newPassword.length >= 8 ? "Strong" : passwordForm.newPassword.length >= 6 ? "Good" : "Too Short"}
                            </span>
                          )}
                        </label>
                        <div className="relative">
                          <input
                            type={showNewPass ? "text" : "password"}
                            value={passwordForm.newPassword}
                            onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                            placeholder="Min 6 characters"
                            className="w-full p-3.5 pr-10 rounded-xl bg-slate-50 border border-[#ECEEF2] text-[#1E2024] outline-none focus:bg-white focus:border-slate-400 transition-all placeholder:text-[#94A3B8] font-mono"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPass(!showNewPass)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#1E2024] transition-colors cursor-pointer"
                          >
                            {showNewPass ? <Eye size={15} /> : <Lock size={15} />}
                          </button>
                        </div>
                      </div>

                      {/* Confirm Password */}
                      <div>
                        <label className="text-[#334155] block mb-1.5 font-semibold flex items-center justify-between">
                          <span>Confirm New Password</span>
                          {passwordForm.confirmPassword && (
                            <span className={`text-[10px] font-mono font-bold ${passwordForm.newPassword === passwordForm.confirmPassword ? "text-emerald-600" : "text-red-500"
                              }`}>
                              {passwordForm.newPassword === passwordForm.confirmPassword ? "✓ Match" : "✕ No Match"}
                            </span>
                          )}
                        </label>
                        <div className="relative">
                          <input
                            type={showConfirmPass ? "text" : "password"}
                            value={passwordForm.confirmPassword}
                            onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                            placeholder="Re-type new password"
                            className="w-full p-3.5 pr-10 rounded-xl bg-slate-50 border border-[#ECEEF2] text-[#1E2024] outline-none focus:bg-white focus:border-slate-400 transition-all placeholder:text-[#94A3B8] font-mono"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPass(!showConfirmPass)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#1E2024] transition-colors cursor-pointer"
                          >
                            {showConfirmPass ? <Eye size={15} /> : <Lock size={15} />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Security Info Pill */}
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-[#ECEEF2] flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#64748B]">
                      <div className="flex items-center gap-2">
                        <ShieldCheck size={15} className="text-emerald-600 shrink-0" />
                        <span>Password requirements: Minimum 6 characters (Uppercase, numbers & symbols recommended).</span>
                      </div>
                      <span className="font-mono text-slate-500">AES-256 Cloud Encrypted</span>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-2">
                      <button
                        type="submit"
                        disabled={changingPassword || !passwordForm.newPassword}
                        className="px-6 py-3 rounded-xl bg-[#FF3278] hover:bg-[#E02467] text-white font-bold text-xs shadow-[0_2px_12px_rgba(255,50,120,0.35)] transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {changingPassword ? (
                          <>
                            <RefreshCw size={14} className="animate-spin text-white" />
                            <span>Updating Password...</span>
                          </>
                        ) : (
                          <>
                            <Lock size={14} />
                            <span>Update Password</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>

                {/* CARD 3: SESSION SECURITY & SIGN OUT */}
                <div className="p-6 sm:p-7 rounded-2xl bg-white border border-[#ECEEF2] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                      <LogOut size={17} className="text-rose-500" />
                      Sign Out of Admin Console
                    </h3>
                    <p className="text-xs text-slate-500">
                      End your active administrator session on this device. You will be redirected to the sign-in portal.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 hover:text-rose-700 font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-2xs shrink-0"
                  >
                    <LogOut size={14} />
                    <span>Log Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* DYNAMIC ADD MODAL FOR ENTITIES */}
      {showAddModal && (
        <div className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#12161A] border border-white/10 rounded-3xl p-6 space-y-5 shadow-2xl relative">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-[#8A94A0] hover:text-white"
            >
              <X size={22} />
            </button>

            <div className="flex items-center gap-2">
              <Plus className="text-[#FF2E4C]" size={22} />
              <h3 className="text-xl font-black font-heading text-white uppercase">
                ADD NEW {modalType === "customer" ? "MEMBER / ATHLETE" : modalType.toUpperCase()}
              </h3>
            </div>

            <form
              onSubmit={handleCreateSubmit}
              className="space-y-4 text-xs font-mono"
            >
              <div>
                <label className="text-[#8A94A0] block mb-1">Full Name</label>
                <input
                  type="text"
                  placeholder="Enter Name"
                  value={formInputs.name}
                  onChange={(e) =>
                    setFormInputs({ ...formInputs, name: e.target.value })
                  }
                  className="w-full p-3 rounded-xl bg-[#090C0E] border border-white/10 text-white outline-none focus:border-[#FF2E4C]"
                  required
                />
              </div>

              <div>
                <label className="text-[#8A94A0] block mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="Enter Email"
                  value={formInputs.email}
                  onChange={(e) =>
                    setFormInputs({ ...formInputs, email: e.target.value })
                  }
                  className="w-full p-3 rounded-xl bg-[#090C0E] border border-white/10 text-white outline-none focus:border-[#FF2E4C]"
                  required
                />
              </div>

              <div>
                <label className="text-[#8A94A0] block mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+91 Phone"
                  value={formInputs.phone}
                  onChange={(e) =>
                    setFormInputs({ ...formInputs, phone: e.target.value })
                  }
                  className="w-full p-3 rounded-xl bg-[#090C0E] border border-white/10 text-white outline-none focus:border-[#FF2E4C]"
                />
              </div>

              {modalType === "customer" && (
                <div>
                  <label className="text-[#8A94A0] block mb-1">
                    Membership Tier / Plan
                  </label>
                  <select
                    value={formInputs.plan}
                    onChange={(e) =>
                      setFormInputs({ ...formInputs, plan: e.target.value })
                    }
                    className="w-full p-3 rounded-xl bg-[#090C0E] border border-white/10 text-white outline-none focus:border-[#FF2E4C]"
                  >
                    <option value="Titan Elite All-Access">Titan Elite All-Access (₹2,499/mo)</option>
                    <option value="Pro Gym Pass">Pro Gym Pass (₹1,999/mo)</option>
                    <option value="Standard Fitness Pass">Standard Fitness Pass (₹1,499/mo)</option>
                    <option value="Day Pass">Day Pass (₹299)</option>
                  </select>
                </div>
              )}

              {modalType === "user" && (
                <div>
                  <label className="text-[#8A94A0] block mb-1">
                    System Role
                  </label>
                  <select
                    value={formInputs.role}
                    onChange={(e) =>
                      setFormInputs({ ...formInputs, role: e.target.value })
                    }
                    className="w-full p-3 rounded-xl bg-[#090C0E] border border-white/10 text-white outline-none focus:border-[#FF2E4C]"
                  >
                    <option value="admin">Admin</option>
                    <option value="trainer">Trainer</option>
                    <option value="receptionist">Receptionist</option>
                    <option value="member">Member</option>
                  </select>
                </div>
              )}

              {modalType === "trainer" && (
                <div>
                  <label className="text-[#8A94A0] block mb-1">
                    Specialization
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Bodybuilding & HIIT"
                    value={formInputs.goal}
                    onChange={(e) =>
                      setFormInputs({ ...formInputs, goal: e.target.value })
                    }
                    className="w-full p-3 rounded-xl bg-[#090C0E] border border-white/10 text-white outline-none focus:border-[#FF2E4C]"
                  />
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF2E4C] to-[#FF526B] text-white font-extrabold text-xs uppercase tracking-wider shadow-lg"
              >
                Create & Save Entity
              </button>
            </form>
          </div>
        </div>
      )}



      {/* STAFF FULL DETAILS CARD MODAL (MATCHING IMAGE 2 DESIGN) */}
      {selectedStaffModal && (
        <div
          className="fixed inset-0 z-[170] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setSelectedStaffModal(null)}
        >
          <div
            className="staff-detail-dark-card animate-scaleUp"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Header Row: Avatar, Role Badge, Status, Actions Pill */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                {/* Large square avatar with rounded corners */}
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center font-extrabold text-2xl shadow-lg ${selectedStaffModal.staffType === "trainer"
                      ? "bg-[#FF3278] text-white"
                      : "bg-[#F59E0B] text-black"
                    }`}
                >
                  {selectedStaffModal.name ? selectedStaffModal.name.charAt(0).toUpperCase() : "S"}
                </div>
                <div>
                  {/* Role Badge */}
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-[#2D1B06] text-[#F59E0B] border border-[#F59E0B]/30 shadow-inner">
                    {selectedStaffModal.staffType === "trainer" ? "🏋️ MASTER COACH" : "👨‍💼 FRONT DESK"}
                  </div>
                  {/* Status Indicator */}
                  <div className="flex items-center gap-1.5 text-xs text-[#10B981] font-semibold mt-1 font-mono">
                    <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"></span>
                    <span>Offline</span>
                  </div>
                </div>
              </div>

              {/* Action Icons inside White Pill Box (Mail, Edit, Delete, Close) */}
              <div className="flex items-center gap-2.5 bg-white px-3.5 py-1.5 rounded-2xl shadow-sm">
                <button
                  onClick={() => handleResendCredentials(selectedStaffModal)}
                  title={`Email Login Credentials to ${selectedStaffModal.email}`}
                  className="text-purple-600 hover:scale-110 transition-transform cursor-pointer p-0.5"
                >
                  <Mail size={16} />
                </button>
                <button
                  onClick={() => {
                    const st = selectedStaffModal;
                    setSelectedStaffModal(null);
                    handleOpenEditStaff(st, st.staffType);
                  }}
                  title={`Edit ${selectedStaffModal.name}`}
                  className="text-blue-500 hover:scale-110 transition-transform cursor-pointer p-0.5"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={() => {
                    const st = selectedStaffModal;
                    setSelectedStaffModal(null);
                    handleOpenDeleteStaff(st, st.staffType);
                  }}
                  title={`Delete ${selectedStaffModal.name}`}
                  className="text-red-500 hover:scale-110 transition-transform cursor-pointer p-0.5"
                >
                  <Trash2 size={16} />
                </button>
                <button
                  onClick={() => setSelectedStaffModal(null)}
                  title="Close Details"
                  className="text-slate-400 hover:text-slate-700 hover:scale-110 transition-transform cursor-pointer p-0.5 ml-0.5"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Staff Name, Subtitle, Contact Information */}
            <div className="mt-4">
              <h2 className="sd-name">{selectedStaffModal.name}</h2>
              <p
                className={`sd-title ${selectedStaffModal.staffType === "trainer" ? "pink" : "amber"
                  }`}
              >
                {selectedStaffModal.spec ||
                  selectedStaffModal.terminal ||
                  (selectedStaffModal.staffType === "trainer"
                    ? "Master Fitness Coach & Conditioning"
                    : "Front Desk Concierge Alpha")}
              </p>
              <p className="sd-contact">{selectedStaffModal.email}</p>
              {selectedStaffModal.phone && selectedStaffModal.phone !== "N/A" && (
                <p className="sd-contact flex items-center gap-1.5">
                  <Phone size={12} className="text-[#FF3278]" />
                  {selectedStaffModal.phone}
                </p>
              )}
            </div>

            {/* Inner White Box with Shift & Terminal Details */}
            <div className="staff-detail-white-box">
              <div className="sd-row">
                <span className="sd-row-label">Shift Window:</span>
                <span className="sd-row-val">
                  {selectedStaffModal.shift || "General (09:00 AM – 06:00 PM)"}
                </span>
              </div>
              <div className="sd-row">
                <span className="sd-row-label">
                  {selectedStaffModal.staffType === "trainer" ? "Assigned Arena:" : "Desk Terminal:"}
                </span>
                <span className="sd-row-val">
                  {selectedStaffModal.room ||
                    selectedStaffModal.terminal ||
                    (selectedStaffModal.staffType === "trainer"
                      ? "Main Strength Arena"
                      : "Front Desk Concierge Alpha")}
                </span>
              </div>
              {selectedStaffModal.staffType === "trainer" && (
                <div className="sd-row">
                  <span className="sd-row-label">Assigned Athletes:</span>
                  <span className="sd-row-val text-emerald-600 font-bold">
                    {selectedStaffModal.clients || 0} Active Athletes
                  </span>
                </div>
              )}
              <div className="sd-row">
                <span className="sd-row-label">Working Days:</span>
                <span className="sd-row-val">
                  {Array.isArray(selectedStaffModal.days)
                    ? selectedStaffModal.days.join(", ")
                    : "Mon, Tue, Wed, Thu, Fri, Sat"}
                </span>
              </div>
            </div>

            {/* Bottom Button */}
            {selectedStaffModal.staffType === "trainer" ? (
              <button
                onClick={() => {
                  const s = selectedStaffModal;
                  setSelectedStaffModal(null);
                  setSelectedCoach(s);
                  setCoachShiftForm({
                    shift: s.shift || "06:00 AM - 02:00 PM",
                    days: s.days || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
                    maxCapacity: 12,
                    breakTime: "11:00 AM - 11:30 AM",
                    room: s.room || "Main Strength & Conditioning Arena",
                  });

                  const realAssigned = customersList
                    .filter(
                      (c) =>
                        (c.assignedTrainer === s.userId ||
                          c.assignedTrainer === s.id ||
                          c.assignedTrainerName?.toLowerCase() === s.name.toLowerCase()) &&
                        c.plan &&
                        c.plan !== "No Active Plan" &&
                        c.status !== "No Membership"
                    )
                    .map((c) => ({
                      id: c.id,
                      userId: c.userId,
                      name: c.name,
                      email: c.email,
                      phone: c.phone,
                      program: c.plan,
                      goal: "Athletic Hypertrophy & Conditioning",
                      slot: `${s.shift ? s.shift.split("(")[0] : "07:00 AM - 08:00 AM"} (Mon-Sat)`,
                      status: "Active",
                      progress: "25%",
                    }));

                  setCoachClients({
                    active: realAssigned,
                    past: [],
                  });

                  setActiveTab("coach-schedule");
                }}
                className="staff-detail-bottom-btn"
              >
                <Calendar size={16} className="text-[#FF3278]" />
                View Schedule & Assigned Athletes
              </button>
            ) : (
              <button
                onClick={() => {
                  const r = selectedStaffModal;
                  setSelectedStaffModal(null);
                  setSelectedReceptionist(r);
                  setReceptionistShiftForm({
                    shift: r.shift || "General (09:00 AM – 06:00 PM)",
                    terminal: r.terminal || r.room || "Front Desk Concierge Alpha",
                    days: r.days || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
                    breakTime: "01:00 PM - 02:00 PM",
                  });
                  setReceptionistDutyTab("logs");
                  setActiveTab("receptionist-schedule");
                }}
                className="staff-detail-bottom-btn"
              >
                <Clock size={16} className="text-[#F59E0B]" />
                Open Receptionist Desk Section
              </button>
            )}
          </div>
        </div>
      )}

      {/* EDIT STAFF MODAL (TRAINER & RECEPTIONIST) */}
      {showEditStaffModal && editingStaff && (
        <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#141419] border border-[#202028] rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl animate-scaleUp relative">
            <button
              onClick={() => {
                setShowEditStaffModal(false);
                setEditingStaff(null);
              }}
              className="absolute top-5 right-5 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${(editingStaff.role || "").toUpperCase().includes("TRAIN") || editingStaff.spec
                    ? "bg-[#FF2E4C]/20 text-[#FF2E4C] border border-[#FF2E4C]/30"
                    : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                  }`}
              >
                <Edit size={18} />
              </div>
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-tight">
                  Edit{" "}
                  {(editingStaff.role || "").toUpperCase().includes("TRAIN") || editingStaff.spec
                    ? "Trainer & Coach"
                    : "Receptionist / Front Desk"}
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  {editingStaff.id} • Database ID:{" "}
                  {editingStaff.userId || editingStaff.id}
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveStaffChanges} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editingStaff.name}
                  onChange={(e) =>
                    setEditingStaff({ ...editingStaff, name: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={editingStaff.email}
                    onChange={(e) =>
                      setEditingStaff({
                        ...editingStaff,
                        email: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    value={editingStaff.phone}
                    onChange={(e) =>
                      setEditingStaff({
                        ...editingStaff,
                        phone: e.target.value,
                      })
                    }
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                  />
                </div>
              </div>

              {((editingStaff.role || "").toUpperCase().includes("TRAIN") || editingStaff.spec) && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">
                    Specialization & Title
                  </label>
                  <input
                    type="text"
                    value={editingStaff.spec || ""}
                    onChange={(e) =>
                      setEditingStaff({ ...editingStaff, spec: e.target.value })
                    }
                    placeholder="e.g. Master Strength & Conditioning Coach"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">
                    Shift Timings
                  </label>
                  <select
                    value={editingStaff.shift}
                    onChange={(e) =>
                      setEditingStaff({
                        ...editingStaff,
                        shift: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                  >
                    <option value="06:00 AM - 02:00 PM">
                      Morning (06:00 AM - 02:00 PM)
                    </option>
                    <option value="02:00 PM - 10:00 PM">
                      Evening (02:00 PM - 10:00 PM)
                    </option>
                    <option value="10:00 PM - 06:00 AM">
                      Night (10:00 PM - 06:00 AM)
                    </option>
                    <option value="09:00 AM - 06:00 PM">
                      General (09:00 AM - 06:00 PM)
                    </option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">
                    Duty / Account Status
                  </label>
                  <select
                    value={editingStaff.status}
                    onChange={(e) =>
                      setEditingStaff({
                        ...editingStaff,
                        status: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                  >
                    {((editingStaff.role || "").toUpperCase().includes("TRAIN") || editingStaff.spec) ? (
                      <>
                        <option value="On Duty">On Duty</option>
                        <option value="Off Duty">Off Duty</option>
                        <option value="On Leave">On Leave</option>
                      </>
                    ) : (
                      <>
                        <option value="Online">Online</option>
                        <option value="Offline">Offline</option>
                        <option value="On Break">On Break</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditStaffModal(false);
                    setEditingStaff(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2.5 rounded-xl text-white text-xs font-bold shadow-lg cursor-pointer transition-all ${((editingStaff.role || "").toUpperCase().includes("TRAIN") || editingStaff.spec)
                      ? "bg-[#FF2E4C] hover:brightness-110"
                      : "bg-amber-500 hover:bg-amber-600 text-black"
                    }`}
                >
                  Save Profile Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE STAFF CONFIRMATION MODAL */}
      {showDeleteConfirmModal && staffToDelete && (
        <div className="fixed inset-0 z-[160] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#141419] border border-red-500/30 rounded-3xl p-6 sm:p-7 space-y-5 shadow-[0_0_50px_rgba(255,46,76,0.25)] animate-scaleUp">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-red-500/20 border border-red-500/40 text-red-500 flex items-center justify-center shrink-0">
                <Trash2 size={24} />
              </div>
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-tight">
                  Remove{" "}
                  {((staffToDelete.role || "").toUpperCase().includes("TRAIN") || staffToDelete.spec) ? "Coach" : "Receptionist"}
                </h3>
                <p className="text-xs text-red-400 font-medium">
                  Permanent database deletion
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-[#090C0E] p-4 rounded-2xl border border-white/5">
              Are you sure you want to permanently delete{" "}
              <strong className="text-white font-bold">
                {staffToDelete.name}
              </strong>{" "}
              ({staffToDelete.id}) from the database? This action cannot be
              undone and will revoke all system credentials immediately.
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirmModal(false);
                  setStaffToDelete(null);
                }}
                className="px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteStaff}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg shadow-red-600/40 cursor-pointer transition-all flex items-center gap-2"
              >
                <Trash2 size={14} /> Confirm & Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. EDIT CUSTOMER PROFILE MODAL */}
      {showEditCustomerModal && selectedCustomer && (
        <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-[#141419] border border-[#202028] rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl animate-scaleUp relative max-h-[90vh] overflow-y-auto no-scrollbar">
            <button
              onClick={() => setShowEditCustomerModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="w-10 h-10 rounded-xl bg-[#FF2E4C]/20 border border-[#FF2E4C]/30 text-[#FF2E4C] flex items-center justify-center font-bold">
                <Edit size={18} />
              </div>
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-tight">
                  Edit Customer Profile
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  {selectedCustomer.id} • Database ID: {selectedCustomer.userId || selectedCustomer.id}
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveCustomerProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Full Name</label>
                  <input
                    type="text"
                    value={editCustomerForm.name}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Email Address</label>
                  <input
                    type="email"
                    value={editCustomerForm.email}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Phone Number</label>
                  <input
                    type="tel"
                    value={editCustomerForm.phone}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Gender</label>
                  <select
                    value={editCustomerForm.gender}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, gender: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-Binary">Non-Binary</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Date of Birth</label>
                  <input
                    type="date"
                    value={editCustomerForm.dob}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, dob: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Height</label>
                  <input
                    type="text"
                    value={editCustomerForm.height}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, height: e.target.value })}
                    placeholder="178 cm"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Weight</label>
                  <input
                    type="text"
                    value={editCustomerForm.weight}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, weight: e.target.value })}
                    placeholder="76 kg"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Body Fat %</label>
                  <input
                    type="text"
                    value={editCustomerForm.bodyFat}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, bodyFat: e.target.value })}
                    placeholder="14.2%"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Blood Group</label>
                  <select
                    value={editCustomerForm.bloodGroup}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, bloodGroup: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                  >
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Street Address</label>
                <input
                  type="text"
                  value={editCustomerForm.street}
                  onChange={(e) => setEditCustomerForm({ ...editCustomerForm, street: e.target.value })}
                  placeholder="Flat 402, Titan Heights, Road No. 36"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">City</label>
                  <input
                    type="text"
                    value={editCustomerForm.city}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, city: e.target.value })}
                    placeholder="Hyderabad"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">State</label>
                  <input
                    type="text"
                    value={editCustomerForm.state}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, state: e.target.value })}
                    placeholder="Telangana"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Account Status</label>
                  <select
                    value={editCustomerForm.status}
                    onChange={(e) => setEditCustomerForm({ ...editCustomerForm, status: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                  >
                    <option value="Active">Active</option>
                    <option value="Due Soon">Due Soon</option>
                    <option value="Expired">Expired</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowEditCustomerModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#FF2E4C] hover:brightness-110 text-white text-xs font-bold shadow-lg cursor-pointer transition-all flex items-center gap-1.5"
                >
                  <CheckCircle2 size={14} /> Save Profile Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. CHANGE MEMBERSHIP PLAN MODAL */}
      {showCustomerPlanModal && selectedCustomer && (
        <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#141419] border border-[#202028] rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl animate-scaleUp relative">
            <button
              onClick={() => setShowCustomerPlanModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="w-10 h-10 rounded-xl bg-[#FF2E4C]/20 border border-[#FF2E4C]/30 text-[#FF2E4C] flex items-center justify-center font-bold">
                <ShieldCheck size={18} />
              </div>
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-tight">
                  Update Membership Plan
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  Member: {selectedCustomer.name} ({selectedCustomer.id})
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveCustomerMembership} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Membership Tier</label>
                <select
                  value={customerPlanForm.plan}
                  onChange={(e) => {
                    const newPlanName = e.target.value;
                    const matchedPlan =
                      plansList.find(
                        (p) =>
                          p.name?.toLowerCase() === newPlanName.toLowerCase() ||
                          p.id?.toLowerCase() === newPlanName.toLowerCase()
                      ) || plansList[0];

                    let calculatedAmount = matchedPlan?.price || 2499;
                    if (customerPlanForm.duration === "Quarterly") {
                      calculatedAmount =
                        matchedPlan?.quarterlyPrice ||
                        (matchedPlan?.price ? matchedPlan.price * 3 - 500 : 6999);
                    } else if (customerPlanForm.duration === "Annual") {
                      calculatedAmount =
                        matchedPlan?.annualPrice ||
                        (matchedPlan?.price ? matchedPlan.price * 10 : 24999);
                    }

                    setCustomerPlanForm({
                      ...customerPlanForm,
                      plan: newPlanName,
                      amount: calculatedAmount,
                    });
                  }}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                >
                  {plansList.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name} (₹{Number(p.price || 0).toLocaleString("en-IN")}/mo | ₹{Number(p.annualPrice || (p.price * 10)).toLocaleString("en-IN")}/yr)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Billing Cycle</label>
                  <select
                    value={customerPlanForm.duration}
                    onChange={(e) => {
                      const newDuration = e.target.value;
                      const matchedPlan =
                        plansList.find(
                          (p) =>
                            p.name?.toLowerCase() === customerPlanForm.plan?.toLowerCase() ||
                            p.id?.toLowerCase() === customerPlanForm.plan?.toLowerCase()
                        ) || plansList[0];

                      let calculatedAmount = matchedPlan?.price || 2499;
                      if (newDuration === "Quarterly") {
                        calculatedAmount =
                          matchedPlan?.quarterlyPrice ||
                          (matchedPlan?.price ? matchedPlan.price * 3 - 500 : 6999);
                      } else if (newDuration === "Annual") {
                        calculatedAmount =
                          matchedPlan?.annualPrice ||
                          (matchedPlan?.price ? matchedPlan.price * 10 : 24999);
                      }

                      setCustomerPlanForm({
                        ...customerPlanForm,
                        duration: newDuration,
                        amount: calculatedAmount,
                      });
                    }}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                  >
                    <option value="Monthly">Monthly Cycle</option>
                    <option value="Quarterly">Quarterly Cycle (3 Months)</option>
                    <option value="Annual">Annual Cycle (12 Months)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Amount Charged (₹)</label>
                  <input
                    type="number"
                    value={customerPlanForm.amount}
                    onChange={(e) => setCustomerPlanForm({ ...customerPlanForm, amount: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Payment Method</label>
                <select
                  value={customerPlanForm.paymentMethod}
                  onChange={(e) => setCustomerPlanForm({ ...customerPlanForm, paymentMethod: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                >
                  <option value="Card (Online)">Card (Online / Razorpay)</option>
                  <option value="UPI / Instant Transfer">UPI / Instant Transfer (GPay / PhonePe)</option>
                  <option value="Cash at Reception">Cash at Reception POS</option>
                  <option value="Bank Wire">Bank Wire Transfer</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowCustomerPlanModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#FF2E4C] hover:brightness-110 text-white text-xs font-bold shadow-lg cursor-pointer transition-all flex items-center gap-1.5"
                >
                  <ShieldCheck size={14} /> Activate New Membership Tier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. ASSIGN MASTER COACH MODAL */}
      {showCustomerAssignTrainerModal && selectedCustomer && (
        <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#141419] border border-purple-800/40 rounded-3xl p-6 sm:p-7 space-y-5 shadow-[0_0_40px_rgba(168,85,247,0.2)] animate-scaleUp relative">
            <button
              onClick={() => setShowCustomerAssignTrainerModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="w-10 h-10 rounded-xl bg-purple-950 border border-purple-700/60 text-purple-300 flex items-center justify-center font-bold">
                <Dumbbell size={18} />
              </div>
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-tight">
                  Assign Master Coach
                </h3>
                <p className="text-xs text-purple-400 font-mono">
                  Member: {selectedCustomer.name}
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveCustomerTrainer} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Select Master Coach</label>
                <select
                  value={customerAssignTrainerForm.trainerName}
                  onChange={(e) => {
                    const selectedName = e.target.value;
                    const matched = trainersList.find((t) => t.name === selectedName);
                    setCustomerAssignTrainerForm({
                      trainerName: selectedName,
                      trainerId: matched ? matched.userId || matched.id : "",
                    });
                  }}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-purple-800/40 text-white text-xs outline-none focus:border-purple-500"
                >
                  <option value="">-- Choose Coach from Roster --</option>
                  {trainersList.map((t) => (
                    <option key={t.id || t.userId} value={t.name}>
                      {t.name} ({t.spec || "Master Coach"}) • {t.shift || "Active Shift"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#090C0E] border border-white/5 space-y-1">
                <span className="text-[11px] text-slate-400 block">
                  Assigning a coach grants them direct access to review telemetry, update workout splits, and log performance audits for {selectedCustomer.name}.
                </span>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowCustomerAssignTrainerModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!customerAssignTrainerForm.trainerName}
                  className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-lg shadow-purple-600/30 cursor-pointer transition-all flex items-center gap-1.5"
                >
                  <CheckCheck size={14} /> Assign Coach
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. EDIT COACHING PROTOCOLS & DIET MODAL */}
      {showEditCoachingModal && selectedCustomer && (
        <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-3xl bg-[#141419] border border-[#202028] rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl animate-scaleUp relative max-h-[90vh] overflow-y-auto no-scrollbar">
            <button
              onClick={() => setShowEditCoachingModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="w-10 h-10 rounded-xl bg-[#FF2E4C]/20 border border-[#FF2E4C]/30 text-[#FF2E4C] flex items-center justify-center font-bold">
                <Flame size={18} />
              </div>
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-tight">
                  Update Workout & Nutrition Matrix
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  Member: {selectedCustomer.name} ({selectedCustomer.id})
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveCustomerCoaching} className="space-y-5">
              {/* Section 1: Workout Split */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 text-[#FF2E4C]">
                  <Flame size={14} /> 1. Resistance & Training Split
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Training Split</label>
                    <input
                      type="text"
                      value={coachingEditForm.split}
                      onChange={(e) => setCoachingEditForm({ ...coachingEditForm, split: e.target.value })}
                      placeholder="e.g. Push-Pull-Legs (Hypertrophy)"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Weekly Frequency</label>
                    <input
                      type="text"
                      value={coachingEditForm.frequency}
                      onChange={(e) => setCoachingEditForm({ ...coachingEditForm, frequency: e.target.value })}
                      placeholder="e.g. 5 Days / Week"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Target Intensity</label>
                    <input
                      type="text"
                      value={coachingEditForm.intensity}
                      onChange={(e) => setCoachingEditForm({ ...coachingEditForm, intensity: e.target.value })}
                      placeholder="e.g. High Intensity RPE 8-9"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Cardio Protocol</label>
                    <input
                      type="text"
                      value={coachingEditForm.cardioProtocol}
                      onChange={(e) => setCoachingEditForm({ ...coachingEditForm, cardioProtocol: e.target.value })}
                      placeholder="e.g. 20 Mins Incline Treadmill Post-Lift"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Workout Coaching Notes</label>
                  <textarea
                    rows="2"
                    value={coachingEditForm.customNotes}
                    onChange={(e) => setCoachingEditForm({ ...coachingEditForm, customNotes: e.target.value })}
                    placeholder="Focus on explosive concentric cadence and 3s eccentric squats."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C] resize-none"
                  />
                </div>
              </div>

              {/* Section 2: Nutrition & Macros */}
              <div className="space-y-3 pt-3 border-t border-white/10">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 text-emerald-400">
                  <Zap size={14} /> 2. Nutrition, Macros & Hydration
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Daily Calories</label>
                    <input
                      type="text"
                      value={coachingEditForm.dailyCalories}
                      onChange={(e) => setCoachingEditForm({ ...coachingEditForm, dailyCalories: e.target.value })}
                      placeholder="2,800 kcal"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Protein Target</label>
                    <input
                      type="text"
                      value={coachingEditForm.protein}
                      onChange={(e) => setCoachingEditForm({ ...coachingEditForm, protein: e.target.value })}
                      placeholder="180g"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Carbs Target</label>
                    <input
                      type="text"
                      value={coachingEditForm.carbs}
                      onChange={(e) => setCoachingEditForm({ ...coachingEditForm, carbs: e.target.value })}
                      placeholder="320g"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Fats Target</label>
                    <input
                      type="text"
                      value={coachingEditForm.fats}
                      onChange={(e) => setCoachingEditForm({ ...coachingEditForm, fats: e.target.value })}
                      placeholder="65g"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Hydration Daily</label>
                    <input
                      type="text"
                      value={coachingEditForm.waterIntake}
                      onChange={(e) => setCoachingEditForm({ ...coachingEditForm, waterIntake: e.target.value })}
                      placeholder="4.0 Liters Daily"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Supplements Stack (comma-separated)</label>
                    <input
                      type="text"
                      value={coachingEditForm.supplements}
                      onChange={(e) => setCoachingEditForm({ ...coachingEditForm, supplements: e.target.value })}
                      placeholder="Hydrolyzed Whey, Creatine 5g, BCAA, Omega 3"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Meal Structure Protocol</label>
                  <input
                    type="text"
                    value={coachingEditForm.mealProtocol}
                    onChange={(e) => setCoachingEditForm({ ...coachingEditForm, mealProtocol: e.target.value })}
                    placeholder="4 Meals + 1 Pre-Workout Meal + 1 Post-Workout Whey Shake"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Section 3: Strength PRs & Goals */}
              <div className="space-y-3 pt-3 border-t border-white/10">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 text-amber-400">
                  <Award size={14} /> 3. Core PR Records & Target Goal
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Bench Press PR</label>
                    <input
                      type="text"
                      value={coachingEditForm.benchPressPR}
                      onChange={(e) => setCoachingEditForm({ ...coachingEditForm, benchPressPR: e.target.value })}
                      placeholder="110 kg"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Squat PR</label>
                    <input
                      type="text"
                      value={coachingEditForm.squatPR}
                      onChange={(e) => setCoachingEditForm({ ...coachingEditForm, squatPR: e.target.value })}
                      placeholder="150 kg"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Deadlift PR</label>
                    <input
                      type="text"
                      value={coachingEditForm.deadliftPR}
                      onChange={(e) => setCoachingEditForm({ ...coachingEditForm, deadliftPR: e.target.value })}
                      placeholder="190 kg"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300">Target Body Weight</label>
                    <input
                      type="text"
                      value={coachingEditForm.targetWeight}
                      onChange={(e) => setCoachingEditForm({ ...coachingEditForm, targetWeight: e.target.value })}
                      placeholder="80 kg Lean Mass"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Add New Audit / Coach Note */}
              <div className="space-y-1.5 pt-3 border-t border-white/10">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Activity size={13} className="text-purple-400" /> Add New Performance Audit Note to Log
                </label>
                <textarea
                  rows="2"
                  value={coachingEditForm.trainerNote}
                  onChange={(e) => setCoachingEditForm({ ...coachingEditForm, trainerNote: e.target.value })}
                  placeholder="e.g. Excellent form progression on compound squats. Recommended moving working sets up by 5kg."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C] resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowEditCoachingModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#FF2E4C] hover:brightness-110 text-white text-xs font-bold shadow-lg cursor-pointer transition-all flex items-center gap-1.5"
                >
                  <CheckCheck size={14} /> Save Coaching Protocols
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. DELETE CUSTOMER CONFIRMATION MODAL */}
      {showCustomerDeleteModal && selectedCustomer && (
        <div className="fixed inset-0 z-[160] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#141419] border border-red-500/30 rounded-3xl p-6 sm:p-7 space-y-5 shadow-[0_0_50px_rgba(255,46,76,0.25)] animate-scaleUp">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-red-500/20 border border-red-500/40 text-red-500 flex items-center justify-center shrink-0">
                <Trash2 size={24} />
              </div>
              <div>
                <h3 className="text-lg font-black text-white uppercase tracking-tight">
                  Remove Customer
                </h3>
                <p className="text-xs text-red-400 font-medium">
                  Permanent member profile deletion
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-[#090C0E] p-4 rounded-2xl border border-white/5">
              Are you sure you want to permanently delete{" "}
              <strong className="text-white font-bold">{selectedCustomer.name}</strong>{" "}
              ({selectedCustomer.id}) from the database? This action will remove all bio telemetry, active membership credentials, and coaching history.
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowCustomerDeleteModal(false)}
                className="px-4 py-2.5 rounded-xl bg-[#090C0E] border border-white/10 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteCustomer}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg shadow-red-600/40 cursor-pointer transition-all flex items-center gap-2"
              >
                <Trash2 size={14} /> Confirm & Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MANUAL ATTENDANCE & SHIFT PUNCH MODAL */}
      {showManualAttendanceModal && (
        <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#101217] border border-white/10 rounded-2xl p-6 sm:p-7 space-y-5 shadow-2xl animate-scaleUp relative">
            <button
              onClick={() => setShowManualAttendanceModal(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="w-10 h-10 rounded-xl bg-[#FF2E4C]/10 border border-[#FF2E4C]/20 text-[#FF2E4C] flex items-center justify-center font-bold">
                <CalendarCheck size={18} />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white tracking-tight">
                  Manual Turnstile & Shift Punch
                </h3>
                <p className="text-xs text-slate-400 font-normal">
                  Log entry or exit for Athletes, Trainers, or Front Desk staff
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveManualAttendance} className="space-y-4">
              {/* Category selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">
                  Category / Role
                </label>
                <div className="grid grid-cols-3 gap-2 bg-[#0a0c10] p-1 rounded-xl border border-white/5">
                  {[
                    { id: "customer", label: "Athlete", icon: Users },
                    { id: "trainer", label: "Coach", icon: Dumbbell },
                    { id: "receptionist", label: "Reception", icon: UserCheck },
                  ].map((cat) => {
                    const Icon = cat.icon;
                    return (
                      <button
                        type="button"
                        key={cat.id}
                        onClick={() =>
                          setManualAttendanceForm({
                            ...manualAttendanceForm,
                            category: cat.id,
                            name: "",
                            userId: "",
                          })
                        }
                        className={`py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${manualAttendanceForm.category === cat.id
                            ? "bg-[#FF2E4C] text-white shadow-md font-semibold"
                            : "text-slate-400 hover:text-white hover:bg-white/5"
                          }`}
                      >
                        <Icon size={13} />
                        <span>{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Select Member / Staff */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">
                  Select {manualAttendanceForm.category === "customer" ? "Athlete / Member" : manualAttendanceForm.category === "trainer" ? "Trainer Coach" : "Receptionist Staff"}
                </label>
                <select
                  value={manualAttendanceForm.name}
                  onChange={(e) => {
                    const selectedName = e.target.value;
                    let foundId = "";
                    if (manualAttendanceForm.category === "customer") {
                      const found = customersList.find((c) => c.name === selectedName);
                      foundId = found ? found.id || found.userId : `TP-CUST-${Date.now().toString().slice(-3)}`;
                    } else if (manualAttendanceForm.category === "trainer") {
                      const found = trainersList.find((t) => t.name === selectedName);
                      foundId = found ? found.id || found.userId : `TRN-${Date.now().toString().slice(-3)}`;
                    } else {
                      const found = receptionistsList.find((r) => r.name === selectedName);
                      foundId = found ? found.id || found.userId : `REC-${Date.now().toString().slice(-3)}`;
                    }

                    setManualAttendanceForm({
                      ...manualAttendanceForm,
                      name: selectedName,
                      userId: foundId,
                    });
                  }}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#0a0c10] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C] cursor-pointer"
                  required
                >
                  <option value="">-- Choose Name from Database --</option>
                  {manualAttendanceForm.category === "customer" && (
                    customersList.length === 0 ? (
                      <option disabled value="">No customers found in database</option>
                    ) : (
                      customersList.map((c) => (
                        <option key={c.id || c.userId} value={c.name}>
                          {c.name} ({c.id}) • {c.plan}
                        </option>
                      ))
                    )
                  )}
                  {manualAttendanceForm.category === "trainer" && (
                    trainersList.length === 0 ? (
                      <option disabled value="">No trainers found in database</option>
                    ) : (
                      trainersList.map((t) => (
                        <option key={t.id || t.userId} value={t.name}>
                          {t.name} ({t.spec || "Coach"}) • {t.shift}
                        </option>
                      ))
                    )
                  )}
                  {manualAttendanceForm.category === "receptionist" && (
                    receptionistsList.length === 0 ? (
                      <option disabled value="">No receptionists found in database</option>
                    ) : (
                      receptionistsList.map((r) => (
                        <option key={r.id || r.userId} value={r.name}>
                          {r.name} ({r.desk || "Front Desk"}) • {r.shift}
                        </option>
                      ))
                    )
                  )}
                </select>
              </div>

              {/* Gate / Desk and Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    {manualAttendanceForm.category === "receptionist" ? "Desk Station" : "Gate / Zone"}
                  </label>
                  <select
                    value={
                      manualAttendanceForm.category === "receptionist"
                        ? manualAttendanceForm.desk
                        : manualAttendanceForm.gate
                    }
                    onChange={(e) =>
                      setManualAttendanceForm({
                        ...manualAttendanceForm,
                        gate: e.target.value,
                        desk: e.target.value,
                        zone: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-[#0a0c10] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C] cursor-pointer"
                  >
                    {manualAttendanceForm.category === "customer" ? (
                      <>
                        <option value="Turnstile Gate Alpha-1">Turnstile Gate Alpha-1</option>
                        <option value="Turnstile Gate Bravo-2">Turnstile Gate Bravo-2</option>
                        <option value="VIP Express Portal">VIP Express Portal</option>
                        <option value="Biometric Scanner Main">Biometric Scanner Main</option>
                      </>
                    ) : manualAttendanceForm.category === "trainer" ? (
                      <>
                        <option value="Main Olympic Floor">Main Olympic Floor</option>
                        <option value="Calisthenics Arena">Calisthenics Arena</option>
                        <option value="Sprint & HIIT Studio">Sprint & HIIT Studio</option>
                        <option value="Recovery Lounge">Recovery Lounge</option>
                      </>
                    ) : (
                      <>
                        <option value="Front Desk Concierge Alpha">Front Desk Concierge Alpha</option>
                        <option value="VIP Concierge & Gate Portal">VIP Concierge & Gate Portal</option>
                        <option value="Front Desk Concierge Bravo">Front Desk Concierge Bravo</option>
                        <option value="Night Access & Security Hub">Night Access & Security Hub</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Status</label>
                  <select
                    value={manualAttendanceForm.status}
                    onChange={(e) =>
                      setManualAttendanceForm({
                        ...manualAttendanceForm,
                        status: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-[#0a0c10] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C] cursor-pointer"
                  >
                    {manualAttendanceForm.category === "customer" ? (
                      <>
                        <option value="Active Inside">Active Inside (Checked In)</option>
                        <option value="Checked Out">Checked Out</option>
                      </>
                    ) : manualAttendanceForm.category === "trainer" ? (
                      <>
                        <option value="On Duty">On Duty (Active Floor)</option>
                        <option value="On Break">On Break</option>
                        <option value="Off Duty">Off Duty</option>
                      </>
                    ) : (
                      <>
                        <option value="Online">Online (Desk Active)</option>
                        <option value="On Break">On Break</option>
                        <option value="Offline">Offline</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              {/* Time In and Shift Timings */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Time In</label>
                  <input
                    type="text"
                    value={manualAttendanceForm.timeIn}
                    onChange={(e) =>
                      setManualAttendanceForm({
                        ...manualAttendanceForm,
                        timeIn: e.target.value,
                      })
                    }
                    placeholder="e.g. 08:30 AM"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#0a0c10] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Shift Timings</label>
                  <select
                    value={manualAttendanceForm.shift}
                    onChange={(e) =>
                      setManualAttendanceForm({
                        ...manualAttendanceForm,
                        shift: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-[#0a0c10] border border-white/10 text-white text-xs outline-none focus:border-[#FF2E4C] cursor-pointer"
                  >
                    <option value="Morning (06:00 AM - 02:00 PM)">Morning (06:00 AM - 02:00 PM)</option>
                    <option value="Evening (02:00 PM - 10:00 PM)">Evening (02:00 PM - 10:00 PM)</option>
                    <option value="Night (10:00 PM - 06:00 AM)">Night (10:00 PM - 06:00 AM)</option>
                    <option value="General (09:00 AM - 06:00 PM)">General (09:00 AM - 06:00 PM)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowManualAttendanceModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#0a0c10] border border-white/10 text-slate-300 hover:text-white text-xs font-medium transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#FF2E4C] hover:bg-[#ff1f3f] text-white text-xs font-semibold shadow-[0_4px_16px_rgba(255,46,76,0.3)] cursor-pointer transition-all"
                >
                  Log Attendance Punch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3D THERMAL RECEIPT & OFFICIAL TAX INVOICE MODAL */}
      {receiptModalData && (
        <ThermalReceiptPrinter
          orderDetails={receiptModalData}
          onClose={() => setReceiptModalData(null)}
          onViewOrders={() => setActiveTab("payment-billing")}
        />
      )}

      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[160] px-5 py-3.5 rounded-2xl bg-[#12161A] border border-[#FF2E4C] text-white text-xs font-mono shadow-[0_0_25px_rgba(255,46,76,0.4)] animate-bounce flex items-center gap-2">
          <Sparkles size={16} className="text-[#FF2E4C]" />
          <span>{toast}</span>
        </div>
      )}
      {/* MODAL: ADD / EDIT GYM SUB-SERVICE (GYM ADMIN ONLY) */}
      {isSubServiceModalOpen && (
        <div className="pams-modern-modal-backdrop" onClick={() => setIsSubServiceModalOpen(false)}>
          <div className="pams-modern-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-top-header">
              <div>
                <span className="modal-tag-pink">GYM OPERATIONS STUDIO</span>
                <h2 className="modal-main-title">
                  {editingSubServiceId ? 'Edit Gym Sub-Service' : 'Add New Gym Sub-Service'}
                </h2>
                <p className="modal-sub-title">Configure capacity, emblem, and parameters live in the arena</p>
              </div>
              <button type="button" className="btn-close-modal" onClick={() => setIsSubServiceModalOpen(false)}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSubService} className="clean-form-stack" style={{ marginTop: 20 }}>
              {/* Emblem Selection (Strictly 4 Gym Sub-Services: Zumba, Cardio, CrossFit, Yoga) */}
              <div className="clean-form-group">
                <label>Select Gym Sub-Service Emblem</label>
                <div className="clean-vector-picker-grid">
                  {GYM_EMBLEMS.map((ico) => {
                    const isSelected = subServiceForm.icon === ico.id;
                    return (
                      <div
                        key={ico.id}
                        className={`picker-choice-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => {
                          const preset = GYM_PRESETS[ico.id];
                          setSubServiceForm((prev) => ({
                            ...prev,
                            icon: ico.id,
                            name: preset?.name || prev.name,
                            tagline: preset?.tagline || prev.tagline,
                            timings: preset?.timings || prev.timings,
                            capacity: preset?.capacity || prev.capacity,
                            dayPassPrice: preset?.dayPassPrice || prev.dayPassPrice,
                            monthlyPrice: preset?.monthlyPrice || prev.monthlyPrice,
                          }));
                        }}
                      >
                        <ServiceIcon name={ico.id} size={22} color={isSelected ? '#FF3278' : '#7E8494'} />
                        <span>{ico.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="clean-form-group">
                <label>Sub-Service Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Zumba Fitness Studio, Cardio & HIIT Zone"
                  value={subServiceForm.name}
                  onChange={(e) => setSubServiceForm({ ...subServiceForm, name: e.target.value })}
                />
              </div>

              <div className="clean-form-group">
                <label>Tagline / Headline</label>
                <input
                  type="text"
                  placeholder="e.g. High-Energy Latin Cardio, Dance Workouts & Toning"
                  value={subServiceForm.tagline}
                  onChange={(e) => setSubServiceForm({ ...subServiceForm, tagline: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="clean-form-group">
                  <label>Operational Hours</label>
                  <input
                    type="text"
                    placeholder="06:00 AM – 10:00 PM"
                    value={subServiceForm.timings}
                    onChange={(e) => setSubServiceForm({ ...subServiceForm, timings: e.target.value })}
                  />
                </div>
                <div className="clean-form-group">
                  <label>Capacity (Slots / Session)</label>
                  <input
                    type="number"
                    placeholder="35"
                    value={subServiceForm.capacity}
                    onChange={(e) => setSubServiceForm({ ...subServiceForm, capacity: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="clean-form-group">
                  <label>Day Pass Price (₹)</label>
                  <input
                    type="number"
                    placeholder="349"
                    value={subServiceForm.dayPassPrice || ''}
                    onChange={(e) => setSubServiceForm({ ...subServiceForm, dayPassPrice: Number(e.target.value) })}
                  />
                </div>
                <div className="clean-form-group">
                  <label>Monthly Pass Price (₹)</label>
                  <input
                    type="number"
                    placeholder="2199"
                    value={subServiceForm.monthlyPrice || ''}
                    onChange={(e) => setSubServiceForm({ ...subServiceForm, monthlyPrice: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="clean-form-group">
                <label>Status</label>
                <select
                  value={subServiceForm.status}
                  onChange={(e) => setSubServiceForm({ ...subServiceForm, status: e.target.value })}
                >
                  <option value="active">Active (Live in Arena)</option>
                  <option value="inactive">Inactive (Hidden)</option>
                </select>
              </div>

              <div className="clean-form-actions">
                <button type="submit" className="btn-topbar-pink" style={{ flex: 1, borderRadius: 8 }}>
                  {editingSubServiceId ? 'Save & Update Sub-Service' : 'Create & Publish Sub-Service'}
                </button>
                <button type="button" className="btn-cancel-light" onClick={() => setIsSubServiceModalOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
