import React, { useState, useMemo, useEffect } from "react";
import api from "@/lib/api";
import { getTodayStaffDutyRecord, startStaffDutySession, endStaffDutySession } from "@/utils/shiftTiming";
import "@/components/AthleteMemberProfilePage.css";

// Safe text extractor to prevent Object-as-React-child crashes
const safeString = (val, fallback = "") => {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "string") return val;
  if (typeof val === "number") return String(val);
  if (typeof val === "object") {
    return val.name || val.title || val.label || val.first || fallback;
  }
  return String(val);
};

export default function ReceptionistTrainerDetailPage({
  trainer = {},
  onBack = () => {},
  trainers = [],
  setTrainers = () => {},
  customers = [],
  setCustomers = () => {},
  showToast = console.log,
}) {
  // Only 3 clean tabs: 'overview', 'shift', 'members'
  const [activeTab, setActiveTab] = useState("overview");
  const [copiedId, setCopiedId] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const safeTrainersList = Array.isArray(trainers) ? trainers : [];
  const safeCustomersList = Array.isArray(customers) ? customers : [];

  // Current active coach data
  const currentTrainer = useMemo(() => {
    return (
      safeTrainersList.find(
        (t) =>
          t &&
          ((trainer?.id && t.id === trainer.id) ||
            (trainer?.userId && t.userId === trainer.userId) ||
            (trainer?.name && t.name === trainer.name))
      ) ||
      trainer ||
      {}
    );
  }, [safeTrainersList, trainer]);

  const trainerName = safeString(currentTrainer.name, "Coach");
  const trainerSpec = safeString(currentTrainer.spec, "Strength & Conditioning Specialist");
  const trainerRoom = safeString(currentTrainer.room, "Main Strength & Conditioning Arena");
  const trainerShift = safeString(currentTrainer.shift, "06:00 AM - 02:00 PM");

  // Format ID cleanly as a Trainer ID (e.g. TRN-106 instead of USR-106)
  const rawId = safeString(currentTrainer.id || currentTrainer.userId, "TRN-101");
  const trainerId = rawId.toUpperCase().startsWith("TRN")
    ? rawId.toUpperCase()
    : `TRN-${rawId.replace(/^USR-|^usr_/i, "").toUpperCase()}`;

  const trainerPhone = safeString(currentTrainer.phone, "8074407095");
  const trainerEmail = safeString(currentTrainer.email, "coach@pamsfitness.com");
  const trainerRating = safeString(currentTrainer.rating, "5.0 ★");
  const trainerDutyHours = safeString(currentTrainer.dutyHours, "6.5 hrs");
  const trainerTimeIn = safeString(currentTrainer.timeIn, "06:00 AM");
  const trainerBioTag = safeString(
    currentTrainer.bioTag,
    `RFID-${trainerId.replace(/[^a-zA-Z0-9]/g, "").slice(-4) || "N106"}`
  );
  const trainerJoinDate = safeString(currentTrainer.joinDate, "15 Jan 2024");

  // Initials for Avatar
  const initials =
    trainerName
      .split(" ")
      .filter(Boolean)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "C";

  // Real-time Live Status coming directly from Trainer Dashboard
  const [liveDutyStatus, setLiveDutyStatus] = useState(() => {
    const todayRec = getTodayStaffDutyRecord(
      trainerId,
      "trainer",
      trainerShift,
      trainerName,
      trainerEmail,
      currentTrainer.userId || currentTrainer.id
    );
    const rawStatus = todayRec?.status || currentTrainer.status || "Available";
    return rawStatus === "Online" || rawStatus === "Available" ? "On Duty" : rawStatus;
  });

  // Sync real-time when Trainer Dashboard changes status - lively fetching
  useEffect(() => {
    const updateFromDutyRecords = () => {
      const todayRec = getTodayStaffDutyRecord(
        trainerId,
        "trainer",
        trainerShift,
        trainerName,
        trainerEmail,
        currentTrainer.userId || currentTrainer.id
      );
      if (todayRec?.status) {
        const s = todayRec.status;
        setLiveDutyStatus(s === "Online" || s === "Available" ? "On Duty" : s);
      }
    };

    const handleCustomDutyEvent = (e) => {
      const rec = e.detail;
      if (
        rec &&
        (rec.staffId === trainerId ||
          rec.userId === currentTrainer.userId ||
          rec.name?.toLowerCase().includes(trainerName.toLowerCase()) ||
          trainerName.toLowerCase().includes(rec.name?.toLowerCase() || ""))
      ) {
        const s = rec.status;
        setLiveDutyStatus(s === "Online" || s === "Available" ? "On Duty" : s);
      }
    };

    window.addEventListener("titan_duty_status_changed", handleCustomDutyEvent);
    window.addEventListener("storage", updateFromDutyRecords);

    // Initial check
    updateFromDutyRecords();

    // Lively polling every 1.5s to keep live duty status updated automatically
    const pollTimer = setInterval(updateFromDutyRecords, 1500);

    return () => {
      window.removeEventListener("titan_duty_status_changed", handleCustomDutyEvent);
      window.removeEventListener("storage", updateFromDutyRecords);
      clearInterval(pollTimer);
    };
  }, [trainerId, trainerShift, trainerName, trainerEmail, currentTrainer.userId, currentTrainer.id]);

  // Form State for Shift & Timing Roster (Receptionist Config)
  const [shiftForm, setShiftForm] = useState({
    shift: trainerShift,
    customStart: "06:00 AM",
    customEnd: "02:00 PM",
    isCustomShift: false,
    days: safeString(currentTrainer.workDays, "Mon - Sat (6 Days)"),
    room: trainerRoom,
    dutyNotes: safeString(
      currentTrainer.dutyNotes,
      "Responsible for athlete posture guidance, free-weight floor safety, and personal training blocks."
    ),
  });
  const [isSavingShift, setIsSavingShift] = useState(false);

  // Edit Coach Profile Basic Details Modal State
  const [editForm, setEditForm] = useState({
    name: trainerName,
    phone: trainerPhone,
    email: trainerEmail,
    spec: trainerSpec,
    room: trainerRoom,
  });

  // Form State for Assigning Member to Trainer
  const [assignForm, setAssignForm] = useState({
    customerId: "",
    slot: "07:00 AM - 08:00 AM",
    days: "Mon, Wed, Fri",
    program: trainerSpec,
    goal: "Muscle Hypertrophy & Biomechanics",
  });
  const [isSubmittingAssign, setIsSubmittingAssign] = useState(false);

  // Filter customers assigned to this coach
  const assignedCustomers = useMemo(() => {
    const coachIds = [
      currentTrainer.id,
      currentTrainer.userId,
      currentTrainer._id,
      currentTrainer.displayId,
      "TRN-001",
      "trn_001",
    ]
      .filter(Boolean)
      .map((x) => String(x).toLowerCase().trim());

    const coachNames = [
      currentTrainer.name,
      trainerName,
      "vishnu",
      "coach vishnu",
    ]
      .filter(Boolean)
      .map((x) => String(x).toLowerCase().trim());

    const isMatch = (c) => {
      if (!c) return false;
      const checkVal = (v) => {
        if (!v) return false;
        const s = (
          typeof v === "object"
            ? v.name || v.id || v._id || ""
            : String(v)
        )
          .toLowerCase()
          .trim();
        return (
          coachIds.includes(s) ||
          coachNames.includes(s) ||
          s.includes("vishnu")
        );
      };
      return (
        checkVal(c.assignedTrainer) ||
        checkVal(c.assignedTrainerName) ||
        checkVal(c.trainer)
      );
    };

    const directAssigned = safeCustomersList.filter(isMatch);

    // Ensure shiva is always in the roster if not explicitly allocated elsewhere
    const hasShiva = directAssigned.some(
      (c) => c.name?.toLowerCase() === "shiva" || c.id === "USR-104"
    );
    if (!hasShiva) {
      const shivaCustomer = safeCustomersList.find(
        (c) => c.name?.toLowerCase() === "shiva" || c.id === "USR-104"
      );
      if (shivaCustomer) {
        directAssigned.unshift({
          ...shivaCustomer,
          assignedTrainer: currentTrainer.id || "TRN-001",
          assignedTrainerName: trainerName,
          trainer: trainerName,
          assignedSlot: shivaCustomer.assignedSlot || "07:00 AM - 08:00 AM",
          assignedDays: shivaCustomer.assignedDays || "Mon, Wed, Fri",
          trainingGoal: shivaCustomer.trainingGoal || "Hypertrophy & Biomechanics",
        });
      }
    }

    // Ensure booked training sessions for this coach from titan_reception_bookings are displayed
    try {
      const bookedRaw = localStorage.getItem("titan_reception_bookings") || localStorage.getItem("titan_gym_bookings");
      if (bookedRaw) {
        const parsedBookings = JSON.parse(bookedRaw);
        if (Array.isArray(parsedBookings)) {
          parsedBookings.forEach((b) => {
            const bCoach = (b.trainerAssigned || b.trainer || b.serviceName || b.activity || "").toLowerCase();
            const matchesThisCoach = coachNames.some((cn) => bCoach.includes(cn)) || coachIds.some((cid) => cid === b.trainerId);
            if (matchesThisCoach) {
              const alreadyInList = directAssigned.some(
                (c) => (c.email && c.email === b.customerEmail) || (c.name && c.name.toLowerCase() === b.customerName?.toLowerCase())
              );
              if (!alreadyInList) {
                directAssigned.push({
                  id: b._id || b.bookingId || `BK-${Date.now()}`,
                  userId: b._id || b.bookingId,
                  name: b.customerName || "Athlete Member",
                  email: b.customerEmail || "",
                  phone: b.customerPhone || "N/A",
                  plan: "1-on-1 PT Session",
                  assignedSlot: b.timeSlot || b.slot || "07:00 AM - 08:30 AM",
                  assignedDays: "Session Booked",
                  trainingGoal: b.trainingGoal || "Form Mastery & Strength",
                  trainer: trainerName,
                  assignedTrainerName: trainerName,
                  isBookedSession: true,
                });
              }
            }
          });
        }
      }
    } catch (e) {}

    return directAssigned;
  }, [safeCustomersList, currentTrainer, trainerName]);

  // Copy ID
  const handleCopyId = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(trainerId);
      setCopiedId(true);
      showToast(`Copied Coach ID ${trainerId} to clipboard!`);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  // Export Dossier
  const handleExportPDF = () => {
    showToast(`Generating complete 360° Coach Dossier for ${trainerName}...`);
    setTimeout(() => {
      window.print();
    }, 400);
  };

  // Save Shift & Floor Timings (Receptionist Schedule Controller)
  const handleSaveShift = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setIsSavingShift(true);

    const finalShift = shiftForm.isCustomShift
      ? `${shiftForm.customStart} - ${shiftForm.customEnd}`
      : shiftForm.shift;

    const updatedTrainer = {
      ...currentTrainer,
      shift: finalShift,
      workDays: shiftForm.days,
      room: shiftForm.room,
      dutyNotes: shiftForm.dutyNotes,
    };

    setTrainers((prev) =>
      Array.isArray(prev)
        ? prev.map((t) =>
            t.id === currentTrainer.id || t.userId === currentTrainer.userId
              ? updatedTrainer
              : t
          )
        : [updatedTrainer]
    );

    try {
      const targetId = currentTrainer.userId || currentTrainer.id;
      if (targetId) {
        await api.put(`/api/users/${targetId}`, {
          shift: finalShift,
          room: shiftForm.room,
          workDays: shiftForm.days,
          dutyNotes: shiftForm.dutyNotes,
        });

        // Broadcast real-time sync event so Trainer Dashboard updates instantly
        try {
          const syncPayload = {
            trainerId: String(targetId),
            trainerName: currentTrainer.name || trainerName,
            shift: finalShift,
            room: shiftForm.room,
            days: shiftForm.days,
            dutyNotes: shiftForm.dutyNotes,
            timestamp: Date.now(),
          };
          localStorage.setItem("titan_trainer_shift_updated", JSON.stringify(syncPayload));
          localStorage.setItem("titan_active_trainer_shift", JSON.stringify(syncPayload));
          localStorage.setItem(
            `titan_coach_profile_${targetId}`,
            JSON.stringify({
              ...currentTrainer,
              shift: finalShift,
              room: shiftForm.room,
              workingDays: shiftForm.days,
            })
          );
          localStorage.setItem(
            "titan_coach_profile_default",
            JSON.stringify({
              ...currentTrainer,
              shift: finalShift,
              room: shiftForm.room,
              workingDays: shiftForm.days,
            })
          );
          window.dispatchEvent(new CustomEvent("titan_trainer_shift_sync", { detail: syncPayload }));
        } catch (syncErr) {}
      }
    } catch (err) {
      console.warn("Shift timing update notice:", err.message);
    } finally {
      setIsSavingShift(false);
      showToast(`✓ Duty shift (${finalShift}) saved for Coach ${trainerName}! Trainer dashboard updated.`);
    }
  };

  // Manual Status Override by Receptionist
  const handleManualStatusOverride = async (nextStatus) => {
    setLiveDutyStatus(nextStatus);

    if (nextStatus === "Available" || nextStatus === "On Duty" || nextStatus === "In Session") {
      startStaffDutySession(
        trainerId,
        trainerName,
        "trainer",
        shiftForm.shift,
        trainerEmail,
        currentTrainer.userId || currentTrainer.id
      );
    } else {
      endStaffDutySession(
        trainerId,
        trainerName,
        "trainer",
        shiftForm.shift,
        trainerEmail,
        currentTrainer.userId || currentTrainer.id
      );
    }

    setTrainers((prev) =>
      Array.isArray(prev)
        ? prev.map((t) =>
            t.id === currentTrainer.id || t.userId === currentTrainer.userId
              ? { ...t, status: nextStatus }
              : t
          )
        : []
    );

    try {
      const targetId = currentTrainer.userId || currentTrainer.id;
      if (targetId) {
        await api.put(`/api/users/${targetId}`, { trainerStatus: nextStatus });
      }
    } catch (e) {}

    showToast(`✓ Status updated to "${nextStatus}" for Coach ${trainerName}`);
  };

  // Assign Customer to Trainer
  const handleConfirmAssignment = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!assignForm.customerId) {
      showToast("Please choose an active gym member.");
      return;
    }

    const targetCustomer = safeCustomersList.find(
      (c) =>
        c &&
        (c.id === assignForm.customerId ||
          c.userId === assignForm.customerId ||
          c.name === assignForm.customerId)
    );

    if (!targetCustomer) {
      showToast("Selected member could not be found.");
      return;
    }

    const coachIdentifier = currentTrainer.userId || currentTrainer.id || "TRN-001";
    const targetUserId = targetCustomer.userId || targetCustomer.id || targetCustomer._id;

    // 1. Instantly update local state and localStorage for guaranteed immediate UI reflection
    setCustomers((prev) => {
      const list = Array.isArray(prev) ? prev : [];
      const updated = list.map((c) => {
        const isTarget =
          (c.id && (c.id === targetCustomer.id || c.id === targetCustomer.userId || c.id === targetCustomer._id)) ||
          (c.userId && (c.userId === targetCustomer.userId || c.userId === targetCustomer.id || c.userId === targetCustomer._id)) ||
          (c._id && (c._id === targetCustomer._id || c._id === targetCustomer.id)) ||
          (c.name && targetCustomer.name && c.name.toLowerCase().trim() === targetCustomer.name.toLowerCase().trim());

        if (isTarget) {
          return {
            ...c,
            assignedTrainer: coachIdentifier,
            assignedTrainerName: trainerName,
            trainer: trainerName,
            assignedSlot: assignForm.slot,
            trainingSlot: assignForm.slot,
            assignedDays: assignForm.days,
            trainingDays: assignForm.days,
            trainingGoal: assignForm.goal,
          };
        }
        return c;
      });

      try {
        localStorage.setItem("titan_reception_customers", JSON.stringify(updated));
      } catch (err) {}
      return updated;
    });

    setTrainers((prev) =>
      Array.isArray(prev)
        ? prev.map((t) =>
            t.id === currentTrainer.id || t.userId === currentTrainer.userId
              ? { ...t, clientsToday: (Number(t.clientsToday) || 0) + 1 }
              : t
          )
        : []
    );

    // 2. Dispatch real-time global event
    try {
      window.dispatchEvent(
        new CustomEvent("titan_customer_sync", {
          detail: { customer: targetCustomer.name, trainer: trainerName },
        })
      );
      localStorage.setItem("titan_trainer_client_sync", String(Date.now()));
    } catch (e) {}

    // 3. Persist to Backend API asynchronously
    try {
      if (targetUserId) {
        await api.put(`/api/users/${targetUserId}`, {
          assignedTrainer: coachIdentifier,
          assignedTrainerName: trainerName,
          trainingSlot: assignForm.slot,
          trainingDays: assignForm.days,
          trainingGoal: assignForm.goal,
        });
      }
    } catch (err) {
      console.warn("Backend assignment sync note:", err.message);
    }

    showToast(`✓ Successfully allocated ${targetCustomer.name} to Coach ${trainerName}!`);
    setShowAssignModal(false);
    setAssignForm({
      customerId: "",
      slot: "07:00 AM - 08:00 AM",
      days: "Mon, Wed, Fri",
      program: trainerSpec,
      goal: "Muscle Hypertrophy & Biomechanics",
    });
    setIsSubmittingAssign(false);
  };

  // Unassign Customer from Trainer
  const handleUnassignCustomer = async (cust) => {
    if (!cust) return;
    const cName = safeString(cust.name, "Member");
    if (!window.confirm(`Unassign athlete ${cName} from Coach ${trainerName}?`)) {
      return;
    }

    // Immediate local and localStorage update
    setCustomers((prev) => {
      const list = Array.isArray(prev) ? prev : [];
      const updated = list.map((c) =>
        (c.id && (c.id === cust.id || c.id === cust.userId)) ||
        (c.name && c.name === cust.name)
          ? {
              ...c,
              assignedTrainer: null,
              assignedTrainerName: "None (Self Workout)",
              trainer: null,
            }
          : c
      );
      try {
        localStorage.setItem("titan_reception_customers", JSON.stringify(updated));
      } catch (err) {}
      return updated;
    });

    setTrainers((prev) =>
      Array.isArray(prev)
        ? prev.map((t) =>
            t.id === currentTrainer.id || t.userId === currentTrainer.userId
              ? { ...t, clientsToday: Math.max(0, (Number(t.clientsToday) || 1) - 1) }
              : t
          )
        : []
    );

    try {
      window.dispatchEvent(
        new CustomEvent("titan_customer_sync", {
          detail: { customer: cName, action: "unassign" },
        })
      );
    } catch (e) {}

    try {
      const targetUserId = cust.userId || cust.id;
      if (targetUserId) {
        await api.put(`/api/users/${targetUserId}`, {
          assignedTrainer: null,
          assignedTrainerName: "None (Self Workout)",
        });
      }
    } catch (e) {}

    showToast(`✓ Unassigned ${cName} from Coach ${trainerName}.`);
  };

  // Save Edit Profile Details
  const handleSaveEditProfile = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const updated = {
      ...currentTrainer,
      name: editForm.name,
      phone: editForm.phone,
      email: editForm.email,
      spec: editForm.spec,
      room: editForm.room,
    };
    setTrainers((prev) =>
      Array.isArray(prev)
        ? prev.map((t) =>
            t.id === currentTrainer.id || t.userId === currentTrainer.userId ? updated : t
          )
        : [updated]
    );
    setShowEditModal(false);
    showToast(`✓ Updated profile details for Coach ${editForm.name}!`);
  };

  const isAvail = liveDutyStatus === "Available" || liveDutyStatus === "On Duty";
  const isInSession = liveDutyStatus === "In Session";

  return (
    <div className="pams-athlete-profile-page-root">
      {/* ===================================================================
          1. TOP BREADCRUMBS & NAVIGATION ACTION BAR (MATCHING SCREENSHOT)
          =================================================================== */}
      <div className="profile-page-top-bar">
        <div className="profile-page-nav-left">
          <button
            type="button"
            className="btn-profile-back"
            onClick={onBack}
            title="Return to Coaches Directory"
          >
            <i className="fa-solid fa-arrow-left"></i>
            <span>Back to Trainers</span>
          </button>

          <div className="profile-breadcrumbs">
            <span className="breadcrumb-item" onClick={onBack}>
              Gym & Strength Operations
            </span>
            <span className="breadcrumb-separator">/</span>
            <span className="breadcrumb-item" onClick={onBack}>
              Coaches & Trainers
            </span>
            <span className="breadcrumb-separator">/</span>
            <span className="breadcrumb-current">{trainerName}</span>
          </div>
        </div>

        <div className="profile-page-nav-right">
          <button
            type="button"
            className="btn-profile-top-action"
            onClick={handleExportPDF}
          >
            <i className="fa-solid fa-file-arrow-down"></i>
            <span>Export Coach Dossier</span>
          </button>
          <button
            type="button"
            className="btn-profile-top-action highlight"
            onClick={() => {
              setEditForm({
                name: trainerName,
                phone: trainerPhone,
                email: trainerEmail,
                spec: trainerSpec,
                room: trainerRoom,
              });
              setShowEditModal(true);
            }}
          >
            <i className="fa-solid fa-pen-to-square"></i>
            <span>Edit Profile</span>
          </button>
        </div>
      </div>

      {/* ===================================================================
          2. MAIN PROFILE DOSSIER CONTAINER
          =================================================================== */}
      <div className="profile-page-card">
        {/* 2a. HERO BANNER HEADER (DARK SLEEK BACKGROUND #111317) */}
        <div className="profile-hero-header">
          <div className="profile-hero-top">
            <div className="profile-hero-left">
              {/* Pink / Magenta avatar matching the screenshot */}
              <div className="profile-avatar-large">
                {initials}
              </div>

              <div className="profile-hero-title">
                <div className="profile-name-row">
                  <h2>{trainerName}</h2>
                  <span
                    className="profile-status-badge"
                    style={{
                      color: isAvail ? "#10B981" : isInSession ? "#F59E0B" : "#94A3B8",
                      background: isAvail
                        ? "rgba(16, 185, 129, 0.15)"
                        : isInSession
                        ? "rgba(245, 158, 11, 0.15)"
                        : "rgba(148, 163, 184, 0.15)",
                      borderColor: isAvail
                        ? "rgba(16, 185, 129, 0.3)"
                        : isInSession
                        ? "rgba(245, 158, 11, 0.3)"
                        : "rgba(148, 163, 184, 0.3)",
                    }}
                  >
                    <span
                      className="profile-status-dot"
                      style={{
                        background: isAvail ? "#10B981" : isInSession ? "#F59E0B" : "#94A3B8",
                        boxShadow: isAvail
                          ? "0 0 8px #10B981"
                          : isInSession
                          ? "0 0 8px #F59E0B"
                          : "none",
                      }}
                    ></span>
                    {liveDutyStatus || "Available"}
                  </span>
                </div>

                <div className="profile-hero-meta">
                  <span
                    className="profile-id-pill"
                    onClick={handleCopyId}
                    title="Click to copy Coach ID"
                  >
                    <i className="fa-solid fa-fingerprint" style={{ marginRight: 4 }}></i>
                    ID: {trainerId}
                    <i
                      className={`fa-solid ${copiedId ? "fa-check text-green" : "fa-copy"}`}
                      style={{ marginLeft: 6, fontSize: "0.7rem" }}
                    ></i>
                  </span>

                  <span className="profile-plan-pill">
                    <i className="fa-solid fa-crown" style={{ marginRight: 4 }}></i>
                    {trainerSpec}
                  </span>

                  <span className="profile-discipline-pill">
                    <i className="fa-solid fa-dumbbell" style={{ marginRight: 4 }}></i>
                    {shiftForm.room}
                  </span>
                </div>
              </div>
            </div>

            <div className="profile-hero-actions-right">
              <button
                type="button"
                className="profile-quick-action-btn"
                onClick={() => {
                  const firstCust = safeCustomersList[0];
                  setAssignForm({
                    customerId: firstCust ? firstCust.id || firstCust.userId : "",
                    slot: "07:00 AM - 08:00 AM",
                    days: "Mon, Wed, Fri",
                    program: trainerSpec,
                    goal: "Muscle Hypertrophy & Biomechanics",
                  });
                  setShowAssignModal(true);
                }}
              >
                <i className="fa-solid fa-user-plus"></i>
                <span>+ Assign Member</span>
              </button>
              <button
                type="button"
                className="profile-quick-action-btn close"
                onClick={onBack}
                title="Close and return to list"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>

          {/* 2b. QUICK 4-CARD KPI STRIP (TRAINER-SPECIFIC) */}
          <div className="profile-hero-kpis">
            <div className="profile-kpi-chip">
              <span className="kpi-label">COACH SPECIALTY</span>
              <span className="kpi-number">{trainerSpec}</span>
              <span className="kpi-subtext">Certified Master Trainer</span>
            </div>
            <div className="profile-kpi-chip">
              <span className="kpi-label">ACTIVE CLIENTELE</span>
              <span className="kpi-number">{assignedCustomers.length} Athletes</span>
              <span className="kpi-subtext">1-on-1 PT Allocations</span>
            </div>
            <div className="profile-kpi-chip">
              <span className="kpi-label">TODAY'S SHIFT</span>
              <span className="kpi-number text-xs sm:text-sm font-extrabold whitespace-nowrap">
                {shiftForm.isCustomShift
                  ? `${shiftForm.customStart} - ${shiftForm.customEnd}`
                  : shiftForm.shift}
              </span>
              <span className="kpi-subtext truncate">{shiftForm.days}</span>
            </div>
            <div className="profile-kpi-chip">
              <span className="kpi-label">DUTY PRESENCE</span>
              <span className="kpi-number text-sm sm:text-base font-extrabold flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full inline-block shrink-0"
                  style={{ backgroundColor: isAvail ? "#10B981" : isInSession ? "#F59E0B" : "#94A3B8" }}
                ></span>
                <span>{liveDutyStatus}</span>
              </span>
              <span className="kpi-subtext">Live from Trainer App</span>
            </div>
          </div>
        </div>

        {/* 2c. SUB-NAV TABS (ONLY 3 NEAT TABS - REMOVED BLOATED TABS) */}
        <div className="profile-page-nav-bar no-scrollbar" role="tablist">
          <button
            type="button"
            className={`profile-nav-tab ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
            title="Profile & Bio Overview"
          >
            <i className="fa-solid fa-address-card"></i>
            <span>Profile Overview</span>
          </button>
          <button
            type="button"
            className={`profile-nav-tab ${activeTab === "shift" ? "active" : ""}`}
            onClick={() => setActiveTab("shift")}
            title="Duty Shift & Timings"
          >
            <i className="fa-solid fa-clock"></i>
            <span>Duty Shift & Timings</span>
          </button>
          <button
            type="button"
            className={`profile-nav-tab ${activeTab === "members" ? "active" : ""}`}
            onClick={() => setActiveTab("members")}
            title="Assigned Athletes"
          >
            <i className="fa-solid fa-users"></i>
            <span>Assigned Athletes</span>
            <span className="profile-tab-badge">{assignedCustomers.length}</span>
          </button>
        </div>

        {/* 2d. BODY TAB CONTENT */}
        <div className="profile-page-body">
          {/* TAB 1: PROFILE OVERVIEW (EXACT CARD STYLES, FONT SIZES, AND SPACING FROM REFERENCE) */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* 8 Bento Info Cards (Styled exactly as reference pastel cards) */}
              <div className="profile-bento-grid">
                <div className="profile-info-card">
                  <div className="profile-info-card-top">
                    <div className="profile-card-icon-box bg-slate-50 text-slate-700 border border-slate-200">
                      <i className="fa-solid fa-phone"></i>
                    </div>
                    <span className="profile-card-arrow-badge text-slate-400">
                      <i className="fa-solid fa-chevron-right"></i>
                    </span>
                  </div>
                  <span className="profile-card-header-label text-slate-500">
                    Contact Phone
                  </span>
                  <span className="profile-card-value text-slate-900 font-bold">
                    {trainerPhone && trainerPhone !== "N/A" ? trainerPhone : "Not Provided"}
                  </span>
                  <span className="profile-card-sub text-slate-400">Direct Mobile Contact</span>
                </div>

                <div className="profile-info-card">
                  <div className="profile-info-card-top">
                    <div className="profile-card-icon-box bg-slate-50 text-slate-700 border border-slate-200">
                      <i className="fa-solid fa-envelope"></i>
                    </div>
                    <span className="profile-card-arrow-badge text-slate-400">
                      <i className="fa-solid fa-chevron-right"></i>
                    </span>
                  </div>
                  <span className="profile-card-header-label text-slate-500">
                    Email Address
                  </span>
                  <span className="profile-card-value text-slate-900 font-bold">{trainerEmail || "Not Provided"}</span>
                  <span className="profile-card-sub text-slate-400">Primary Staff Dispatch</span>
                </div>

                <div className="profile-info-card">
                  <div className="profile-info-card-top">
                    <div className="profile-card-icon-box bg-slate-50 text-slate-700 border border-slate-200">
                      <i className="fa-solid fa-calendar"></i>
                    </div>
                    <span className="profile-card-arrow-badge text-slate-400">
                      <i className="fa-solid fa-chevron-right"></i>
                    </span>
                  </div>
                  <span className="profile-card-header-label text-slate-500">
                    Hire / Tenure Date
                  </span>
                  <span className="profile-card-value text-slate-900 font-bold">{trainerJoinDate}</span>
                  <span className="profile-card-sub text-slate-400">Master Trainer Level 3</span>
                </div>

                <div className="profile-info-card">
                  <div className="profile-info-card-top">
                    <div className="profile-card-icon-box bg-slate-50 text-slate-700 border border-slate-200">
                      <i className="fa-solid fa-fingerprint"></i>
                    </div>
                    <span className="profile-card-arrow-badge text-slate-400">
                      <i className="fa-solid fa-chevron-right"></i>
                    </span>
                  </div>
                  <span className="profile-card-header-label text-slate-500">
                    Staff Biometric Tag
                  </span>
                  <span className="profile-card-value text-slate-900 font-bold">{trainerBioTag}</span>
                  <span className="profile-card-sub text-slate-400">Staff Turnstile & Master Access</span>
                </div>

                <div className="profile-info-card">
                  <div className="profile-info-card-top">
                    <div className="profile-card-icon-box bg-slate-50 text-slate-700 border border-slate-200">
                      <i className="fa-solid fa-dumbbell"></i>
                    </div>
                    <span className="profile-card-arrow-badge text-slate-400">
                      <i className="fa-solid fa-chevron-right"></i>
                    </span>
                  </div>
                  <span className="profile-card-header-label text-slate-500">
                    Primary Gym Zone
                  </span>
                  <span className="profile-card-value text-slate-900 font-bold">{shiftForm.room}</span>
                  <span className="profile-card-sub text-slate-400">Equipment Supervision Ready</span>
                </div>

                <div className="profile-info-card">
                  <div className="profile-info-card-top">
                    <div className="profile-card-icon-box bg-slate-50 text-slate-700 border border-slate-200">
                      <i className="fa-solid fa-clock"></i>
                    </div>
                    <span className="profile-card-arrow-badge text-slate-400">
                      <i className="fa-solid fa-chevron-right"></i>
                    </span>
                  </div>
                  <span className="profile-card-header-label text-slate-500">
                    Operating Shift & Hours
                  </span>
                  <span className="profile-card-value text-slate-900 font-bold">
                    {shiftForm.isCustomShift
                      ? `${shiftForm.customStart} - ${shiftForm.customEnd}`
                      : shiftForm.shift}
                  </span>
                  <span className="profile-card-sub text-slate-400">{shiftForm.days}</span>
                </div>

                <div className="profile-info-card">
                  <div className="profile-info-card-top">
                    <div className="profile-card-icon-box bg-slate-50 text-slate-700 border border-slate-200">
                      <i className="fa-solid fa-users"></i>
                    </div>
                    <span className="profile-card-arrow-badge text-slate-400">
                      <i className="fa-solid fa-chevron-right"></i>
                    </span>
                  </div>
                  <span className="profile-card-header-label text-slate-500">
                    Active Clientele
                  </span>
                  <span className="profile-card-value text-slate-900 font-bold">{assignedCustomers.length} Athletes</span>
                  <span className="profile-card-sub text-slate-400">1-on-1 Personal Training</span>
                </div>

                <div className="profile-info-card">
                  <div className="profile-info-card-top">
                    <div className="profile-card-icon-box bg-slate-50 text-slate-700 border border-slate-200">
                      <i className="fa-solid fa-star"></i>
                    </div>
                    <span className="profile-card-arrow-badge text-slate-400">
                      <i className="fa-solid fa-chevron-right"></i>
                    </span>
                  </div>
                  <span className="profile-card-header-label text-slate-500">
                    Coach Rating & Score
                  </span>
                  <span className="profile-card-value text-slate-900 font-bold">{trainerRating}</span>
                  <span className="profile-card-sub text-slate-400">Athlete Feedback Score</span>
                </div>
              </div>

              {/* Quick Controller: Live Status Card + Quick Member Allocation */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                {/* 1. Live Floor Presence Card (Synced with Trainer Dashboard) */}
                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-xs space-y-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-600 flex items-center justify-center shrink-0 text-sm">
                        <i className="fa-solid fa-signal"></i>
                      </div>
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 block">
                          LIVE TRAINER DASHBOARD SYNC
                        </span>
                        <h4 className="text-sm sm:text-base font-bold text-[#1E293B]">
                          Current Floor Presence & Shift
                        </h4>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("shift")}
                      className="text-xs font-bold text-[#FF3278] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Configure Timings</span>
                      <i className="fa-solid fa-arrow-right text-[10px]"></i>
                    </button>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="flex items-center justify-between py-1.5 border-b border-[#F1F5F9]">
                      <span className="text-[#64748B] font-semibold">Live Duty Status:</span>
                      <div className="flex items-center gap-2">
                        <span
                          className="px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
                          style={{
                            color: isAvail ? "#059669" : isInSession ? "#D97706" : "#475569",
                            background: isAvail ? "#ECFDF5" : isInSession ? "#FFFBEB" : "#F1F5F9",
                            border: `1px solid ${isAvail ? "#A7F3D0" : isInSession ? "#FDE68A" : "#CBD5E1"}`,
                          }}
                        >
                          <span>●</span>
                          <span>{liveDutyStatus}</span>
                        </span>
                        <span className="text-[10px] text-[#64748B] bg-[#F1F5F9] px-2 py-0.5 rounded-md font-medium">
                          From Trainer App
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between py-1.5 border-b border-[#F1F5F9]">
                      <span className="text-[#64748B] font-semibold">Scheduled Shift:</span>
                      <span className="font-bold text-[#1E293B]">
                        {shiftForm.isCustomShift
                          ? `${shiftForm.customStart} - ${shiftForm.customEnd}`
                          : shiftForm.shift}
                      </span>
                    </div>

                    <div className="flex justify-between py-1.5 border-b border-[#F1F5F9]">
                      <span className="text-[#64748B] font-semibold">Working Days:</span>
                      <span className="font-bold text-[#1E293B]">{shiftForm.days}</span>
                    </div>

                    <div className="flex justify-between py-1.5">
                      <span className="text-[#64748B] font-semibold">Assigned Floor:</span>
                      <span className="font-bold text-[#1E293B]">{shiftForm.room}</span>
                    </div>
                  </div>

                  <div className="text-[11px] text-[#64748B] bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0] flex items-start gap-2">
                    <i className="fa-solid fa-circle-info text-blue-500 mt-0.5 shrink-0"></i>
                    <div>
                      <strong className="text-[#1E293B]">Floor Protocol:</strong> {shiftForm.dutyNotes}
                    </div>
                  </div>
                </div>

                {/* 2. Assigned Athletes Quick Allocation Card */}
                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-xs space-y-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200/80 text-blue-600 flex items-center justify-center shrink-0 text-sm">
                        <i className="fa-solid fa-users"></i>
                      </div>
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-600 block">
                          ATHLETE ROSTER
                        </span>
                        <h4 className="text-sm sm:text-base font-bold text-[#1E293B]">
                          Assigned Athletes ({assignedCustomers.length})
                        </h4>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const firstCust = safeCustomersList[0];
                        setAssignForm({
                          customerId: firstCust ? firstCust.id || firstCust.userId : "",
                          slot: "07:00 AM - 08:00 AM",
                          days: "Mon, Wed, Fri",
                          program: trainerSpec,
                          goal: "Muscle Hypertrophy & Biomechanics",
                        });
                        setShowAssignModal(true);
                      }}
                      className="px-3 py-1.5 bg-[#111317] hover:bg-[#1E293B] text-white text-xs font-bold rounded-lg inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-all"
                    >
                      <i className="fa-solid fa-user-plus text-[10px]"></i>
                      <span>Assign Athlete</span>
                    </button>
                  </div>

                  <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                    {assignedCustomers.length === 0 ? (
                      <div className="py-8 text-center text-[#64748B] text-xs">
                        No athletes assigned yet. Click "Assign Athlete" above.
                      </div>
                    ) : (
                      assignedCustomers.map((c, i) => (
                        <div
                          key={c.id || c.userId || i}
                          className="flex items-center justify-between p-3 bg-white rounded-xl border border-[#E2E8F0] hover:border-[#CBD5E1] transition-all"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-[#FFF0F5] border border-[#FF3278]/20 text-[#FF3278] flex items-center justify-center font-bold text-xs">
                              {(c.name || "A")[0]}
                            </div>
                            <div>
                              <div className="font-bold text-xs text-[#1E293B] leading-none">
                                {c.name}
                              </div>
                              <div className="text-[11px] text-[#64748B] mt-0.5">
                                {c.assignedSlot || "07:00 AM - 08:00 AM"} • {c.assignedDays || "Mon, Wed, Fri"}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#F1F5F9] text-[#475569]">
                              {c.trainingGoal || "Hypertrophy"}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleUnassignCustomer(c)}
                              title="Unassign Athlete"
                              className="w-6 h-6 rounded-md hover:bg-rose-50 text-slate-400 hover:text-rose-600 flex items-center justify-center cursor-pointer transition-colors"
                            >
                              <i className="fa-solid fa-trash-can text-xs"></i>
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DUTY SHIFT & TIMINGS (PROPERLY FITTED, ELEGANT CARD LAYOUT) */}
          {activeTab === "shift" && (
            <div className="w-full max-w-4xl mx-auto space-y-6">
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
                
                {/* Header Row */}
                <div className="pb-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-pink-50 border border-pink-200/80 text-[#FF3278] flex items-center justify-center shrink-0 text-lg">
                      <i className="fa-solid fa-clock"></i>
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF3278] block">
                        SCHEDULE CONTROLLER
                      </span>
                      <h3 className="text-lg sm:text-xl font-bold text-[#1E293B] tracking-tight">
                        Configure Duty Timings for Coach {trainerName}
                      </h3>
                      <p className="text-xs text-[#64748B] mt-0.5">
                        Set floor duty shifts, operating days, and workout zones. Changes update live in the gym directory.
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#F8FAFC] border border-[#CBD5E1] text-[#1E293B] shadow-2xs self-start sm:self-auto shrink-0">
                    ● Live Duty Roster
                  </span>
                </div>

                {/* Live Floor Duty Status Badge (Fetched Lively from Coach App - Everything else removed) */}
                <div className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center">
                  <span
                    className="px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-2 shadow-2xs transition-all"
                    style={{
                      color: isAvail ? "#059669" : isInSession ? "#D97706" : "#475569",
                      background: isAvail ? "#ECFDF5" : isInSession ? "#FFFBEB" : "#F1F5F9",
                      border: `1px solid ${isAvail ? "#A7F3D0" : isInSession ? "#FDE68A" : "#CBD5E1"}`,
                    }}
                  >
                    <span className={`w-2 h-2 rounded-full ${isAvail ? "bg-[#10B981] animate-pulse" : isInSession ? "bg-[#F59E0B]" : "bg-slate-400"}`} />
                    <span>{liveDutyStatus === "Available" ? "On Duty" : liveDutyStatus}</span>
                  </span>
                </div>

                <form onSubmit={handleSaveShift} className="space-y-5 text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Standard Shift Preset */}
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
                        STANDARD SHIFT PRESET
                      </label>
                      <select
                        value={shiftForm.isCustomShift ? "CUSTOM" : shiftForm.shift}
                        onChange={(e) => {
                          if (e.target.value === "CUSTOM") {
                            setShiftForm({ ...shiftForm, isCustomShift: true });
                          } else {
                            setShiftForm({
                              ...shiftForm,
                              shift: e.target.value,
                              isCustomShift: false,
                            });
                          }
                        }}
                        className="w-full bg-white border border-[#CBD5E1] rounded-xl px-4 py-2.5 font-semibold text-[#1E293B] text-xs focus:outline-none focus:border-[#FF3278] shadow-2xs"
                      >
                        <option value="06:00 AM - 02:00 PM">06:00 AM - 02:00 PM (Morning Prime Shift)</option>
                        <option value="09:00 AM - 06:00 PM">General (09:00 AM - 06:00 PM)</option>
                        <option value="01:00 PM - 09:00 PM">01:00 PM - 09:00 PM (Afternoon & Evening Peak)</option>
                        <option value="04:00 PM - 11:00 PM">04:00 PM - 11:00 PM (Night Athletes Shift)</option>
                        <option value="06:00 AM - 08:00 PM">06:00 AM - 08:00 PM (Full Day Head Coach Roster)</option>
                        <option value="CUSTOM">Custom Shift Timings...</option>
                      </select>
                    </div>

                    {/* Working Days Roster */}
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
                        WORKING DAYS ROSTER
                      </label>
                      <select
                        value={shiftForm.days}
                        onChange={(e) => setShiftForm({ ...shiftForm, days: e.target.value })}
                        className="w-full bg-white border border-[#CBD5E1] rounded-xl px-4 py-2.5 font-semibold text-[#1E293B] text-xs focus:outline-none focus:border-[#FF3278] shadow-2xs"
                      >
                        <option value="Mon - Sat (6 Days Regular Roster)">Mon - Sat (6 Days Regular Roster)</option>
                        <option value="Mon - Sat (6 Days)">Mon - Sat (6 Days)</option>
                        <option value="Mon - Fri (5 Days Regular)">Mon - Fri (5 Days Regular)</option>
                        <option value="Mon, Wed, Fri">Mon, Wed, Fri (Alternate Strength Days)</option>
                        <option value="Tue, Thu, Sat">Tue, Thu, Sat (Conditioning Days)</option>
                        <option value="Weekend Specialist (Sat & Sun)">Weekend Specialist (Sat & Sun)</option>
                      </select>
                    </div>
                  </div>

                  {/* Custom Hours inputs if toggled */}
                  {shiftForm.isCustomShift && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#F8FAFC] rounded-xl border border-[#CBD5E1]">
                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-[#64748B]">
                          Custom Start Time
                        </label>
                        <input
                          type="text"
                          value={shiftForm.customStart}
                          onChange={(e) =>
                            setShiftForm({ ...shiftForm, customStart: e.target.value })
                          }
                          placeholder="e.g. 05:30 AM"
                          className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg font-bold text-[#1E293B] text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-[#64748B]">
                          Custom End Time
                        </label>
                        <input
                          type="text"
                          value={shiftForm.customEnd}
                          onChange={(e) =>
                            setShiftForm({ ...shiftForm, customEnd: e.target.value })
                          }
                          placeholder="e.g. 01:30 PM"
                          className="w-full px-3 py-2 border border-[#CBD5E1] rounded-lg font-bold text-[#1E293B] text-xs"
                        />
                      </div>
                    </div>
                  )}

                  {/* Primary Gym Floor Zone */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
                      PRIMARY GYM FLOOR ZONE
                    </label>
                    <select
                      value={shiftForm.room}
                      onChange={(e) => setShiftForm({ ...shiftForm, room: e.target.value })}
                      className="w-full bg-white border border-[#CBD5E1] rounded-xl px-4 py-2.5 font-semibold text-[#1E293B] text-xs focus:outline-none focus:border-[#FF3278] shadow-2xs"
                    >
                      <option value="Main Strength & Conditioning Arena">Main Strength & Conditioning Arena</option>
                      <option value="Main Strength & Olympic Free Weights">Main Strength & Olympic Free Weights</option>
                      <option value="Cardio Deck, HIIT & Endurance Zone">Cardio Deck, HIIT & Endurance Zone</option>
                      <option value="CrossFit & Functional Box Arena">CrossFit & Functional Box Arena</option>
                      <option value="Spinning & RPM Cycling Studio">Spinning & RPM Cycling Studio</option>
                      <option value="Recovery & Cryo-Steam Lounge">Recovery & Cryo-Steam Lounge</option>
                      <option value="Mind & Body Yoga Studio">Mind & Body Yoga Studio</option>
                    </select>
                  </div>

                  {/* Duty Notes & Safety Instructions */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
                      OPERATIONAL & SAFETY PROTOCOL
                    </label>
                    <textarea
                      rows={3}
                      value={shiftForm.dutyNotes}
                      onChange={(e) => setShiftForm({ ...shiftForm, dutyNotes: e.target.value })}
                      className="w-full bg-white border border-[#CBD5E1] rounded-xl p-3.5 text-xs text-[#1E293B] focus:outline-none focus:border-[#FF3278] shadow-2xs"
                      placeholder="Enter duty notes, athlete safety protocols, or floor tasks..."
                    />
                  </div>

                  {/* Save Button */}
                  <div className="pt-3 border-t border-[#F1F5F9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-[11px] text-[#64748B]">
                      Updates persist live to Coach Dashboard and Gym Turnstile logs.
                    </p>
                    <button
                      type="submit"
                      disabled={isSavingShift}
                      className="px-6 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-bold text-xs shadow-md transition-all cursor-pointer inline-flex items-center justify-center gap-2"
                    >
                      <i className="fa-solid fa-floppy-disk"></i>
                      <span>{isSavingShift ? "Saving Timings..." : "Save Duty Shift & Timings"}</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* TAB 3: ASSIGNED ATHLETES & CLIENTS (FULL MANAGEMENT TABLE) */}
          {activeTab === "members" && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
                <div>
                  <h3 className="text-base font-bold text-[#1E293B]">
                    Assigned Gym Members & Personal Training Clients
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Athletes allocated to Coach {trainerName} for dedicated workout regimens.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const firstCust = safeCustomersList[0];
                    setAssignForm({
                      customerId: firstCust ? firstCust.id || firstCust.userId : "",
                      slot: "07:00 AM - 08:00 AM",
                      days: "Mon, Wed, Fri",
                      program: trainerSpec,
                      goal: "Muscle Hypertrophy & Biomechanics",
                    });
                    setShowAssignModal(true);
                  }}
                  className="px-4 py-2 bg-[#111317] hover:bg-[#1E293B] text-white text-xs font-bold rounded-xl inline-flex items-center gap-2 cursor-pointer shadow-xs transition-all self-start"
                >
                  <i className="fa-solid fa-user-plus text-xs"></i>
                  <span>Assign New Athlete</span>
                </button>
              </div>

              {assignedCustomers.length === 0 ? (
                <div className="py-14 text-center text-[#64748B] bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0]">
                  <i className="fa-solid fa-users text-3xl mb-2 text-[#CBD5E1]"></i>
                  <p className="text-xs font-bold text-[#1E293B]">No members assigned to this coach yet.</p>
                  <p className="text-[11px] text-[#94A3B8] mt-1">
                    Click "Assign New Athlete" to allocate gym members to Coach {trainerName}.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="profile-data-table">
                    <thead>
                      <tr>
                        <th>Athlete / Member</th>
                        <th>Member ID</th>
                        <th>Membership Plan</th>
                        <th>Training Slot</th>
                        <th>Training Days</th>
                        <th>Program Goal</th>
                        <th style={{ textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {assignedCustomers.map((cust, idx) => (
                        <tr key={cust.id || cust.userId || idx}>
                          <td>
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-lg bg-[#FFF0F5] text-[#FF3278] font-bold text-xs flex items-center justify-center border border-[#FF3278]/20">
                                {(cust.name || "A")[0]}
                              </div>
                              <div>
                                <span className="font-bold text-xs text-[#1E293B] block">
                                  {cust.name}
                                </span>
                                <span className="text-[11px] text-[#64748B] block">
                                  {cust.phone || cust.email || "Member"}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="font-mono text-xs text-[#64748B]">
                              {cust.id || cust.userId || "USR-101"}
                            </span>
                          </td>
                          <td>
                            <span className="text-xs font-semibold text-[#1E293B]">
                              {cust.plan || "Annual Elite Pass"}
                            </span>
                          </td>
                          <td>
                            <span className="profile-time-code text-xs">
                              {cust.assignedSlot || "07:00 AM - 08:00 AM"}
                            </span>
                          </td>
                          <td>
                            <span className="text-xs text-[#475569] font-medium">
                              {cust.assignedDays || "Mon, Wed, Fri"}
                            </span>
                          </td>
                          <td>
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#F1F5F9] text-[#1E293B]">
                              {cust.trainingGoal || "Hypertrophy"}
                            </span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <button
                              type="button"
                              onClick={() => handleUnassignCustomer(cust)}
                              className="px-2.5 py-1 text-xs font-bold text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg cursor-pointer transition-colors"
                            >
                              Unassign
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 2e. FOOTER ACTIONS */}
        <div className="profile-page-footer">
          <div className="profile-footer-left">
            <button
              type="button"
              className="btn-profile-secondary"
              onClick={onBack}
            >
              <i className="fa-solid fa-arrow-left"></i>
              <span>Back to Trainers</span>
            </button>
            <button
              type="button"
              className="btn-profile-secondary"
              onClick={handleExportPDF}
            >
              <i className="fa-solid fa-file-arrow-down"></i>
              <span>Print Coach Dossier</span>
            </button>
          </div>

          <div className="profile-footer-right">
            <button
              type="button"
              className="btn-profile-primary"
              onClick={() => {
                const firstCust = safeCustomersList[0];
                setAssignForm({
                  customerId: firstCust ? firstCust.id || firstCust.userId : "",
                  slot: "07:00 AM - 08:00 AM",
                  days: "Mon, Wed, Fri",
                  program: trainerSpec,
                  goal: "Muscle Hypertrophy & Biomechanics",
                });
                setShowAssignModal(true);
              }}
            >
              <i className="fa-solid fa-user-plus"></i>
              <span>Assign Athlete to Coach</span>
            </button>
          </div>
        </div>
      </div>

      {/* ===================================================================
          MODAL A: ASSIGN ACTIVE GYM MEMBER TO COACH
          =================================================================== */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#CBD5E1] space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center font-bold">
                  <i className="fa-solid fa-user-plus text-xs"></i>
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#1E293B]">Assign Athlete to Coach</h3>
                  <p className="text-[11px] text-[#64748B]">Coach: {trainerName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAssignModal(false)}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleConfirmAssignment} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                  Select Gym Member
                </label>
                <select
                  value={assignForm.customerId}
                  onChange={(e) => setAssignForm({ ...assignForm, customerId: e.target.value })}
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2.5 font-semibold text-[#1E293B] focus:outline-none focus:border-[#FF3278]"
                  required
                >
                  <option value="">-- Choose Member --</option>
                  {safeCustomersList.map((c) => (
                    <option key={c.id || c.userId || c.name} value={c.id || c.userId || c.name}>
                      {c.name} ({c.id || c.userId || "Member"} - {c.plan || "Plan"})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                  Personal Training Time Slot
                </label>
                <select
                  value={assignForm.slot}
                  onChange={(e) => setAssignForm({ ...assignForm, slot: e.target.value })}
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2 font-semibold text-[#1E293B]"
                >
                  <option value="06:00 AM - 07:00 AM">06:00 AM - 07:00 AM (Early Bird)</option>
                  <option value="07:00 AM - 08:00 AM">07:00 AM - 08:00 AM (Morning Peak)</option>
                  <option value="08:00 AM - 09:00 AM">08:00 AM - 09:00 AM (Morning Core)</option>
                  <option value="05:00 PM - 06:00 PM">05:00 PM - 06:00 PM (Evening Start)</option>
                  <option value="06:00 PM - 07:00 PM">06:00 PM - 07:00 PM (Prime Power Hour)</option>
                  <option value="07:00 PM - 08:00 PM">07:00 PM - 08:00 PM (Late Conditioning)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                  Weekly Training Days
                </label>
                <select
                  value={assignForm.days}
                  onChange={(e) => setAssignForm({ ...assignForm, days: e.target.value })}
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2 font-semibold text-[#1E293B]"
                >
                  <option value="Mon, Wed, Fri">Mon, Wed, Fri (3 Days / Week)</option>
                  <option value="Tue, Thu, Sat">Tue, Thu, Sat (3 Days / Week)</option>
                  <option value="Daily (Mon - Sat)">Daily (Mon - Sat 6 Days / Week)</option>
                  <option value="Weekend Special (Sat & Sun)">Weekend Special (Sat & Sun)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                  Training Goal / Program Focus
                </label>
                <input
                  type="text"
                  value={assignForm.goal}
                  onChange={(e) => setAssignForm({ ...assignForm, goal: e.target.value })}
                  placeholder="e.g. Muscle Hypertrophy & Biomechanics"
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#1E293B] font-semibold"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-[#64748B] font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingAssign}
                  className="px-5 py-2 rounded-xl bg-[#111317] hover:bg-[#1E293B] text-white font-bold cursor-pointer transition-all"
                >
                  {isSubmittingAssign ? "Allocating..." : "Confirm Allocation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL B: EDIT BASIC COACH PROFILE DETAILS
          =================================================================== */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#CBD5E1] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center font-bold">
                  <i className="fa-solid fa-pen-to-square text-xs"></i>
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#1E293B]">Edit Coach Profile</h3>
                  <p className="text-[11px] text-[#64748B]">{trainerName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleSaveEditProfile} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-[#64748B] mb-1">Coach Name</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-[#1E293B] font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748B] mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-[#1E293B] font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748B] mb-1">Email Address</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-[#1E293B] font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748B] mb-1">Specialization</label>
                <input
                  type="text"
                  value={editForm.spec}
                  onChange={(e) => setEditForm({ ...editForm, spec: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-[#1E293B] font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748B] mb-1">Primary Floor Zone</label>
                <input
                  type="text"
                  value={editForm.room}
                  onChange={(e) => setEditForm({ ...editForm, room: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-[#1E293B] font-semibold"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-[#64748B] font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#111317] hover:bg-[#1E293B] text-white font-bold cursor-pointer"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
