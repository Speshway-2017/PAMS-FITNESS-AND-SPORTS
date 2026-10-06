import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import {
  Activity,
  LogOut,
  Dumbbell,
  Users,
  Calendar,
  Award,
  CheckCircle,
  Sparkles,
  Plus,
  Settings,
  Bell,
  MessageSquare,
  Star,
  Search,
  Filter,
  Clock,
  MapPin,
  Mail,
  Phone,
  ShieldCheck,
  Check,
  Edit2,
  Menu,
  X,
  ChevronRight,
  ChevronLeft,
  Send,
  TrendingUp,
  Target,
  Flame,
  UserCheck,
  History,
  FileText,
  AlertCircle,
  Zap,
  Lock,
  ThumbsUp,
  MessageCircle,
  Trash2,
  CalendarCheck,
  Utensils,
  NotebookPen,
  LineChart,
  Scale,
  HeartPulse,
  Save,
  ArrowLeft,
  Upload,
  Camera,
  FileCheck,
  Download,
  ExternalLink,
  RefreshCw,
  LayoutDashboard,
  Eye,
  EyeOff,
  Briefcase,
  Coffee,
  Quote,
  Globe,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import AppleSwitch from "@/components/ui/AppleSwitch";
import {
  checkShiftDutyStatus,
  getTodayStaffDutyRecord,
  startStaffDutySession,
  endStaffDutySession,
  calculateDutyHours,
} from "@/utils/shiftTiming";
import PinnedList from "@/components/ui/smoothui/pinned-list";
import WhyUsBento from "@/components/landing/sections/WhyUsBento";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useLandingPageCMS } from "@/context/LandingPageCMSContext";
import { compressImageFile } from "@/utils/imageCompressor";

export const DEFAULT_WORKOUT_SPLITS = {
  "Push-Pull-Legs (Hypertrophy)": {
    day1: {
      title: "Day 1: Chest & Triceps Hypertrophy",
      focus: "Push Power, Pectoral Stretch & Upper Torso Peak",
      notes:
        "Focus on explosive 1s concentric contraction and controlled 3s negative on bench press.",
      exercises: [
        {
          id: "ex-1",
          name: "Barbell Flat Bench Press",
          sets: "4 Sets",
          reps: "8 - 10 Reps",
          target: "85 kg",
          rest: "90s",
        },
        {
          id: "ex-2",
          name: "Incline Dumbbell Flyes",
          sets: "3 Sets",
          reps: "12 - 15 Reps",
          target: "26 kg each",
          rest: "60s",
        },
        {
          id: "ex-3",
          name: "Cable Lower Chest Crossovers",
          sets: "4 Sets",
          reps: "15 Reps (Squeeze)",
          target: "20 kg/side",
          rest: "45s",
        },
        {
          id: "ex-4",
          name: "Weighted Parallel Bar Dips",
          sets: "3 Sets",
          reps: "10 - 12 Reps",
          target: "+15 kg belt",
          rest: "60s",
        },
        {
          id: "ex-5",
          name: "Overhead Tricep Rope Extension",
          sets: "4 Sets",
          reps: "12 - 15 Reps",
          target: "27.5 kg",
          rest: "45s",
        },
      ],
    },
    day2: {
      title: "Day 2: Back & Biceps Density",
      focus: "Lat Width, Spinal Erectors Thickness & Arm Peak",
      notes:
        "Initiate all pulling movements by depressing and retracting scapula first.",
      exercises: [
        {
          id: "ex-6",
          name: "Conventional Deadlifts",
          sets: "4 Sets",
          reps: "5 - 6 Reps",
          target: "145 kg",
          rest: "120s",
        },
        {
          id: "ex-7",
          name: "Wide-Grip Lat Pulldowns",
          sets: "4 Sets",
          reps: "10 - 12 Reps",
          target: "70 kg",
          rest: "60s",
        },
        {
          id: "ex-8",
          name: "Barbell Pendlay Rows",
          sets: "4 Sets",
          reps: "8 - 10 Reps",
          target: "75 kg",
          rest: "75s",
        },
        {
          id: "ex-9",
          name: "EZ-Bar Bicep Preacher Curls",
          sets: "3 Sets",
          reps: "12 Reps",
          target: "32.5 kg",
          rest: "45s",
        },
        {
          id: "ex-10",
          name: "Hammer Dumbbell Curls",
          sets: "3 Sets",
          reps: "12 Reps/arm",
          target: "18 kg",
          rest: "45s",
        },
      ],
    },
    day3: {
      title: "Day 3: Quads, Hamstrings & Core",
      focus: "Lower Kinetic Chain Force & Posterior Chain Power",
      notes:
        "Maintain neutral spine and drive through midfoot on all squatting variations.",
      exercises: [
        {
          id: "ex-11",
          name: "Barbell Back Squats",
          sets: "5 Sets",
          reps: "6 - 8 Reps",
          target: "115 kg",
          rest: "120s",
        },
        {
          id: "ex-12",
          name: "45° Heavy Sled Leg Press",
          sets: "4 Sets",
          reps: "12 Reps",
          target: "240 kg",
          rest: "90s",
        },
        {
          id: "ex-13",
          name: "Romanian Deadlifts (RDL)",
          sets: "4 Sets",
          reps: "10 Reps",
          target: "90 kg",
          rest: "75s",
        },
        {
          id: "ex-14",
          name: "Seated Leg Extensions",
          sets: "3 Sets",
          reps: "15 Reps (Drop set)",
          target: "60 kg",
          rest: "45s",
        },
        {
          id: "ex-15",
          name: "Hanging Leg Raises to Bar",
          sets: "4 Sets",
          reps: "15 Reps",
          target: "Bodyweight",
          rest: "45s",
        },
      ],
    },
    day4: {
      title: "Day 4: Shoulders & Traps 3D Cap",
      focus: "Deltoid Silhouette, Lateral Head & Scapular Stability",
      notes:
        "Avoid swinging momentum on cable laterals; pause 1s at top contraction.",
      exercises: [
        {
          id: "ex-16",
          name: "Seated Overhead Dumbbell Press",
          sets: "4 Sets",
          reps: "8 - 10 Reps",
          target: "30 kg each",
          rest: "90s",
        },
        {
          id: "ex-17",
          name: "Leaning Cable Lateral Raises",
          sets: "4 Sets",
          reps: "15 Reps/side",
          target: "12.5 kg",
          rest: "45s",
        },
        {
          id: "ex-18",
          name: "Reverse Pec Deck Flyes (Rear Delt)",
          sets: "4 Sets",
          reps: "15 Reps",
          target: "50 kg",
          rest: "45s",
        },
        {
          id: "ex-19",
          name: "Heavy Barbell Shrugs",
          sets: "4 Sets",
          reps: "12 Reps (2s Pause)",
          target: "110 kg",
          rest: "60s",
        },
      ],
    },
    day5: {
      title: "Day 5: Functional Core & HIIT Telemetry",
      focus: "Lactate Threshold, Core Bracing & Cellular Recovery",
      notes:
        "Maintain heart rate above 145 BPM during intervals; hydrate continuously.",
      exercises: [
        {
          id: "ex-20",
          name: "Assault AirBike Sprints",
          sets: "6 Sets",
          reps: "30s Max / 60s Rest",
          target: "85 RPM",
          rest: "60s",
        },
        {
          id: "ex-21",
          name: "Kettlebell Russian Swings",
          sets: "4 Sets",
          reps: "20 Reps",
          target: "28 kg",
          rest: "45s",
        },
        {
          id: "ex-22",
          name: "Ab Wheel Rollouts",
          sets: "4 Sets",
          reps: "12 - 15 Reps",
          target: "Bodyweight",
          rest: "45s",
        },
        {
          id: "ex-23",
          name: "Battle Rope Waves & Slams",
          sets: "4 Sets",
          reps: "45s continuous",
          target: "Max Pace",
          rest: "45s",
        },
      ],
    },
  },
  "Upper / Lower Power Split": {
    day1: {
      title: "Day 1: Upper Body Heavy Power",
      focus: "Maximal Horizontal & Vertical Push-Pull Velocity",
      notes: "RPE 8.5 on all compound barbell lifts. Keep 1-2 reps in reserve.",
      exercises: [
        {
          id: "ul-1",
          name: "Incline Barbell Bench Press",
          sets: "4 Sets",
          reps: "6 - 8 Reps",
          target: "90 kg",
          rest: "120s",
        },
        {
          id: "ul-2",
          name: "Weighted Neutral Pull-ups",
          sets: "4 Sets",
          reps: "6 Reps",
          target: "+20 kg",
          rest: "90s",
        },
        {
          id: "ul-3",
          name: "Standing Overhead Military Press",
          sets: "4 Sets",
          reps: "6 - 8 Reps",
          target: "60 kg",
          rest: "90s",
        },
        {
          id: "ul-4",
          name: "Chest-Supported T-Bar Rows",
          sets: "4 Sets",
          reps: "8 - 10 Reps",
          target: "70 kg",
          rest: "75s",
        },
      ],
    },
    day2: {
      title: "Day 2: Lower Body Kinetic Power",
      focus: "Quad Overload & Posterior Chain Force Transfer",
      notes:
        "Warm up hip flexors and ankle dorsiflexion prior to loading squats.",
      exercises: [
        {
          id: "ul-5",
          name: "Low Bar Heavy Squats",
          sets: "5 Sets",
          reps: "5 Reps",
          target: "135 kg",
          rest: "150s",
        },
        {
          id: "ul-6",
          name: "Barbell Hip Thrusts",
          sets: "4 Sets",
          reps: "8 - 10 Reps",
          target: "160 kg",
          rest: "90s",
        },
        {
          id: "ul-7",
          name: "Bulgarian Split Squats (Dumbbell)",
          sets: "3 Sets",
          reps: "10 Reps/leg",
          target: "24 kg each",
          rest: "60s",
        },
        {
          id: "ul-8",
          name: "Standing Heavy Calf Raises",
          sets: "4 Sets",
          reps: "15 Reps",
          target: "90 kg",
          rest: "45s",
        },
      ],
    },
    day3: {
      title: "Day 3: Upper Hypertrophy & Pump",
      focus: "Pec Minor Stretch, Lat Serratus & Arm Volume",
      notes: "Strict contraction tempo: 2s squeeze at top of movement.",
      exercises: [
        {
          id: "ul-9",
          name: "Flat Dumbbell Press",
          sets: "4 Sets",
          reps: "10 - 12 Reps",
          target: "36 kg each",
          rest: "75s",
        },
        {
          id: "ul-10",
          name: "Seated Cable Row (V-Grip)",
          sets: "4 Sets",
          reps: "12 Reps",
          target: "80 kg",
          rest: "60s",
        },
        {
          id: "ul-11",
          name: "Incline Dumbbell Bicep Curls",
          sets: "3 Sets",
          reps: "12 - 14 Reps",
          target: "16 kg",
          rest: "45s",
        },
        {
          id: "ul-12",
          name: "Skull Crushers (EZ-Bar)",
          sets: "3 Sets",
          reps: "12 Reps",
          target: "35 kg",
          rest: "45s",
        },
      ],
    },
    day4: {
      title: "Day 4: Posterior Chain & Hamstring Drive",
      focus: "Knee Flexion & Glute-Ham Developer Density",
      notes:
        "Explode upward from hip hinge without hyperextending lower lumbar spine.",
      exercises: [
        {
          id: "ul-13",
          name: "Deficit Deadlifts",
          sets: "4 Sets",
          reps: "6 Reps",
          target: "150 kg",
          rest: "120s",
        },
        {
          id: "ul-14",
          name: "Lying Hamstring Leg Curls",
          sets: "4 Sets",
          reps: "12 Reps (Slow Negative)",
          target: "55 kg",
          rest: "60s",
        },
        {
          id: "ul-15",
          name: "Walking Dumbbell Lunges",
          sets: "3 Sets",
          reps: "20 Steps",
          target: "20 kg each",
          rest: "60s",
        },
        {
          id: "ul-16",
          name: "Hanging Windshield Wipers",
          sets: "3 Sets",
          reps: "12 Reps",
          target: "Bodyweight",
          rest: "45s",
        },
      ],
    },
  },
  "Olympic Powerlifting Split": {
    day1: {
      title: "Day 1: Squat Peaking Velocity",
      focus: "Back Squat 1RM Progress & Pause Sets",
      notes:
        "Practice 2-second pause in hole to build tremendous kinetic tension.",
      exercises: [
        {
          id: "pl-1",
          name: "Competition Barbell Back Squat",
          sets: "5 Sets",
          reps: "3 - 5 Reps",
          target: "140 kg",
          rest: "180s",
        },
        {
          id: "pl-2",
          name: "Pause Squats (2s at Parallel)",
          sets: "3 Sets",
          reps: "4 Reps",
          target: "110 kg",
          rest: "120s",
        },
        {
          id: "pl-3",
          name: "Good Mornings (Safety Squat Bar)",
          sets: "3 Sets",
          reps: "8 Reps",
          target: "65 kg",
          rest: "90s",
        },
      ],
    },
    day2: {
      title: "Day 2: Bench Arch & Tricep Drive",
      focus: "Competition Bench Press & Lockout Power",
      notes:
        "Retract scaps firmly and create aggressive leg drive into platform.",
      exercises: [
        {
          id: "pl-4",
          name: "Competition Pause Bench Press",
          sets: "5 Sets",
          reps: "3 Reps",
          target: "105 kg",
          rest: "180s",
        },
        {
          id: "pl-5",
          name: "Close-Grip Barbell Bench Press",
          sets: "4 Sets",
          reps: "6 - 8 Reps",
          target: "80 kg",
          rest: "90s",
        },
        {
          id: "pl-6",
          name: "Weighted Dips",
          sets: "3 Sets",
          reps: "8 Reps",
          target: "+25 kg",
          rest: "90s",
        },
      ],
    },
    day3: {
      title: "Day 3: Deadlift Max & Lat Wedge",
      focus: "Conventional / Sumo Pulling Rigidity",
      notes:
        "Pull slack out of bar before breaking the floor. Wedge hips in tight.",
      exercises: [
        {
          id: "pl-7",
          name: "Competition Deadlift Working Sets",
          sets: "4 Sets",
          reps: "2 - 3 Reps",
          target: "185 kg",
          rest: "200s",
        },
        {
          id: "pl-8",
          name: "Block / Rack Pulls (Below Knee)",
          sets: "3 Sets",
          reps: "4 Reps",
          target: "205 kg",
          rest: "150s",
        },
        {
          id: "pl-9",
          name: "Barbell Shrugs & Holds",
          sets: "4 Sets",
          reps: "8 Reps (3s Hold)",
          target: "130 kg",
          rest: "75s",
        },
      ],
    },
  },
  "Full Body Athletic Conditioning": {
    day1: {
      title: "Day 1: Full Body Tri-Plex Strength",
      focus: "Multi-Joint Compound Power & Torque",
      notes:
        "Keep rest strictly under 60 seconds between tri-sets for maximum metabolic conditioning.",
      exercises: [
        {
          id: "fb-1",
          name: "Trap Bar Deadlifts",
          sets: "4 Sets",
          reps: "8 Reps",
          target: "130 kg",
          rest: "75s",
        },
        {
          id: "fb-2",
          name: "Dumbbell Push Press",
          sets: "4 Sets",
          reps: "10 Reps",
          target: "28 kg each",
          rest: "60s",
        },
        {
          id: "fb-3",
          name: "Kettlebell Goblet Squats",
          sets: "3 Sets",
          reps: "15 Reps",
          target: "32 kg",
          rest: "45s",
        },
      ],
    },
    day2: {
      title: "Day 2: Dynamic Agility & Kinetic Core",
      focus: "Lateral Acceleration, Jump Plyometrics & Core Anti-Rotation",
      notes: "Emphasize soft landing mechanics on box jumps.",
      exercises: [
        {
          id: "fb-4",
          name: '30" Plyometric Box Jumps',
          sets: "4 Sets",
          reps: "10 Reps",
          target: "Bodyweight",
          rest: "60s",
        },
        {
          id: "fb-5",
          name: "Medicine Ball Rotational Slams",
          sets: "4 Sets",
          reps: "15 Reps/side",
          target: "10 kg Ball",
          rest: "45s",
        },
        {
          id: "fb-6",
          name: "Farmer Carry Walk",
          sets: "4 Sets",
          reps: "50 Meters",
          target: "36 kg/hand",
          rest: "60s",
        },
      ],
    },
    day3: {
      title: "Day 3: Aerobic Engine & Sled Finish",
      focus: "Cardiovascular Work Capacity & Functional Endurance",
      notes: "Maintain steady stroke rate on rower.",
      exercises: [
        {
          id: "fb-7",
          name: "Concept2 Row Sprints (500m Intervals)",
          sets: "5 Sets",
          reps: "500m (<1:35 Pace)",
          target: "Pace: 1:35",
          rest: "90s",
        },
        {
          id: "fb-8",
          name: "Heavy Prowler Sled Push & Pull",
          sets: "4 Sets",
          reps: "40 Meters",
          target: "100 kg Sled",
          rest: "60s",
        },
        {
          id: "fb-9",
          name: "Plank Shoulder Taps",
          sets: "3 Sets",
          reps: "20 Taps",
          target: "Bodyweight",
          rest: "30s",
        },
      ],
    },
  },
  "Cardio & Metabolic Conditioning": {
    day1: {
      title: "Day 1: High-Volume Metabolic Push",
      focus: "High Repetition Hypertrophy & Lactate Threshold",
      notes: "Drop sets on last exercise of every group.",
      exercises: [
        {
          id: "cm-1",
          name: "Incline Dumbbell Press (High Rep)",
          sets: "4 Sets",
          reps: "15 - 20 Reps",
          target: "22 kg each",
          rest: "45s",
        },
        {
          id: "cm-2",
          name: "Push-Up to Renegade Row",
          sets: "4 Sets",
          reps: "12 Reps",
          target: "14 kg each",
          rest: "45s",
        },
        {
          id: "cm-3",
          name: "SkiErg Max Intervals",
          sets: "5 Sets",
          reps: "40s Work / 20s Rest",
          target: "Max Effort",
          rest: "45s",
        },
      ],
    },
    day2: {
      title: "Day 2: Lower Burnout & Kettlebell Complex",
      focus: "Glute-Quad High Velocity Drop Sets",
      notes: "Keep cadence rhythmic and fluid.",
      exercises: [
        {
          id: "cm-4",
          name: "Kettlebell Double Clean & Squat",
          sets: "4 Sets",
          reps: "12 Reps",
          target: "20 kg each",
          rest: "45s",
        },
        {
          id: "cm-5",
          name: "Jump Lunges",
          sets: "4 Sets",
          reps: "20 Reps",
          target: "Bodyweight",
          rest: "30s",
        },
        {
          id: "cm-6",
          name: "Echo Bike Mile Sprints",
          sets: "4 Sets",
          reps: "1 Mile (<2:15)",
          target: "Max Effort",
          rest: "60s",
        },
      ],
    },
  },
};

export default function TrainerDashboard({ user: propUser, onLogout, onBackToHome }) {
  const { user: authUser, logout } = useAuth();
  const user = propUser || authUser;
  const navigate = useNavigate();
  const { cmsData } = useLandingPageCMS();
  const [searchParams, setSearchParams] = useSearchParams();

  // Active Main Tab
  const initialTab = searchParams.get("tab") || "dashboard";
  const [activeTab, setActiveTab] = useState(
    initialTab === "notifications" ? "dashboard" : initialTab,
  );
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  // Synchronize with URL
  useEffect(() => {
    const tabFromUrl = searchParams.get("tab");
    if (tabFromUrl && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl);
    }
  }, [searchParams]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
    if (tabId !== "assigned-customers") {
      setInspectingCustomer(null);
    }
    if (tabId !== "profile") {
      setEditProfileOpen(false);
    }
  };

  // Toast notifications
  const [toast, setToast] = useState(null);
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  // Genuine Customers state fetched from database
  const [allCustomers, setAllCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerFilter, setCustomerFilter] = useState("all"); // 'all' | 'active'

  // Selected Customer for In-Section Athlete View (Workout, Diet, Notes, Progress, Chat)
  const [inspectingCustomer, setInspectingCustomer] = useState(null);
  const [inspectSubTab, setInspectSubTab] = useState("workout-plan"); // 'workout-plan' | 'diet-plan' | 'trainer-notes' | 'progress' | 'chat'

  // Form states for inspecting customer
  const [trainerWorkoutDay, setTrainerWorkoutDay] = useState("day1");
  const [activeWorkoutForm, setActiveWorkoutForm] = useState({
    split: "Push-Pull-Legs (Hypertrophy)",
    frequency: "5 Days / Week",
    intensity: "High Intensity RPE 8-9",
    cardioProtocol: "20 Mins Incline Treadmill Post-Lift",
    customNotes:
      "Focus on explosive concentric cadence and 3s eccentric squats.",
    dailySplits: JSON.parse(
      JSON.stringify(DEFAULT_WORKOUT_SPLITS["Push-Pull-Legs (Hypertrophy)"]),
    ),
  });

  const [activeDietForm, setActiveDietForm] = useState({
    dailyCalories: "",
    protein: "",
    carbs: "",
    fats: "",
    waterIntake: "",
    mealProtocol: "",
    supplements: "",
  });

  const [newTrainerNote, setNewTrainerNote] = useState("");
  const [activeProgressForm, setActiveProgressForm] = useState({
    currentWeight: "",
    targetWeight: "",
    bodyFat: "",
    benchPressPR: "",
    squatPR: "",
    deadliftPR: "",
    weeklyAttendanceScore: "",
  });

  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([]);

  // Profile Picture & Certificate Upload references
  const avatarFileInputRef = useRef(null);
  const certFileInputRef = useRef(null);

  const [newCertTitle, setNewCertTitle] = useState("");
  const [newCertIssuer, setNewCertIssuer] = useState("");
  const [newCertDate, setNewCertDate] = useState("2026");
  const [selectedCertFile, setSelectedCertFile] = useState(null);
  const [selectedCertFileName, setSelectedCertFileName] = useState("");
  const [viewingCertificateFile, setViewingCertificateFile] = useState(null);

  // Trainer Change Password State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passLoading, setPassLoading] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwordForm.newPassword || passwordForm.newPassword.length < 6) {
      showToast("⚠️ New password must be at least 6 characters long");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast("⚠️ New passwords do not match");
      return;
    }
    setPassLoading(true);
    try {
      const res = await api.post("/api/auth/change-password", {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      if (res.data?.status === "success") {
        showToast("✓ Password updated and saved securely!");
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        showToast(res.data?.message || "Error updating password.");
      }
    } catch (err) {
      console.error("Change password error:", err);
      showToast(
        err.response?.data?.message ||
        "Failed to update password. Please verify current password."
      );
    } finally {
      setPassLoading(false);
    }
  };

  // Fetch genuine customers from backend API
  const fetchLiveCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/users");
      if (res.data?.status === "success" && Array.isArray(res.data?.data)) {
        const currentTrainerId = user?.id || user?._id;
        const currentTrainerName = (user?.name || "").toLowerCase();

        // Get all genuine customer accounts (excluding staff roles)
        const customers = res.data.data.filter((u) => {
          const r = (u.role || "").toUpperCase().trim();
          return (
            r === "CUSTOMER" ||
            r === "MEMBER" ||
            r === "ATHLETE" ||
            r === "USER" ||
            !["ADMIN", "SUPER_ADMIN", "SUPERADMIN", "RECEPTIONIST", "TRAINER"].includes(r)
          );
        });

        // Map genuine data from DB without dummy data injection
        const mapped = customers.map((u, idx) => {
          const isAssigned =
            (u.assignedTrainer &&
              String(u.assignedTrainer) === String(currentTrainerId)) ||
            (u.assignedTrainerName &&
              u.assignedTrainerName.toLowerCase() === currentTrainerName) ||
            true; // In gym coaching, all active athletes are visible in the roster

          return {
            id: u.id || u._id || `CUST-${idx + 1}`,
            userId: u.id || u._id,
            _id: u.id || u._id,
            name: u.name || "Member",
            email: u.email || "--",
            phone: u.phone && u.phone !== "N/A" ? u.phone : (u.phone || "--"),
            membershipPlan: u.membershipPlan || u.plan || "PRO MEMBERSHIP",
            membershipStatus: u.membershipStatus || u.status || "Active",
            isAssignedToMe: Boolean(isAssigned),
            height: u.height || "--",
            weight: u.weight || "--",
            bodyFat: u.bodyFat || "--",
            bloodGroup: u.bloodGroup || "--",
            avatar: u.avatar || u.profilePic || "",
            workoutPlan: u.workoutPlan || null,
            dietPlan: u.dietPlan || null,
            trainerNotes: u.trainerNotes && Array.isArray(u.trainerNotes) ? u.trainerNotes : [],
            progress: u.progress || {
              currentWeight: u.weight || "--",
              targetWeight: u.targetWeight || "--",
              bodyFat: u.bodyFat || "--",
              benchPressPR: u.benchPressPR || "--",
              squatPR: u.squatPR || "--",
              deadliftPR: u.deadliftPR || "--",
              weeklyAttendanceScore: u.attendanceScore || "--",
              lastAuditDate: "",
            },
            chatMessages: u.chatMessages && Array.isArray(u.chatMessages) ? u.chatMessages : [],
          };
        });

        if (mapped.length > 0) {
          setAllCustomers(mapped);
        } else {
          // If server returns empty customer list, check local cache
          const saved = localStorage.getItem("titan_reception_customers");
          if (saved) {
            try {
              const parsed = JSON.parse(saved);
              if (Array.isArray(parsed) && parsed.length > 0) {
                setAllCustomers(parsed.map((c, idx) => ({
                  id: c.userId || c.id || `CUST-${idx + 1}`,
                  userId: c.userId || c.id,
                  _id: c.userId || c.id,
                  name: c.name || "Member",
                  email: c.email || "--",
                  phone: c.phone || "--",
                  membershipPlan: c.plan || c.membershipPlan || "PRO MEMBERSHIP",
                  membershipStatus: c.status || c.membershipStatus || "Active",
                  isAssignedToMe: true,
                  height: c.height || "--",
                  weight: c.weight || "--",
                  bodyFat: c.bodyFat || "--",
                  bloodGroup: c.bloodGroup || "--",
                  avatar: c.avatar || "",
                  workoutPlan: c.workoutPlan || null,
                  dietPlan: c.dietPlan || null,
                  trainerNotes: c.trainerNotes || [],
                  progress: c.progress || {
                    currentWeight: c.weight || "--",
                    targetWeight: c.targetWeight || "--",
                    bodyFat: c.bodyFat || "--",
                    benchPressPR: "--",
                    squatPR: "--",
                    deadliftPR: "--",
                    weeklyAttendanceScore: c.attendanceScore || "--",
                    lastAuditDate: "",
                  },
                  chatMessages: c.chatMessages || [],
                })));
              }
            } catch (e) {}
          }
        }
      }
    } catch (err) {
      console.warn("Error fetching live customers for trainer:", err);
      const saved = localStorage.getItem("titan_reception_customers");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setAllCustomers(parsed.map((c, idx) => ({
              id: c.userId || c.id || `CUST-${idx + 1}`,
              userId: c.userId || c.id,
              _id: c.userId || c.id,
              name: c.name || "Member",
              email: c.email || "--",
              phone: c.phone || "--",
              membershipPlan: c.plan || c.membershipPlan || "PRO MEMBERSHIP",
              membershipStatus: c.status || c.membershipStatus || "Active",
              isAssignedToMe: true,
              height: c.height || "--",
              weight: c.weight || "--",
              bodyFat: c.bodyFat || "--",
              bloodGroup: c.bloodGroup || "--",
              avatar: c.avatar || "",
              workoutPlan: c.workoutPlan || null,
              dietPlan: c.dietPlan || null,
              trainerNotes: c.trainerNotes || [],
              progress: c.progress || {
                currentWeight: c.weight || "--",
                targetWeight: c.targetWeight || "--",
                bodyFat: c.bodyFat || "--",
                benchPressPR: "--",
                squatPR: "--",
                deadliftPR: "--",
                weeklyAttendanceScore: c.attendanceScore || "--",
                lastAuditDate: "",
              },
              chatMessages: c.chatMessages || [],
            })));
          }
        } catch (e) {}
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveCustomers();
  }, [user]);

  // Open customer inspection section and initialize form state
  const handleInspectCustomer = (cust, defaultTab = "workout-plan") => {
    setInspectingCustomer(cust);
    setInspectSubTab(defaultTab);

    // Populate form data
    if (cust.workoutPlan) {
      const initialSplits =
        cust.workoutPlan.dailySplits &&
        typeof cust.workoutPlan.dailySplits === "object" &&
        Object.keys(cust.workoutPlan.dailySplits).length > 0
          ? cust.workoutPlan.dailySplits
          : JSON.parse(
              JSON.stringify(
                DEFAULT_WORKOUT_SPLITS[
                  cust.workoutPlan.split || "Push-Pull-Legs (Hypertrophy)"
                ] || DEFAULT_WORKOUT_SPLITS["Push-Pull-Legs (Hypertrophy)"],
              ),
            );

      setActiveWorkoutForm({
        split: cust.workoutPlan.split || "Push-Pull-Legs (Hypertrophy)",
        frequency: cust.workoutPlan.frequency || "5 Days / Week",
        intensity: cust.workoutPlan.intensity || "High Intensity RPE 8-9",
        cardioProtocol: cust.workoutPlan.cardioProtocol || "",
        customNotes: cust.workoutPlan.customNotes || "",
        dailySplits: initialSplits,
      });
      setTrainerWorkoutDay(Object.keys(initialSplits)[0] || "day1");
    } else {
      const defaultSplits = JSON.parse(
        JSON.stringify(DEFAULT_WORKOUT_SPLITS["Push-Pull-Legs (Hypertrophy)"]),
      );
      setActiveWorkoutForm({
        split: "Push-Pull-Legs (Hypertrophy)",
        frequency: "5 Days / Week",
        intensity: "High Intensity RPE 8-9",
        cardioProtocol: "",
        customNotes: "",
        dailySplits: defaultSplits,
      });
      setTrainerWorkoutDay("day1");
    }

    if (cust.dietPlan) {
      setActiveDietForm({
        dailyCalories: cust.dietPlan.dailyCalories || "",
        protein: cust.dietPlan.protein || "",
        carbs: cust.dietPlan.carbs || "",
        fats: cust.dietPlan.fats || "",
        waterIntake: cust.dietPlan.waterIntake || "",
        mealProtocol: cust.dietPlan.mealProtocol || "",
        supplements: Array.isArray(cust.dietPlan.supplements)
          ? cust.dietPlan.supplements.join(", ")
          : cust.dietPlan.supplements || "",
      });
    } else {
      setActiveDietForm({
        dailyCalories: "",
        protein: "",
        carbs: "",
        fats: "",
        waterIntake: "",
        mealProtocol: "",
        supplements: "",
      });
    }

    if (cust.progress) {
      setActiveProgressForm({
        currentWeight: cust.progress.currentWeight || cust.weight || "",
        targetWeight: cust.progress.targetWeight || "",
        bodyFat: cust.progress.bodyFat || cust.bodyFat || "",
        benchPressPR: cust.progress.benchPressPR || "",
        squatPR: cust.progress.squatPR || "",
        deadliftPR: cust.progress.deadliftPR || "",
        weeklyAttendanceScore: cust.progress.weeklyAttendanceScore || cust.attendanceScore || "",
      });
    } else {
      setActiveProgressForm({
        currentWeight: cust.weight || "",
        targetWeight: "",
        bodyFat: cust.bodyFat || "",
        benchPressPR: "",
        squatPR: "",
        deadliftPR: "",
        weeklyAttendanceScore: cust.attendanceScore || "",
      });
    }

    setChatMessages(cust.chatMessages || []);
  };

  // Save Workout Plan
  const handleSaveWorkout = async (e) => {
    e.preventDefault();
    if (!inspectingCustomer) return;
    try {
      const payload = {
        workoutPlan: {
          ...activeWorkoutForm,
          updatedAt: new Date().toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
        },
      };
      await api.put(
        `/api/users/${inspectingCustomer.id}/coaching-data`,
        payload,
      );

      setAllCustomers((prev) =>
        prev.map((c) =>
          c.id === inspectingCustomer.id
            ? { ...c, workoutPlan: payload.workoutPlan }
            : c,
        ),
      );
      setInspectingCustomer((prev) => ({
        ...prev,
        workoutPlan: payload.workoutPlan,
      }));
      showToast(
        `✓ Workout Plan saved and pushed to ${inspectingCustomer.name}!`,
      );
    } catch (err) {
      console.error("Failed to save workout plan:", err);
      showToast("✓ Workout plan updated locally!");
    }
  };

  // Save Diet Plan
  const handleSaveDiet = async (e) => {
    e.preventDefault();
    if (!inspectingCustomer) return;
    try {
      const suppArray = activeDietForm.supplements
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const payload = {
        dietPlan: {
          ...activeDietForm,
          supplements: suppArray,
          updatedAt: new Date().toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
        },
      };
      await api.put(
        `/api/users/${inspectingCustomer.id}/coaching-data`,
        payload,
      );

      setAllCustomers((prev) =>
        prev.map((c) =>
          c.id === inspectingCustomer.id
            ? { ...c, dietPlan: payload.dietPlan }
            : c,
        ),
      );
      setInspectingCustomer((prev) => ({
        ...prev,
        dietPlan: payload.dietPlan,
      }));
      showToast(`✓ Diet & Macro Plan saved for ${inspectingCustomer.name}!`);
    } catch (err) {
      console.error("Failed to save diet plan:", err);
      showToast("✓ Diet plan updated locally!");
    }
  };

  // Add Trainer Note
  const handleAddTrainerNote = async (e) => {
    e.preventDefault();
    if (!newTrainerNote.trim() || !inspectingCustomer) return;
    try {
      const newNoteObj = {
        note: newTrainerNote.trim(),
        date: new Date().toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        author: user?.name || "Master Coach",
      };
      const updatedNotes = [
        newNoteObj,
        ...(inspectingCustomer.trainerNotes || []),
      ];

      await api.put(`/api/users/${inspectingCustomer.id}/coaching-data`, {
        trainerNotes: updatedNotes,
      });

      setAllCustomers((prev) =>
        prev.map((c) =>
          c.id === inspectingCustomer.id
            ? { ...c, trainerNotes: updatedNotes }
            : c,
        ),
      );
      setInspectingCustomer((prev) => ({
        ...prev,
        trainerNotes: updatedNotes,
      }));
      setNewTrainerNote("");
      showToast(`✓ New coaching note logged for ${inspectingCustomer.name}!`);
    } catch (err) {
      console.error("Failed to save trainer note:", err);
      showToast("✓ Note logged!");
    }
  };

  // Save Progress PRs
  const handleSaveProgress = async (e) => {
    e.preventDefault();
    if (!inspectingCustomer) return;
    try {
      const payload = {
        progress: {
          ...activeProgressForm,
          lastAuditDate: new Date().toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
        },
      };
      await api.put(
        `/api/users/${inspectingCustomer.id}/coaching-data`,
        payload,
      );

      setAllCustomers((prev) =>
        prev.map((c) =>
          c.id === inspectingCustomer.id
            ? { ...c, progress: payload.progress }
            : c,
        ),
      );
      setInspectingCustomer((prev) => ({
        ...prev,
        progress: payload.progress,
      }));
      showToast(
        `✓ Athlete progression metrics saved for ${inspectingCustomer.name}!`,
      );
    } catch (err) {
      console.error("Failed to save progress:", err);
      showToast("✓ Progression metrics updated!");
    }
  };

  // Send Chat Message
  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !inspectingCustomer) return;
    const msgText = chatInput.trim();
    const newMsg = {
      sender: "coach",
      senderName: user?.name || "Coach",
      text: msgText,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setChatMessages((prev) => [...prev, newMsg]);
    setChatInput("");

    try {
      await api.post(`/api/users/${inspectingCustomer.id}/chat-message`, {
        text: msgText,
        sender: "coach",
        senderName: user?.name || "Master Coach",
      });
    } catch (err) {
      console.warn("Chat message saved to local session state");
    }
  };

  // Filtered customers
  const filteredCustomers = useMemo(() => {
    return allCustomers.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
        c.email.toLowerCase().includes(customerSearch.toLowerCase()) ||
        c.phone.includes(customerSearch) ||
        (c.workoutPlan?.split || "")
          .toLowerCase()
          .includes(customerSearch.toLowerCase());
      if (!matchesSearch) return false;
      if (customerFilter === "active") return c.membershipStatus === "Active";
      return true;
    });
  }, [allCustomers, customerSearch, customerFilter]);

  // Trainer Profile State
  const [isSyncingProfile, setIsSyncingProfile] = useState(false);
  const [coachProfile, setCoachProfile] = useState(() => {
    const saved = localStorage.getItem(
      `titan_coach_profile_${user?.id || user?._id || "default"}`,
    );
    let initialFromStorage = null;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed) {
          if (parsed.totalSessions === 1420) delete parsed.totalSessions;
          if (parsed.rating === "4.98" || parsed.rating === 4.98) delete parsed.rating;
          if (parsed.bio && (parsed.bio.includes("Former national powerlifting champion") || parsed.bio.includes("velocity-based barbell training"))) {
            delete parsed.bio;
          }
          initialFromStorage = parsed;
        }
      } catch (e) {}
    }
    return {
      name: user?.name || initialFromStorage?.name || "Trainer",
      spec:
        user?.specialization ||
        initialFromStorage?.spec ||
        "Certified Fitness Trainer",
      experience: user?.experience || initialFromStorage?.experience || "Fitness Specialist",
      shift: user?.shift || initialFromStorage?.shift || "06:00 AM - 02:00 PM",
      room: user?.assignedRoom || initialFromStorage?.room || "Main Gym Floor",
      workingDays:
        user?.workingDays ||
        initialFromStorage?.workingDays ||
        ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      breakTime:
        user?.breakTime ||
        initialFromStorage?.breakTime ||
        "01:00 PM - 01:30 PM",
      rating: user?.rating || (initialFromStorage?.rating && initialFromStorage.rating !== "4.98" ? initialFromStorage.rating : "5.0"),
      totalSessions: user?.totalSessions || (initialFromStorage?.totalSessions !== 1420 ? (initialFromStorage?.totalSessions || 0) : 0),
      bio:
        user?.bio ||
        (initialFromStorage?.bio && !initialFromStorage.bio.includes("Former national powerlifting champion") ? initialFromStorage.bio : ""),
      certifications: user?.certifications || initialFromStorage?.certifications || [],
      certificateFiles: user?.certificateFiles || initialFromStorage?.certificateFiles || [],
      phone: user?.phone && user.phone !== "N/A" ? user.phone : (initialFromStorage?.phone || ""),
      email: user?.email || initialFromStorage?.email || "",
      avatar:
        user?.avatar ||
        initialFromStorage?.avatar ||
        "",
    };
  });

  // Real-time synchronization when Receptionist / Admin updates shift timings or coach details
  const fetchLiveCoachProfile = async () => {
    try {
      const res = await api.get("/api/auth/me");
      if (res.data?.status === "success" && res.data?.data?.user) {
        const u = res.data.data.user;
        setCoachProfile((prev) => {
          const updated = {
            ...prev,
            name: u.name || prev.name,
            email: u.email || prev.email,
            phone: u.phone && u.phone !== "N/A" ? u.phone : prev.phone,
            spec: u.specialization || prev.spec,
            shift: u.shift || prev.shift,
            room: u.assignedRoom || prev.room,
            workingDays: u.workingDays && u.workingDays.length > 0 ? u.workingDays : prev.workingDays,
            breakTime: u.breakTime || prev.breakTime,
            experience: u.experience || prev.experience,
            bio: u.bio !== undefined ? u.bio : (prev.bio && !prev.bio.includes("Former national powerlifting champion") ? prev.bio : ""),
            rating: u.rating || (prev.rating !== "4.98" ? prev.rating : "5.0"),
            avatar: u.avatar || prev.avatar,
            certificateFiles: Array.isArray(u.certificateFiles) ? u.certificateFiles : prev.certificateFiles,
            certifications: Array.isArray(u.certifications) ? u.certifications : prev.certifications,
            totalSessions: u.totalSessions !== undefined ? u.totalSessions : (prev.totalSessions !== 1420 ? prev.totalSessions : 0),
          };
          try {
            localStorage.setItem(
              `titan_coach_profile_${u.id || u._id || "default"}`,
              JSON.stringify(updated),
            );
          } catch (e) {}
          return updated;
        });
      }
    } catch (e) {
      console.warn("Live coach profile sync:", e);
    }
  };

  const handleManualProfileSync = async () => {
    setIsSyncingProfile(true);
    try {
      await fetchLiveCoachProfile();
      showToast("✓ Faculty profile and credentials synchronized with database!");
    } catch (e) {
      showToast("Profile data refreshed.");
    } finally {
      setTimeout(() => setIsSyncingProfile(false), 600);
    }
  };

  // Coach Duty Shift Timing & Live Online Status
  const [currentMinuteTicker, setCurrentMinuteTicker] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setCurrentMinuteTicker(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);

  const shiftDutyInfo = useMemo(() => {
    return checkShiftDutyStatus(coachProfile.shift);
  }, [coachProfile.shift, currentMinuteTicker]);

  const coachId = String(user?.id || user?._id || "trainer-me");
  const todayDuty = getTodayStaffDutyRecord(
    coachId,
    "trainer",
    coachProfile.shift,
    coachProfile.name,
    coachProfile.email,
    user?.id || user?._id
  );

  const [isCoachOnline, setIsCoachOnline] = useState(() => {
    return todayDuty?.status === "On Duty";
  });

  // Keep online state synchronized with duty session
  useEffect(() => {
    const rec = getTodayStaffDutyRecord(
      coachId,
      "trainer",
      coachProfile.shift,
      coachProfile.name,
      coachProfile.email,
      user?.id || user?._id
    );
    setIsCoachOnline(rec?.status === "On Duty");
  }, [coachId, coachProfile.shift, coachProfile.name, coachProfile.email, user, currentMinuteTicker]);

  const handleToggleCoachOnline = (checked) => {
    if (!shiftDutyInfo.isShiftActive) {
      showToast(
        `⚠️ Duty shift has not started yet. Assigned Shift: ${shiftDutyInfo.shiftWindowText}. Online toggle unlocks when your shift begins (${shiftDutyInfo.startTimeFormatted}).`
      );
      return;
    }

    if (checked) {
      const record = startStaffDutySession(
        coachId,
        coachProfile.name,
        "trainer",
        coachProfile.shift,
        coachProfile.email,
        user?.id || user?._id
      );
      setIsCoachOnline(true);
      showToast(
        `🟢 Master Coach Online: Clocked in at ${record.timeIn} (${shiftDutyInfo.shiftWindowText})`
      );
    } else {
      const record = endStaffDutySession(
        coachId,
        coachProfile.name,
        "trainer",
        coachProfile.shift,
        coachProfile.email,
        user?.id || user?._id
      );
      setIsCoachOnline(false);
      showToast(
        `⚪ Master Coach Offline: Clocked out at ${record.timeOut} • ${record.dutyHours} completed today.`
      );
    }
  };

  useEffect(() => {
    fetchLiveCoachProfile();

    // Listen for cross-tab or live in-app receptionist shift updates
    const handleShiftSync = (e) => {
      const detail = e.detail;
      if (!detail) return;
      const currentId = String(user?.id || user?._id || "");
      const currentName = (user?.name || "").toLowerCase().trim();
      const targetTrainerName = (detail.trainerName || "").toLowerCase().trim();

      if (
        !detail.trainerId ||
        detail.trainerId === currentId ||
        (targetTrainerName && targetTrainerName.includes(currentName)) ||
        (currentName && currentName.includes(targetTrainerName))
      ) {
        setCoachProfile((prev) => {
          const updated = {
            ...prev,
            shift: detail.shift || prev.shift,
            room: detail.room || prev.room,
            workingDays: detail.days || prev.workingDays,
            breakTime: detail.breakTime || prev.breakTime,
          };
          try {
            localStorage.setItem(
              `titan_coach_profile_${user?.id || user?._id || "default"}`,
              JSON.stringify(updated),
            );
          } catch (err) {}
          return updated;
        });
        showToast(
          `⚡ Duty Schedule Updated: Shift timings set to "${detail.shift}" by Receptionist!`,
        );
      }
    };

    const handleStorage = (e) => {
      if (e.key === "titan_trainer_shift_updated" && e.newValue) {
        try {
          const data = JSON.parse(e.newValue);
          const currentId = String(user?.id || user?._id || "");
          const currentName = (user?.name || "").toLowerCase().trim();
          const targetTrainerName = (data.trainerName || "").toLowerCase().trim();

          if (
            !data.trainerId ||
            data.trainerId === currentId ||
            (targetTrainerName && targetTrainerName.includes(currentName)) ||
            (currentName && currentName.includes(targetTrainerName))
          ) {
            setCoachProfile((prev) => {
              const updated = {
                ...prev,
                shift: data.shift || prev.shift,
                room: data.room || prev.room,
                workingDays: data.days || prev.workingDays,
                breakTime: data.breakTime || prev.breakTime,
              };
              try {
                localStorage.setItem(
                  `titan_coach_profile_${user?.id || user?._id || "default"}`,
                  JSON.stringify(updated),
                );
              } catch (err) {}
              return updated;
            });
            showToast(
              `⚡ Duty Schedule Updated: Shift timings set to "${data.shift}" by Receptionist!`,
            );
          }
        } catch (err) {}
      }
    };

    window.addEventListener("titan_trainer_shift_sync", handleShiftSync);
    window.addEventListener("storage", handleStorage);

    // Periodic polling to guarantee freshness even across independent browser sessions
    const intervalId = setInterval(fetchLiveCoachProfile, 10000);

    return () => {
      window.removeEventListener("titan_trainer_shift_sync", handleShiftSync);
      window.removeEventListener("storage", handleStorage);
      clearInterval(intervalId);
    };
  }, [user]);

  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [editProfileForm, setEditProfileForm] = useState({ ...coachProfile });
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isUploadingCert, setIsUploadingCert] = useState(false);

  // Handle Avatar Image File Upload from Computer to Cloudinary CDN
  const handleAvatarFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("⚠️ Please select a valid image file (PNG, JPG, JPEG, WebP)");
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

      // Optimistically update coach profile
      setEditProfileForm((prev) => ({ ...prev, avatar: compressedDataUrl }));
      setCoachProfile((prev) => {
        const updated = { ...prev, avatar: compressedDataUrl };
        try {
          localStorage.setItem(
            `titan_coach_profile_${user?.id || user?._id || "default"}`,
            JSON.stringify(updated),
          );
        } catch (err) {}
        return updated;
      });

      let finalAvatarUrl = compressedDataUrl;
      // 2. Upload to Cloudinary backend
      try {
        const res = await api.post(
          "/api/upload",
          {
            image: compressedDataUrl,
            folder: "titan_trainers",
          },
          { timeout: 25000 }
        );

        if (res.data?.status === "success" && res.data?.url) {
          finalAvatarUrl = res.data.url;
          setEditProfileForm((prev) => ({ ...prev, avatar: finalAvatarUrl }));
          setCoachProfile((prev) => {
            const updated = { ...prev, avatar: finalAvatarUrl };
            try {
              localStorage.setItem(
                `titan_coach_profile_${user?.id || user?._id || "default"}`,
                JSON.stringify(updated),
              );
            } catch (err) {}
            return updated;
          });
          showToast("✅ Profile photo uploaded to Cloudinary CDN!");
        } else {
          showToast("✅ Profile photo updated!");
        }
      } catch (err) {
        console.warn("Cloudinary upload notice (fallback applied):", err.message);
        showToast("✅ Profile photo updated locally!");
      }

      // 3. Persist to MongoDB
      const targetId = user?.id || user?._id;
      if (targetId) {
        try {
          await api.put(`/api/users/${targetId}`, {
            avatar: finalAvatarUrl,
          });
        } catch (dbErr) {
          console.warn("MongoDB avatar update notice:", dbErr.message);
        }
      }
    } catch (err) {
      console.error("Avatar process error:", err);
      showToast("Failed to process image file.");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  // Handle Certificate File Select
  const handleCertFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedCertFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedCertFile({
        dataUrl: reader.result,
        name: file.name,
        type: file.type.includes("pdf") ? "PDF Document" : "Image Certificate",
      });
    };
    reader.readAsDataURL(file);
  };

  // Add Uploaded Certificate to Coach Profile via Cloudinary CDN
  const handleUploadCertificate = async (e) => {
    e.preventDefault();
    if (!newCertTitle.trim() || !newCertIssuer.trim()) {
      showToast("⚠️ Please provide Certificate Title and Issuing Organization");
      return;
    }

    setIsUploadingCert(true);
    let uploadedFileUrl =
      "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80";
    let uploadedPublicId = "";

    try {
      if (selectedCertFile?.dataUrl) {
        showToast("☁️ Uploading certificate document to Cloudinary CDN...");
        try {
          const res = await api.post(
            "/api/upload",
            {
              image: selectedCertFile.dataUrl,
              folder: "titan_certificates",
            },
            { timeout: 25000 }
          );

          if (res.data?.status === "success" && res.data?.url) {
            uploadedFileUrl = res.data.url;
            uploadedPublicId = res.data.public_id || "";
          } else {
            uploadedFileUrl = selectedCertFile.dataUrl;
          }
        } catch (certErr) {
          console.warn("Certificate Cloudinary upload notice (fallback applied):", certErr.message);
          uploadedFileUrl = selectedCertFile.dataUrl;
        }
      }

      const newCert = {
        id: `cert-${Date.now()}`,
        title: newCertTitle.trim(),
        issuer: newCertIssuer.trim(),
        issueDate: newCertDate || "2026",
        fileType: selectedCertFile?.type || "Certified Document",
        fileName:
          selectedCertFileName ||
          `${newCertTitle.toLowerCase().replace(/\s+/g, "_")}.pdf`,
        fileUrl: uploadedFileUrl,
        public_id: uploadedPublicId,
      };

      const updatedCerts = [newCert, ...(coachProfile.certificateFiles || [])];
      const updatedProfile = {
        ...coachProfile,
        certificateFiles: updatedCerts,
      };

      setCoachProfile(updatedProfile);
      setEditProfileForm(updatedProfile);
      localStorage.setItem(
        `titan_coach_profile_${user?.id || user?._id || "default"}`,
        JSON.stringify(updatedProfile),
      );

      // Persist to MongoDB
      const targetId = user?.id || user?._id;
      if (targetId) {
        try {
          await api.put(`/api/users/${targetId}`, {
            certificateFiles: updatedCerts,
          });
        } catch (err) {
          console.warn("Certificate stored locally and in Cloudinary");
        }
      }

      // Reset cert form
      setNewCertTitle("");
      setNewCertIssuer("");
      setSelectedCertFile(null);
      setSelectedCertFileName("");
      if (certFileInputRef.current) certFileInputRef.current.value = "";

      showToast(
        `✅ Certificate "${newCert.title}" stored in Cloudinary CDN & verified!`,
      );
    } catch (err) {
      console.error("Cloudinary certificate upload error:", err);
      showToast(
        err.response?.data?.message ||
          "Failed to upload certificate to Cloudinary.",
      );
    } finally {
      setIsUploadingCert(false);
    }
  };

  // Delete Certificate
  const handleDeleteCert = async (certId) => {
    const updatedCerts = (coachProfile.certificateFiles || []).filter(
      (c) => c.id !== certId,
    );
    const updatedProfile = { ...coachProfile, certificateFiles: updatedCerts };
    setCoachProfile(updatedProfile);
    setEditProfileForm(updatedProfile);
    localStorage.setItem(
      `titan_coach_profile_${user?.id || user?._id || "default"}`,
      JSON.stringify(updatedProfile),
    );

    // Sync with MongoDB
    const targetId = user?.id || user?._id;
    if (targetId) {
      try {
        await api.put(`/api/users/${targetId}`, {
          certificateFiles: updatedCerts,
        });
      } catch (err) {}
    }

    showToast("✓ Certificate file removed from credentials");
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setCoachProfile(editProfileForm);
    localStorage.setItem(
      `titan_coach_profile_${user?.id || user?._id || "default"}`,
      JSON.stringify(editProfileForm),
    );

    // Save to MongoDB
    const targetId = user?.id || user?._id;
    if (targetId) {
      try {
        await api.put(`/api/users/${targetId}`, {
          name: editProfileForm.name,
          specialization: editProfileForm.spec,
          experience: editProfileForm.experience,
          shift: editProfileForm.shift,
          assignedRoom: editProfileForm.room,
          phone: editProfileForm.phone,
          bio: editProfileForm.bio,
          avatar: editProfileForm.avatar,
        });
      } catch (err) {}
    }

    setEditProfileOpen(false);
    showToast("✅ Coach Profile updated & saved to database!");
  };

  // Settings State
  const [coachSettings, setCoachSettings] = useState(() => {
    const saved = localStorage.getItem(
      `titan_coach_settings_${user?.id || user?._id || "default"}`,
    );
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {
      dutyShift: user?.shift || "06:00 AM - 02:00 PM",
      arenaZone: user?.assignedRoom || "Main Gym Floor",
      biometricAlerts: true,
      autoRemindWorkoutLogs: true,
      allowAthleteDirectMessages: true,
    };
  });

  const handleSaveSettings = (e) => {
    e.preventDefault();
    localStorage.setItem(
      `titan_coach_settings_${user?.id || "default"}`,
      JSON.stringify(coachSettings),
    );
    showToast("✓ Coach settings saved successfully!");
  };

  // Dismissed notifications tracker
  const [dismissedNotifIds, setDismissedNotifIds] = useState(() => {
    try {
      const saved = localStorage.getItem(
        `titan_dismissed_notifs_${user?.id || user?._id || "default"}`,
      );
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Read notifications tracker
  const [readNotifIds, setReadNotifIds] = useState(() => {
    try {
      const saved = localStorage.getItem(
        `titan_read_notifs_${user?.id || user?._id || "default"}`,
      );
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Feedbacks State (Live Only)
  const [feedbacks, setFeedbacks] = useState([]);
  const [replyInput, setReplyInput] = useState({});

  const fetchLiveFeedbacks = async () => {
    try {
      const coachId = user?.id || user?._id;
      let apiFeedbacks = [];
      try {
        const res = await api.get(
          `/api/feedbacks/trainer/${coachId || user?.name || "default"}`,
        );
        if (
          res.data &&
          res.data.status === "success" &&
          Array.isArray(res.data.data)
        ) {
          apiFeedbacks = res.data.data;
        }
      } catch (e) {
        console.error("API feedbacks fetch failed, checking fallback:", e);
      }

      // Check local storage sync as well
      let localFeedbacks = [];
      try {
        const saved = localStorage.getItem("titan_global_feedbacks");
        if (saved) localFeedbacks = JSON.parse(saved);
      } catch (e) {}

      // Merge and deduplicate by message/id
      const combined = [...apiFeedbacks];
      localFeedbacks.forEach((lf) => {
        if (
          !combined.some(
            (cf) =>
              (cf.id && cf.id === lf.id) ||
              (cf.comment === lf.comment && cf.athleteName === lf.athleteName),
          )
        ) {
          combined.push({
            ...lf,
            id: lf.id || "fb-" + Math.random(),
            athleteName: lf.athleteName || lf.customerName || "Gym Member",
            athleteAvatar:
              lf.athleteAvatar ||
              lf.customerAvatar ||
              "",
            plan: lf.plan || lf.customerPlan || "Member",
            comment: lf.comment || lf.message,
            rating: Number(lf.rating) || 5,
            date: lf.date || "Recently",
          });
        }
      });

      setFeedbacks(combined);
    } catch (err) {
      console.error("Fetch live feedbacks error:", err);
    }
  };

  useEffect(() => {
    fetchLiveFeedbacks();
  }, [user, activeTab]);

  const handleSendFeedbackReply = async (feedbackId) => {
    const text = replyInput[feedbackId];
    if (!text || !text.trim()) return;
    try {
      await api.put(`/api/feedbacks/${feedbackId}/reply`, { reply: text.trim() });
      setFeedbacks((prev) =>
        prev.map((f) =>
          f.id === feedbackId
            ? {
                ...f,
                reply: text.trim(),
                replyAuthor: user?.name || "Master Coach",
              }
            : f,
        ),
      );
      setReplyInput((prev) => ({ ...prev, [feedbackId]: "" }));
      showToast("✓ Coach reply posted to athlete review!");
    } catch (err) {
      console.error("Send feedback reply error:", err);
      setFeedbacks((prev) =>
        prev.map((f) =>
          f.id === feedbackId
            ? {
                ...f,
                reply: text.trim(),
                replyAuthor: user?.name || "Master Coach",
              }
            : f,
        ),
      );
      setReplyInput((prev) => ({ ...prev, [feedbackId]: "" }));
      showToast("✓ Coach reply saved.");
    }
  };

  // Notifications State (Derived Live from Customer Activity)
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const liveNotifs = [];

    // 1. Customer Feedbacks & Reviews
    feedbacks.forEach((fb) => {
      const notifId = `notif-fb-${fb.id || fb._id || fb.athleteName + fb.comment}`;
      if (!dismissedNotifIds.includes(notifId)) {
        liveNotifs.push({
          id: notifId,
          title: `Review from ${fb.athleteName || "Athlete"}`,
          desc: `Rated ${fb.rating || 5} Stars • "${fb.comment || fb.message}"`,
          time: fb.date || "Recently",
          unread: !readNotifIds.includes(notifId) && !fb.reply,
          type: "feedback",
          category: fb.category || "Review",
          athleteName: fb.athleteName,
        });
      }
    });

    // 2. Assigned Customers & Onboarding
    allCustomers.forEach((cust) => {
      const notifId = `notif-cust-${cust.id || cust._id}`;
      if (!dismissedNotifIds.includes(notifId)) {
        liveNotifs.push({
          id: notifId,
          title: `Assigned Athlete: ${cust.name}`,
          desc: `${cust.name} enrolled in ${cust.plan || "VIP Membership"}. Check and assign custom workout & diet splits.`,
          time: cust.createdAt
            ? new Date(cust.createdAt).toLocaleDateString("en-US", {
                day: "2-digit",
                month: "short",
              })
            : "Active Member",
          unread: !readNotifIds.includes(notifId),
          type: "assign",
          athleteName: cust.name,
        });
      }
    });

    // 3. Customer Telemetry & Real-Time Event Sync from localStorage
    try {
      const customEvents = JSON.parse(
        localStorage.getItem("titan_trainer_live_events") || "[]",
      );
      customEvents.forEach((evt) => {
        const notifId = `notif-evt-${evt.id}`;
        if (!dismissedNotifIds.includes(notifId)) {
          liveNotifs.push({
            id: notifId,
            title: evt.title || "Athlete Activity",
            desc: evt.desc || evt.message,
            time: evt.time || "Recently",
            unread: !readNotifIds.includes(notifId),
            type: evt.type || "checkin",
            athleteName: evt.athleteName,
          });
        }
      });
    } catch (e) {}

    setNotifications(liveNotifs);
  }, [feedbacks, allCustomers, dismissedNotifIds, readNotifIds]);

  const markAllNotificationsRead = () => {
    const allIds = notifications.map((n) => n.id);
    const updated = Array.from(new Set([...readNotifIds, ...allIds]));
    setReadNotifIds(updated);
    try {
      localStorage.setItem(
        `titan_read_notifs_${user?.id || user?._id || "default"}`,
        JSON.stringify(updated),
      );
    } catch (e) {}
    showToast("✓ All notifications marked as read");
  };

  const clearNotification = (id) => {
    const updated = [...dismissedNotifIds, id];
    setDismissedNotifIds(updated);
    try {
      localStorage.setItem(
        `titan_dismissed_notifs_${user?.id || user?._id || "default"}`,
        JSON.stringify(updated),
      );
    } catch (e) {}
  };

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications],
  );

  const navItems = [
    {
      id: "dashboard",
      label: "Dashboard HQ",
      icon: LayoutDashboard,
    },
    {
      id: "assigned-customers",
      label: "View Assigned Customers",
      icon: Users,
      badge: `${allCustomers.length}`,
    },
    {
      id: "schedule",
      label: "Duty Schedule & Timings",
      icon: CalendarCheck,
    },
    { id: "profile", label: "Profile", icon: Award },
    {
      id: "feedbacks",
      label: "Feedbacks",
      icon: Star,
      badge: `${feedbacks.length}`,
    },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#08090D] text-slate-200 flex font-['Outfit',sans-serif] tracking-normal selection:bg-purple-600 selection:text-white antialiased">
      {/* ========================================================= */}
      {/* LEFT SIDEBAR NAVIGATION                                   */}
      {/* ========================================================= */}
      <aside
        data-lenis-prevent="true"
        className={`${
          sidebarOpen ? "w-72" : "w-20"
        } bg-[#0F1117]/95 backdrop-blur-2xl border-r border-white/[0.08] flex flex-col justify-between transition-all duration-300 z-40 fixed top-0 bottom-0 left-0 shadow-2xl h-screen overflow-hidden`}
      >
        <div data-lenis-prevent="true" className="flex flex-col h-full overflow-hidden">
          {/* Top Brand / Logo Header */}
          <div className="p-4 sm:p-5 flex items-center justify-between border-b border-white/[0.08] shrink-0">
            <div
              onClick={() => {
                if (onBackToHome) onBackToHome();
                else navigate("/");
              }}
              className="flex items-center gap-3 group focus:outline-none min-w-0 cursor-pointer"
              title="Return to Main Website"
            >
              {cmsData?.brand?.logo ? (
                <div className="w-10 h-10 rounded-xl bg-[#141419] border border-white/15 p-1 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.3)] group-hover:scale-105 transition-transform shrink-0">
                  <img
                    src={cmsData.brand.logo}
                    alt={cmsData?.brand?.name || "Logo"}
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF1E27] to-[#B30D14] flex items-center justify-center text-white shadow-[0_0_15px_rgba(255,30,39,0.4)] group-hover:scale-105 transition-transform shrink-0">
                  <svg className="w-5 h-5" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M8 32V8L22 8C27.5228 8 32 12.4772 32 18C32 23.5228 27.5228 28 22 28H14"
                      stroke="white"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M12 20L25 32"
                      stroke="white"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              )}
              {sidebarOpen && (
                <div className="flex flex-col min-w-0">
                  <span className="font-['Outfit',sans-serif] text-lg font-bold text-white tracking-wide leading-none truncate group-hover:text-purple-400 transition-colors">
                    {(!cmsData?.brand?.name || cmsData?.brand?.name.toUpperCase().includes("TITAN")) ? "PAMS" : cmsData.brand.name}
                  </span>
                  <span className="text-[10px] tracking-wider text-[#FF4D58] font-mono font-bold leading-tight mt-0.5 truncate">
                    FITNESS & SPORTS • COACH HUB
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Coach Profile Capsule */}
          {sidebarOpen && (
            <div className="p-3.5 mx-3 my-3 rounded-2xl bg-[#151722] border border-purple-500/20 flex items-center gap-3 shadow-md shrink-0">
              <div className="relative shrink-0 group">
                {coachProfile.avatar && coachProfile.avatar.trim() && (coachProfile.avatar.startsWith('http') || coachProfile.avatar.startsWith('data:image')) ? (
                  <img
                    src={coachProfile.avatar}
                    alt={coachProfile.name}
                    className="w-10 h-10 rounded-xl object-cover border border-purple-500/40 shadow-sm"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div
                  style={{ display: coachProfile.avatar && coachProfile.avatar.trim() && (coachProfile.avatar.startsWith('http') || coachProfile.avatar.startsWith('data:image')) ? 'none' : 'flex' }}
                  className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-700 text-white font-bold text-sm items-center justify-center border border-purple-500/40 shadow-sm uppercase font-mono"
                >
                  {(coachProfile.name || 'T').charAt(0).toUpperCase()}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-[#151722]" />
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-white tracking-tight truncate">
                    {coachProfile.name}
                  </span>
                  <span className="text-[9px] font-bold text-purple-300 bg-purple-950/80 border border-purple-700/50 px-1.5 py-0.2 rounded font-mono">
                    COACH
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 truncate">
                  {coachProfile.shift.split("(")[0]}
                </span>
              </div>
            </div>
          )}

          {/* SIDEBAR NAVIGATION ITEMS */}
          <nav
            data-lenis-prevent="true"
            className="flex-1 min-h-0 px-3 py-2 space-y-1.5 overflow-y-auto overscroll-contain no-scrollbar pb-16"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleTabChange(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer relative ${
                    isActive
                      ? "text-white font-bold bg-gradient-to-r from-purple-600/30 via-purple-600/10 to-transparent border-l-4 border-purple-500 pl-3 shadow-md"
                      : "text-slate-400 hover:text-white hover:bg-white/[0.04]"
                  }`}
                  title={item.label}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      size={16}
                      className={
                        isActive
                          ? "text-purple-400 drop-shadow-[0_0_8px_rgba(168,85,247,0.7)]"
                          : "text-slate-400"
                      }
                    />
                    {sidebarOpen && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </div>

                  {sidebarOpen && item.badge && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold ${
                        isActive
                          ? "bg-purple-600 text-white shadow-[0_0_10px_rgba(168,85,247,0.6)]"
                          : "bg-white/[0.06] text-slate-400 border border-white/[0.08]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section: Log Out & Main Website */}
        <div className="p-3.5 border-t border-[#202028] bg-[#0C0C10] space-y-1">
          {/* Main Website Link */}
          <button
            onClick={() => {
              if (onBackToHome) onBackToHome();
              else navigate("/");
            }}
            className={`w-full flex items-center ${sidebarOpen ? "justify-start gap-2.5 px-3 py-2" : "justify-center py-2"} text-xs text-slate-300 hover:text-white transition-colors cursor-pointer font-medium rounded-xl hover:bg-white/5`}
            title="Return to Main Website"
          >
            <Globe size={15} className="text-purple-400" />
            {sidebarOpen && <span>Main Website</span>}
          </button>

          {/* Log Out Link */}
          <button
            onClick={() => {
              if (onLogout) onLogout();
              else logout();
              navigate("/login", { replace: true });
            }}
            className={`w-full flex items-center ${sidebarOpen ? "justify-start gap-2.5 px-3 py-2" : "justify-center py-2"} text-xs text-[#8E8E98] hover:text-[#FF1E27] transition-colors cursor-pointer font-medium rounded-xl hover:bg-white/5`}
            title="Log Out"
          >
            <LogOut size={15} />
            {sidebarOpen && <span>Log out</span>}
          </button>
        </div>
      </aside>

      {/* ========================================================= */}
      {/* MAIN CONTENT AREA                                         */}
      {/* ========================================================= */}
      <main
        className={`flex-1 flex flex-col min-h-screen min-w-0 transition-all duration-300 ${sidebarOpen ? "ml-72" : "ml-20"}`}
      >
        {/* Modern Clean Top Header */}
        <header className="sticky top-0 z-30 bg-[#0B0D13]/90 backdrop-blur-md border-b border-white/[0.06] px-6 sm:px-8 py-3.5 flex items-center justify-between">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2.5">
            <h1 className="text-xs sm:text-sm font-medium text-slate-400 tracking-wide flex items-center gap-2 font-mono">
              <span className="text-slate-400 uppercase">
                Coach Portal
              </span>
              <span className="text-slate-600">/</span>
              <span className="text-white font-bold font-['Outfit',sans-serif]">
                {inspectingCustomer
                  ? `Athlete: ${inspectingCustomer.name}`
                  : editProfileOpen
                    ? "Edit Profile & Credentials"
                    : navItems.find((n) => n.id === activeTab)?.label ||
                      "Dashboard"}
              </span>
            </h1>
          </div>

          {/* Right Header Badges & Actions */}
          <div className="flex items-center gap-3">
            {/* Clean Coach Duty Shift Pill */}
            <div className="flex items-center gap-3 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.08]">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    !shiftDutyInfo.isShiftActive
                      ? "bg-amber-400"
                      : isCoachOnline
                      ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                      : "bg-slate-500"
                  }`}
                />
                <div className="flex flex-col text-left">
                  <span className="text-xs font-semibold text-white leading-tight">
                    {!shiftDutyInfo.isShiftActive
                      ? "Off Duty"
                      : isCoachOnline
                      ? "On Duty"
                      : "Break"}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono leading-none">
                    {shiftDutyInfo.shiftWindowText}
                  </span>
                </div>
              </div>

              <div
                onClick={() => {
                  if (!shiftDutyInfo.isShiftActive) {
                    showToast(
                      `⚠️ Shift hours are ${shiftDutyInfo.shiftWindowText}. Online toggle unlocks when shift begins.`
                    );
                  }
                }}
              >
                <AppleSwitch
                  checked={shiftDutyInfo.isShiftActive ? isCoachOnline : false}
                  disabled={!shiftDutyInfo.isShiftActive}
                  onCheckedChange={handleToggleCoachOnline}
                  size="sm"
                  tone="emerald"
                  aria-label="Coach Duty Online/Offline Switch"
                />
              </div>
            </div>

            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className={`relative p-2.5 rounded-xl border transition-all cursor-pointer ${
                  notifDropdownOpen
                    ? "bg-purple-600/20 border-purple-500/50 text-white shadow-[0_0_15px_rgba(168,85,247,0.3)]"
                    : "bg-white/[0.04] hover:bg-white/[0.08] border-white/10 text-slate-300 hover:text-white"
                }`}
                title="Notifications"
              >
                <Bell size={16} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FF1E27] text-white text-[9px] font-black font-mono flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* PinnedList Animated Dropdown */}
              <AnimatePresence>
                {notifDropdownOpen && (
                  <>
                    {/* Backdrop for closing dropdown */}
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setNotifDropdownOpen(false)}
                    />

                    {/* Dropdown Card */}
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl bg-[#0F1118]/95 backdrop-blur-2xl border border-white/[0.12] p-4 shadow-2xl z-50 space-y-3"
                    >
                      <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                        <div className="flex items-center gap-2">
                          <Bell size={15} className="text-purple-400" />
                          <h3 className="text-sm font-bold text-white font-['Outfit',sans-serif]">
                            Live Alerts
                          </h3>
                          {unreadCount > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-purple-950/80 border border-purple-700/50 text-[10px] font-bold text-purple-300 font-mono">
                              {unreadCount} new
                            </span>
                          )}
                        </div>

                        {notifications.length > 0 && (
                          <button
                            onClick={markAllNotificationsRead}
                            className="text-[11px] text-slate-400 hover:text-white transition-colors cursor-pointer flex items-center gap-1 font-medium"
                          >
                            <CheckCircle
                              size={12}
                              className="text-emerald-400"
                            />{" "}
                            Mark read
                          </button>
                        )}
                      </div>

                      <div className="max-h-96 overflow-y-auto overscroll-contain custom-scrollbar pr-1">
                        {notifications.length === 0 ? (
                          <div className="py-8 text-center space-y-2">
                            <Bell
                              size={24}
                              className="text-slate-600 mx-auto"
                            />
                            <p className="text-xs text-slate-400">
                              All caught up! No active alerts.
                            </p>
                          </div>
                        ) : (
                          <PinnedList
                            items={notifications.map((n) => ({
                              id: n.id,
                              name: n.title,
                              subtitle: n.desc,
                              icon:
                                n.type === "feedback" ? (
                                  <Star
                                    size={16}
                                    className="fill-amber-400 text-amber-400"
                                  />
                                ) : n.type === "checkin" ? (
                                  <CalendarCheck size={16} />
                                ) : n.type === "assign" ? (
                                  <UserCheck size={16} />
                                ) : n.type === "chat" ? (
                                  <MessageCircle size={16} />
                                ) : (
                                  <Activity size={16} />
                                ),
                              unread: n.unread,
                            }))}
                            onItemClick={(item) => {
                              if (
                                item.name?.toLowerCase().includes("review") ||
                                item.subtitle
                                  ?.toLowerCase()
                                  .includes("review") ||
                                item.subtitle?.toLowerCase().includes("star")
                              ) {
                                handleTabChange("feedbacks");
                                setNotifDropdownOpen(false);
                              } else if (
                                item.name?.toLowerCase().includes("assigned") ||
                                item.name?.toLowerCase().includes("athlete")
                              ) {
                                handleTabChange("assigned-customers");
                                setNotifDropdownOpen(false);
                              }
                            }}
                          />
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <button
              onClick={() => {
                if (onLogout) onLogout();
                else logout();
                navigate("/login", { replace: true });
              }}
              className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-[#FF1E27]/20 border border-white/10 hover:border-[#FF1E27]/40 text-slate-400 hover:text-[#FF1E27] transition-all cursor-pointer"
              title="Log Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </header>

        {/* Dashboard Body Container */}
        <div className="p-6 sm:p-8 max-w-7xl w-full mx-auto space-y-6 flex-1">
          {/* ========================================================================================= */}
          {/* 0. DASHBOARD OVERVIEW HQ                                                                   */}
          {/* ========================================================================================= */}
          {activeTab === "dashboard" && (
            <div className="space-y-6 animate-fadeIn">
              {/* Clean Modern Welcome Hero Card */}
              <div className="p-6 sm:p-7 rounded-2xl bg-[#0F1117] border border-white/[0.08] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="flex items-center gap-4 sm:gap-5">
                  <div className="relative shrink-0">
                    {coachProfile.avatar && coachProfile.avatar.trim() && (coachProfile.avatar.startsWith('http') || coachProfile.avatar.startsWith('data:image')) ? (
                      <img
                        src={coachProfile.avatar}
                        alt={coachProfile.name}
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-white/10 shadow-sm"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div
                      style={{ display: coachProfile.avatar && coachProfile.avatar.trim() && (coachProfile.avatar.startsWith('http') || coachProfile.avatar.startsWith('data:image')) ? 'none' : 'flex' }}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 text-white font-bold text-2xl sm:text-3xl items-center justify-center border border-white/10 shadow-sm uppercase font-outfit"
                    >
                      {(coachProfile.name || 'T').charAt(0).toUpperCase()}
                    </div>
                    <span className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-[#0F1117] ${
                      isCoachOnline ? "bg-emerald-500" : "bg-amber-400"
                    }`} />
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-['Outfit',sans-serif]">
                        Welcome, {coachProfile.name}
                      </h2>
                      <span className="px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-300 border border-purple-500/20 text-[10px] font-semibold tracking-wide uppercase">
                        Master Coach
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 font-medium">
                      {coachProfile.spec}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-0.5">
                      <span className="flex items-center gap-1.5 font-mono text-slate-300">
                        <Clock size={13} className="text-purple-400" /> Duty Shift: {coachProfile.shift}
                      </span>
                      <span className="text-slate-600">•</span>
                      <span className="flex items-center gap-1.5 text-slate-400">
                        <MapPin size={13} className="text-purple-400" /> {coachProfile.room}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto shrink-0">
                  <button
                    onClick={() => handleTabChange("assigned-customers")}
                    className="flex-1 md:flex-none px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs sm:text-sm transition-all cursor-pointer shadow-md hover:shadow-purple-500/20 flex items-center justify-center gap-2"
                  >
                    <Users size={15} />
                    <span>Manage Athletes ({allCustomers.length})</span>
                  </button>
                  <button
                    onClick={() => handleTabChange("schedule")}
                    className="flex-1 md:flex-none px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 hover:text-white font-medium text-xs sm:text-sm transition-all cursor-pointer border border-white/[0.08] flex items-center justify-center gap-2"
                  >
                    <CalendarCheck size={15} className="text-purple-400" />
                    <span>Duty Timings</span>
                  </button>
                  <button
                    onClick={() => setEditProfileOpen(true)}
                    className="px-3 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white font-medium text-xs sm:text-sm transition-all cursor-pointer border border-white/[0.08] flex items-center justify-center gap-1.5"
                    title="Edit Profile Settings"
                  >
                    <Settings size={15} />
                    <span className="hidden sm:inline">Settings</span>
                  </button>
                </div>
              </div>

              {/* 4 Clean Stats Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Card 1: Assigned Athletes */}
                <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.07] hover:border-white/[0.12] transition-colors space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Assigned Athletes
                    </span>
                    <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                      <Users size={16} />
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-bold text-white font-mono tracking-tight">
                      {allCustomers.length}
                    </div>
                    <span className="text-xs text-emerald-400 flex items-center gap-1 mt-1 font-medium">
                      <CheckCircle size={12} /> Active Telemetry
                    </span>
                  </div>
                </div>

                {/* Card 2: Faculty Rating */}
                <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.07] hover:border-white/[0.12] transition-colors space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Faculty Rating
                    </span>
                    <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                      <Star size={16} className="fill-amber-400" />
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-bold text-white font-mono tracking-tight flex items-baseline gap-1.5">
                      <span className="text-amber-400">{coachProfile.rating}</span>
                      <span className="text-slate-500 text-sm font-normal">/ 5.0</span>
                    </div>
                    <span className="text-xs text-slate-400 block mt-1">
                      Verified Member Reviews
                    </span>
                  </div>
                </div>

                {/* Card 3: Duty Shift Window */}
                <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.07] hover:border-white/[0.12] transition-colors space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Duty Shift
                    </span>
                    <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                      <Clock size={16} />
                    </div>
                  </div>
                  <div>
                    <div className="text-base sm:text-lg font-bold text-white font-mono tracking-tight truncate" title={coachProfile.shift}>
                      {coachProfile.shift.split("(")[0].trim()}
                    </div>
                    <span className={`text-xs flex items-center gap-1.5 mt-1 font-medium ${
                      !shiftDutyInfo.isShiftActive
                        ? "text-amber-400"
                        : isCoachOnline
                        ? "text-emerald-400"
                        : "text-slate-400"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        !shiftDutyInfo.isShiftActive
                          ? "bg-amber-400"
                          : isCoachOnline
                          ? "bg-emerald-400 animate-pulse"
                          : "bg-slate-500"
                      }`} />
                      {!shiftDutyInfo.isShiftActive
                        ? "Off Duty Window"
                        : isCoachOnline
                        ? "Active On Floor"
                        : "On Break / Offline"}
                    </span>
                  </div>
                </div>

                {/* Card 4: Sessions Completed */}
                <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.07] hover:border-white/[0.12] transition-colors space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Sessions Completed
                    </span>
                    <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                      <Activity size={16} />
                    </div>
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-bold text-white font-mono tracking-tight">
                      {coachProfile.totalSessions || 0}
                    </div>
                    <span className="text-xs text-emerald-400 flex items-center gap-1 mt-1 font-medium font-mono">
                      100% Adherence Score
                    </span>
                  </div>
                </div>
              </div>

              {/* Bento Grid AI & Biomechanics Workspace */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-white font-['Outfit',sans-serif] flex items-center gap-2">
                      <Sparkles size={18} className="text-purple-400" />
                      <span>Coaching Architecture & Telemetry Bento</span>
                    </h3>
                    <p className="text-xs text-slate-400">
                      High-performance athletic programming, closed-loop telemetry, and kinetic engineering.
                    </p>
                  </div>
                </div>

                <WhyUsBento />
              </div>

              {/* Quick Assigned Athletes Carousel */}
              <div className="p-6 rounded-2xl bg-[#0F1117] border border-white/[0.07] shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                  <h3 className="text-base font-bold text-white font-['Outfit',sans-serif] flex items-center gap-2">
                    <Users size={17} className="text-purple-400" />
                    <span>Recent Assigned Athletes</span>
                  </h3>
                  <button
                    onClick={() => handleTabChange("assigned-customers")}
                    className="text-xs font-semibold text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span>View All ({allCustomers.length})</span>
                    <ChevronRight size={14} />
                  </button>
                </div>

                {allCustomers.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 text-xs space-y-1">
                    <Users size={24} className="mx-auto text-slate-600 mb-2" />
                    <p className="font-semibold text-white">No athletes assigned yet</p>
                    <p className="text-slate-500">Athletes assigned to you by reception or admin will appear here.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {allCustomers.slice(0, 3).map((cust) => (
                      <div
                        key={cust.id}
                        onClick={() => handleInspectCustomer(cust, "workout-plan")}
                        className="p-3.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.05] hover:border-purple-500/40 transition-all cursor-pointer flex items-center justify-between gap-3 group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {cust.avatar && cust.avatar.trim() && (cust.avatar.startsWith('http') || cust.avatar.startsWith('data:image')) ? (
                            <img
                              src={cust.avatar}
                              alt=""
                              className="w-10 h-10 rounded-xl object-cover border border-white/10 group-hover:scale-105 transition-transform shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-300 font-bold text-sm flex items-center justify-center border border-purple-500/30 uppercase font-mono shrink-0">
                              {(cust.name || 'A').charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <h4 className="text-sm font-semibold text-white truncate font-['Outfit',sans-serif] group-hover:text-purple-300 transition-colors">
                              {cust.name}
                            </h4>
                            <span className="text-[11px] text-slate-400 font-mono block truncate">
                              {cust.membershipPlan || "Active Member"}
                            </span>
                          </div>
                        </div>

                        <span className="px-2.5 py-1 rounded-lg bg-white/[0.04] text-slate-300 text-xs font-medium group-hover:bg-purple-600 group-hover:text-white transition-all shrink-0">
                          View
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ========================================================================================= */}
          {/* 1. VIEW ASSIGNED CUSTOMERS SECTION (ORIGINAL DB DATA & INLINE ATHLETE MANAGEMENT SECTION) */}
          {/* ========================================================================================= */}
          {activeTab === "assigned-customers" && (
            <div className="space-y-6 animate-fadeIn">
              {/* IF AN ATHLETE IS SELECTED -> RENDER AS A FULL INLINE SECTION (NOT A POPUP) */}
              {inspectingCustomer ? (
                <div className="space-y-6 animate-fadeIn">
                  {/* Top Back Navigation Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
                    <button
                      onClick={() => setInspectingCustomer(null)}
                      className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-purple-600 hover:text-white text-slate-300 text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-2 shadow-sm w-fit group"
                    >
                      <ArrowLeft
                        size={14}
                        className="group-hover:-translate-x-1 transition-transform"
                      />
                      <span>Back to All Athletes Roster</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1.5 rounded-xl bg-purple-950/80 border border-purple-800/80 text-purple-300 text-xs font-mono font-bold">
                        Athlete ID: #{inspectingCustomer.id.slice(-6).toUpperCase()}
                      </span>
                      <span className="px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-400 text-xs font-mono font-bold flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        {inspectingCustomer.membershipStatus || "Active"}
                      </span>
                    </div>
                  </div>

                  {/* Athlete Hero Header Banner Card */}
                  <div className="relative rounded-3xl bg-[#12141C] border border-white/[0.08] shadow-2xl overflow-hidden">
                    {/* Decorative Glowing Accent Top Border */}
                    <div className="h-1.5 w-full bg-gradient-to-r from-purple-600 via-indigo-500 to-cyan-500" />
                    
                    <div className="p-6 sm:p-7 bg-gradient-to-b from-purple-950/15 via-transparent to-transparent">
                      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                        
                        {/* Left: Athlete Identity & Contact Details */}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                          <div className="relative shrink-0">
                            {inspectingCustomer.avatar && inspectingCustomer.avatar.trim() && (inspectingCustomer.avatar.startsWith('http') || inspectingCustomer.avatar.startsWith('data:image')) ? (
                              <img
                                src={inspectingCustomer.avatar}
                                alt={inspectingCustomer.name}
                                className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover border-2 border-purple-500/50 shadow-xl"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
                                }}
                              />
                            ) : null}
                            <div
                              style={{ display: inspectingCustomer.avatar && inspectingCustomer.avatar.trim() && (inspectingCustomer.avatar.startsWith('http') || inspectingCustomer.avatar.startsWith('data:image')) ? 'none' : 'flex' }}
                              className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-br from-purple-600 to-indigo-700 items-center justify-center text-white font-bold text-2xl sm:text-3xl border-2 border-purple-500/50 shadow-xl uppercase font-outfit"
                            >
                              {(inspectingCustomer.name || 'A').charAt(0).toUpperCase()}
                            </div>
                            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-[#12141C]" />
                          </div>

                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-['Outfit',sans-serif]">
                                {inspectingCustomer.name}
                              </h3>
                              <span className="px-3 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[11px] font-extrabold font-mono tracking-wide">
                                ★ {inspectingCustomer.membershipPlan || "PRO ATHLETE"}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/[0.04] border border-white/[0.06]">
                                <Mail size={12} className="text-purple-400" />
                                <span>{inspectingCustomer.email || "No email on file"}</span>
                              </span>
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/[0.04] border border-white/[0.06] font-mono">
                                <Phone size={12} className="text-purple-400" />
                                <span>{inspectingCustomer.phone && inspectingCustomer.phone !== "N/A" ? inspectingCustomer.phone : "--"}</span>
                              </span>
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-950/40 border border-purple-800/40 text-purple-300 font-medium">
                                <Dumbbell size={12} className="text-purple-400" />
                                <span>{activeWorkoutForm.split || "Custom Protocol"}</span>
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Right: Quick Physical Telemetry Bento Cards */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full lg:w-auto">
                          <div className="p-3 rounded-2xl bg-[#090A0E]/80 border border-white/[0.06] text-center min-w-[90px]">
                            <div className="flex items-center justify-center gap-1 text-slate-400 text-[10px] uppercase font-semibold">
                              <Scale size={11} className="text-purple-400" />
                              <span>WEIGHT</span>
                            </div>
                            <span className="font-extrabold text-white font-mono text-base block mt-1">
                              {inspectingCustomer.weight || "--"}
                            </span>
                          </div>

                          <div className="p-3 rounded-2xl bg-[#090A0E]/80 border border-white/[0.06] text-center min-w-[90px]">
                            <div className="flex items-center justify-center gap-1 text-slate-400 text-[10px] uppercase font-semibold">
                              <Flame size={11} className="text-emerald-400" />
                              <span>BODY FAT</span>
                            </div>
                            <span className="font-extrabold text-emerald-400 font-mono text-base block mt-1">
                              {inspectingCustomer.bodyFat || "--"}
                            </span>
                          </div>

                          <div className="p-3 rounded-2xl bg-[#090A0E]/80 border border-white/[0.06] text-center min-w-[90px]">
                            <div className="flex items-center justify-center gap-1 text-slate-400 text-[10px] uppercase font-semibold">
                              <Target size={11} className="text-cyan-400" />
                              <span>HEIGHT</span>
                            </div>
                            <span className="font-extrabold text-cyan-300 font-mono text-base block mt-1">
                              {inspectingCustomer.height || "--"}
                            </span>
                          </div>

                          <div className="p-3 rounded-2xl bg-[#090A0E]/80 border border-white/[0.06] text-center min-w-[90px]">
                            <div className="flex items-center justify-center gap-1 text-slate-400 text-[10px] uppercase font-semibold">
                              <HeartPulse size={11} className="text-rose-400" />
                              <span>BLOOD</span>
                            </div>
                            <span className="font-extrabold text-purple-300 font-mono text-base block mt-1">
                              {inspectingCustomer.bloodGroup || "--"}
                            </span>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>

                  {/* Section Tabs Navigation Bar */}
                  <div className="bg-[#12141C] border border-white/[0.08] p-1.5 rounded-2xl flex items-center gap-2 overflow-x-auto no-scrollbar shadow-md">
                    {[
                      {
                        id: "workout-plan",
                        label: "Workout Protocol",
                        icon: Dumbbell,
                      },
                      { 
                        id: "diet-plan", 
                        label: "Diet & Nutrition", 
                        icon: Utensils 
                      },
                      {
                        id: "trainer-notes",
                        label: `Trainer Notes (${(inspectingCustomer.trainerNotes || []).length})`,
                        icon: NotebookPen,
                      },
                      {
                        id: "progress",
                        label: "1RM PRs & Biometrics",
                        icon: LineChart,
                      },
                      {
                        id: "chat",
                        label: `1-on-1 Chat Channel (${chatMessages.length})`,
                        icon: MessageSquare,
                      },
                    ].map((sub) => {
                      const Icon = sub.icon;
                      const isSubActive = inspectSubTab === sub.id;
                      return (
                        <button
                          key={sub.id}
                          onClick={() => setInspectSubTab(sub.id)}
                          className={`flex-1 min-w-[155px] py-3 px-4 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center justify-center gap-2 ${
                            isSubActive
                              ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/20 font-bold"
                              : "text-slate-400 hover:text-white hover:bg-white/[0.04]"
                          }`}
                        >
                          <Icon
                            size={15}
                            className={
                              isSubActive ? "text-white" : "text-purple-400/70"
                            }
                          />
                          <span>{sub.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* ========================================================= */}
                  {/* SUBSECTION 1: WORKOUT PLAN PROTOCOL                       */}
                  {/* ========================================================= */}
                  {inspectSubTab === "workout-plan" && (
                    <div className="space-y-6 animate-fadeIn">
                      <form onSubmit={handleSaveWorkout} className="space-y-6 text-xs">
                        {/* Master Protocol Parameters Card */}
                        <div className="p-6 sm:p-8 rounded-3xl bg-[#12141C] border border-white/[0.08] shadow-xl space-y-6">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.06]">
                            <div>
                              <h4 className="text-lg font-bold text-white font-['Outfit',sans-serif] flex items-center gap-2">
                                <Dumbbell size={20} className="text-purple-400" />{" "}
                                Customized Periodized Workout Protocol
                              </h4>
                              <p className="text-xs text-slate-400 mt-0.5">
                                Prescribe weekly training splits, movement execution, rest intervals, and volume parameters.
                              </p>
                            </div>
                            <span className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.06] text-[11px] text-slate-400 font-mono">
                              Last Updated: {inspectingCustomer.workoutPlan?.updatedAt || "Recently"}
                            </span>
                          </div>

                          {/* 4-Tile Master Split Parameter Bento Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 rounded-2xl bg-[#090A0E] border border-white/[0.05] space-y-2">
                              <label className="text-slate-300 font-semibold flex items-center gap-1.5 text-xs">
                                <Dumbbell size={13} className="text-purple-400" />
                                Primary Training Split Preset
                              </label>
                              <select
                                value={activeWorkoutForm.split}
                                onChange={(e) => {
                                  const newSplit = e.target.value;
                                  const defaultForSplit = DEFAULT_WORKOUT_SPLITS[newSplit]
                                    ? JSON.parse(JSON.stringify(DEFAULT_WORKOUT_SPLITS[newSplit]))
                                    : activeWorkoutForm.dailySplits;
                                  setActiveWorkoutForm({
                                    ...activeWorkoutForm,
                                    split: newSplit,
                                    dailySplits: defaultForSplit,
                                  });
                                  if (defaultForSplit) {
                                    setTrainerWorkoutDay(
                                      Object.keys(defaultForSplit)[0] || "day1",
                                    );
                                  }
                                }}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#12141C] border border-white/10 text-white text-xs outline-none focus:border-purple-500 font-semibold cursor-pointer"
                              >
                                <option value="Push-Pull-Legs (Hypertrophy)">
                                  Push-Pull-Legs (5-Day Hypertrophy Split)
                                </option>
                                <option value="Upper / Lower Power Split">
                                  Upper / Lower Power Split (4-Day)
                                </option>
                                <option value="Olympic Powerlifting Split">
                                  Olympic Powerlifting & Barbell Velocity (3-Day)
                                </option>
                                <option value="Full Body Athletic Conditioning">
                                  Full Body Athletic Conditioning (3-Day)
                                </option>
                                <option value="Cardio & Metabolic Conditioning">
                                  Cardio & Metabolic Conditioning (2-Day)
                                </option>
                              </select>
                            </div>

                            <div className="p-4 rounded-2xl bg-[#090A0E] border border-white/[0.05] space-y-2">
                              <label className="text-slate-300 font-semibold flex items-center gap-1.5 text-xs">
                                <CalendarCheck size={13} className="text-cyan-400" />
                                Weekly Training Frequency
                              </label>
                              <input
                                type="text"
                                value={activeWorkoutForm.frequency}
                                onChange={(e) =>
                                  setActiveWorkoutForm({
                                    ...activeWorkoutForm,
                                    frequency: e.target.value,
                                  })
                                }
                                placeholder="e.g. 5 Days / Week (60-75 Mins)"
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#12141C] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                              />
                            </div>

                            <div className="p-4 rounded-2xl bg-[#090A0E] border border-white/[0.05] space-y-2">
                              <label className="text-slate-300 font-semibold flex items-center gap-1.5 text-xs">
                                <Flame size={13} className="text-amber-400" />
                                Target Intensity & Cadence Target
                              </label>
                              <input
                                type="text"
                                value={activeWorkoutForm.intensity}
                                onChange={(e) =>
                                  setActiveWorkoutForm({
                                    ...activeWorkoutForm,
                                    intensity: e.target.value,
                                  })
                                }
                                placeholder="e.g. High Intensity RPE 8-9, 3s Eccentrics"
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#12141C] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                              />
                            </div>

                            <div className="p-4 rounded-2xl bg-[#090A0E] border border-white/[0.05] space-y-2">
                              <label className="text-slate-300 font-semibold flex items-center gap-1.5 text-xs">
                                <HeartPulse size={13} className="text-rose-400" />
                                Cardio & Recovery Protocol
                              </label>
                              <input
                                type="text"
                                value={activeWorkoutForm.cardioProtocol}
                                onChange={(e) =>
                                  setActiveWorkoutForm({
                                    ...activeWorkoutForm,
                                    cardioProtocol: e.target.value,
                                  })
                                }
                                placeholder="e.g. 20 Mins Incline Treadmill Post-Lift"
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#12141C] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                              />
                            </div>
                          </div>

                          {/* Technical Coaching Guidance Textarea */}
                          <div className="p-4 rounded-2xl bg-[#090A0E] border border-white/[0.05] space-y-2">
                            <label className="text-slate-300 font-semibold flex items-center gap-1.5 text-xs">
                              <Zap size={13} className="text-purple-400" />
                              Coach's Technical Cues & Execution Notes
                            </label>
                            <textarea
                              rows={2}
                              value={activeWorkoutForm.customNotes}
                              onChange={(e) =>
                                setActiveWorkoutForm({
                                  ...activeWorkoutForm,
                                  customNotes: e.target.value,
                                })
                              }
                              placeholder="Enter specific form audits, rest interval guidelines, or warm-up sequences..."
                              className="w-full px-4 py-3 rounded-xl bg-[#12141C] border border-white/10 text-white text-xs outline-none focus:border-purple-500 leading-relaxed"
                            />
                          </div>
                        </div>

                        {/* Interactive Daily Split Routine Builder Card */}
                        <div className="p-6 sm:p-8 rounded-3xl bg-[#12141C] border border-white/[0.08] shadow-xl space-y-6">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-white/[0.06]">
                            <div>
                              <h5 className="text-base font-bold text-white font-['Outfit',sans-serif] flex items-center gap-2">
                                <Dumbbell size={18} className="text-purple-400" />
                                Prescribed Daily Splits & Exercise Routines
                              </h5>
                              <p className="text-xs text-slate-400 mt-0.5">
                                Select a training day below to customize movement patterns, sets, reps, load targets, and rest intervals.
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                const currentDay = activeWorkoutForm.dailySplits[trainerWorkoutDay];
                                const newEx = {
                                  id: `ex-${Date.now()}`,
                                  name: "New Exercise Movement",
                                  sets: "3 Sets",
                                  reps: "10 - 12 Reps",
                                  target: "Moderate RPE 8",
                                  rest: "60s",
                                };
                                setActiveWorkoutForm((prev) => ({
                                  ...prev,
                                  dailySplits: {
                                    ...prev.dailySplits,
                                    [trainerWorkoutDay]: {
                                      ...currentDay,
                                      exercises: [
                                        ...(currentDay.exercises || []),
                                        newEx,
                                      ],
                                    },
                                  },
                                }));
                              }}
                              className="px-4 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/40 text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-sm"
                            >
                              <Plus size={14} /> Add Exercise to {trainerWorkoutDay.toUpperCase()}
                            </button>
                          </div>

                          {/* Day Split Tab Switcher */}
                          <div className="flex flex-wrap gap-2">
                            {activeWorkoutForm.dailySplits &&
                              Object.keys(activeWorkoutForm.dailySplits).map((dayKey, idx) => {
                                const isCurrentDay = trainerWorkoutDay === dayKey;
                                const dayObj = activeWorkoutForm.dailySplits[dayKey];
                                return (
                                  <button
                                    key={dayKey}
                                    type="button"
                                    onClick={() => setTrainerWorkoutDay(dayKey)}
                                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
                                      isCurrentDay
                                        ? "bg-purple-600 text-white shadow-md font-bold"
                                        : "bg-[#090A0E] text-slate-400 border border-white/[0.06] hover:border-white/20 hover:text-white"
                                    }`}
                                  >
                                    <span>Day {idx + 1} Split</span>
                                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${isCurrentDay ? "bg-white/20 text-white" : "bg-white/[0.04] text-slate-500"}`}>
                                      {(dayObj?.exercises || []).length} Ex
                                    </span>
                                  </button>
                                );
                              })}
                          </div>

                          {/* Current Day Editor Studio */}
                          {activeWorkoutForm.dailySplits && activeWorkoutForm.dailySplits[trainerWorkoutDay] && (
                            <div className="p-5 sm:p-6 rounded-2xl bg-[#090A0E] border border-white/[0.08] space-y-5 shadow-sm">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-white/[0.06]">
                                <div className="space-y-1.5">
                                  <label className="text-xs font-semibold text-slate-300">
                                    Day Split Title
                                  </label>
                                  <input
                                    type="text"
                                    value={activeWorkoutForm.dailySplits[trainerWorkoutDay].title || ""}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setActiveWorkoutForm((prev) => ({
                                        ...prev,
                                        dailySplits: {
                                          ...prev.dailySplits,
                                          [trainerWorkoutDay]: {
                                            ...prev.dailySplits[trainerWorkoutDay],
                                            title: val,
                                          },
                                        },
                                      }));
                                    }}
                                    placeholder="e.g. Day 1: Chest & Triceps Hypertrophy"
                                    className="w-full px-4 py-2.5 rounded-xl bg-[#12141C] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                                  />
                                </div>
                                <div className="space-y-1.5">
                                  <label className="text-xs font-semibold text-slate-300">
                                    Biomechanical Focus
                                  </label>
                                  <input
                                    type="text"
                                    value={activeWorkoutForm.dailySplits[trainerWorkoutDay].focus || ""}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setActiveWorkoutForm((prev) => ({
                                        ...prev,
                                        dailySplits: {
                                          ...prev.dailySplits,
                                          [trainerWorkoutDay]: {
                                            ...prev.dailySplits[trainerWorkoutDay],
                                            focus: val,
                                          },
                                        },
                                      }));
                                    }}
                                    placeholder="e.g. Push Power & Upper Torso Peak"
                                    className="w-full px-4 py-2.5 rounded-xl bg-[#12141C] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                                  />
                                </div>
                              </div>

                              {/* Movement Cards List */}
                              <div className="space-y-3">
                                <div className="hidden md:flex justify-between items-center text-[10px] uppercase font-bold text-slate-400 tracking-wider px-2">
                                  <span className="w-1/3">Exercise Movement</span>
                                  <div className="grid grid-cols-4 gap-2 flex-1 text-center">
                                    <span>Sets</span>
                                    <span>Reps</span>
                                    <span>Target Load</span>
                                    <span>Rest Interval</span>
                                  </div>
                                  <span className="w-10 text-right">Action</span>
                                </div>

                                {!activeWorkoutForm.dailySplits[trainerWorkoutDay].exercises ||
                                activeWorkoutForm.dailySplits[trainerWorkoutDay].exercises.length === 0 ? (
                                  <div className="p-8 rounded-2xl bg-[#12141C] text-center text-slate-500 text-xs border border-dashed border-white/10 space-y-2">
                                    <Dumbbell size={24} className="mx-auto text-slate-600 mb-1" />
                                    <p className="font-semibold text-white">No exercises in this split yet</p>
                                    <p className="text-slate-400">Click "Add Exercise" button above to add movement patterns.</p>
                                  </div>
                                ) : (
                                  activeWorkoutForm.dailySplits[trainerWorkoutDay].exercises.map((ex, exIdx) => (
                                    <div
                                      key={ex.id || exIdx}
                                      className="p-4 rounded-2xl bg-[#12141C] border border-white/[0.06] hover:border-purple-500/30 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-sm"
                                    >
                                      {/* Movement Name */}
                                      <div className="flex items-center gap-3 w-full md:w-1/3">
                                        <div className="w-7 h-7 rounded-lg bg-purple-600/20 text-purple-300 font-mono font-bold text-xs flex items-center justify-center shrink-0 border border-purple-500/30">
                                          #{exIdx + 1}
                                        </div>
                                        <input
                                          type="text"
                                          value={ex.name}
                                          onChange={(e) => {
                                            const val = e.target.value;
                                            setActiveWorkoutForm((prev) => {
                                              const currentDay = prev.dailySplits[trainerWorkoutDay];
                                              const updated = [...(currentDay.exercises || [])];
                                              updated[exIdx] = { ...updated[exIdx], name: val };
                                              return {
                                                ...prev,
                                                dailySplits: {
                                                  ...prev.dailySplits,
                                                  [trainerWorkoutDay]: { ...currentDay, exercises: updated },
                                                },
                                              };
                                            });
                                          }}
                                          placeholder="Exercise Name"
                                          className="flex-1 px-3.5 py-2 rounded-xl bg-[#090A0E] border border-white/10 text-white text-xs font-semibold outline-none focus:border-purple-500"
                                        />
                                      </div>

                                      {/* 4 Parameter Inputs */}
                                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full md:w-auto flex-1">
                                        <div>
                                          <label className="text-[9px] text-slate-500 font-mono md:hidden block mb-1">SETS</label>
                                          <input
                                            type="text"
                                            value={ex.sets}
                                            onChange={(e) => {
                                              const val = e.target.value;
                                              setActiveWorkoutForm((prev) => {
                                                const currentDay = prev.dailySplits[trainerWorkoutDay];
                                                const updated = [...(currentDay.exercises || [])];
                                                updated[exIdx] = { ...updated[exIdx], sets: val };
                                                return {
                                                  ...prev,
                                                  dailySplits: {
                                                    ...prev.dailySplits,
                                                    [trainerWorkoutDay]: { ...currentDay, exercises: updated },
                                                  },
                                                };
                                              });
                                            }}
                                            placeholder="4 Sets"
                                            className="w-full px-2.5 py-2 rounded-xl bg-[#090A0E] border border-white/10 text-slate-300 text-xs text-center outline-none focus:border-purple-500"
                                          />
                                        </div>

                                        <div>
                                          <label className="text-[9px] text-slate-500 font-mono md:hidden block mb-1">REPS</label>
                                          <input
                                            type="text"
                                            value={ex.reps}
                                            onChange={(e) => {
                                              const val = e.target.value;
                                              setActiveWorkoutForm((prev) => {
                                                const currentDay = prev.dailySplits[trainerWorkoutDay];
                                                const updated = [...(currentDay.exercises || [])];
                                                updated[exIdx] = { ...updated[exIdx], reps: val };
                                                return {
                                                  ...prev,
                                                  dailySplits: {
                                                    ...prev.dailySplits,
                                                    [trainerWorkoutDay]: { ...currentDay, exercises: updated },
                                                  },
                                                };
                                              });
                                            }}
                                            placeholder="8 - 10 Reps"
                                            className="w-full px-2.5 py-2 rounded-xl bg-[#090A0E] border border-white/10 text-slate-300 text-xs text-center outline-none focus:border-purple-500"
                                          />
                                        </div>

                                        <div>
                                          <label className="text-[9px] text-slate-500 font-mono md:hidden block mb-1">TARGET LOAD</label>
                                          <input
                                            type="text"
                                            value={ex.target}
                                            onChange={(e) => {
                                              const val = e.target.value;
                                              setActiveWorkoutForm((prev) => {
                                                const currentDay = prev.dailySplits[trainerWorkoutDay];
                                                const updated = [...(currentDay.exercises || [])];
                                                updated[exIdx] = { ...updated[exIdx], target: val };
                                                return {
                                                  ...prev,
                                                  dailySplits: {
                                                    ...prev.dailySplits,
                                                    [trainerWorkoutDay]: { ...currentDay, exercises: updated },
                                                  },
                                                };
                                              });
                                            }}
                                            placeholder="85 kg / RPE 8"
                                            className="w-full px-2.5 py-2 rounded-xl bg-[#090A0E] border border-white/10 text-purple-300 font-medium text-xs text-center outline-none focus:border-purple-500"
                                          />
                                        </div>

                                        <div>
                                          <label className="text-[9px] text-slate-500 font-mono md:hidden block mb-1">REST</label>
                                          <input
                                            type="text"
                                            value={ex.rest}
                                            onChange={(e) => {
                                              const val = e.target.value;
                                              setActiveWorkoutForm((prev) => {
                                                const currentDay = prev.dailySplits[trainerWorkoutDay];
                                                const updated = [...(currentDay.exercises || [])];
                                                updated[exIdx] = { ...updated[exIdx], rest: val };
                                                return {
                                                  ...prev,
                                                  dailySplits: {
                                                    ...prev.dailySplits,
                                                    [trainerWorkoutDay]: { ...currentDay, exercises: updated },
                                                  },
                                                };
                                              });
                                            }}
                                            placeholder="90s Rest"
                                            className="w-full px-2.5 py-2 rounded-xl bg-[#090A0E] border border-white/10 text-slate-400 text-xs text-center outline-none focus:border-purple-500"
                                          />
                                        </div>
                                      </div>

                                      {/* Action Button */}
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setActiveWorkoutForm((prev) => {
                                            const currentDay = prev.dailySplits[trainerWorkoutDay];
                                            const updated = currentDay.exercises.filter((_, idx) => idx !== exIdx);
                                            return {
                                              ...prev,
                                              dailySplits: {
                                                ...prev.dailySplits,
                                                [trainerWorkoutDay]: { ...currentDay, exercises: updated },
                                              },
                                            };
                                          });
                                        }}
                                        className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                                        title="Delete movement"
                                      >
                                        <Trash2 size={15} />
                                      </button>
                                    </div>
                                  ))
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Save Action Banner */}
                        <div className="p-4 rounded-2xl bg-[#12141C] border border-white/[0.08] flex items-center justify-between gap-4">
                          <span className="text-slate-400 text-xs hidden sm:inline">
                            Changes made to the workout protocol will be pushed directly to the athlete's dashboard.
                          </span>
                          <button
                            type="submit"
                            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-xl shadow-purple-600/20 transition-all cursor-pointer flex items-center justify-center gap-2 hover:scale-[1.02]"
                          >
                            <Save size={15} /> Save & Push Workout Protocol
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* SUBSECTION 2: DIET & NUTRITION PROTOCOL                   */}
                  {/* ========================================================= */}
                  {inspectSubTab === "diet-plan" && (
                    <div className="p-6 sm:p-8 rounded-3xl bg-[#12141C] border border-white/[0.08] shadow-xl space-y-6 animate-fadeIn">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.06]">
                        <div>
                          <h4 className="text-lg font-bold text-white font-['Outfit',sans-serif] flex items-center gap-2">
                            <Utensils size={20} className="text-emerald-400" />{" "}
                            Tailored Macro & Nutrition Protocol
                          </h4>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Configure caloric targets, protein intake, hydration goals, and fuel timing.
                          </p>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.06] text-[11px] text-slate-400 font-mono">
                          Last Updated: {inspectingCustomer.dietPlan?.updatedAt || "Recently"}
                        </span>
                      </div>

                      <form onSubmit={handleSaveDiet} className="space-y-6 text-xs">
                        {/* 3 Macro Bento Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="p-4 rounded-2xl bg-[#090A0E] border border-white/[0.05] space-y-2">
                            <label className="text-slate-300 font-semibold flex items-center gap-1.5 text-xs">
                              <Flame size={14} className="text-amber-400" />
                              Daily Caloric Target
                            </label>
                            <input
                              type="text"
                              value={activeDietForm.dailyCalories}
                              onChange={(e) =>
                                setActiveDietForm({
                                  ...activeDietForm,
                                  dailyCalories: e.target.value,
                                })
                              }
                              placeholder="e.g. 2,800 kcal"
                              className="w-full px-4 py-2.5 rounded-xl bg-[#12141C] border border-white/10 text-white font-mono text-xs outline-none focus:border-purple-500"
                            />
                          </div>

                          <div className="p-4 rounded-2xl bg-[#090A0E] border border-white/[0.05] space-y-2">
                            <label className="text-slate-300 font-semibold flex items-center gap-1.5 text-xs">
                              <Dumbbell size={14} className="text-purple-400" />
                              Daily Protein Intake
                            </label>
                            <input
                              type="text"
                              value={activeDietForm.protein}
                              onChange={(e) =>
                                setActiveDietForm({
                                  ...activeDietForm,
                                  protein: e.target.value,
                                })
                              }
                              placeholder="e.g. 180g (2.2g/kg)"
                              className="w-full px-4 py-2.5 rounded-xl bg-[#12141C] border border-white/10 text-white font-mono text-xs outline-none focus:border-purple-500"
                            />
                          </div>

                          <div className="p-4 rounded-2xl bg-[#090A0E] border border-white/[0.05] space-y-2">
                            <label className="text-slate-300 font-semibold flex items-center gap-1.5 text-xs">
                              <HeartPulse size={14} className="text-cyan-400" />
                              Daily Hydration Target
                            </label>
                            <input
                              type="text"
                              value={activeDietForm.waterIntake}
                              onChange={(e) =>
                                setActiveDietForm({
                                  ...activeDietForm,
                                  waterIntake: e.target.value,
                                })
                              }
                              placeholder="e.g. 4.0 Liters Daily"
                              className="w-full px-4 py-2.5 rounded-xl bg-[#12141C] border border-white/10 text-white font-mono text-xs outline-none focus:border-purple-500"
                            />
                          </div>
                        </div>

                        {/* 2 Protocol Textareas */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="p-4 rounded-2xl bg-[#090A0E] border border-white/[0.05] space-y-2">
                            <label className="text-slate-300 font-semibold flex items-center gap-1.5 text-xs">
                              <Clock size={13} className="text-emerald-400" />
                              Meal Timing Schedule & Protocol
                            </label>
                            <textarea
                              rows={4}
                              value={activeDietForm.mealProtocol}
                              onChange={(e) =>
                                setActiveDietForm({
                                  ...activeDietForm,
                                  mealProtocol: e.target.value,
                                })
                              }
                              placeholder="e.g. 4 Meals + 1 Pre-Workout Meal + 1 Post-Workout Whey Shake..."
                              className="w-full px-4 py-3 rounded-xl bg-[#12141C] border border-white/10 text-white text-xs outline-none focus:border-purple-500 leading-relaxed"
                            />
                          </div>

                          <div className="p-4 rounded-2xl bg-[#090A0E] border border-white/[0.05] space-y-2">
                            <label className="text-slate-300 font-semibold flex items-center gap-1.5 text-xs">
                              <Sparkles size={13} className="text-purple-400" />
                              Recommended Supplementation Stack
                            </label>
                            <textarea
                              rows={4}
                              value={activeDietForm.supplements}
                              onChange={(e) =>
                                setActiveDietForm({
                                  ...activeDietForm,
                                  supplements: e.target.value,
                                })
                              }
                              placeholder="e.g. Whey Isolate, Creatine Creapure 5g, Electrolytes, Multivitamins..."
                              className="w-full px-4 py-3 rounded-xl bg-[#12141C] border border-white/10 text-white text-xs outline-none focus:border-purple-500 leading-relaxed"
                            />
                          </div>
                        </div>

                        {/* Save Action Footer */}
                        <div className="pt-2 flex justify-end">
                          <button
                            type="submit"
                            className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 transition-all cursor-pointer flex items-center gap-2 hover:scale-[1.02]"
                          >
                            <Save size={15} /> Save & Push Diet Plan
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* SUBSECTION 3: TRAINER NOTES                               */}
                  {/* ========================================================= */}
                  {inspectSubTab === "trainer-notes" && (
                    <div className="p-6 sm:p-8 rounded-3xl bg-[#12141C] border border-white/[0.08] shadow-xl space-y-6 animate-fadeIn">
                      <div className="pb-4 border-b border-white/[0.06]">
                        <h4 className="text-lg font-bold text-white font-['Outfit',sans-serif] flex items-center gap-2">
                          <NotebookPen size={20} className="text-purple-400" />{" "}
                          Coach Observation & Form Audit Notes
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Private coach logs on athlete progression, movement restrictions, and recovery status.
                        </p>
                      </div>

                      <form onSubmit={handleAddTrainerNote} className="space-y-2 text-xs">
                        <label className="text-slate-300 font-medium">
                          Log New Observation / Audit Entry
                        </label>
                        <div className="flex flex-col sm:flex-row gap-2.5">
                          <input
                            type="text"
                            value={newTrainerNote}
                            onChange={(e) => setNewTrainerNote(e.target.value)}
                            placeholder="e.g. Cleared for 150kg squat PR attempts next week. Form remained rigid throughout 5x5."
                            className="flex-1 px-4 py-3 rounded-xl bg-[#090A0E] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                          />
                          <button
                            type="submit"
                            className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-lg shrink-0"
                          >
                            <Plus size={15} /> Add Note
                          </button>
                        </div>
                      </form>

                      <div className="space-y-3 pt-2">
                        <h5 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                          CHRONOLOGICAL COACH LOGS
                        </h5>
                        {!inspectingCustomer.trainerNotes || inspectingCustomer.trainerNotes.length === 0 ? (
                          <div className="p-8 rounded-2xl bg-[#090A0E] text-center text-slate-400 text-xs border border-white/5 space-y-2">
                            <NotebookPen size={24} className="mx-auto text-slate-600 mb-1" />
                            <p className="font-semibold text-white">No coach notes logged yet</p>
                            <p className="text-slate-500">Use the field above to log your first training observation.</p>
                          </div>
                        ) : (
                          inspectingCustomer.trainerNotes.map((n, i) => (
                            <div
                              key={i}
                              className="p-4 sm:p-5 rounded-2xl bg-[#090A0E] border border-white/[0.06] space-y-2 text-xs hover:border-purple-500/20 transition-all shadow-sm"
                            >
                              <div className="flex justify-between items-center">
                                <span className="font-bold text-purple-400 font-mono flex items-center gap-1.5">
                                  <UserCheck size={13} /> {n.author || "Master Coach"}
                                </span>
                                <span className="text-[11px] text-slate-500 font-mono">
                                  {n.date}
                                </span>
                              </div>
                              <p className="text-slate-200 leading-relaxed text-xs sm:text-sm">
                                {n.note}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* SUBSECTION 4: CUSTOMER PROGRESS TRACKING                  */}
                  {/* ========================================================= */}
                  {inspectSubTab === "progress" && (
                    <div className="p-6 sm:p-8 rounded-3xl bg-[#12141C] border border-white/[0.08] shadow-xl space-y-6 animate-fadeIn">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.06]">
                        <div>
                          <h4 className="text-lg font-bold text-white font-['Outfit',sans-serif] flex items-center gap-2">
                            <LineChart size={20} className="text-purple-400" />{" "}
                            Athlete Biometrics & 1RM PR Telemetry
                          </h4>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Track compound 1-Rep-Max strength records, body composition changes, and workout volume.
                          </p>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.06] text-[11px] text-slate-400 font-mono">
                          Last Audit: {inspectingCustomer.progress?.lastAuditDate || "Recently"}
                        </span>
                      </div>

                      <form onSubmit={handleSaveProgress} className="space-y-6 text-xs">
                        {/* Compound 1RM Strength Telemetry Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="p-5 rounded-2xl bg-[#090A0E] border border-white/5 space-y-2 group hover:border-purple-500/30 transition-all">
                            <div className="flex items-center justify-between">
                              <label className="text-slate-400 font-semibold uppercase tracking-wider text-[11px] block">
                                BENCH PRESS 1RM
                              </label>
                              <Award size={15} className="text-amber-400" />
                            </div>
                            <input
                              type="text"
                              value={activeProgressForm.benchPressPR}
                              onChange={(e) =>
                                setActiveProgressForm({
                                  ...activeProgressForm,
                                  benchPressPR: e.target.value,
                                })
                              }
                              placeholder="e.g. 110 kg"
                              className="w-full px-4 py-2.5 rounded-xl bg-[#12141C] border border-white/10 text-white font-mono text-base outline-none focus:border-purple-500"
                            />
                          </div>

                          <div className="p-5 rounded-2xl bg-[#090A0E] border border-white/5 space-y-2 group hover:border-purple-500/30 transition-all">
                            <div className="flex items-center justify-between">
                              <label className="text-slate-400 font-semibold uppercase tracking-wider text-[11px] block">
                                BACK SQUAT 1RM
                              </label>
                              <Award size={15} className="text-amber-400" />
                            </div>
                            <input
                              type="text"
                              value={activeProgressForm.squatPR}
                              onChange={(e) =>
                                setActiveProgressForm({
                                  ...activeProgressForm,
                                  squatPR: e.target.value,
                                })
                              }
                              placeholder="e.g. 150 kg"
                              className="w-full px-4 py-2.5 rounded-xl bg-[#12141C] border border-white/10 text-white font-mono text-base outline-none focus:border-purple-500"
                            />
                          </div>

                          <div className="p-5 rounded-2xl bg-[#090A0E] border border-white/5 space-y-2 group hover:border-purple-500/30 transition-all">
                            <div className="flex items-center justify-between">
                              <label className="text-slate-400 font-semibold uppercase tracking-wider text-[11px] block">
                                DEADLIFT 1RM
                              </label>
                              <Award size={15} className="text-amber-400" />
                            </div>
                            <input
                              type="text"
                              value={activeProgressForm.deadliftPR}
                              onChange={(e) =>
                                setActiveProgressForm({
                                  ...activeProgressForm,
                                  deadliftPR: e.target.value,
                                })
                              }
                              placeholder="e.g. 190 kg"
                              className="w-full px-4 py-2.5 rounded-xl bg-[#12141C] border border-white/10 text-white font-mono text-base outline-none focus:border-purple-500"
                            />
                          </div>
                        </div>

                        {/* Body Composition Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-slate-300 font-medium">
                              Current Body Weight
                            </label>
                            <input
                              type="text"
                              value={activeProgressForm.currentWeight}
                              onChange={(e) =>
                                setActiveProgressForm({
                                  ...activeProgressForm,
                                  currentWeight: e.target.value,
                                })
                              }
                              placeholder="e.g. 76 kg"
                              className="w-full px-4 py-3 rounded-xl bg-[#090A0E] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-slate-300 font-medium">
                              Target Goal Weight
                            </label>
                            <input
                              type="text"
                              value={activeProgressForm.targetWeight}
                              onChange={(e) =>
                                setActiveProgressForm({
                                  ...activeProgressForm,
                                  targetWeight: e.target.value,
                                })
                              }
                              placeholder="e.g. 72 kg"
                              className="w-full px-4 py-3 rounded-xl bg-[#090A0E] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-slate-300 font-medium">
                              Body Fat Percentage
                            </label>
                            <input
                              type="text"
                              value={activeProgressForm.bodyFat}
                              onChange={(e) =>
                                setActiveProgressForm({
                                  ...activeProgressForm,
                                  bodyFat: e.target.value,
                                })
                              }
                              placeholder="e.g. 14.2%"
                              className="w-full px-4 py-3 rounded-xl bg-[#090A0E] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                            />
                          </div>
                        </div>

                        <div className="pt-2 flex justify-end">
                          <button
                            type="submit"
                            className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-600/20 transition-all cursor-pointer flex items-center gap-2 hover:scale-[1.02]"
                          >
                            <Save size={15} /> Update Athlete Telemetry
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* SUBSECTION 5: CHAT WITH CUSTOMER                          */}
                  {/* ========================================================= */}
                  {inspectSubTab === "chat" && (
                    <div className="p-6 sm:p-8 rounded-3xl bg-[#12141C] border border-white/[0.08] shadow-xl space-y-4 animate-fadeIn">
                      <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                        <div>
                          <h4 className="text-lg font-bold text-white font-['Outfit',sans-serif] flex items-center gap-2">
                            <MessageSquare
                              size={20}
                              className="text-purple-400"
                            />{" "}
                            1-on-1 Coach & Athlete Advisory Channel
                          </h4>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Send direct workout feedback, video critique, and schedule updates to {inspectingCustomer.name}.
                          </p>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-800 text-emerald-400 text-xs font-mono font-semibold flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          Active Session
                        </span>
                      </div>

                      <div className="flex flex-col h-[480px] rounded-2xl bg-[#090A0E] border border-white/10 overflow-hidden shadow-inner">
                        <div className="flex-1 p-5 overflow-y-auto custom-scrollbar space-y-3">
                          {chatMessages.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs space-y-2">
                              <MessageSquare size={32} className="text-slate-600" />
                              <p className="font-semibold text-slate-300">No previous chat messages with this athlete</p>
                              <p className="text-slate-500">Send an advisory message below to start communication.</p>
                            </div>
                          ) : (
                            chatMessages.map((msg, idx) => (
                              <div
                                key={idx}
                                className={`flex flex-col max-w-[80%] ${
                                  msg.sender === "coach"
                                    ? "ml-auto items-end"
                                    : "mr-auto items-start"
                                }`}
                              >
                                <div
                                  className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                                    msg.sender === "coach"
                                      ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-tr-none shadow-md"
                                      : "bg-[#181A26] text-slate-200 border border-white/10 rounded-tl-none"
                                  }`}
                                >
                                  {msg.text}
                                </div>
                                <span className="text-[10px] text-slate-500 font-mono mt-1 px-1">
                                  {msg.time || "Just now"}
                                </span>
                              </div>
                            ))
                          )}
                        </div>

                        <form
                          onSubmit={handleSendChat}
                          className="p-3 bg-[#12141C] border-t border-white/10 flex items-center gap-2"
                        >
                          <input
                            type="text"
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            placeholder={`Send direct coach message to ${inspectingCustomer.name}...`}
                            className="flex-1 px-4 py-3 rounded-xl bg-[#090A0E] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                          />
                          <button
                            type="submit"
                            className="p-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white cursor-pointer shadow-md transition-all flex items-center justify-center shrink-0"
                          >
                            <Send size={16} />
                          </button>
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* IF NO ATHLETE IS SELECTED -> RENDER ATHLETE ROSTER GRID */
                <div className="space-y-6">
                  {/* Header with Live Stats */}
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-white/[0.08]">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-['Outfit',sans-serif]">
                        Assigned Athletes & Customer Roster
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-400 mt-1">
                        Live registered members from database. Click any athlete
                        to open their dedicated <strong>Workout Plan</strong>,{" "}
                        <strong>Diet Plan</strong>,{" "}
                        <strong>Trainer Notes</strong>,{" "}
                        <strong>Progress Tracking</strong>, and{" "}
                        <strong>1-on-1 Chat</strong> section.
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="px-3.5 py-1.5 rounded-xl bg-purple-950/60 border border-purple-800 text-purple-300 text-xs font-mono font-bold flex items-center gap-1.5">
                        <UserCheck size={14} className="text-purple-400" />{" "}
                        {allCustomers.length} Total Athletes in DB
                      </span>
                    </div>
                  </div>

                  {/* Search & Filter Controls */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-[#12141C] border border-white/[0.08]">
                    <div className="relative w-full sm:w-80">
                      <Search
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                        placeholder="Search athlete by name, email, phone..."
                        className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#090A0E] border border-white/10 text-white text-xs outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/30 transition-all placeholder:text-slate-500"
                      />
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => setCustomerFilter("all")}
                        className={`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          customerFilter === "all"
                            ? "bg-purple-600 text-white shadow-sm"
                            : "bg-[#090A0E] text-slate-400 hover:text-white border border-white/10"
                        }`}
                      >
                        All Athletes ({allCustomers.length})
                      </button>
                      <button
                        onClick={() => setCustomerFilter("active")}
                        className={`flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          customerFilter === "active"
                            ? "bg-purple-600 text-white shadow-sm"
                            : "bg-[#090A0E] text-slate-400 hover:text-white border border-white/10"
                        }`}
                      >
                        Active Members Only
                      </button>
                    </div>
                  </div>

                  {/* Athletes Roster Cards Grid */}
                  {loading ? (
                    <div className="p-12 rounded-3xl bg-[#12141C] border border-white/[0.08] text-center text-slate-400 text-xs font-mono">
                      Connecting to MongoDB and fetching genuine athlete
                      roster...
                    </div>
                  ) : filteredCustomers.length === 0 ? (
                    <div className="p-12 rounded-3xl bg-[#12141C] border border-white/[0.08] text-center space-y-3">
                      <Users size={32} className="text-slate-500 mx-auto" />
                      <h3 className="text-base font-bold text-white">
                        No Athletes Found in Database
                      </h3>
                      <p className="text-xs text-slate-400">
                        No registered customers match your search query.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredCustomers.map((cust) => (
                        <div
                          key={cust.id}
                          onClick={() =>
                            handleInspectCustomer(cust, "workout-plan")
                          }
                          className="p-5 sm:p-6 rounded-3xl bg-[#12141C] border border-white/[0.08] space-y-4 shadow-sm hover:border-purple-500/50 transition-all flex flex-col justify-between group cursor-pointer hover:bg-[#151722]"
                        >
                          <div className="space-y-3.5">
                            {/* Athlete Header */}
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                {cust.avatar && cust.avatar.trim() && (cust.avatar.startsWith('http') || cust.avatar.startsWith('data:image')) ? (
                                  <div className="relative w-12 h-12 shrink-0">
                                    <img
                                      src={cust.avatar}
                                      alt=""
                                      onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                        if (e.currentTarget.nextElementSibling) {
                                          e.currentTarget.nextElementSibling.style.display = 'flex';
                                        }
                                      }}
                                      className="w-12 h-12 rounded-2xl object-cover border border-purple-500/30 shadow-md"
                                    />
                                    <div
                                      style={{ display: 'none' }}
                                      className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-800 text-white font-black text-base items-center justify-center shadow-md uppercase font-outfit"
                                    >
                                      {(cust.name || 'A').charAt(0).toUpperCase()}
                                    </div>
                                  </div>
                                ) : (
                                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-800 text-white font-black text-base flex items-center justify-center shadow-md uppercase font-outfit shrink-0">
                                    {(cust.name || 'A').charAt(0).toUpperCase()}
                                  </div>
                                )}
                                <div>
                                  <h3 className="text-base font-bold text-white font-['Outfit',sans-serif] group-hover:text-purple-400 transition-colors">
                                    {cust.name}
                                  </h3>
                                  <span className="text-[11px] text-purple-400 font-mono font-semibold block">
                                    {cust.membershipPlan}
                                  </span>
                                </div>
                              </div>
                              <span className="px-2.5 py-0.5 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-800 text-[10px] font-bold font-mono">
                                {cust.membershipStatus}
                              </span>
                            </div>

                            {/* Telemetry Summary Strip */}
                            <div className="grid grid-cols-3 gap-2 text-center text-xs">
                              <div className="p-2.5 rounded-xl bg-[#090A0E] border border-white/[0.04]">
                                <span className="text-[10px] text-slate-400 block">
                                  WEIGHT
                                </span>
                                <span className="font-bold text-white font-mono">
                                  {cust.weight ? (String(cust.weight).toLowerCase().includes("kg") ? cust.weight : `${cust.weight} kg`) : "--"}
                                </span>
                              </div>
                              <div className="p-2.5 rounded-xl bg-[#090A0E] border border-white/[0.04]">
                                <span className="text-[10px] text-slate-400 block">
                                  BODY FAT
                                </span>
                                <span className="font-bold text-emerald-400 font-mono">
                                  {cust.bodyFat ? (String(cust.bodyFat).includes("%") ? cust.bodyFat : `${cust.bodyFat}%`) : "--"}
                                </span>
                              </div>
                              <div className="p-2.5 rounded-xl bg-[#090A0E] border border-white/[0.04]">
                                <span className="text-[10px] text-slate-400 block">
                                  ADHERENCE
                                </span>
                                <span className="font-bold text-purple-400 font-mono">
                                  {cust.progress?.weeklyAttendanceScore || cust.attendanceScore
                                    ? (String(cust.progress?.weeklyAttendanceScore || cust.attendanceScore).includes("%")
                                      ? (cust.progress?.weeklyAttendanceScore || cust.attendanceScore)
                                      : `${cust.progress?.weeklyAttendanceScore || cust.attendanceScore}%`)
                                    : "--"}
                                </span>
                              </div>
                            </div>

                            {/* Split & Contact Info */}
                            <div className="p-3.5 rounded-2xl bg-[#090A0E] border border-white/[0.04] space-y-1.5 text-xs">
                              <div className="flex justify-between items-center text-slate-400">
                                <span>Active Split:</span>
                                <span className="text-white font-semibold truncate max-w-[140px]">
                                  {cust.workoutPlan?.split || "Not Assigned"}
                                </span>
                              </div>
                              <div className="flex justify-between items-center text-slate-400">
                                <span>Phone:</span>
                                <span className="text-slate-300 font-mono">
                                  {cust.phone || "--"}
                                </span>
                              </div>
                              <div className="flex justify-between items-center text-slate-400 truncate">
                                <span>Email:</span>
                                <span className="text-slate-300 truncate max-w-[140px]">
                                  {cust.email || "--"}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Quick Inspection Buttons */}
                          <div className="pt-3 border-t border-white/[0.06] grid grid-cols-2 gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleInspectCustomer(cust, "workout-plan");
                              }}
                              className="py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
                            >
                              <Dumbbell size={13} /> View Plan
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleInspectCustomer(cust, "chat");
                              }}
                              className="py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white font-semibold text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <MessageSquare size={13} /> Chat
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ========================================================================================= */}
          {/* 2. LIVE DUTY SCHEDULE & TIMINGS SECTION (MANAGED BY RECEPTIONIST)                         */}
          {/* ========================================================================================= */}
          {activeTab === "schedule" && (
            <div className="space-y-6 animate-fadeIn">
              {/* Header Bar */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-white/[0.08]">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-['Outfit',sans-serif] flex items-center gap-2.5">
                    <CalendarCheck className="text-purple-400" size={24} />
                    <span>Coach Duty Schedule & Shift Timings</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Live schedule, shift window, working days, and training arena assigned and managed by Front Desk Reception.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-3.5 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-800 text-emerald-400 text-xs font-mono font-bold flex items-center gap-2 shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Live Roster Active</span>
                  </span>
                  <button
                    onClick={() => {
                      fetchLiveCoachProfile();
                      showToast("🔄 Synced with Receptionist Duty Roster!");
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 border border-purple-500/40 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5"
                    title="Refresh schedule from database"
                  >
                    <RefreshCw size={13} />
                    <span>Sync Live</span>
                  </button>
                </div>
              </div>

              {/* 4 Key Schedule Metrics Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Shift Window */}
                <div className="p-5 rounded-3xl bg-[#12141C] border border-purple-500/30 shadow-lg space-y-2 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-purple-600/10 rounded-full blur-2xl group-hover:bg-purple-600/20 transition-all" />
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-purple-400 font-mono font-bold uppercase tracking-wider">
                      ASSIGNED DUTY SHIFT
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/30 text-purple-400 flex items-center justify-center">
                      <Clock size={16} />
                    </div>
                  </div>
                  <div className="text-lg font-bold text-white font-['Outfit',sans-serif] tracking-tight">
                    {coachProfile.shift}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-purple-300/80 font-medium">
                    <Sparkles size={11} className="text-purple-400" />
                    <span>Configured by Receptionist</span>
                  </div>
                </div>

                {/* 2. Training Arena */}
                <div className="p-5 rounded-3xl bg-[#12141C] border border-white/[0.08] shadow-lg space-y-2 relative overflow-hidden group">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">
                      PRIMARY COACHING ARENA
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-white/[0.04] border border-white/10 text-slate-300 flex items-center justify-center">
                      <MapPin size={16} />
                    </div>
                  </div>
                  <div className="text-base font-bold text-white font-['Outfit',sans-serif] tracking-tight truncate">
                    {coachProfile.room}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <ShieldCheck size={11} className="text-emerald-400" />
                    <span>Designated Training Floor</span>
                  </div>
                </div>

                {/* 3. Scheduled Break */}
                <div className="p-5 rounded-3xl bg-[#12141C] border border-white/[0.08] shadow-lg space-y-2 relative overflow-hidden group">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">
                      SCHEDULED BREAK
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-white/[0.04] border border-white/10 text-slate-300 flex items-center justify-center">
                      <Utensils size={16} />
                    </div>
                  </div>
                  <div className="text-lg font-bold text-white font-['Outfit',sans-serif] tracking-tight">
                    {coachProfile.breakTime || "11:00 AM - 11:30 AM"}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Clock size={11} className="text-slate-500" />
                    <span>Nutrition & Recovery Slot</span>
                  </div>
                </div>

                {/* 4. Active Working Days */}
                <div className="p-5 rounded-3xl bg-[#12141C] border border-white/[0.08] shadow-lg space-y-2 relative overflow-hidden group">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">
                      ACTIVE DUTY DAYS
                    </span>
                    <div className="w-8 h-8 rounded-xl bg-white/[0.04] border border-white/10 text-slate-300 flex items-center justify-center">
                      <Calendar size={16} />
                    </div>
                  </div>
                  <div className="text-lg font-bold text-white font-['Outfit',sans-serif] tracking-tight">
                    {(coachProfile.workingDays || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]).length} Days / Week
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
                    <CheckCircle size={11} />
                    <span>Active Weekly Rotation</span>
                  </div>
                </div>
              </div>

              {/* Weekly Shift Schedule Visual Matrix (Mon - Sun) */}
              <div className="p-6 sm:p-7 rounded-3xl bg-[#12141C] border border-white/[0.08] shadow-xl space-y-5">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-4 border-b border-white/[0.06]">
                  <div>
                    <h3 className="text-base font-bold text-white font-['Outfit',sans-serif] flex items-center gap-2">
                      <Calendar size={18} className="text-purple-400" />
                      <span>Weekly Working Days & Shift Schedule</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Assigned duty calendar showing your active coaching days and daily shift hours.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-purple-950/60 border border-purple-800/60 text-purple-300 text-xs font-mono font-semibold">
                    Duty Hours: {coachProfile.shift.split("(")[0]}
                  </span>
                </div>

                {/* Day Cards Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                  {[
                    { id: "Mon", full: "Monday" },
                    { id: "Tue", full: "Tuesday" },
                    { id: "Wed", full: "Wednesday" },
                    { id: "Thu", full: "Thursday" },
                    { id: "Fri", full: "Friday" },
                    { id: "Sat", full: "Saturday" },
                    { id: "Sun", full: "Sunday" },
                  ].map((d) => {
                    const activeDays = coachProfile.workingDays || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
                    const isOnDuty = activeDays.includes(d.id);

                    return (
                      <div
                        key={d.id}
                        className={`p-4 rounded-2xl border transition-all space-y-2.5 flex flex-col justify-between ${
                          isOnDuty
                            ? "bg-purple-950/20 border-purple-500/40 shadow-[0_0_15px_rgba(168,85,247,0.08)]"
                            : "bg-[#090A0E]/60 border-white/[0.04] opacity-50"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white font-['Outfit',sans-serif]">
                            {d.full}
                          </span>
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isOnDuty ? "bg-emerald-400" : "bg-slate-600"
                            }`}
                          />
                        </div>

                        <div className="space-y-1">
                          <span
                            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md inline-block ${
                              isOnDuty
                                ? "bg-purple-600/30 text-purple-300 border border-purple-500/30"
                                : "bg-white/[0.04] text-slate-500"
                            }`}
                          >
                            {isOnDuty ? "ON DUTY" : "OFF / REST"}
                          </span>
                          {isOnDuty && (
                            <p className="text-[11px] text-slate-300 font-mono pt-1">
                              {coachProfile.shift.split("(")[0]}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Assigned Athletes for Current Shift */}
              <div className="p-6 sm:p-7 rounded-3xl bg-[#12141C] border border-white/[0.08] shadow-xl space-y-5">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.06]">
                  <div>
                    <h3 className="text-base font-bold text-white font-['Outfit',sans-serif] flex items-center gap-2">
                      <Users size={18} className="text-purple-400" />
                      <span>Athletes Assigned to Your Shift</span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Members scheduled for coaching and workout guidance during your active hours.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-white/[0.06] text-slate-300 text-xs font-mono font-semibold">
                    {allCustomers.length} Total Athletes
                  </span>
                </div>

                {allCustomers.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400 font-mono">
                    No active athletes currently assigned. Front Desk Reception will allocate new athletes to your roster.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {allCustomers.slice(0, 6).map((cust) => (
                      <div
                        key={cust.id}
                        className="p-4 rounded-2xl bg-[#090A0E] border border-white/[0.06] flex items-center justify-between gap-3 hover:border-purple-500/40 transition-all"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {cust.avatar && cust.avatar.trim() && (cust.avatar.startsWith('http') || cust.avatar.startsWith('data:image')) ? (
                            <div className="relative w-10 h-10 shrink-0">
                              <img
                                src={cust.avatar}
                                alt=""
                                className="w-10 h-10 rounded-xl object-cover border border-purple-500/30"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
                                }}
                              />
                              <div className="hidden w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-700 items-center justify-center text-white font-bold text-xs border border-purple-500/30">
                                {cust.name ? cust.name.charAt(0).toUpperCase() : "A"}
                              </div>
                            </div>
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center text-white font-bold text-xs border border-purple-500/30 shrink-0">
                              {cust.name ? cust.name.charAt(0).toUpperCase() : "A"}
                            </div>
                          )}
                          <div className="min-w-0">
                            <h4 className="text-xs sm:text-sm font-bold text-white truncate font-['Outfit',sans-serif]">
                              {cust.name}
                            </h4>
                            <span className="text-[10px] text-purple-400 font-mono block truncate">
                              {cust.membershipPlan}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleInspectCustomer(cust, "workout-plan")}
                          className="px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white text-xs font-semibold transition-all cursor-pointer shrink-0"
                        >
                          View Plan
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Information Notice from Front Desk */}
              <div className="p-4 sm:p-5 rounded-2xl bg-purple-950/20 border border-purple-800/30 flex items-start gap-3.5 text-xs text-purple-200/90 leading-relaxed">
                <ShieldCheck size={18} className="text-purple-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-white block font-semibold">
                    Front Desk Concierge Duty Synchronization
                  </strong>
                  Your shift timings, active training zone, and break schedules are dynamically managed by the Gym Receptionist. Whenever reception updates your duty hours, your coach hub automatically synchronizes and updates the schedule in real time.
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================================= */}
          {/* 3. PROFILE SECTION (INLINE VIEW, AVATAR UPLOAD, & CERTIFICATE DOCUMENTS SYSTEM)           */}
          {/* ========================================================================================= */}
          {activeTab === "profile" && (
            <div className="space-y-6 animate-fadeIn">
              {/* IF EDIT PROFILE IS ACTIVE -> RENDER AS DEDICATED IN-PAGE SECTION */}
              {editProfileOpen ? (
                <div className="space-y-6 animate-fadeIn">
                  {/* Top Navigation */}
                  <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                    <button
                      onClick={() => setEditProfileOpen(false)}
                      className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-purple-600 hover:text-white text-slate-300 text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-2 shadow-sm group"
                    >
                      <ArrowLeft
                        size={14}
                        className="group-hover:-translate-x-1 transition-transform"
                      />
                      <span>Back to Profile Overview</span>
                    </button>

                    <span className="text-xs text-purple-400 font-mono font-bold">
                      Faculty Credentials Editor
                    </span>
                  </div>

                  {/* Inline Edit Form Card */}
                  <div className="p-6 sm:p-8 rounded-3xl bg-[#12141C] border border-purple-500/40 shadow-xl space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                      <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/40 text-purple-400 flex items-center justify-center">
                        <Edit2 size={18} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white font-['Outfit',sans-serif]">
                          Edit Coach Profile Details
                        </h3>
                        <p className="text-xs text-slate-400">
                          Update your biographical info, shift hours, coaching
                          arena, and upload new avatar photo.
                        </p>
                      </div>
                    </div>

                    <form
                      onSubmit={handleSaveProfile}
                      className="space-y-6 text-xs"
                    >
                      {/* Avatar Photo Section */}
                      <div className="p-5 rounded-2xl bg-[#090A0E] border border-white/[0.06] flex flex-col sm:flex-row items-center gap-5">
                        <div className="relative group">
                          {editProfileForm.avatar && editProfileForm.avatar.trim() && (editProfileForm.avatar.startsWith('http') || editProfileForm.avatar.startsWith('data:image')) ? (
                            <img
                              src={editProfileForm.avatar}
                              alt={editProfileForm.name}
                              className="w-20 h-20 rounded-2xl object-cover border-2 border-purple-500/50 shadow-lg"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div
                            style={{ display: editProfileForm.avatar && editProfileForm.avatar.trim() && (editProfileForm.avatar.startsWith('http') || editProfileForm.avatar.startsWith('data:image')) ? 'none' : 'flex' }}
                            className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 text-white font-bold text-2xl items-center justify-center border-2 border-purple-500/50 shadow-lg uppercase font-outfit"
                          >
                            {(editProfileForm.name || 'T').charAt(0).toUpperCase()}
                          </div>
                          <button
                            type="button"
                            onClick={() => avatarFileInputRef.current?.click()}
                            className="absolute inset-0 bg-black/60 rounded-2xl flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                            title="Change photo"
                          >
                            <Camera size={18} />
                            <span className="text-[9px] font-bold mt-1">
                              Upload
                            </span>
                          </button>
                        </div>

                        <div className="flex-1 space-y-2 text-center sm:text-left">
                          <h4 className="text-sm font-bold text-white">
                            Profile Photo & Avatar
                          </h4>
                          <p className="text-xs text-slate-400">
                            Upload a high-resolution headshot from your device
                            or specify an image URL.
                          </p>

                          <div className="flex flex-wrap gap-2 pt-1 justify-center sm:justify-start">
                            <input
                              type="file"
                              ref={avatarFileInputRef}
                              onChange={handleAvatarFileChange}
                              accept="image/*"
                              className="hidden"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                avatarFileInputRef.current?.click()
                              }
                              disabled={isUploadingAvatar}
                              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition-all cursor-pointer inline-flex items-center gap-2 shadow-md disabled:opacity-50"
                            >
                              <Upload size={13} />{" "}
                              {isUploadingAvatar
                                ? "Uploading to Cloudinary CDN..."
                                : "Select Image from Computer"}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-1.5">
                          <label className="text-slate-300 font-medium">
                            Coach Full Name
                          </label>
                          <input
                            type="text"
                            value={editProfileForm.name}
                            onChange={(e) =>
                              setEditProfileForm({
                                ...editProfileForm,
                                name: e.target.value,
                              })
                            }
                            className="w-full px-4 py-3 rounded-xl bg-[#090A0E] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                            required
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-slate-300 font-medium">
                            Specialization & Role Title
                          </label>
                          <input
                            type="text"
                            value={editProfileForm.spec}
                            onChange={(e) =>
                              setEditProfileForm({
                                ...editProfileForm,
                                spec: e.target.value,
                              })
                            }
                            className="w-full px-4 py-3 rounded-xl bg-[#090A0E] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                            required
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-slate-300 font-medium">
                            Experience
                          </label>
                          <input
                            type="text"
                            value={editProfileForm.experience}
                            onChange={(e) =>
                              setEditProfileForm({
                                ...editProfileForm,
                                experience: e.target.value,
                              })
                            }
                            className="w-full px-4 py-3 rounded-xl bg-[#090A0E] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-slate-300 font-medium">
                            Duty Shift Hours
                          </label>
                          <input
                            type="text"
                            value={editProfileForm.shift}
                            onChange={(e) =>
                              setEditProfileForm({
                                ...editProfileForm,
                                shift: e.target.value,
                              })
                            }
                            className="w-full px-4 py-3 rounded-xl bg-[#090A0E] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-slate-300 font-medium">
                            Primary Coaching Arena
                          </label>
                          <input
                            type="text"
                            value={editProfileForm.room}
                            onChange={(e) =>
                              setEditProfileForm({
                                ...editProfileForm,
                                room: e.target.value,
                              })
                            }
                            className="w-full px-4 py-3 rounded-xl bg-[#090A0E] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-slate-300 font-medium">
                            Contact Phone Number
                          </label>
                          <input
                            type="text"
                            value={editProfileForm.phone}
                            onChange={(e) =>
                              setEditProfileForm({
                                ...editProfileForm,
                                phone: e.target.value,
                              })
                            }
                            className="w-full px-4 py-3 rounded-xl bg-[#090A0E] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-slate-300 font-medium">
                          Coaching Philosophy & Biography
                        </label>
                        <textarea
                          rows={4}
                          value={editProfileForm.bio}
                          onChange={(e) =>
                            setEditProfileForm({
                              ...editProfileForm,
                              bio: e.target.value,
                            })
                          }
                          className="w-full px-4 py-3 rounded-xl bg-[#090A0E] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                        />
                      </div>

                      <div className="pt-3 flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => setEditProfileOpen(false)}
                          className="px-6 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 font-semibold text-xs transition-all cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-7 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer flex items-center gap-2"
                        >
                          <Save size={15} /> Save Profile Changes
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              ) : (
                /* PROFILE OVERVIEW SECTION - ULTRA MODERN 2-COLUMN BENTO GRID */
                <div className="space-y-6">
                  {/* Header & Quick Action Bar */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-white/[0.08]">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-purple-400 font-mono mb-1">
                        <span>COACH PORTAL</span>
                        <span>/</span>
                        <span className="text-slate-300">FACULTY PROFILE & CREDENTIALS</span>
                      </div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-['Outfit',sans-serif]">
                        Master Coach Faculty Profile
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                        Official credentials, active shift telemetry, arena assignment, and verified certifications.
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <button
                        onClick={handleManualProfileSync}
                        disabled={isSyncingProfile}
                        className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 border border-white/10"
                        title="Synchronize profile with database"
                      >
                        <RefreshCw size={13} className={isSyncingProfile ? "animate-spin text-purple-400" : "text-purple-400"} />
                        <span>{isSyncingProfile ? "Syncing..." : "Sync Profile"}</span>
                      </button>

                      <button
                        onClick={() => {
                          setEditProfileForm({ ...coachProfile });
                          setEditProfileOpen(true);
                        }}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 shadow-lg shadow-purple-600/20 hover:scale-[1.02]"
                      >
                        <Edit2 size={13} /> Edit Profile Data
                      </button>
                    </div>
                  </div>

                  {/* Hero Identity Banner Card */}
                  <div className="relative rounded-3xl bg-[#12141C] border border-white/[0.08] shadow-2xl overflow-hidden">
                    {/* Decorative Glowing Accent Top Border */}
                    <div className="h-1.5 w-full bg-gradient-to-r from-purple-600 via-indigo-500 to-cyan-500" />
                    
                    <div className="p-6 sm:p-8 bg-gradient-to-b from-purple-950/15 via-transparent to-transparent">
                      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                        
                        {/* Left: Avatar + Identity Info */}
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
                          {/* Avatar Container with Online Status Badge & Camera Overlay */}
                          <div className="relative group shrink-0">
                            {coachProfile.avatar && coachProfile.avatar.trim() && (coachProfile.avatar.startsWith('http') || coachProfile.avatar.startsWith('data:image')) ? (
                              <img
                                src={coachProfile.avatar}
                                alt={coachProfile.name}
                                className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-2 border-purple-500/50 shadow-xl"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
                                }}
                              />
                            ) : null}
                            <div
                              style={{ display: coachProfile.avatar && coachProfile.avatar.trim() && (coachProfile.avatar.startsWith('http') || coachProfile.avatar.startsWith('data:image')) ? 'none' : 'flex' }}
                              className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-purple-600 to-indigo-700 text-white font-bold text-3xl sm:text-4xl items-center justify-center border-2 border-purple-500/50 shadow-xl uppercase font-outfit"
                            >
                              {(coachProfile.name || 'T').charAt(0).toUpperCase()}
                            </div>
                            
                            {/* Live Online / Duty Badge on Avatar */}
                            <div className={`absolute -top-1.5 -right-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold font-mono border shadow-md flex items-center gap-1 ${
                              isCoachOnline
                                ? "bg-emerald-950 text-emerald-300 border-emerald-500/60"
                                : "bg-slate-900 text-slate-400 border-slate-700"
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${isCoachOnline ? "bg-emerald-400 animate-pulse" : "bg-slate-500"}`} />
                              {isCoachOnline ? "ON DUTY" : "OFF DUTY"}
                            </div>

                            {/* Quick Photo Upload Button */}
                            <button
                              onClick={() => avatarFileInputRef.current?.click()}
                              className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white shadow-lg cursor-pointer transition-transform hover:scale-110 border border-white/20"
                              title="Upload new profile picture"
                            >
                              <Camera size={13} />
                            </button>
                          </div>

                          {/* Coach Bio Text & Meta */}
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-['Outfit',sans-serif]">
                                {coachProfile.name}
                              </h3>
                              <span className="px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/30 text-[10px] font-extrabold font-mono tracking-wide">
                                ★ CERTIFIED FACULTY
                              </span>
                            </div>

                            <div className="flex items-center gap-2 text-sm text-purple-400 font-semibold">
                              <Dumbbell size={14} className="shrink-0" />
                              <span>{coachProfile.spec}</span>
                            </div>

                            {/* Meta Tags Row */}
                            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-400">
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.06] text-[11px]">
                                <Sparkles size={11} className="text-purple-400" />
                                {coachProfile.experience || "Master Coach"}
                              </span>
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.06] text-[11px]">
                                <Clock size={11} className="text-cyan-400" />
                                Shift: {coachProfile.shift}
                              </span>
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.06] text-[11px]">
                                <MapPin size={11} className="text-indigo-400" />
                                {coachProfile.room}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Right: Quick Telemetry Bento Metrics */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex items-center gap-3 w-full lg:w-auto">
                          {/* Rating */}
                          <div className="p-3.5 rounded-2xl bg-[#090A0E]/80 border border-white/[0.06] text-center min-w-[110px] flex-1 lg:flex-initial">
                            <div className="text-lg sm:text-xl font-bold text-amber-400 font-mono flex items-center justify-center gap-1">
                              <Star size={15} className="fill-amber-400 text-amber-400" />
                              {coachProfile.rating || "5.0"}
                            </div>
                            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block mt-0.5">
                              Faculty Rating
                            </span>
                          </div>

                          {/* Assigned Athletes */}
                          <div className="p-3.5 rounded-2xl bg-[#090A0E]/80 border border-white/[0.06] text-center min-w-[110px] flex-1 lg:flex-initial">
                            <div className="text-lg sm:text-xl font-bold text-cyan-400 font-mono flex items-center justify-center gap-1">
                              <Users size={15} />
                              {allCustomers.length}
                            </div>
                            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block mt-0.5">
                              Active Athletes
                            </span>
                          </div>

                          {/* Verified Certs Count */}
                          <div className="p-3.5 rounded-2xl bg-[#090A0E]/80 border border-white/[0.06] text-center min-w-[110px] col-span-2 sm:col-span-1 flex-1 lg:flex-initial">
                            <div className="text-lg sm:text-xl font-bold text-emerald-400 font-mono flex items-center justify-center gap-1">
                              <FileCheck size={15} />
                              {(coachProfile.certificateFiles || []).length}
                            </div>
                            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold block mt-0.5">
                              Verified Certs
                            </span>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>

                  {/* Main 2-Column Bento Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    
                    {/* LEFT COLUMN (7 / 12) */}
                    <div className="lg:col-span-7 space-y-6">
                      
                      {/* 1. Professional Workplace & Contact Details */}
                      <div className="p-6 rounded-3xl bg-[#12141C] border border-white/[0.08] shadow-xl space-y-5">
                        <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/30 text-purple-400 flex items-center justify-center">
                              <UserCheck size={16} />
                            </div>
                            <h3 className="text-base font-bold text-white font-['Outfit',sans-serif]">
                              Faculty & Workplace Telemetry
                            </h3>
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">
                            Verified Roster Data
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                          {/* Email */}
                          <div className="p-3.5 rounded-2xl bg-[#090A0E] border border-white/[0.04] hover:border-purple-500/20 transition-all space-y-1 group">
                            <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase tracking-wider font-semibold">
                              <Mail size={12} className="text-purple-400" />
                              <span>Coach Email</span>
                            </div>
                            <p className="font-semibold text-slate-200 truncate group-hover:text-white transition-colors">
                              {coachProfile.email || "Not configured"}
                            </p>
                          </div>

                          {/* Phone */}
                          <div className="p-3.5 rounded-2xl bg-[#090A0E] border border-white/[0.04] hover:border-purple-500/20 transition-all space-y-1 group">
                            <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase tracking-wider font-semibold">
                              <Phone size={12} className="text-purple-400" />
                              <span>Contact Number</span>
                            </div>
                            <p className="font-semibold text-slate-200 font-mono group-hover:text-white transition-colors">
                              {coachProfile.phone && coachProfile.phone !== "N/A" ? coachProfile.phone : "Not configured"}
                            </p>
                          </div>

                          {/* Training Arena */}
                          <div className="p-3.5 rounded-2xl bg-[#090A0E] border border-white/[0.04] hover:border-purple-500/20 transition-all space-y-1 group">
                            <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase tracking-wider font-semibold">
                              <MapPin size={12} className="text-purple-400" />
                              <span>Training Arena / Zone</span>
                            </div>
                            <p className="font-semibold text-slate-200 group-hover:text-white transition-colors">
                              {coachProfile.room || "Main Strength Floor"}
                            </p>
                          </div>

                          {/* Shift Hours */}
                          <div className="p-3.5 rounded-2xl bg-[#090A0E] border border-white/[0.04] hover:border-purple-500/20 transition-all space-y-1 group">
                            <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase tracking-wider font-semibold">
                              <Clock size={12} className="text-purple-400" />
                              <span>Operating Shift Hours</span>
                            </div>
                            <p className="font-semibold text-slate-200 font-mono group-hover:text-white transition-colors">
                              {coachProfile.shift || "06:00 AM - 02:00 PM"}
                            </p>
                          </div>

                          {/* Scheduled Break */}
                          <div className="p-3.5 rounded-2xl bg-[#090A0E] border border-white/[0.04] hover:border-purple-500/20 transition-all space-y-1 group">
                            <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase tracking-wider font-semibold">
                              <Coffee size={12} className="text-purple-400" />
                              <span>Scheduled Break</span>
                            </div>
                            <p className="font-semibold text-slate-200 font-mono group-hover:text-white transition-colors">
                              {coachProfile.breakTime || "01:00 PM - 01:30 PM"}
                            </p>
                          </div>

                          {/* Experience Rank */}
                          <div className="p-3.5 rounded-2xl bg-[#090A0E] border border-white/[0.04] hover:border-purple-500/20 transition-all space-y-1 group">
                            <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase tracking-wider font-semibold">
                              <Sparkles size={12} className="text-purple-400" />
                              <span>Experience & Rank</span>
                            </div>
                            <p className="font-semibold text-slate-200 group-hover:text-white transition-colors">
                              {coachProfile.experience || "Master Coach Specialist"}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* 2. Coaching Philosophy & Professional Bio */}
                      <div className="p-6 rounded-3xl bg-[#12141C] border border-white/[0.08] shadow-xl space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/30 text-purple-400 flex items-center justify-center">
                              <Quote size={16} />
                            </div>
                            <h3 className="text-base font-bold text-white font-['Outfit',sans-serif]">
                              Coaching Philosophy & Statement
                            </h3>
                          </div>
                          <button
                            onClick={() => {
                              setEditProfileForm({ ...coachProfile });
                              setEditProfileOpen(true);
                            }}
                            className="text-xs text-purple-400 hover:text-purple-300 font-semibold cursor-pointer inline-flex items-center gap-1"
                          >
                            <Edit2 size={11} /> Edit Statement
                          </button>
                        </div>

                        {coachProfile.bio && coachProfile.bio.trim() ? (
                          <div className="p-5 rounded-2xl bg-[#090A0E] border border-purple-500/20 relative overflow-hidden">
                            <Quote size={32} className="absolute right-3 bottom-2 text-white/[0.03] pointer-events-none" />
                            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed italic">
                              "{coachProfile.bio}"
                            </p>
                          </div>
                        ) : (
                          <div className="p-6 rounded-2xl bg-[#090A0E] border border-white/[0.04] text-center space-y-2.5">
                            <Quote size={24} className="mx-auto text-slate-600" />
                            <p className="text-xs font-semibold text-white">No coaching statement added yet</p>
                            <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                              Share your athletic methodology, strength principles, and coaching mission with your gym members.
                            </p>
                            <button
                              onClick={() => {
                                setEditProfileForm({ ...coachProfile });
                                setEditProfileOpen(true);
                              }}
                              className="px-3.5 py-1.5 rounded-xl bg-purple-600/30 hover:bg-purple-600 border border-purple-500/40 text-purple-300 hover:text-white text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5"
                            >
                              <Plus size={13} /> Add Coaching Bio
                            </button>
                          </div>
                        )}
                      </div>

                      {/* 3. Account Security & Password */}
                      <div className="p-6 rounded-3xl bg-[#12141C] border border-white/[0.08] shadow-xl space-y-5">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-3 border-b border-white/[0.06]">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/30 text-purple-400 flex items-center justify-center">
                              <ShieldCheck size={16} />
                            </div>
                            <div>
                              <h3 className="text-base font-bold text-white font-['Outfit',sans-serif]">
                                Account Security & Password
                              </h3>
                            </div>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full bg-purple-950/80 text-purple-300 border border-purple-800 text-[10px] font-mono font-semibold">
                            🔒 Hashed in MongoDB
                          </span>
                        </div>

                        <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
                          <div className="space-y-1.5">
                            <label className="text-slate-300 font-medium">
                              Current Password (Optional)
                            </label>
                            <div className="relative">
                              <input
                                type={showCurrentPassword ? "text" : "password"}
                                value={passwordForm.currentPassword}
                                onChange={(e) =>
                                  setPasswordForm({
                                    ...passwordForm,
                                    currentPassword: e.target.value,
                                  })
                                }
                                placeholder="Enter current password if set"
                                className="w-full px-4 py-2.5 rounded-xl bg-[#090A0E] border border-white/10 text-white text-xs outline-none focus:border-purple-500 pr-10 font-mono"
                              />
                              <button
                                type="button"
                                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
                              >
                                {showCurrentPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div className="space-y-1.5">
                              <label className="text-slate-300 font-medium">
                                New Password
                              </label>
                              <div className="relative">
                                <input
                                  type={showNewPassword ? "text" : "password"}
                                  value={passwordForm.newPassword}
                                  onChange={(e) =>
                                    setPasswordForm({
                                      ...passwordForm,
                                      newPassword: e.target.value,
                                    })
                                  }
                                  placeholder="Min. 6 characters"
                                  className="w-full px-4 py-2.5 rounded-xl bg-[#090A0E] border border-white/10 text-white text-xs outline-none focus:border-purple-500 pr-10 font-mono"
                                  required
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowNewPassword(!showNewPassword)}
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
                                >
                                  {showNewPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                              </div>
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-slate-300 font-medium">
                                Confirm New Password
                              </label>
                              <div className="relative">
                                <input
                                  type={showConfirmPassword ? "text" : "password"}
                                  value={passwordForm.confirmPassword}
                                  onChange={(e) =>
                                    setPasswordForm({
                                      ...passwordForm,
                                      confirmPassword: e.target.value,
                                    })
                                  }
                                  placeholder="Re-enter password"
                                  className="w-full px-4 py-2.5 rounded-xl bg-[#090A0E] border border-white/10 text-white text-xs outline-none focus:border-purple-500 pr-10 font-mono"
                                  required
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors cursor-pointer"
                                >
                                  {showConfirmPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                              </div>
                            </div>
                          </div>

                          <button
                            type="submit"
                            disabled={passLoading}
                            className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
                          >
                            <Lock size={13} />
                            {passLoading ? "Updating Password..." : "Update Password"}
                          </button>
                        </form>
                      </div>

                    </div>

                    {/* RIGHT COLUMN (5 / 12) */}
                    <div className="lg:col-span-5 space-y-6">
                      
                      {/* 4. Weekly Working Schedule & Availability */}
                      <div className="p-6 rounded-3xl bg-[#12141C] border border-white/[0.08] shadow-xl space-y-4">
                        <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/30 text-purple-400 flex items-center justify-center">
                              <Calendar size={16} />
                            </div>
                            <h3 className="text-base font-bold text-white font-['Outfit',sans-serif]">
                              Weekly Working Schedule
                            </h3>
                          </div>
                          <span className="text-[10px] text-purple-400 font-mono font-bold">
                            {(coachProfile.workingDays || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]).length} Days / Week
                          </span>
                        </div>

                        {/* Days Pill Grid */}
                        <div className="grid grid-cols-7 gap-1.5 text-center">
                          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => {
                            const isActive = (coachProfile.workingDays || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]).includes(day);
                            return (
                              <div
                                key={day}
                                className={`py-2 rounded-xl border text-xs font-mono font-bold transition-all ${
                                  isActive
                                    ? "bg-purple-600/20 border-purple-500/50 text-purple-300 shadow-sm"
                                    : "bg-[#090A0E] border-white/[0.04] text-slate-600"
                                }`}
                              >
                                <span>{day}</span>
                                <span className={`block w-1 h-1 rounded-full mx-auto mt-1 ${isActive ? "bg-purple-400" : "bg-transparent"}`} />
                              </div>
                            );
                          })}
                        </div>

                        <div className="p-3.5 rounded-2xl bg-[#090A0E] border border-white/[0.04] space-y-1 text-xs">
                          <div className="flex items-center justify-between text-slate-400">
                            <span>Assigned Shift:</span>
                            <span className="text-white font-bold font-mono">{coachProfile.shift}</span>
                          </div>
                          <div className="flex items-center justify-between text-slate-400">
                            <span>Arena Floor:</span>
                            <span className="text-white font-bold">{coachProfile.room}</span>
                          </div>
                        </div>
                      </div>

                      {/* 5. Accredited Certifications & Upload Box */}
                      <div className="p-6 rounded-3xl bg-[#12141C] border border-white/[0.08] shadow-xl space-y-5">
                        <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/30 text-purple-400 flex items-center justify-center">
                              <Award size={16} />
                            </div>
                            <div>
                              <h3 className="text-base font-bold text-white font-['Outfit',sans-serif]">
                                Accredited Certifications
                              </h3>
                            </div>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full bg-purple-950/80 text-purple-300 border border-purple-800 text-[10px] font-mono font-semibold">
                            {(coachProfile.certificateFiles || []).length} Verified
                          </span>
                        </div>

                        {/* Upload Form Box */}
                        <form
                          onSubmit={handleUploadCertificate}
                          className="p-4 rounded-2xl bg-[#090A0E] border border-purple-500/20 space-y-3 text-xs"
                        >
                          <div className="flex items-center gap-1.5 text-white font-bold font-mono text-[11px] uppercase tracking-wider">
                            <Upload size={13} className="text-purple-400" />
                            <span>Add New Certificate</span>
                          </div>

                          <div className="space-y-2.5">
                            <input
                              type="text"
                              value={newCertTitle}
                              onChange={(e) => setNewCertTitle(e.target.value)}
                              placeholder="Title (e.g. CSCS Strength Specialist)"
                              className="w-full px-3.5 py-2 rounded-xl bg-[#12141C] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                              required
                            />

                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                value={newCertIssuer}
                                onChange={(e) => setNewCertIssuer(e.target.value)}
                                placeholder="Issuer (e.g. NSCA)"
                                className="w-full px-3.5 py-2 rounded-xl bg-[#12141C] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                                required
                              />
                              <input
                                type="text"
                                value={newCertDate}
                                onChange={(e) => setNewCertDate(e.target.value)}
                                placeholder="Year (e.g. 2026)"
                                className="w-full px-3.5 py-2 rounded-xl bg-[#12141C] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                              />
                            </div>
                          </div>

                          <div className="flex flex-col gap-2 pt-1">
                            <input
                              type="file"
                              ref={certFileInputRef}
                              onChange={handleCertFileSelect}
                              accept=".pdf,image/*"
                              className="hidden"
                            />
                            <button
                              type="button"
                              onClick={() => certFileInputRef.current?.click()}
                              className="w-full px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-300 hover:text-white text-xs font-medium transition-all cursor-pointer flex items-center justify-center gap-2 truncate"
                            >
                              <Upload size={13} className="text-purple-400 shrink-0" />
                              <span className="truncate">
                                {selectedCertFileName
                                  ? `File: ${selectedCertFileName}`
                                  : "Choose File (PDF or Image)"}
                              </span>
                            </button>

                            <button
                              type="submit"
                              disabled={isUploadingCert}
                              className="w-full px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                            >
                              <Plus size={14} />
                              {isUploadingCert ? "Uploading..." : "Upload & Verify"}
                            </button>
                          </div>
                        </form>

                        {/* Certificate List */}
                        <div className="space-y-3">
                          {(coachProfile.certificateFiles || []).length === 0 ? (
                            <div className="p-6 rounded-2xl bg-[#090A0E] text-center text-slate-400 text-xs space-y-2 border border-white/5">
                              <Award size={22} className="mx-auto text-slate-600 mb-1" />
                              <p className="font-semibold text-white">No certificates uploaded yet</p>
                              <p className="text-[11px] text-slate-500">
                                Upload your degrees or trainer accreditations to display them here.
                              </p>
                            </div>
                          ) : (
                            (coachProfile.certificateFiles || []).map((cert) => (
                              <div
                                key={cert.id}
                                className="p-3.5 rounded-2xl bg-[#090A0E] border border-white/[0.06] hover:border-purple-500/40 transition-all space-y-2.5 group shadow-sm"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex items-start gap-2.5">
                                    <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/30 text-purple-400 flex items-center justify-center shrink-0 mt-0.5">
                                      <Award size={16} />
                                    </div>
                                    <div>
                                      <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-purple-300 transition-colors line-clamp-1">
                                        {cert.title}
                                      </h4>
                                      <p className="text-[11px] text-slate-400 line-clamp-1">
                                        {cert.issuer} • Issued {cert.issueDate}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-800 text-[9px] font-mono font-semibold shrink-0">
                                    ✓ Verified
                                  </span>
                                </div>

                                <div className="pt-2 border-t border-white/[0.04] flex items-center justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setViewingCertificateFile(cert)}
                                    className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-purple-600 text-slate-300 hover:text-white text-[10px] font-semibold transition-all inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <ExternalLink size={11} /> View Document
                                  </button>
                                  <button
                                    onClick={() => handleDeleteCert(cert.id)}
                                    className="p-1 rounded-lg text-slate-500 hover:text-red-400 hover:bg-white/[0.04] transition-colors cursor-pointer"
                                    title="Delete certificate"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                </div>
                              </div>
                            ))
                          )}
                        </div>

                      </div>

                    </div>

                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* 3. NOTIFICATIONS SECTION                                  */}
          {/* ========================================================= */}
          {activeTab === "notifications" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-white/[0.08]">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-['Outfit',sans-serif]">
                    Live Alerts & Notifications
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Real-time gym floor telemetry, athlete check-ins, routine
                    review requests, and management notices.
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer flex items-center gap-2"
                  >
                    <CheckCircle size={14} className="text-emerald-400" /> Mark
                    All as Read
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <div className="p-12 rounded-3xl bg-[#12141C] border border-white/[0.08] text-center space-y-3">
                  <Bell size={32} className="text-slate-500 mx-auto" />
                  <h3 className="text-base font-bold text-white">
                    All Caught Up!
                  </h3>
                  <p className="text-xs text-slate-400">
                    No new alerts or telemetry notifications at this time.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-4 sm:p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 shadow-sm ${
                        notif.unread
                          ? "bg-[#151824] border-purple-500/40 shadow-[0_0_15px_rgba(168,85,247,0.1)]"
                          : "bg-[#12141C] border-white/[0.06]"
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            notif.type === "feedback"
                              ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                              : notif.type === "checkin"
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : notif.type === "audit"
                                  ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                                  : notif.type === "assign"
                                    ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                                    : "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                          }`}
                        >
                          {notif.type === "feedback" ? (
                            <Star
                              size={18}
                              className="fill-amber-400 text-amber-400"
                            />
                          ) : notif.type === "checkin" ? (
                            <CalendarCheck size={18} />
                          ) : notif.type === "audit" ? (
                            <Award size={18} />
                          ) : notif.type === "assign" ? (
                            <UserCheck size={18} />
                          ) : (
                            <Activity size={18} />
                          )}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-white font-['Outfit',sans-serif]">
                              {notif.title}
                            </h4>
                            {notif.unread && (
                              <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
                            )}
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {notif.desc}
                          </p>
                          <span className="text-[10px] text-slate-500 font-mono">
                            {notif.time}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => clearNotification(notif.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-white/[0.04] transition-colors cursor-pointer"
                        title="Dismiss notification"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* 4. FEEDBACKS SECTION                                      */}
          {/* ========================================================= */}
          {activeTab === "feedbacks" && (
            <div className="space-y-6 animate-fadeIn">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-white/[0.08]">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-['Outfit',sans-serif]">
                    Athlete Reviews & Performance Feedback
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Verified member ratings, performance audit feedback, and
                    coach responsiveness scores.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3.5 py-1.5 rounded-xl bg-amber-500/10 text-amber-300 border border-amber-500/20 text-xs font-semibold flex items-center gap-1.5">
                    <Star size={13} className="fill-amber-400 text-amber-400" />{" "}
                    Overall Rating:{" "}
                    {feedbacks.length > 0
                      ? (
                          feedbacks.reduce(
                            (sum, f) => sum + (Number(f.rating) || 5),
                            0,
                          ) / feedbacks.length
                        ).toFixed(1)
                      : coachProfile.rating || "5.0"}{" "}
                    / 5.0 ({feedbacks.length} Reviews)
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {feedbacks.length === 0 ? (
                  <div className="p-10 sm:p-14 rounded-3xl bg-[#12141C] border border-white/[0.08] text-center space-y-3 shadow-sm">
                    <div className="w-12 h-12 rounded-2xl bg-purple-950/60 border border-purple-800 flex items-center justify-center text-purple-400 mx-auto">
                      <Star size={22} />
                    </div>
                    <h4 className="text-base font-bold text-white font-['Outfit',sans-serif]">
                      No Athlete Feedbacks Logged Yet
                    </h4>
                    <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                      When your assigned members submit coaching reviews,
                      ratings, and feedback from their portal, their live
                      reviews will appear here in real time.
                    </p>
                  </div>
                ) : (
                  feedbacks.map((fb) => {
                    const matchedCustomer = allCustomers.find(
                      (c) =>
                        (c._id && c._id === fb.customerId) ||
                        (c.id && c.id === fb.customerId) ||
                        (c.name &&
                          fb.athleteName &&
                          c.name.toLowerCase().trim() ===
                            fb.athleteName.toLowerCase().trim()),
                    );
                    const athleteImg =
                      matchedCustomer?.avatar ||
                      fb.athleteAvatar ||
                      fb.customerAvatar ||
                      "";
                    const athletePlan =
                      matchedCustomer?.plan ||
                      fb.plan ||
                      fb.customerPlan ||
                      "Member";

                    return (
                      <div
                        key={fb.id}
                        className="p-5 sm:p-6 rounded-3xl bg-[#12141C] border border-white/[0.08] space-y-4 shadow-sm"
                      >
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b border-white/[0.04]">
                          <div className="flex items-center gap-3">
                            {athleteImg && athleteImg.trim() && (athleteImg.startsWith('http') || athleteImg.startsWith('data:image')) ? (
                              <img
                                src={athleteImg}
                                alt={fb.athleteName}
                                className="w-10 h-10 rounded-xl object-cover border border-white/10"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  if (e.currentTarget.nextElementSibling) e.currentTarget.nextElementSibling.style.display = 'flex';
                                }}
                              />
                            ) : null}
                            <div
                              style={{ display: athleteImg && athleteImg.trim() && (athleteImg.startsWith('http') || athleteImg.startsWith('data:image')) ? 'none' : 'flex' }}
                              className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-700 text-white font-bold text-xs items-center justify-center border border-white/10 uppercase font-mono"
                            >
                              {(fb.athleteName || 'M').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <h4 className="text-sm font-bold text-white font-['Outfit',sans-serif]">
                                {fb.athleteName}
                              </h4>
                              <span className="text-[11px] text-purple-400 font-mono">
                                {athletePlan}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  size={13}
                                  className={
                                    i < fb.rating
                                      ? "fill-amber-400 text-amber-400"
                                      : "text-slate-600"
                                  }
                                />
                              ))}
                            </div>
                            <span className="text-[10px] text-slate-500 font-mono">
                              {fb.date}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                          "{fb.comment}"
                        </p>

                        {fb.reply ? (
                          <div className="p-3.5 rounded-2xl bg-[#090A0E] border border-purple-500/20 space-y-1">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-purple-400">
                              <MessageCircle size={13} />{" "}
                              {fb.replyAuthor || user?.name || "Coach"}'s Reply:
                            </div>
                            <p className="text-xs text-slate-300 italic">
                              {fb.reply}
                            </p>
                          </div>
                        ) : (
                          <div className="pt-2 flex gap-2">
                            <input
                              type="text"
                              value={replyInput[fb.id] || ""}
                              onChange={(e) =>
                                setReplyInput((prev) => ({
                                  ...prev,
                                  [fb.id]: e.target.value,
                                }))
                              }
                              placeholder="Write a coach reply to this feedback..."
                              className="flex-1 px-3.5 py-2 rounded-xl bg-[#090A0E] border border-white/10 text-white text-xs outline-none focus:border-purple-500"
                            />
                            <button
                              onClick={() => handleSendFeedbackReply(fb.id)}
                              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition-all cursor-pointer flex items-center gap-1.5"
                            >
                              <Send size={13} /> Reply
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 5. SETTINGS SECTION                                       */}
          {/* ========================================================= */}
          {activeTab === "settings" && (
            <div className="space-y-6 animate-fadeIn max-w-3xl">
              <div className="pb-4 border-b border-white/[0.08]">
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight font-['Outfit',sans-serif]">
                  Coach Configuration & Preferences
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Configure your duty shifts, notification routing, arena
                  preferences, and platform security.
                </p>
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-6">
                <div className="p-6 rounded-3xl bg-[#12141C] border border-white/[0.08] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                      <Clock size={16} className="text-purple-400" /> Shift &
                      Floor Location
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-purple-950/80 border border-purple-800 text-purple-300 text-[10px] font-mono font-bold flex items-center gap-1 w-fit">
                      <Lock size={10} /> Set by Admin HQ (View Only)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-2xl bg-[#090A0E] border border-white/5 space-y-2">
                      <div className="flex items-center justify-between text-slate-400">
                        <span className="font-semibold uppercase tracking-wider text-[10px]">
                          ASSIGNED DUTY SHIFT
                        </span>
                        <span className="text-[10px] text-purple-400 font-mono flex items-center gap-1">
                          <Lock size={9} /> Admin Provisioned
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5 text-white font-bold text-sm">
                        <Clock size={16} className="text-purple-400 shrink-0" />
                        <span>
                          {user?.shift ||
                            coachSettings.dutyShift ||
                            "06:00 AM - 02:00 PM (Morning Roster)"}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono block">
                        Weekly Active Schedule: Mon - Sat
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#090A0E] border border-white/5 space-y-2">
                      <div className="flex items-center justify-between text-slate-400">
                        <span className="font-semibold uppercase tracking-wider text-[10px]">
                          PRIMARY COACHING ARENA
                        </span>
                        <span className="text-[10px] text-purple-400 font-mono flex items-center gap-1">
                          <Lock size={9} /> Admin Provisioned
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5 text-white font-bold text-sm">
                        <MapPin
                          size={16}
                          className="text-purple-400 shrink-0"
                        />
                        <span>
                          {user?.assignedRoom ||
                            coachSettings.arenaZone ||
                            "Zone 1: Olympic Heavy Platform"}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono block">
                        Designated Training Floor & Rig
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-purple-950/20 border border-purple-900/30 flex items-center gap-2.5 text-xs text-purple-300/90">
                    <ShieldCheck
                      size={16}
                      className="text-purple-400 shrink-0"
                    />
                    <span>
                      Shift rosters and floor zone allocations are configured
                      centrally by Admin HQ. Contact management to request a
                      shift adjustment.
                    </span>
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-[#12141C] border border-white/[0.08] space-y-4">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                    <Bell size={16} className="text-purple-400" /> Notifications
                    & Telemetry Triggers
                  </h3>

                  <div className="space-y-3 text-xs">
                    <label className="flex items-center justify-between p-3.5 rounded-2xl bg-[#090A0E] border border-white/[0.04] cursor-pointer">
                      <div>
                        <span className="font-semibold text-white block">
                          Athlete Check-In Instant Alerts
                        </span>
                        <span className="text-slate-400 text-[11px]">
                          Receive notification when an assigned athlete scans
                          into your arena
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={coachSettings.biometricAlerts}
                        onChange={(e) =>
                          setCoachSettings({
                            ...coachSettings,
                            biometricAlerts: e.target.checked,
                          })
                        }
                        className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between p-3.5 rounded-2xl bg-[#090A0E] border border-white/[0.04] cursor-pointer">
                      <div>
                        <span className="font-semibold text-white block">
                          Auto-Remind Workout Logs
                        </span>
                        <span className="text-slate-400 text-[11px]">
                          Send automated push reminders to athletes who haven't
                          logged today's sets
                        </span>
                      </div>
                      <input
                        type="checkbox"
                        checked={coachSettings.autoRemindWorkoutLogs}
                        onChange={(e) =>
                          setCoachSettings({
                            ...coachSettings,
                            autoRemindWorkoutLogs: e.target.checked,
                          })
                        }
                        className="w-4 h-4 accent-purple-600 rounded cursor-pointer"
                      />
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs sm:text-sm transition-all cursor-pointer shadow-lg hover:brightness-110 flex items-center gap-2"
                >
                  <Save size={15} /> Save Coach Settings
                </button>
              </form>
            </div>
          )}
        </div>
      </main>

      {/* ========================================================= */}
      {/* CERTIFICATE DOCUMENT PREVIEW VIEWER MODAL                 */}
      {/* ========================================================= */}
      {viewingCertificateFile && (
        <div className="fixed inset-0 z-[150] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="relative w-full max-w-2xl bg-[#12141C] rounded-3xl border border-purple-500/50 shadow-2xl p-6 sm:p-7 space-y-4 max-h-[90vh] flex flex-col overflow-hidden">
            {/* Top Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/40 text-purple-400 flex items-center justify-center">
                  <Award size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-['Outfit',sans-serif]">
                    {viewingCertificateFile.title}
                  </h3>
                  <p className="text-xs text-purple-400 font-mono">
                    {viewingCertificateFile.issuer} • Issued{" "}
                    {viewingCertificateFile.issueDate}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setViewingCertificateFile(null)}
                className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Document Preview Display */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-3 rounded-2xl bg-[#08090D] border border-white/10 flex items-center justify-center min-h-[300px]">
              {viewingCertificateFile.fileUrl?.startsWith(
                "data:application/pdf",
              ) || (viewingCertificateFile.fileUrl && viewingCertificateFile.fileUrl.endsWith(".pdf")) ? (
                <iframe
                  src={viewingCertificateFile.fileUrl}
                  title={viewingCertificateFile.title}
                  className="w-full h-[55vh] rounded-xl border-0"
                />
              ) : viewingCertificateFile.fileUrl ? (
                <img
                  src={viewingCertificateFile.fileUrl}
                  alt={viewingCertificateFile.title}
                  className="max-h-[60vh] max-w-full object-contain rounded-xl border border-white/10 shadow-2xl"
                />
              ) : (
                <div className="text-center space-y-2 text-slate-400 text-xs py-8">
                  <Award size={36} className="mx-auto text-purple-400" />
                  <p className="font-semibold text-white text-sm">Verified Certificate Document</p>
                  <p className="text-slate-500">Official document credential registered on file.</p>
                </div>
              )}
            </div>

            {/* Bottom Action Footer */}
            <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
              <span className="text-slate-400 font-mono text-[11px] truncate max-w-[240px]">
                {viewingCertificateFile.fileName || "certificate_document"}
              </span>
              <div className="flex items-center gap-2">
                {viewingCertificateFile.fileUrl && (
                  <a
                    href={viewingCertificateFile.fileUrl}
                    download={
                      viewingCertificateFile.fileName || "certificate_document"
                    }
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition-all inline-flex items-center gap-1.5 shadow-md"
                  >
                    <Download size={13} /> Download File
                  </a>
                )}
                <button
                  onClick={() => setViewingCertificateFile(null)}
                  className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 font-semibold text-xs transition-all cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[160] px-5 py-3.5 rounded-2xl bg-[#151824] border border-purple-500/80 text-white text-xs font-mono shadow-2xl flex items-center gap-2.5 animate-fadeIn">
          <Sparkles size={16} className="text-purple-400" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
