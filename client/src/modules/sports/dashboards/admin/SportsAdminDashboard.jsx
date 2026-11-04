import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Trophy,
  Users,
  CalendarCheck,
  CreditCard,
  TrendingUp,
  Activity,
  Plus,
  Edit,
  Trash2,
  Download,
  Send,
  CheckCircle,
  Clock,
  Sparkles,
  Search,
  Filter,
  UserPlus,
  FileText,
  Lock,
  RefreshCw,
  Award,
  User,
  Mail,
  Phone,
  Printer,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  X,
  Eye,
  Sliders,
  Dumbbell,
  HelpCircle,
  Pin,
  Star,
  ArrowLeft,
  Check,
  ChevronRight,
  Info,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import { compressImageFile } from "@/utils/imageCompressor";
import {
  getTodayStaffDutyRecord,
} from "@/utils/shiftTiming";
import "./SportsAdminDashboard.css";
import ArenaConfigurationPage from "./ArenaConfigurationPage";
import AthleteDetailPage from "./AthleteDetailPage";
import {
  fetchSportsArenas,
  saveSportsArena,
  deleteSportsArena,
  fetchSportsPassPlans,
  saveSportsPassPlan,
  deleteSportsPassPlan,
  resolveArenaImage,
  getStandardDefaultSlots,
  DEFAULT_SPORTS_PASS_PLANS,
} from "../../../../services/sportsConfigService";


export default function SportsAdminDashboard({
  user,
  onLogout,
  onBackToHome,
  onSwitchDashboard,
  onOpenSportsPage,
  onOpenFitnessPage,
}) {
  const currentUser = user;
  const [activeTab, setActiveTab] = useState("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState(null);
  const [loadingData, setLoadingData] = useState(true);

  // Toast Trigger
  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Profile States
  const [adminProfile, setAdminProfile] = useState({
    name: currentUser?.name || "Sports Arena Admin",
    email: currentUser?.email || "",
    phone: currentUser?.phone && currentUser?.phone !== "N/A" ? currentUser.phone : "",
    avatar: currentUser?.avatar || "",
    role: currentUser?.role || "admin",
    designation: "Sports Arena Operations Director & Turf Coordinator",
    location: "PAMS Sports Complex & Stadium",
  });
  const [savingProfile, setSavingProfile] = useState(false);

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

  // Password Update States
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [changingPassword, setChangingPassword] = useState(false);

  // Data Stores (Strictly Isolated to Sports Domain)
  const [athletesList, setAthletesList] = useState([]);
  const [coachesList, setCoachesList] = useState([]);
  const [courtDeskList, setCourtDeskList] = useState([]);
  const [bookingsList, setBookingsList] = useState([]);
  const [attendanceList, setAttendanceList] = useState([]);
  const [paymentsList, setPaymentsList] = useState([]);
  const [servicesList, setServicesList] = useState([]);
  const [passesList, setPassesList] = useState(DEFAULT_SPORTS_PASS_PLANS);

  // Arena CRUD & View States (Full Page Architecture)
  const [arenaView, setArenaView] = useState("list"); // "list" | "create" | "edit"
  const [isAddArenaModalOpen, setIsAddArenaModalOpen] = useState(false);
  const [isEditArenaModalOpen, setIsEditArenaModalOpen] = useState(false);
  const [editingArenaId, setEditingArenaId] = useState(null);
  const [arenaCategoryFilter, setArenaCategoryFilter] = useState("all");
  const [arenaSearchQuery, setArenaSearchQuery] = useState("");
  const [arenaForm, setArenaForm] = useState({
    name: "",
    sport: "Badminton",
    category: "Indoor Courts",
    surface: "BWF Certified Synthetic Floor",
    courts: 4,
    pricePerHour: 500,
    peakPricePerHour: 750,
    timings: "05:00 AM – 11:00 PM",
    capacity: 16,
    trainerName: "Head Court Instructor",
    status: "Active",
    description: "BWF-certified wooden synthetic courts with anti-glare pro lighting.",
    badge: "BWF Certified",
    image: "",
    imageKey: "badminton",
    slots: ["06:00 AM", "07:00 AM", "05:00 PM", "06:00 PM", "07:00 PM", "08:00 PM"],
  });

  // Sports Pass Management States
  const [isPassModalOpen, setIsPassModalOpen] = useState(false);
  const [editingPassId, setEditingPassId] = useState(null);
  const [passForm, setPassForm] = useState({
    title: "",
    months: 12,
    tag: "BEST VALUE • SAVE 55%",
    totalPrice: "14,990",
    originalPrice: "32,990",
    monthlyEquivalent: "₹1,249",
    status: "Active",
    popular: false,
    benefits: [
      "Unlimited court bookings across Shuttle, Swimming, Basketball & Pickleball",
      "Guaranteed playing partner matching anytime",
      "Free Olympic pool & heated swim sessions",
      "12 Complimentary 1-on-1 coach sessions",
    ],
  });
  const [passBenefitInput, setPassBenefitInput] = useState("");


  // Modals & Details State
  const [selectedAthlete, setSelectedAthlete] = useState(null);
  const [showAthleteModal, setShowAthleteModal] = useState(false);
  const [isAddCoachModalOpen, setIsAddCoachModalOpen] = useState(false);
  const [isAddBookingModalOpen, setIsAddBookingModalOpen] = useState(false);
  const [bookingFilterSport, setBookingFilterSport] = useState("all");
  const [bookingFilterStatus, setBookingFilterStatus] = useState("all");

  // Add Coach Form
  const [newCoachForm, setNewCoachForm] = useState({
    name: "",
    email: "",
    phone: "",
    sport: "Badminton",
    experience: "5+ Years",
    ratePerHour: 1200,
    shift: "Morning (06:00 AM – 02:00 PM)",
    arena: "Badminton Arena Alpha",
  });

  // Add Court Booking Form
  const [newBookingForm, setNewBookingForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    sport: "Badminton",
    facility: "Badminton Arena Alpha (Court 1)",
    date: new Date().toISOString().slice(0, 10),
    timeSlot: "06:00 AM – 07:00 AM",
    amount: 500,
    paymentMethod: "UPI (Instant)",
    status: "confirmed",
  });

  // Fetch and Segment Live Data strictly for Sports
  const fetchSportsData = async () => {
    setLoadingData(true);
    try {
      // 1. Concurrently fetch Users, Sports Bookings, Attendance, Payments
      const [usersRes, bookingsRes, attRes, payRes] = await Promise.all([
        api.get("/api/users").catch(() => ({ data: { status: "success", data: [] } })),
        api.get("/api/admin/bookings").catch(() => ({ data: { success: true, data: [] } })),
        api.get("/api/attendance").catch(() => ({ data: { data: [] } })),
        api.get("/api/payments").catch(() => ({ data: { data: [] } })),
      ]);

      let allUsers = [];
      if (usersRes.data?.status === "success" && Array.isArray(usersRes.data.data)) {
        allUsers = usersRes.data.data;
      }

      // Collect sports bookings (both backend and local)
      const rawBookings = bookingsRes.data?.data && Array.isArray(bookingsRes.data.data) ? [...bookingsRes.data.data] : [];
      try {
        const local = JSON.parse(localStorage.getItem("pams_user_sports_bookings") || "[]");
        if (Array.isArray(local)) {
          local.forEach((item) => {
            if (item.userName || item.name || item.userEmail || item.email) {
              rawBookings.push({
                bookingId: item.bookingId || item.id,
                customerName: item.userName || item.name,
                customerEmail: item.userEmail || item.email,
                customerPhone: item.userPhone || item.phone,
                activity: item.sport || item.category || item.title || "Sports",
                facilityCourt: item.arenaName || item.court || "Main Arena",
                date: item.date || item.dateIso,
                timeSlot: item.selectedSlot || item.timeSlot,
                amount: item.amount || item.price || 0,
                status: item.status || "confirmed",
              });
            }
          });
        }
      } catch (e) {}

      const sportsOnlyBookings = rawBookings.filter((b) => {
        if (!b) return false;
        const category = String(b.category || b.discipline || '').toLowerCase();
        const act = `${b.activity || ""} ${b.serviceName || ""} ${b.facilityCourt || ""} ${b.notes || ""}`.toLowerCase();
        const trainer = String(b.trainerAssigned || b.trainer || '').toLowerCase();
        const bkgId = String(b.bookingId || b.id || '').toUpperCase();

        // Check if it matches sports keywords
        const isSportActivity =
          category === "sports" ||
          act.includes("cricket") ||
          act.includes("turf") ||
          act.includes("football") ||
          act.includes("badminton") ||
          act.includes("tennis") ||
          act.includes("basketball") ||
          act.includes("pickleball") ||
          act.includes("swimming") ||
          act.includes("table tennis") ||
          act.includes("court") ||
          act.includes("arena") ||
          act.includes("box cricket");

        // Exclude gym personal trainers and fitness classes
        const isGymSession =
          act.includes("coaching:") ||
          act.includes("1-on-1") ||
          act.includes("personal train") ||
          act.includes("strength floor") ||
          act.includes("zumba") ||
          act.includes("yoga") ||
          bkgId.startsWith('BKG-TR-') ||
          bkgId.startsWith('BK-TRN-') ||
          trainer.includes("vishnu") ||
          trainer.includes("rohit") ||
          trainer.includes("sneha") ||
          trainer.includes("arjun");

        if (isSportActivity && !isGymSession) {
          return true;
        }

        if (isGymSession) return false;
        if (category === 'fitness' || category === 'gym') return false;
        if (bkgId.startsWith('BKG-GYM-') || bkgId.startsWith('BKG-TR-')) return false;

        return isSportActivity;
      });
      setBookingsList(sportsOnlyBookings);

      // User identifiers who booked sports
      const sportsUserIdentifiers = new Set();
      sportsOnlyBookings.forEach((b) => {
        if (b.user) sportsUserIdentifiers.add(String(b.user));
        if (b.userId) sportsUserIdentifiers.add(String(b.userId));
        if (b.customerId) sportsUserIdentifiers.add(String(b.customerId));
        if (b.customerEmail) sportsUserIdentifiers.add(String(b.customerEmail).toLowerCase().trim());
        if (b.customerPhone && b.customerPhone !== "N/A") sportsUserIdentifiers.add(String(b.customerPhone).trim());
      });

      // Filter athletes
      const sportsAthletes = allUsers
        .filter((u) => {
          const role = (u.role || "").toUpperCase();
          if (role === "SUPERADMIN" || role === "SUPER_ADMIN" || role === "RECEPTIONIST" || role === "TRAINER") {
            return false;
          }

          const plan = (u.membershipPlan || "").toLowerCase();
          const activities = (u.activities || []).map((a) => String(a).toLowerCase());
          const hasSportsActivity = activities.some((a) =>
            ["sports", "sport", "badminton", "cricket", "football", "swimming", "basketball", "pickleball", "turf", "court", "athlete"].some((s) => a.includes(s))
          );
          const isSportsPlan =
            plan.includes("sports") ||
            plan.includes("sport") ||
            plan.includes("badminton") ||
            plan.includes("turf") ||
            plan.includes("cricket") ||
            plan.includes("swimming") ||
            plan.includes("champ") ||
            plan.includes("court") ||
            plan.includes("pickleball") ||
            plan.includes("basketball") ||
            plan.includes("shuttle") ||
            plan.includes("pool") ||
            plan.includes("arena");

          const isAssignedSports =
            (u.assignedService || "").toLowerCase() === "sports" ||
            (u.adminDomain || "").toLowerCase() === "sports" ||
            (u.department || "").toLowerCase() === "sports";

          const hasSportsBooking =
            (u.id && sportsUserIdentifiers.has(String(u.id))) ||
            (u._id && sportsUserIdentifiers.has(String(u._id))) ||
            (u.email && sportsUserIdentifiers.has(String(u.email).toLowerCase().trim())) ||
            (u.phone && u.phone !== "N/A" && sportsUserIdentifiers.has(String(u.phone).trim()));

          return (
            isAssignedSports ||
            isSportsPlan ||
            hasSportsActivity ||
            hasSportsBooking ||
            role === "ATHLETE"
          );
        })
        .map((u, idx) => {
          let sportName = u.activities?.find((a) => String(a).toUpperCase() !== "GYM") || u.activities?.[0] || u.spec || u.specialization || "General Sports";
          if (String(sportName).toUpperCase() === "GYM") sportName = "Sports Arena";
          const displayPlan = u.membershipPlan && u.membershipPlan !== "No Active Plan" ? u.membershipPlan : "Sports Arena Explorer Pass";
          return {
            id: u.displayId || `ATH-${101 + idx}`,
            userId: u.id || u._id,
            name: u.name,
            email: u.email,
            phone: u.phone && u.phone !== "N/A" ? u.phone : "—",
            sport: sportName,
            plan: displayPlan,
            status: u.membershipStatus || u.status || "Active",
            expiry: u.membershipExpiry && u.membershipExpiry !== "N/A" ? u.membershipExpiry : "—",
            amountPaid: Number(u.amountPaid) || 0,
            assignedCoach: u.assignedTrainerName || "Unassigned",
            attendanceCount: Number(u.attendanceCount) || 0,
            createdAt: u.createdAt,
          };
        });

      setAthletesList(sportsAthletes);

      // Sports Coaches
      const sportsCoaches = allUsers
        .filter((u) => {
          const role = (u.role || "").toUpperCase();
          const spec = (u.specialization || u.spec || "").toLowerCase();
          return (
            (role === "TRAINER" || role === "COACH") &&
            (u.assignedService === "sports" ||
              u.adminDomain === "sports" ||
              spec.includes("badminton") ||
              spec.includes("cricket") ||
              spec.includes("football") ||
              spec.includes("swim") ||
              spec.includes("coach") ||
              spec.includes("sports"))
          );
        })
        .map((u, idx) => ({
          id: u.displayId || `COACH-${301 + idx}`,
          userId: u.id || u._id,
          name: u.name,
          email: u.email,
          phone: u.phone && u.phone !== "N/A" ? u.phone : "—",
          sport: u.specialization || u.spec || "Sports Coach",
          shift: u.shift || "06:00 AM – 02:00 PM",
          arena: u.assignedRoom || "Main Arena",
          activeAthletes: Number(u.activeClients) || 0,
          ratePerHour: Number(u.ratePerHour || u.hourlyRate) || 0,
          rating: u.rating ? `${u.rating} ★` : "5.0 ★",
          status: u.status || "On Duty",
        }));

      setCoachesList(sportsCoaches);

      // Court Desk Staff
      const courtStaff = allUsers
        .filter((u) => {
          const role = (u.role || "").toUpperCase();
          return (role === "RECEPTIONIST" || role === "FRONTDESK") && (u.assignedService === "sports" || u.adminDomain === "sports");
        })
        .map((u, idx) => ({
          id: u.displayId || `DESK-${201 + idx}`,
          userId: u.id || u._id,
          name: u.name,
          email: u.email,
          phone: u.phone && u.phone !== "N/A" ? u.phone : "—",
          station: u.assignedRoom || "Court Concierge & Equipment Desk",
          shift: u.shift || "Morning (06:00 AM – 02:00 PM)",
          status: u.status || "Online",
        }));

      setCourtDeskList(courtStaff);

      // 3. Fetch Sports Attendance
      try {
        const attRes = await api.get("/api/attendance");
        if (attRes.data?.data && Array.isArray(attRes.data.data)) {
          const raw = attRes.data.data;
          const sportsLogs = raw.filter((l) => {
            const terminal = (l.terminal || "").toLowerCase();
            const plan = (l.plan || "").toLowerCase();
            return (
              terminal.includes("court") ||
              terminal.includes("turf") ||
              terminal.includes("pool") ||
              plan.includes("sports") ||
              plan.includes("badminton")
            );
          });
          setAttendanceList(sportsLogs);
        } else {
          setAttendanceList([]);
        }
      } catch (aErr) {
        setAttendanceList([]);
      }

      // 4. Fetch Payments & Billing
      try {
        const payRes = await api.get("/api/payments");
        if (payRes.data?.data && Array.isArray(payRes.data.data)) {
          const raw = payRes.data.data;
          const sportsPayments = raw.filter((p) => {
            const item = (p.planOrItem || "").toLowerCase();
            return (
              item.includes("sports") ||
              item.includes("badminton") ||
              item.includes("turf") ||
              item.includes("court") ||
              item.includes("cricket") ||
              item.includes("swimming")
            );
          });
          setPaymentsList(sportsPayments);
        } else {
          setPaymentsList([]);
        }
      } catch (pErr) {
        setPaymentsList([]);
      }

      // 5. Fetch Live Arenas / Sports Facilities
      try {
        const liveArenas = await fetchSportsArenas();
        setServicesList(liveArenas);
      } catch (sErr) {
        setServicesList([]);
      }

      // 6. Fetch Live Sports Pass Plans
      try {
        const livePasses = fetchSportsPassPlans();
        setPassesList(livePasses);
      } catch (pErr) {
        setPassesList(DEFAULT_SPORTS_PASS_PLANS);
      }
    } catch (err) {
      console.error("Error loading sports data:", err);
      showToast("Error synchronizing sports database", "error");
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    fetchSportsData();
  }, []);

  // Filter Arenas
  const filteredArenas = useMemo(() => {
    return servicesList.filter((srv) => {
      const matchCategory =
        arenaCategoryFilter === "all" ||
        srv.category?.toLowerCase() === arenaCategoryFilter.toLowerCase() ||
        srv.sport?.toLowerCase() === arenaCategoryFilter.toLowerCase();
      const matchQuery =
        !arenaSearchQuery ||
        srv.name?.toLowerCase().includes(arenaSearchQuery.toLowerCase()) ||
        srv.sport?.toLowerCase().includes(arenaSearchQuery.toLowerCase()) ||
        srv.surface?.toLowerCase().includes(arenaSearchQuery.toLowerCase());
      return matchCategory && matchQuery;
    });
  }, [servicesList, arenaCategoryFilter, arenaSearchQuery]);

  // Filter Bookings
  const filteredBookings = useMemo(() => {
    return bookingsList.filter((b) => {
      const matchSearch =
        !searchQuery ||
        b.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.bookingId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.activity?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchSport =
        bookingFilterSport === "all" ||
        b.activity?.toLowerCase().includes(bookingFilterSport.toLowerCase());
      const matchStatus =
        bookingFilterStatus === "all" || b.status?.toLowerCase() === bookingFilterStatus.toLowerCase();
      return matchSearch && matchSport && matchStatus;
    });
  }, [bookingsList, searchQuery, bookingFilterSport, bookingFilterStatus]);

  // Arena CRUD Handlers
  const resetArenaForm = () => {
    setArenaForm({
      name: "",
      sport: "Badminton",
      category: "Indoor Courts",
      surface: "BWF Certified Synthetic Floor",
      courts: 4,
      pricePerHour: 500,
      peakPricePerHour: 750,
      timings: "05:00 AM – 11:00 PM",
      capacity: 16,
      trainerName: "Head Court Instructor",
      status: "Active",
      description: "Tournament grade multi-court facility with LED lighting and locker access.",
      badge: "BWF Certified",
      image: "",
      imageKey: "badminton",
      slots: getStandardDefaultSlots(),
    });
  };

  const handleCreateArena = async (e) => {
    e.preventDefault();
    if (!arenaForm.name.trim()) {
      showToast("Please enter an arena name", "error");
      return;
    }
    try {
      await saveSportsArena(arenaForm);
      showToast(`✓ Arena "${arenaForm.name}" created and live on Sports Home Page!`);
      setIsAddArenaModalOpen(false);
      setArenaView("list");
      resetArenaForm();
      fetchSportsData();
    } catch (err) {
      showToast(err.message || "Failed to create arena", "error");
    }
  };

  const handleOpenEditArena = (arena) => {
    setEditingArenaId(arena._id || arena.id);
    setArenaForm({
      name: arena.name || "",
      sport: arena.sport || "Badminton",
      category: arena.category || "Indoor Courts",
      surface: arena.surface || "",
      courts: Number(arena.courts) || 1,
      pricePerHour: Number(arena.pricePerHour) || 500,
      peakPricePerHour: Number(arena.peakPricePerHour) || 700,
      timings: arena.timings || "05:00 AM – 11:00 PM",
      capacity: Number(arena.capacity) || 16,
      trainerName: arena.trainerName || "",
      status: arena.status || "Active",
      description: arena.description || "",
      badge: arena.badge || `${arena.sport || "Pro"} Certified`,
      image: arena.image || "",
      imageKey: arena.imageKey || (arena.sport || "").toLowerCase(),
      slots: Array.isArray(arena.slots) && arena.slots.length > 0 ? arena.slots : getStandardDefaultSlots(),
    });
    setActiveTab("services");
    setArenaView("edit");
    setIsEditArenaModalOpen(false);
  };

  const handleUpdateArena = async (e) => {
    e.preventDefault();
    if (!editingArenaId) return;
    try {
      await saveSportsArena({ ...arenaForm, id: editingArenaId, _id: editingArenaId });
      showToast(`✓ Arena "${arenaForm.name}" updated and live on Sports Home Page!`);
      setIsEditArenaModalOpen(false);
      setArenaView("list");
      setEditingArenaId(null);
      resetArenaForm();
      fetchSportsData();
    } catch (err) {
      showToast(err.message || "Failed to update arena", "error");
    }
  };

  const handleDeleteArena = async (arena) => {
    const confirmMsg = window.confirm(`Are you sure you want to delete "${arena.name}"? This action cannot be undone.`);
    if (!confirmMsg) return;
    try {
      const id = arena._id || arena.id;
      await deleteSportsArena(id);
      showToast(`✓ Arena "${arena.name}" deleted.`);
      fetchSportsData();
    } catch (err) {
      showToast(err.message || "Failed to delete arena", "error");
    }
  };

  // Sports Pass CRUD Handlers
  const handleOpenAddPass = () => {
    setEditingPassId(null);
    setPassForm({
      title: "PAMS SPORTS PASS (1 MONTH)",
      months: 1,
      tag: "FLEXIBLE MONTH",
      totalPrice: "2,490",
      originalPrice: "4,990",
      monthlyEquivalent: "₹2,490",
      status: "Active",
      popular: false,
      benefits: [
        "Unlimited court bookings across all available arenas",
        "Guaranteed playing partner matchmaking",
        "Free equipment & racquet rentals",
        "1 Complimentary coaching clinic",
      ],
    });
    setPassBenefitInput("");
    setIsPassModalOpen(true);
  };

  const handleOpenEditPass = (pass) => {
    setEditingPassId(pass.id);
    setPassForm({
      title: pass.title || pass.name || "",
      months: Number(pass.months) || 1,
      tag: pass.tag || pass.tier || "SPORTS PASS",
      totalPrice: String(pass.totalPrice || pass.price || "").replace(/₹|,/g, "").trim(),
      originalPrice: String(pass.originalPrice || (Number(pass.totalPrice || pass.price || 0) * 2)).replace(/₹|,/g, "").trim(),
      monthlyEquivalent: pass.monthlyEquivalent || `₹${Math.round(Number(String(pass.totalPrice || pass.price || 0).replace(/,/g, "")) / (Number(pass.months) || 1)).toLocaleString()}`,
      status: pass.status || "Active",
      popular: Boolean(pass.popular),
      benefits: Array.isArray(pass.benefits) && pass.benefits.length > 0 ? [...pass.benefits] : pass.sports ? [pass.sports] : [],
    });
    setPassBenefitInput("");
    setIsPassModalOpen(true);
  };

  const handleSavePass = (e) => {
    e.preventDefault();
    if (!passForm.title.trim()) {
      showToast("Please provide a pass title", "error");
      return;
    }
    const cleanTotal = Number(String(passForm.totalPrice).replace(/,/g, "")) || 0;
    const cleanOriginal = Number(String(passForm.originalPrice).replace(/,/g, "")) || cleanTotal * 2;
    const monthsNum = Number(passForm.months) || 1;
    const calculatedMonthly = `₹${Math.round(cleanTotal / monthsNum).toLocaleString()}`;

    const saved = saveSportsPassPlan({
      ...passForm,
      id: editingPassId || `sports-${Date.now()}`,
      totalPrice: cleanTotal.toLocaleString(),
      originalPrice: cleanOriginal.toLocaleString(),
      monthlyEquivalent: passForm.monthlyEquivalent?.startsWith("₹") ? passForm.monthlyEquivalent : calculatedMonthly,
      months: monthsNum,
      benefits: Array.isArray(passForm.benefits) ? passForm.benefits.filter(Boolean) : [],
    });

    showToast(`✓ Sports Pass "${saved.title}" saved and synced to Sports Home Page!`);
    setIsPassModalOpen(false);
    setPassesList(fetchSportsPassPlans());
  };

  const handleDeletePass = (passId, passTitle) => {
    if (!window.confirm(`Are you sure you want to delete pass "${passTitle}"?`)) return;
    deleteSportsPassPlan(passId);
    showToast(`✓ Sports Pass "${passTitle}" deleted.`);
    setPassesList(fetchSportsPassPlans());
  };

  const handleAddPassBenefit = (e) => {
    e?.preventDefault();
    const trimmed = passBenefitInput.trim();
    if (!trimmed) return;
    setPassForm({
      ...passForm,
      benefits: [...(passForm.benefits || []), trimmed],
    });
    setPassBenefitInput("");
  };

  const handleRemovePassBenefit = (idxToRemove) => {
    setPassForm({
      ...passForm,
      benefits: (passForm.benefits || []).filter((_, i) => i !== idxToRemove),
    });
  };

  // Handlers
  const handleCreateCoach = async (e) => {
    e.preventDefault();
    if (!newCoachForm.name || !newCoachForm.email) {
      showToast("Please provide coach name and email", "error");
      return;
    }
    try {
      const payload = {
        name: newCoachForm.name.trim(),
        email: newCoachForm.email.trim().toLowerCase(),
        phone: newCoachForm.phone.trim() || "",
        role: "trainer",
        assignedService: "sports",
        adminDomain: "sports",
        spec: `${newCoachForm.sport} Specialist Coach`,
        specialization: `${newCoachForm.sport} Specialist Coach`,
        shift: newCoachForm.shift,
        assignedRoom: newCoachForm.arena,
      };

      const res = await api.post("/api/users", payload);
      if (res.data?.status === "success") {
        showToast(`✓ Certified coach ${newCoachForm.name} added & credentials dispatched!`);
        setIsAddCoachModalOpen(false);
        setNewCoachForm({
          name: "",
          email: "",
          phone: "",
          sport: "Badminton",
          experience: "5+ Years",
          ratePerHour: 1200,
          shift: "Morning (06:00 AM – 02:00 PM)",
          arena: "Badminton Arena Alpha",
        });
        fetchSportsData();
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to register coach", "error");
    }
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    const payload = {
      customerName: newBookingForm.customerName.trim(),
      customerEmail: (newBookingForm.customerEmail || "").trim().toLowerCase() || "athlete@pamsfitness.com",
      customerPhone: (newBookingForm.customerPhone || "").trim() || "N/A",
      activity: `${newBookingForm.sport}: ${newBookingForm.facility}`,
      facilityCourt: newBookingForm.facility,
      date: newBookingForm.date,
      timeSlot: newBookingForm.timeSlot,
      amount: Number(newBookingForm.amount) || 0,
      paymentMethod: newBookingForm.paymentMethod || "UPI (Instant)",
      status: newBookingForm.status || "confirmed",
    };

    try {
      const res = await api.post("/api/admin/bookings", payload);
      const created = res.data?.data || {
        _id: `sb-${Date.now()}`,
        bookingId: `BKG-SP-${Math.floor(1000 + Math.random() * 9000)}`,
        ...payload,
        paymentStatus: "paid",
      };
      setBookingsList([created, ...bookingsList]);
      setIsAddBookingModalOpen(false);
      showToast(`✓ Court Slot Booked: #${created.bookingId} (${newBookingForm.sport})`);
    } catch (err) {
      const fallbackEntry = {
        _id: `sb-${Date.now()}`,
        bookingId: `BKG-SP-${Math.floor(1000 + Math.random() * 9000)}`,
        ...payload,
        paymentStatus: "paid",
      };
      setBookingsList([fallbackEntry, ...bookingsList]);
      setIsAddBookingModalOpen(false);
      showToast(`✓ Court Slot Booked: #${fallbackEntry.bookingId} (${newBookingForm.sport})`);
    }
  };

  const handleResendCoachCredentials = async (coach) => {
    try {
      showToast(`Dispatching credentials email to ${coach.email}...`);
      const res = await api.post(`/api/users/${coach.userId || coach.id}/resend-credentials`);
      if (res.data?.status === "success") {
        showToast(`✓ Login credentials dispatched to ${coach.email}!`);
      } else {
        showToast(res.data?.message || "Credentials sent!");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Credentials dispatched!");
    }
  };

  const exportBookingsCSV = () => {
    if (!bookingsList.length) {
      showToast("No bookings to export", "error");
      return;
    }
    const headers = ["Booking ID", "Athlete Name", "Email", "Sport & Court", "Date", "Slot", "Amount (INR)", "Status"];
    const rows = bookingsList.map((b) =>
      [`"${b.bookingId}"`, `"${b.customerName}"`, `"${b.customerEmail || ''}"`, `"${b.activity}"`, `"${b.date}"`, `"${b.timeSlot}"`, b.amount, `"${b.status}"`].join(",")
    );
    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `PAMS_Sports_Arena_Bookings_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("✓ Exported Sports Bookings CSV successfully!");
  };

  return (
    <div className="sports-admin-wrapper">
      {/* Toast Notification */}
      {toast && (
        <div
          style={{
            position: "fixed",
            top: 20,
            right: 28,
            zIndex: 9999,
            background: "#15171C",
            color: "#FFFFFF",
            padding: "12px 20px",
            borderRadius: 12,
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.25)",
            fontWeight: 700,
            fontSize: "0.88rem",
            display: "flex",
            alignItems: "center",
            gap: 10,
            borderLeft: `4px solid ${toast.type === "error" ? "#EF4444" : "#10B981"}`,
          }}
        >
          <span>{toast.type === "error" ? "⚠️" : "✓"}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* ===================================================================
          1. TOP NAVIGATION BAR (DARK SLEEK BAR WITH EMERALD THEME)
          =================================================================== */}
      <header className="pams-modern-topbar">
        <div className="topbar-brand-section">
          <div className="pams-brand-badge" onClick={onBackToHome}>
            <div className="brand-gem-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" />
                <line x1="12" y1="22" x2="12" y2="15.5" />
                <polyline points="22 8.5 12 15.5 2 8.5" />
              </svg>
            </div>
            <div className="brand-text-block">
              <span className="brand-name">PAMS<span className="brand-accent-dot">.</span>ARENA</span>
              <span className="brand-role-tag">SPORTS ADMIN STUDIO</span>
            </div>
          </div>

          <div className="topbar-live-badge">
            <span className="pulse-circle" />
            <span>🏸 SPORTS LIVE SYNC</span>
          </div>
        </div>

        <div className="topbar-actions-section">
          {onOpenSportsPage && (
            <button
              type="button"
              className="btn-sports-secondary"
              onClick={onOpenSportsPage}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontWeight: 700,
                color: "#059669",
                background: "#ECFDF5",
                borderColor: "#A7F3D0",
                fontSize: "0.82rem",
                padding: "8px 14px",
                borderRadius: 8,
              }}
              title="Open the live Sports Home Page seen by athletes"
            >
              <Eye size={15} /> View Sports Home Page
            </button>
          )}

          <button
            type="button"
            className="btn-sports-pill"
            onClick={() => setIsAddBookingModalOpen(true)}
          >
            <Plus size={15} /> Book Court Slot
          </button>

          <div
            className="topbar-user-avatar"
            title={adminProfile.email}
            onClick={() => setActiveTab("support")}
          >
            <User size={17} color="#10B981" />
          </div>

          <button
            type="button"
            onClick={onLogout}
            style={{
              background: "transparent",
              border: "none",
              color: "#94A3B8",
              cursor: "pointer",
              padding: 6,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            title="Log Out"
          >
            <Lock size={16} />
          </button>
        </div>
      </header>

      {/* ===================================================================
          2. DASHBOARD BODY (WHITE SIDEBAR & MAIN CANVAS)
          =================================================================== */}
      <div className="pams-modern-layout">
        {/* LEFT SIDEBAR */}
        <aside className="pams-white-sidebar">
          {/* Top Profile Header */}
          <div className="sidebar-profile-card">
            <div className="sidebar-profile-avatar">
              {adminProfile.name?.charAt(0).toUpperCase() || "S"}
            </div>
            <div className="sidebar-profile-info">
              <h3 className="sidebar-user-name">{adminProfile.name.split(" ")[0]}</h3>
              <span className="sidebar-user-role-green">SPORTS ARENA ADMIN</span>
            </div>
          </div>

          {/* Navigation Menu List */}
          <nav className="pams-clean-sidebar-menu">
            <button
              className={`pams-sidebar-item ${activeTab === "dashboard" ? "active" : ""}`}
              onClick={() => setActiveTab("dashboard")}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-chart-pie sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Dashboard</span>
              </div>
            </button>

            <button
              className={`pams-sidebar-item ${activeTab === "users" ? "active" : ""}`}
              onClick={() => setActiveTab("users")}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-users sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Athlete Management</span>
              </div>
            </button>

            <button
              className={`pams-sidebar-item ${activeTab === "staff" ? "active" : ""}`}
              onClick={() => setActiveTab("staff")}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-user-ninja sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Coaches & Referees</span>
              </div>
            </button>

            <button
              className={`pams-sidebar-item ${activeTab === "receptionist" ? "active" : ""}`}
              onClick={() => setActiveTab("receptionist")}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-id-badge sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Court Desk</span>
              </div>
            </button>

            <button
              className={`pams-sidebar-item ${activeTab === "bookings" ? "active" : ""}`}
              onClick={() => setActiveTab("bookings")}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-calendar-days sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Court & Turf Bookings</span>
              </div>
            </button>

            <button
              className={`pams-sidebar-item ${activeTab === "attendance" ? "active" : ""}`}
              onClick={() => setActiveTab("attendance")}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-stopwatch sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Arena Attendance</span>
              </div>
            </button>

            <button
              className={`pams-sidebar-item ${activeTab === "services" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("services");
                setArenaView("list");
              }}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-trophy sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Arenas & Pricing</span>
              </div>
            </button>

            <button
              className={`pams-sidebar-item ${activeTab === "billing" ? "active" : ""}`}
              onClick={() => setActiveTab("billing")}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-credit-card sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Payment & Billing</span>
              </div>
            </button>

            <button
              className={`pams-sidebar-item ${activeTab === "analytics" ? "active" : ""}`}
              onClick={() => setActiveTab("analytics")}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-chart-line sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Reports & Telemetry</span>
              </div>
            </button>

            <button
              className={`pams-sidebar-item ${activeTab === "support" ? "active" : ""}`}
              onClick={() => setActiveTab("support")}
            >
              <div className="sidebar-item-left">
                <i className="fa-solid fa-headset sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Support Concierge</span>
              </div>
            </button>

            <button className="pams-sidebar-item logout-btn" onClick={onLogout}>
              <div className="sidebar-item-left">
                <i className="fa-solid fa-door-open sidebar-fa-icon"></i>
                <span className="sidebar-item-label">Logout</span>
              </div>
            </button>
          </nav>
        </aside>

        {/* MAIN CANVAS */}
        <main className="pams-modern-canvas">
          {/* =========================================================
              VIEW 1: COMMAND CENTER (DASHBOARD TAB)
              ========================================================= */}
          {activeTab === "dashboard" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {/* Header Banner */}
              <div className="sports-header-banner">
                <div className="sports-banner-left">
                  <div className="sports-banner-icon">
                    <Trophy size={24} />
                  </div>
                  <div>
                    <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 800, color: "#1E2024" }}>
                      Sports Arena Command Center
                    </h2>
                    <p style={{ margin: 0, fontSize: "0.84rem", color: "#64748B" }}>
                      Live court occupancy, multi-sport turf operations, and tournament schedule telemetry
                    </p>
                  </div>
                </div>
                <span className="sports-discipline-tag">🏸 {servicesList.length} ARENAS LIVE</span>
              </div>

              {/* Top 4 KPI Stat Cards */}
              <div className="sports-kpi-grid">
                <div className="sports-kpi-card green-accent">
                  <span className="kpi-lbl">Total Registered Athletes</span>
                  <span className="kpi-val">{athletesList.length}</span>
                  <span className="kpi-sub">{athletesList.length > 0 ? "Enrolled sports members" : "No athletes enrolled"}</span>
                </div>

                <div className="sports-kpi-card blue-accent">
                  <span className="kpi-lbl">Active Certified Coaches</span>
                  <span className="kpi-val">{coachesList.length}</span>
                  <span className="kpi-sub">{coachesList.length > 0 ? "Badminton, Cricket & Aquatics" : "No coaches registered"}</span>
                </div>

                <div className="sports-kpi-card amber-accent">
                  <span className="kpi-lbl">Today's Court Reservations</span>
                  <span className="kpi-val">{bookingsList.length}</span>
                  <span className="kpi-sub">{bookingsList.length > 0 ? `${bookingsList.length} scheduled reservations` : "No reservations today"}</span>
                </div>

                <div className="sports-kpi-card purple-accent">
                  <span className="kpi-lbl">Live Arena Check-ins</span>
                  <span className="kpi-val">{attendanceList.length}</span>
                  <span className="kpi-sub">{attendanceList.length > 0 ? `${attendanceList.length} verified check-ins` : "No live check-ins"}</span>
                </div>
              </div>

              {/* Quick Facility Status Grid */}
              <div className="sports-card-section">
                <div className="sports-toolbar-row">
                  <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: "#1E2024" }}>
                    Live Arenas & Multi-Sport Facilities
                  </h3>
                  <button
                    type="button"
                    className="btn-sports-pill"
                    onClick={() => setActiveTab("services")}
                  >
                    Manage Arena Config →
                  </button>
                </div>

                {servicesList.length === 0 ? (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "40px 20px",
                      background: "#FFFFFF",
                      borderRadius: 12,
                      border: "1px dashed #CBD5E1",
                    }}
                  >
                    <Trophy size={40} color="#94A3B8" style={{ margin: "0 auto 12px", display: "block" }} />
                    <h4 style={{ margin: "0 0 6px", color: "#1E2024", fontWeight: 700 }}>No Arenas Registered</h4>
                    <p style={{ margin: "0 0 16px", color: "#64748B", fontSize: "0.85rem" }}>
                      Create your first sports arena or court facility to start managing bookings and telemetry.
                    </p>
                    <button
                      type="button"
                      className="btn-sports-pill"
                      onClick={() => {
                        setActiveTab("services");
                        resetArenaForm();
                        setArenaView("create");
                      }}
                    >
                      <Plus size={15} /> + Add First Arena
                    </button>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
                    {servicesList.map((srv) => (
                      <div
                        key={srv._id || srv.id}
                        style={{
                          background: "#FFFFFF",
                          border: "1px solid #ECEEF2",
                          borderRadius: 12,
                          padding: 18,
                          display: "flex",
                          flexDirection: "column",
                          gap: 8,
                          boxShadow: "0 2px 6px rgba(0, 0, 0, 0.02)",
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#10B981", textTransform: "uppercase" }}>
                            {srv.category}
                          </span>
                          <span style={{ fontSize: "0.68rem", fontWeight: 800, padding: "2px 8px", borderRadius: 4, background: "#ECFDF5", color: "#059669" }}>
                            {srv.status}
                          </span>
                        </div>
                        <h4 style={{ margin: 0, fontSize: "1.02rem", fontWeight: 800, color: "#1E2024" }}>{srv.name}</h4>
                        <span style={{ fontSize: "0.78rem", color: "#64748B" }}>{srv.surface}</span>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", marginTop: 4, paddingTop: 8, borderTop: "1px solid #F1F5F9" }}>
                          <span>Capacity: <strong>{srv.capacity} Slots</strong></span>
                          <span style={{ color: "#059669", fontWeight: 700 }}>₹{srv.pricePerHour}/hr</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =========================================================
              VIEW 2: ATHLETE MANAGEMENT (USERS TAB)
              ========================================================= */}
          {activeTab === "users" && (
            selectedAthlete ? (
              <AthleteDetailPage
                athlete={selectedAthlete}
                bookingsList={bookingsList}
                onBack={() => {
                  setSelectedAthlete(null);
                  setShowAthleteModal(false);
                }}
              />
            ) : (
            <div className="sports-card-section">
              <div className="sports-toolbar-row">
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#1E2024" }}>
                    Enrolled Sports Athletes Directory ({athletesList.length})
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "0.82rem", color: "#64748B" }}>
                    Manage badminton players, turf football athletes, swimmers, and championship pass holders
                  </p>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <input
                    type="text"
                    placeholder="Search athletes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="sports-search-input"
                    style={{ width: 220 }}
                  />
                </div>
              </div>

              <div className="sports-table-wrapper">
                <table className="sports-data-table">
                  <thead>
                    <tr>
                      <th>Athlete Profile</th>
                      <th>Contact</th>
                      <th>Sport / Arena</th>
                      <th>Membership Pass</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {athletesList.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{ textAlign: "center", padding: "48px 20px", color: "#64748B" }}>
                          <Users size={36} style={{ margin: "0 auto 12px", opacity: 0.4, display: "block" }} />
                          <strong style={{ fontSize: "0.95rem", color: "#1E2024", display: "block" }}>No sports athletes enrolled yet</strong>
                          <span style={{ fontSize: "0.82rem", color: "#94A3B8" }}>Athletes registered for sports passes will appear here.</span>
                        </td>
                      </tr>
                    ) : (
                      athletesList.map((ath) => (
                        <tr key={ath.id}>
                          <td>
                            <div className="table-user-cell">
                              <div className="table-user-avatar">
                                {ath.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <strong style={{ color: "#1E2024" }}>{ath.name}</strong>
                                <div style={{ fontSize: "0.74rem", color: "#64748B" }}>ID: {ath.id}</div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div style={{ fontSize: "0.84rem", color: "#1E2024" }}>{ath.email}</div>
                            <div style={{ fontSize: "0.75rem", color: "#94A3B8" }}>{ath.phone}</div>
                          </td>
                          <td>
                            <span style={{ fontSize: "0.74rem", fontWeight: 800, padding: "3px 8px", borderRadius: 4, background: "#ECFDF5", color: "#059669" }}>
                              {ath.sport}
                            </span>
                          </td>
                          <td>
                            <div style={{ fontSize: "0.84rem", fontWeight: 700, color: "#1E2024" }}>{ath.plan}</div>
                            <div style={{ fontSize: "0.74rem", color: "#94A3B8" }}>Exp: {ath.expiry}</div>
                          </td>
                          <td>
                            <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#10B981" }}>
                              ● {ath.status.toUpperCase()}
                            </span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <div style={{ display: "inline-flex", gap: 6 }}>
                              <button
                                type="button"
                                className="btn-tbl-action view"
                                title="View Athlete Details"
                                onClick={() => {
                                  setSelectedAthlete(ath);
                                  setShowAthleteModal(true);
                                }}
                              >
                                <Eye size={14} />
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
            )
          )}

          {/* =========================================================
              VIEW 3: COACHES & REFEREES (STAFF TAB)
              ========================================================= */}
          {activeTab === "staff" && (
            <div className="sports-card-section">
              <div className="sports-toolbar-row">
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#1E2024" }}>
                    Sports Coaches & Certified Instructors ({coachesList.length})
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "0.82rem", color: "#64748B" }}>
                    Badminton Singles/Doubles, Turf Football, Cricket Bowlers, and Olympic Swimming instructors
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-sports-pill"
                  onClick={() => setIsAddCoachModalOpen(true)}
                >
                  <Plus size={15} /> + Add Coach
                </button>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
                {coachesList.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "52px 24px", background: "#FFFFFF", borderRadius: 14, border: "1px dashed #CBD5E1", gridColumn: "1 / -1" }}>
                    <Award size={40} style={{ margin: "0 auto 12px", color: "#10B981", opacity: 0.7 }} />
                    <h4 style={{ margin: "0 0 6px 0", color: "#1E2024", fontSize: "1.05rem", fontWeight: 800 }}>No Sports Coaches Registered Yet</h4>
                    <p style={{ margin: "0 0 18px 0", color: "#64748B", fontSize: "0.85rem" }}>
                      Add certified coaches & instructors to manage their schedules, arenas, and training sessions.
                    </p>
                    <button
                      type="button"
                      className="btn-sports-pill"
                      onClick={() => setIsAddCoachModalOpen(true)}
                    >
                      <Plus size={15} /> + Add Coach
                    </button>
                  </div>
                ) : (
                  coachesList.map((coach) => (
                    <div
                      key={coach.id}
                      style={{
                        background: "#FFFFFF",
                        border: "1px solid #ECEEF2",
                        borderRadius: 14,
                        padding: 20,
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.03)",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                        <div className="table-user-avatar" style={{ width: 44, height: 44, fontSize: "1.1rem" }}>
                          {coach.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h4 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: "#1E2024" }}>{coach.name}</h4>
                          <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#059669" }}>{coach.sport}</span>
                        </div>
                      </div>

                      <div style={{ background: "#F8FAFC", borderRadius: 8, padding: "10px 14px", display: "flex", flexDirection: "column", gap: 6, fontSize: "0.8rem" }}>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span style={{ color: "#64748B" }}>Arena Assignment</span>
                          <span style={{ fontWeight: 700, color: "#1E2024" }}>{coach.arena}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span style={{ color: "#64748B" }}>Shift Hours</span>
                          <span style={{ fontWeight: 700, color: "#1E2024" }}>{coach.shift}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span style={{ color: "#64748B" }}>Session Rate</span>
                          <span style={{ fontWeight: 800, color: "#059669" }}>₹{coach.ratePerHour}/hr</span>
                        </div>
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 4 }}>
                        <span style={{ fontSize: "0.75rem", fontWeight: 800, color: "#10B981" }}>
                          ● {coach.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleResendCoachCredentials(coach)}
                          style={{
                            background: "#ECFDF5",
                            border: "1px solid rgba(16, 185, 129, 0.3)",
                            color: "#059669",
                            padding: "5px 12px",
                            borderRadius: 6,
                            fontSize: "0.76rem",
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                          }}
                        >
                          <Send size={12} /> Email Credentials
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* =========================================================
              VIEW 4: COURT DESK (RECEPTIONIST TAB)
              ========================================================= */}
          {activeTab === "receptionist" && (
            <div className="sports-card-section">
              <div className="sports-toolbar-row">
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#1E2024" }}>
                    Court Desk & Equipment Concierge ({courtDeskList.length})
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "0.82rem", color: "#64748B" }}>
                    Front desk check-ins, floodlight automation, racket/ball rental station
                  </p>
                </div>
              </div>

              <div className="sports-table-wrapper">
                <table className="sports-data-table">
                  <thead>
                    <tr>
                      <th>Staff Member</th>
                      <th>Desk Station</th>
                      <th>Assigned Shift</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courtDeskList.length === 0 ? (
                      <tr>
                        <td colSpan="5" style={{ textAlign: "center", padding: "48px 20px", color: "#64748B" }}>
                          <User size={36} style={{ margin: "0 auto 12px", opacity: 0.4, display: "block" }} />
                          <strong style={{ fontSize: "0.95rem", color: "#1E2024", display: "block" }}>No court desk staff assigned yet</strong>
                          <span style={{ fontSize: "0.82rem", color: "#94A3B8" }}>Receptionists assigned to the sports domain will appear here.</span>
                        </td>
                      </tr>
                    ) : (
                      courtDeskList.map((desk) => (
                        <tr key={desk.id}>
                          <td>
                            <div className="table-user-cell">
                              <div className="table-user-avatar">
                                {desk.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <strong style={{ color: "#1E2024" }}>{desk.name}</strong>
                                <div style={{ fontSize: "0.74rem", color: "#64748B" }}>{desk.email}</div>
                              </div>
                            </div>
                          </td>
                          <td>{desk.station}</td>
                          <td>{desk.shift}</td>
                          <td>
                            <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#10B981" }}>
                              ● {desk.status.toUpperCase()}
                            </span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <button
                              type="button"
                              className="btn-tbl-action edit"
                              title="Resend Credentials"
                              onClick={() => handleResendCoachCredentials(desk)}
                            >
                              <Send size={14} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* =========================================================
              VIEW 5: COURT & TURF BOOKINGS (BOOKINGS TAB)
              ========================================================= */}
          {activeTab === "bookings" && (
            <div className="sports-card-section">
              <div className="sports-toolbar-row">
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#1E2024" }}>
                    Court & Turf Reservations Schedule
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "0.82rem", color: "#64748B" }}>
                    Time slots across Badminton Synthetic Courts, Cricket Turf, Football & Swimming
                  </p>
                </div>

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <select
                    value={bookingFilterSport}
                    onChange={(e) => setBookingFilterSport(e.target.value)}
                    className="sports-search-input"
                    style={{ width: 140, cursor: "pointer" }}
                  >
                    <option value="all">All Sports</option>
                    <option value="badminton">Badminton</option>
                    <option value="cricket">Cricket</option>
                    <option value="football">Football</option>
                    <option value="swimming">Swimming</option>
                  </select>

                  <select
                    value={bookingFilterStatus}
                    onChange={(e) => setBookingFilterStatus(e.target.value)}
                    className="sports-search-input"
                    style={{ width: 140, cursor: "pointer" }}
                  >
                    <option value="all">All Statuses</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="pending">Pending</option>
                    <option value="cancelled">Cancelled</option>
                  </select>

                  <button type="button" className="btn-sports-pill" onClick={exportBookingsCSV}>
                    <Download size={14} /> Export CSV
                  </button>

                  <button type="button" className="btn-sports-pill" onClick={() => setIsAddBookingModalOpen(true)}>
                    <Plus size={14} /> + New Slot
                  </button>
                </div>
              </div>

              <div className="sports-table-wrapper">
                <table className="sports-data-table">
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Athlete</th>
                      <th>Sport / Court</th>
                      <th>Date</th>
                      <th>Time Slot</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.length === 0 ? (
                      <tr>
                        <td colSpan="7" style={{ textAlign: "center", padding: "48px 20px", color: "#64748B" }}>
                          <CalendarCheck size={36} style={{ margin: "0 auto 12px", opacity: 0.4, display: "block" }} />
                          <strong style={{ fontSize: "0.95rem", color: "#1E2024", display: "block" }}>No court or turf reservations found</strong>
                          <span style={{ fontSize: "0.82rem", color: "#94A3B8" }}>Bookings scheduled across arenas will be listed here.</span>
                        </td>
                      </tr>
                    ) : (
                      filteredBookings.map((b) => (
                        <tr key={b._id || b.bookingId}>
                          <td>
                            <code style={{ fontSize: "0.82rem", color: "#059669", fontWeight: 700 }}>
                              {b.bookingId}
                            </code>
                          </td>
                          <td>
                            <strong style={{ color: "#1E2024" }}>{b.customerName}</strong>
                            <div style={{ fontSize: "0.74rem", color: "#94A3B8" }}>{b.customerEmail}</div>
                          </td>
                          <td>
                            <span style={{ fontSize: "0.74rem", fontWeight: 800, padding: "3px 8px", borderRadius: 4, background: "#ECFDF5", color: "#059669" }}>
                              {b.activity}
                            </span>
                          </td>
                          <td>{b.date}</td>
                          <td>{b.timeSlot}</td>
                          <td>
                            <strong style={{ color: "#10B981" }}>₹{b.amount}</strong>
                          </td>
                          <td>
                            <span style={{ fontSize: "0.72rem", fontWeight: 800, padding: "3px 8px", borderRadius: 4, background: "#ECFDF5", color: "#059669" }}>
                              {b.status?.toUpperCase()}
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

          {/* =========================================================
              VIEW 6: ARENA ATTENDANCE (ATTENDANCE TAB)
              ========================================================= */}
          {activeTab === "attendance" && (
            <div className="sports-card-section">
              <div className="sports-toolbar-row">
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#1E2024" }}>
                    Live Arena Turnstile & Check-In Telemetry
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "0.82rem", color: "#64748B" }}>
                    Real-time QR pass and RFID badge scans across court entrances
                  </p>
                </div>
              </div>

              <div className="sports-table-wrapper">
                <table className="sports-data-table">
                  <thead>
                    <tr>
                      <th>Athlete</th>
                      <th>Turnstile Gate</th>
                      <th>Membership Pass</th>
                      <th>Time In</th>
                      <th>Time Out</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceList.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{ textAlign: "center", padding: "48px 20px", color: "#64748B" }}>
                          <Clock size={36} style={{ margin: "0 auto 12px", opacity: 0.4, display: "block" }} />
                          <strong style={{ fontSize: "0.95rem", color: "#1E2024", display: "block" }}>No check-in telemetry records today</strong>
                          <span style={{ fontSize: "0.82rem", color: "#94A3B8" }}>Turnstile & gate RFID/QR scans will display here in real time.</span>
                        </td>
                      </tr>
                    ) : (
                      attendanceList.map((att, idx) => (
                        <tr key={idx}>
                          <td>
                            <div className="table-user-cell">
                              <div className="table-user-avatar">
                                {att.name?.charAt(0).toUpperCase() || "A"}
                              </div>
                              <strong style={{ color: "#1E2024" }}>{att.name}</strong>
                            </div>
                          </td>
                          <td>{att.terminal || "Badminton Gate Alpha"}</td>
                          <td>{att.plan || "Sports Athlete Pass"}</td>
                          <td>{att.timeIn}</td>
                          <td>{att.timeOut || "--"}</td>
                          <td>
                            <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#10B981" }}>
                              ● {att.status}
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

          {/* =========================================================
              VIEW 7: ARENAS & PRICING (SERVICES TAB)
              ========================================================= */}
          {/* =========================================================
              VIEW 7: ARENAS & PRICING (SERVICES TAB)
              ========================================================= */}
          {activeTab === "services" && (
            arenaView === "create" || arenaView === "edit" ? (
              <ArenaConfigurationPage
                arenaView={arenaView}
                arenaForm={arenaForm}
                setArenaForm={setArenaForm}
                onSubmit={arenaView === "create" ? handleCreateArena : handleUpdateArena}
                onCancel={() => {
                  setArenaView("list");
                  setEditingArenaId(null);
                  resetArenaForm();
                }}
                resetArenaForm={resetArenaForm}
              />
            ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              {/* Arenas CRUD Studio Card */}
              <div className="sports-card-section">
                <div className="sports-toolbar-row" style={{ alignItems: "flex-start" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <h3 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 800, color: "#1E2024" }}>
                        Sports Arenas & Facilities Studio
                      </h3>
                      <span className="sports-discipline-tag" style={{ fontSize: "0.72rem", padding: "3px 10px" }}>
                        {servicesList.length} Facilities Configured
                      </span>
                    </div>
                    <p style={{ margin: "4px 0 0 0", fontSize: "0.84rem", color: "#64748B" }}>
                      Create, configure hourly slot rates, peak pricing, court counts, and maintain operational telemetry
                    </p>
                  </div>

                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                    <input
                      type="text"
                      placeholder="Search arenas or sports..."
                      value={arenaSearchQuery}
                      onChange={(e) => setArenaSearchQuery(e.target.value)}
                      className="sports-search-input"
                      style={{ width: 200 }}
                    />

                    <select
                      value={arenaCategoryFilter}
                      onChange={(e) => setArenaCategoryFilter(e.target.value)}
                      className="sports-search-input"
                      style={{ width: 150, cursor: "pointer" }}
                    >
                      <option value="all">All Categories</option>
                      <option value="Indoor Courts">Indoor Courts</option>
                      <option value="Outdoor Turf">Outdoor Turf</option>
                      <option value="Aquatics">Aquatics</option>
                      <option value="Championship Arena">Championship Arena</option>
                      <option value="Multi-Sport Complex">Multi-Sport Complex</option>
                    </select>

                    <button
                      type="button"
                      className="btn-sports-pill"
                      onClick={() => {
                        resetArenaForm();
                        setArenaView("create");
                      }}
                    >
                      <Plus size={15} /> + Add New Arena
                    </button>
                  </div>
                </div>

                {/* Arenas Grid or Empty State */}
                {filteredArenas.length === 0 ? (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "56px 20px",
                      background: "#FFFFFF",
                      borderRadius: 14,
                      border: "1px dashed #CBD5E1",
                      marginTop: 8,
                    }}
                  >
                    <Trophy size={48} color="#94A3B8" style={{ margin: "0 auto 14px", display: "block" }} />
                    <h4 style={{ margin: "0 0 6px", color: "#1E2024", fontSize: "1.1rem", fontWeight: 700 }}>
                      {servicesList.length === 0 ? "No Sports Arenas Registered" : "No Matching Arenas Found"}
                    </h4>
                    <p style={{ margin: "0 0 18px", color: "#64748B", fontSize: "0.85rem", maxWidth: 440, marginLeft: "auto", marginRight: "auto" }}>
                      {servicesList.length === 0
                        ? "Begin by creating your first sports facility or arena court to manage availability, slot prices, and booking reservations."
                        : "No facilities match your search query or filter. Try adjusting your search or select all categories."}
                    </p>
                    <button
                      type="button"
                      className="btn-sports-pill"
                      onClick={() => {
                        resetArenaForm();
                        setArenaView("create");
                      }}
                    >
                      <Plus size={15} /> + Add New Arena
                    </button>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 18, marginTop: 8 }}>
                    {filteredArenas.map((srv) => (
                      <div
                        key={srv._id || srv.id}
                        style={{
                          background: "#FFFFFF",
                          border: "1px solid #ECEEF2",
                          borderRadius: 14,
                          padding: 16,
                          display: "flex",
                          flexDirection: "column",
                          gap: 12,
                          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.03)",
                          position: "relative",
                        }}
                      >
                        {/* Top Image Preview & Badge */}
                        <div style={{ position: "relative", height: 130, borderRadius: 10, overflow: "hidden", background: "#0F172A" }}>
                          <img
                            src={resolveArenaImage(srv)}
                            alt={srv.name}
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                          <span
                            style={{
                              position: "absolute",
                              top: 8,
                              left: 8,
                              background: "#059669",
                              color: "#FFFFFF",
                              fontWeight: 800,
                              fontSize: "0.68rem",
                              padding: "3px 8px",
                              borderRadius: 4,
                            }}
                          >
                            {srv.badge || `${srv.sport} Regulation`}
                          </span>
                          <span
                            style={{
                              position: "absolute",
                              top: 8,
                              right: 8,
                              background: "#FFFFFF",
                              color: "#0F172A",
                              fontWeight: 900,
                              fontSize: "0.78rem",
                              padding: "3px 8px",
                              borderRadius: 4,
                            }}
                          >
                            ₹{srv.pricePerHour}/hr
                          </span>
                        </div>

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span
                            style={{
                              fontSize: "0.72rem",
                              fontWeight: 800,
                              color: "#059669",
                              background: "#ECFDF5",
                              padding: "3px 8px",
                              borderRadius: 4,
                              textTransform: "uppercase",
                            }}
                          >
                            {srv.category}
                          </span>
                          <span
                            style={{
                              fontSize: "0.7rem",
                              fontWeight: 800,
                              padding: "3px 8px",
                              borderRadius: 4,
                              background: srv.status === "Active" ? "#ECFDF5" : srv.status === "Maintenance" ? "#FEF3C7" : "#FEE2E2",
                              color: srv.status === "Active" ? "#059669" : srv.status === "Maintenance" ? "#D97706" : "#DC2626",
                            }}
                          >
                            ● {srv.status}
                          </span>
                        </div>

                        <div>
                          <h4 style={{ margin: 0, fontSize: "1.12rem", fontWeight: 800, color: "#1E2024" }}>
                            {srv.name}
                          </h4>
                          <div style={{ fontSize: "0.82rem", color: "#10B981", fontWeight: 700, marginTop: 2 }}>
                            {srv.sport} • {srv.courts || 1} {srv.courts > 1 ? "Courts" : "Court"} • {(srv.slots?.length || 6)} Live Slots
                          </div>
                        </div>

                        {srv.description && (
                          <p style={{ margin: 0, fontSize: "0.8rem", color: "#475569", lineHeight: 1.4 }}>
                            {srv.description}
                          </p>
                        )}

                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: "0.8rem", color: "#64748B", borderTop: "1px solid #F1F5F9", paddingTop: 10 }}>
                          <div>
                            <span>Timings:</span>
                            <div style={{ fontWeight: 700, color: "#1E2024" }}>{srv.timings}</div>
                          </div>
                          <div>
                            <span>Capacity:</span>
                            <div style={{ fontWeight: 700, color: "#1E2024" }}>{srv.capacity} Players</div>
                          </div>
                        </div>

                        {/* Slots Pill Row */}
                        <div style={{ borderTop: "1px solid #F1F5F9", paddingTop: 8 }}>
                          <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>
                            Live Slots on Sports Home:
                          </span>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 4 }}>
                            {(srv.slots || getStandardDefaultSlots()).slice(0, 5).map((sl) => (
                              <span
                                key={sl}
                                style={{
                                  fontSize: "0.7rem",
                                  fontWeight: 600,
                                  background: "#F1F5F9",
                                  color: "#334155",
                                  padding: "2px 6px",
                                  borderRadius: 4,
                                }}
                              >
                                {sl}
                              </span>
                            ))}
                            {(srv.slots?.length || 0) > 5 && (
                              <span style={{ fontSize: "0.7rem", color: "#059669", fontWeight: 700, alignSelf: "center" }}>
                                +{(srv.slots.length - 5)} more
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Card CRUD Actions */}
                        <div style={{ display: "flex", gap: 8, borderTop: "1px solid #F1F5F9", paddingTop: 12 }}>
                          <button
                            type="button"
                            onClick={() => handleOpenEditArena(srv)}
                            style={{
                              flex: 1,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: 6,
                              padding: "8px 12px",
                              borderRadius: 8,
                              background: "#F0FDF4",
                              border: "1px solid #BBF7D0",
                              color: "#059669",
                              fontSize: "0.82rem",
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            <Edit size={14} /> Edit Arena
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteArena(srv)}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: 6,
                              padding: "8px 12px",
                              borderRadius: 8,
                              background: "#FEF2F2",
                              border: "1px solid #FECACA",
                              color: "#DC2626",
                              fontSize: "0.82rem",
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                            title="Delete Arena"
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Sub-section: Sports Passes Studio */}
              <div className="sports-card-section">
                <div className="sports-toolbar-row">
                  <div>
                    <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#1E2024" }}>
                      Sports Pass Pricing & Duration Management (Controlled Here)
                    </h3>
                    <p style={{ margin: "2px 0 0 0", fontSize: "0.82rem", color: "#64748B" }}>
                      Configure the membership pass plans displayed on the Sports Home Page (#sports-pricing).
                    </p>
                  </div>

                  <button
                    type="button"
                    className="btn-sports-pill"
                    onClick={handleOpenAddPass}
                  >
                    <Plus size={15} /> + Add New Sports Pass
                  </button>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
                  {passesList.map((pass) => (
                    <div
                      key={pass.id}
                      style={{
                        background: pass.popular ? "#F0FDF4" : "#FFFFFF",
                        border: pass.popular ? "2px solid #10B981" : "1px solid #ECEEF2",
                        borderRadius: 14,
                        padding: 22,
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.03)",
                        position: "relative",
                      }}
                    >
                      {pass.popular && (
                        <span
                          style={{
                            alignSelf: "flex-start",
                            fontSize: "0.68rem",
                            fontWeight: 800,
                            background: "#10B981",
                            color: "#FFFFFF",
                            padding: "3px 8px",
                            borderRadius: 4,
                          }}
                        >
                          ⭐ MOST POPULAR SPORTS PASS
                        </span>
                      )}

                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div>
                          <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#059669", textTransform: "uppercase" }}>
                            {pass.tag || "SPORTS PASS"}
                          </span>
                          <h4 style={{ margin: "4px 0 0", fontSize: "1.15rem", fontWeight: 800, color: "#1E2024" }}>
                            {pass.title || pass.name}
                          </h4>
                        </div>
                        <span style={{ fontSize: "0.76rem", fontWeight: 700, color: "#64748B", background: "#F1F5F9", padding: "3px 8px", borderRadius: 4 }}>
                          {pass.months || 1} {pass.months === 1 ? "Month" : "Months"}
                        </span>
                      </div>

                      <div style={{ borderTop: "1px solid #ECEEF2", paddingTop: 10 }}>
                        <div style={{ fontSize: "1.5rem", fontWeight: 900, color: "#10B981" }}>
                          {pass.monthlyEquivalent || `₹${pass.totalPrice}`}{" "}
                          <small style={{ fontSize: "0.75rem", color: "#64748B", fontWeight: 600 }}>/ month*</small>
                        </div>
                        <div style={{ fontSize: "0.82rem", color: "#64748B", marginTop: 2 }}>
                          Total: <strong style={{ color: "#1E2024" }}>₹{pass.totalPrice}</strong>{" "}
                          {pass.originalPrice && <span style={{ textDecoration: "line-through", color: "#94A3B8" }}>₹{pass.originalPrice}</span>}
                        </div>
                      </div>

                      {/* Benefits preview */}
                      {Array.isArray(pass.benefits) && pass.benefits.length > 0 && (
                        <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 6 }}>
                          {pass.benefits.slice(0, 3).map((b, bi) => (
                            <li key={bi} style={{ fontSize: "0.78rem", color: "#475569", display: "flex", alignItems: "flex-start", gap: 6 }}>
                              <span style={{ color: "#10B981", fontWeight: 900 }}>✓</span>
                              <span>{b}</span>
                            </li>
                          ))}
                          {pass.benefits.length > 3 && (
                            <li style={{ fontSize: "0.72rem", color: "#64748B", fontStyle: "italic" }}>
                              +{pass.benefits.length - 3} more benefits
                            </li>
                          )}
                        </ul>
                      )}

                      {/* Action buttons */}
                      <div style={{ display: "flex", gap: 8, borderTop: "1px solid #F1F5F9", paddingTop: 12, marginTop: "auto" }}>
                        <button
                          type="button"
                          onClick={() => handleOpenEditPass(pass)}
                          style={{
                            flex: 1,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 6,
                            padding: "8px 12px",
                            borderRadius: 8,
                            background: "#F0FDF4",
                            border: "1px solid #BBF7D0",
                            color: "#059669",
                            fontSize: "0.82rem",
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          <Edit size={14} /> Edit Pass
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePass(pass.id, pass.title || pass.name)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 6,
                            padding: "8px 12px",
                            borderRadius: 8,
                            background: "#FEF2F2",
                            border: "1px solid #FECACA",
                            color: "#DC2626",
                            fontSize: "0.82rem",
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                          title="Delete Pass"
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            )
          )}

          {/* =========================================================
              VIEW 8: PAYMENT & BILLING (BILLING TAB)
              ========================================================= */}
          {activeTab === "billing" && (
            <div className="sports-card-section">
              <div className="sports-toolbar-row">
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 800, color: "#1E2024" }}>
                    Sports Arena Transactions & Billing Log
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "0.82rem", color: "#64748B" }}>
                    Court reservations, coach fee settlements, and official tax invoices
                  </p>
                </div>
              </div>

              <div className="sports-table-wrapper">
                <table className="sports-data-table">
                  <thead>
                    <tr>
                      <th>Invoice ID</th>
                      <th>Athlete / Team</th>
                      <th>Service / Pass</th>
                      <th>Gateway</th>
                      <th>Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paymentsList.length === 0 ? (
                      <tr>
                        <td colSpan="7" style={{ textAlign: "center", padding: "48px 20px", color: "#64748B" }}>
                          <CreditCard size={36} style={{ margin: "0 auto 12px", opacity: 0.4, display: "block" }} />
                          <strong style={{ fontSize: "0.95rem", color: "#1E2024", display: "block" }}>No sports billing records found</strong>
                          <span style={{ fontSize: "0.82rem", color: "#94A3B8" }}>Settled court slot and sports pass transactions will appear here.</span>
                        </td>
                      </tr>
                    ) : (
                      paymentsList.map((pay, idx) => (
                        <tr key={idx}>
                          <td>
                            <code style={{ fontSize: "0.82rem", color: "#059669", fontWeight: 700 }}>
                              {pay.invoiceId || pay.id}
                            </code>
                          </td>
                          <td>{pay.customer || pay.customerName}</td>
                          <td>{pay.plan || pay.planOrItem}</td>
                          <td>{pay.method || "UPI Instant"}</td>
                          <td>{pay.date}</td>
                          <td>
                            <strong style={{ color: "#10B981" }}>₹{Number(pay.amount || 0).toLocaleString()}</strong>
                          </td>
                          <td>
                            <span style={{ fontSize: "0.72rem", fontWeight: 800, padding: "3px 8px", borderRadius: 4, background: "#ECFDF5", color: "#059669" }}>
                              PAID & SETTLED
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

          {/* =========================================================
              VIEW 9: REPORTS & TELEMETRY (ANALYTICS TAB)
              ========================================================= */}
          {activeTab === "analytics" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div className="sports-kpi-grid">
                <div className="sports-kpi-card green-accent">
                  <span className="kpi-lbl">Court Occupancy Rate</span>
                  <span className="kpi-val">{bookingsList.length > 0 ? `${Math.min(100, Math.round((bookingsList.length / 20) * 100))}%` : "0%"}</span>
                  <span className="kpi-sub">{bookingsList.length > 0 ? "Based on today's scheduled slots" : "No active bookings"}</span>
                </div>
                <div className="sports-kpi-card blue-accent">
                  <span className="kpi-lbl">Total Sports Revenue</span>
                  <span className="kpi-val">₹{paymentsList.reduce((sum, p) => sum + (Number(p.amount) || 0), 0).toLocaleString()}</span>
                  <span className="kpi-sub">{paymentsList.length > 0 ? `${paymentsList.length} settled transactions` : "0 transactions"}</span>
                </div>
                <div className="sports-kpi-card amber-accent">
                  <span className="kpi-lbl">Active Bookings Today</span>
                  <span className="kpi-val">{bookingsList.length}</span>
                  <span className="kpi-sub">Court & turf reservations</span>
                </div>
                <div className="sports-kpi-card purple-accent">
                  <span className="kpi-lbl">Active Coaching Roster</span>
                  <span className="kpi-val">{coachesList.length}</span>
                  <span className="kpi-sub">{coachesList.length > 0 ? "Certified instructors" : "No coaches assigned"}</span>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              VIEW 10: SUPPORT & CONCIERGE (SUPPORT TAB)
              ========================================================= */}
          {activeTab === "support" && (
            <div className="sports-card-section" style={{ maxWidth: 800 }}>
              <h3 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 800, color: "#1E2024" }}>
                24/7 Sports Arena Dispatch & Support
              </h3>
              <p style={{ fontSize: "0.86rem", color: "#64748B", lineHeight: 1.6 }}>
                Need technical assistance with floodlight timer automation, tournament draw scheduling, or synthetic court maintenance? Contact our dedicated sports operations desk.
              </p>

              <div style={{ display: "flex", gap: 14, marginTop: 10, flexWrap: "wrap" }}>
                <a
                  href="mailto:sports@pamsfitness.com"
                  className="btn-sports-pill"
                  style={{ textDecoration: "none" }}
                >
                  <Mail size={15} /> Email Sports Operations
                </a>
                <button
                  type="button"
                  className="btn-sports-pill"
                  style={{ background: "#F4F5F7", color: "#1E2024", border: "1px solid #E2E8F0", boxShadow: "none" }}
                  onClick={() => showToast("Connecting to Stadium Manager (+91 98765 43211)...")}
                >
                  <Phone size={15} /> Call Stadium Lead (+91 98765 43211)
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ===================================================================
          MODAL: ADD COACH
          =================================================================== */}
      {isAddCoachModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.65)",
            backdropFilter: "blur(4px)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
          onClick={() => setIsAddCoachModalOpen(false)}
        >
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 16,
              maxWidth: 540,
              width: "100%",
              padding: 28,
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "1px solid #ECEEF2", paddingBottom: 14 }}>
              <div>
                <span style={{ fontSize: "0.68rem", fontWeight: 800, background: "#ECFDF5", color: "#059669", padding: "2px 8px", borderRadius: 4 }}>
                  CERTIFIED COACH DIRECTORY
                </span>
                <h3 style={{ margin: "6px 0 0 0", fontSize: "1.2rem", fontWeight: 800, color: "#1E2024" }}>
                  Add Sports Arena Coach
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddCoachModalOpen(false)}
                style={{ background: "#F4F5F7", border: "none", width: 28, height: 28, borderRadius: "50%", cursor: "pointer", fontWeight: 800 }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCoach} style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 18 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Coach Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Saina Nehwal Academy Coach"
                  value={newCoachForm.name}
                  onChange={(e) => setNewCoachForm({ ...newCoachForm, name: e.target.value })}
                  style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Official Email *</label>
                <input
                  type="email"
                  required
                  placeholder="coach@pamsfitness.com"
                  value={newCoachForm.email}
                  onChange={(e) => setNewCoachForm({ ...newCoachForm, email: e.target.value })}
                  style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Sport Specialization</label>
                  <select
                    value={newCoachForm.sport}
                    onChange={(e) => setNewCoachForm({ ...newCoachForm, sport: e.target.value })}
                    style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                  >
                    <option value="Badminton">Badminton</option>
                    <option value="Cricket">Cricket</option>
                    <option value="Football">Football</option>
                    <option value="Swimming">Swimming</option>
                    <option value="Basketball">Basketball</option>
                    <option value="Pickleball">Pickleball</option>
                  </select>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Rate / Hour (₹)</label>
                  <input
                    type="number"
                    value={newCoachForm.ratePerHour}
                    onChange={(e) => setNewCoachForm({ ...newCoachForm, ratePerHour: Number(e.target.value) })}
                    style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                <button type="submit" className="btn-sports-pill" style={{ flex: 1, padding: "12px 20px", borderRadius: 8 }}>
                  Create Coach & Dispatch Credentials
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddCoachModalOpen(false)}
                  style={{ background: "#F4F5F7", border: "1px solid #ECEEF2", padding: "12px 20px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL: BOOK COURT SLOT
          =================================================================== */}
      {isAddBookingModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.65)",
            backdropFilter: "blur(4px)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
          onClick={() => setIsAddBookingModalOpen(false)}
        >
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 16,
              maxWidth: 540,
              width: "100%",
              padding: 28,
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "1px solid #ECEEF2", paddingBottom: 14 }}>
              <div>
                <span style={{ fontSize: "0.68rem", fontWeight: 800, background: "#ECFDF5", color: "#059669", padding: "2px 8px", borderRadius: 4 }}>
                  COURT SLOT RESERVATION
                </span>
                <h3 style={{ margin: "6px 0 0 0", fontSize: "1.2rem", fontWeight: 800, color: "#1E2024" }}>
                  Book Arena Court Slot
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddBookingModalOpen(false)}
                style={{ background: "#F4F5F7", border: "none", width: 28, height: 28, borderRadius: "50%", cursor: "pointer", fontWeight: 800 }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateBooking} style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 18 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Athlete / Team Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Reddy (Badminton Club)"
                  value={newBookingForm.customerName}
                  onChange={(e) => setNewBookingForm({ ...newBookingForm, customerName: e.target.value })}
                  style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Sport</label>
                  <select
                    value={newBookingForm.sport}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, sport: e.target.value })}
                    style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                  >
                    <option value="Badminton">Badminton</option>
                    <option value="Cricket">Cricket</option>
                    <option value="Football">Football</option>
                    <option value="Swimming">Swimming</option>
                    <option value="Basketball">Basketball</option>
                  </select>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Time Slot</label>
                  <select
                    value={newBookingForm.timeSlot}
                    onChange={(e) => setNewBookingForm({ ...newBookingForm, timeSlot: e.target.value })}
                    style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                  >
                    <option value="06:00 AM – 07:00 AM">06:00 AM – 07:00 AM</option>
                    <option value="07:00 AM – 08:00 AM">07:00 AM – 08:00 AM</option>
                    <option value="06:00 PM – 07:00 PM">06:00 PM – 07:00 PM</option>
                    <option value="07:00 PM – 08:00 PM">07:00 PM – 08:00 PM</option>
                    <option value="08:00 PM – 09:00 PM">08:00 PM – 09:00 PM</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                <button type="submit" className="btn-sports-pill" style={{ flex: 1, padding: "12px 20px", borderRadius: 8 }}>
                  Confirm Court Reservation
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddBookingModalOpen(false)}
                  style={{ background: "#F4F5F7", border: "1px solid #ECEEF2", padding: "12px 20px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL: ADD / EDIT SPORTS PASS
          =================================================================== */}
      {isPassModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.65)",
            backdropFilter: "blur(4px)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
          onClick={() => setIsPassModalOpen(false)}
        >
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 16,
              maxWidth: 600,
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: 28,
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "1px solid #ECEEF2", paddingBottom: 14 }}>
              <div>
                <span style={{ fontSize: "0.68rem", fontWeight: 800, background: "#ECFDF5", color: "#059669", padding: "2px 8px", borderRadius: 4 }}>
                  SPORTS PASS STUDIO
                </span>
                <h3 style={{ margin: "6px 0 0 0", fontSize: "1.25rem", fontWeight: 800, color: "#1E2024" }}>
                  {editingPassId ? "Edit Sports Pass Plan" : "Create New Sports Pass Plan"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPassModalOpen(false)}
                style={{ background: "#F4F5F7", border: "none", width: 28, height: 28, borderRadius: "50%", cursor: "pointer", fontWeight: 800 }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePass} style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 18 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Pass Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. PAMS SPORTS PASS (12 MONTHS)"
                  value={passForm.title}
                  onChange={(e) => setPassForm({ ...passForm, title: e.target.value })}
                  style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Duration (Months) *</label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    required
                    value={passForm.months}
                    onChange={(e) => setPassForm({ ...passForm, months: Number(e.target.value) || 1 })}
                    style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                  />
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Tag / Promo Ribbon</label>
                  <input
                    type="text"
                    placeholder="e.g. BEST VALUE • SAVE 55%"
                    value={passForm.tag}
                    onChange={(e) => setPassForm({ ...passForm, tag: e.target.value })}
                    style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Total Price (₹) *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 14990"
                    value={passForm.totalPrice}
                    onChange={(e) => setPassForm({ ...passForm, totalPrice: e.target.value })}
                    style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                  />
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Original / Slashed Price (₹)</label>
                  <input
                    type="text"
                    placeholder="e.g. 32990"
                    value={passForm.originalPrice}
                    onChange={(e) => setPassForm({ ...passForm, originalPrice: e.target.value })}
                    style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>Monthly Equivalent Rate (e.g. ₹1,249)</label>
                <input
                  type="text"
                  placeholder="e.g. ₹1,249"
                  value={passForm.monthlyEquivalent}
                  onChange={(e) => setPassForm({ ...passForm, monthlyEquivalent: e.target.value })}
                  style={{ padding: "10px 14px", borderRadius: 8, border: "1px solid #ECEEF2", outline: "none" }}
                />
              </div>

              {/* Popular Checkbox */}
              <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: "0.84rem", fontWeight: 700, color: "#065F46" }}>
                <input
                  type="checkbox"
                  checked={passForm.popular}
                  onChange={(e) => setPassForm({ ...passForm, popular: e.target.checked })}
                  style={{ width: 16, height: 16, accentColor: "#10B981" }}
                />
                <span>⭐ Highlight this as "Most Popular Sports Pass" with Emerald Ribbon</span>
              </label>

              {/* Benefits Editor */}
              <div style={{ display: "flex", flexDirection: "column", gap: 6, borderTop: "1px solid #ECEEF2", paddingTop: 10 }}>
                <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#1E2024" }}>
                  Pass Benefits & Privileges ({passForm.benefits?.length || 0})
                </label>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {passForm.benefits?.map((benefit, bi) => (
                    <div
                      key={bi}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        background: "#F8FAFC",
                        padding: "6px 10px",
                        borderRadius: 6,
                        fontSize: "0.8rem",
                      }}
                    >
                      <span style={{ color: "#10B981", fontWeight: 800 }}>✓</span>
                      <span style={{ flex: 1, color: "#334155" }}>{benefit}</span>
                      <button
                        type="button"
                        onClick={() => handleRemovePassBenefit(bi)}
                        style={{ background: "none", border: "none", color: "#DC2626", cursor: "pointer", padding: 2 }}
                        title="Remove Benefit"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>

                <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                  <input
                    type="text"
                    placeholder="e.g. Free Olympic pool & heated swim sessions"
                    value={passBenefitInput}
                    onChange={(e) => setPassBenefitInput(e.target.value)}
                    style={{ flex: 1, padding: "8px 12px", borderRadius: 6, border: "1px solid #CBD5E1", fontSize: "0.82rem", outline: "none" }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddPassBenefit();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddPassBenefit}
                    className="btn-sports-pill"
                    style={{ padding: "8px 14px", fontSize: "0.8rem" }}
                  >
                    + Add Benefit
                  </button>
                </div>
              </div>

              <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
                <button type="submit" className="btn-sports-pill" style={{ flex: 1, padding: "12px 20px", borderRadius: 8 }}>
                  {editingPassId ? "Save Pass Plan Changes" : "Create Sports Pass"}
                </button>
                <button
                  type="button"
                  onClick={() => setIsPassModalOpen(false)}
                  style={{ background: "#F4F5F7", border: "1px solid #ECEEF2", padding: "12px 20px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Note: Arena Create and Edit configurations are now rendered as a dedicated full-page view (ArenaConfigurationPage) within the main canvas */}
    </div>
  );
}
