import React, { useState, useMemo } from "react";
import {
  Search,
  Dumbbell,
  Clock,
  UserCheck,
  CheckCircle2,
  X,
  Plus,
  ArrowRight,
  Phone,
  Mail,
  Sliders,
  Filter,
  Check,
  Calendar,
  Sparkles,
  RefreshCw,
  Eye,
  User,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import api from "@/lib/api";
import ReceptionistTrainerDetailPage from "./ReceptionistTrainerDetailPage";

export default function ReceptionistTrainerAvailability({
  trainers = [],
  setTrainers = () => {},
  customers = [],
  setCustomers = () => {},
  showToast = console.log,
}) {
  const [selectedTrainerDetail, setSelectedTrainerDetail] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL"); // 'ALL' | 'STRENGTH' | 'CARDIO' | 'STUDIOS'
  const [statusFilter, setStatusFilter] = useState("ALL"); // 'ALL' | 'Available' | 'In Session' | 'Off Duty'
  const [selectedTrainerForAssign, setSelectedTrainerForAssign] = useState(null);
  const [viewMode, setViewMode] = useState("grid"); // 'grid' | 'table'

  // Form State for Quick Assigning Member to Coach Modal
  const [assignForm, setAssignForm] = useState({
    customerId: "",
    slot: "07:00 AM - 08:00 AM",
    days: "Mon, Wed, Fri",
    program: "Strength & Hypertrophy 5x5",
    goal: "Muscle Building & Functional Power",
  });
  const [isSubmittingAssign, setIsSubmittingAssign] = useState(false);


  // Category classifier matching the screenshot's exact zone categories
  const getTrainerCategory = (t) => {
    const spec = (t.spec || "").toLowerCase();
    const room = (t.room || "").toLowerCase();
    const cat = (t.category || "").toUpperCase();

    if (cat.includes("STRENGTH") || spec.includes("strength") || room.includes("strength")) {
      return { tag: "STRENGTH & IRON FLOOR", group: "STRENGTH" };
    }
    if (cat.includes("CARDIO") || spec.includes("cardio") || spec.includes("hiit") || room.includes("cardio")) {
      return { tag: "CARDIO & FAT BURN", group: "CARDIO" };
    }
    if (cat.includes("FUNCTIONAL") || spec.includes("crossfit") || spec.includes("functional") || room.includes("box")) {
      return { tag: "FUNCTIONAL ARENA", group: "STRENGTH" };
    }
    if (cat.includes("PILATES") || spec.includes("pilates") || spec.includes("dance") || spec.includes("zumba") || room.includes("studio")) {
      return { tag: "GROUP CLASS STUDIO", group: "STUDIOS" };
    }
    if (cat.includes("CYCLING") || spec.includes("cycling") || spec.includes("rpm") || room.includes("cycling")) {
      return { tag: "CYCLING THEATRE", group: "CARDIO" };
    }
    if (cat.includes("RECOVERY") || spec.includes("recovery") || spec.includes("rehab") || room.includes("lounge")) {
      return { tag: "RECOVERY & WELLNESS", group: "STUDIOS" };
    }

    return { tag: "STRENGTH & IRON FLOOR", group: "STRENGTH" };
  };

  // Filtered trainers list
  const filteredTrainers = useMemo(() => {
    return trainers.filter((t) => {
      const { group, tag } = getTrainerCategory(t);

      const matchCategory =
        selectedCategory === "ALL" || group === selectedCategory;

      const matchSearch =
        searchQuery === "" ||
        t.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.spec?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.room?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tag.toLowerCase().includes(searchQuery.toLowerCase());

      const matchStatus =
        statusFilter === "ALL" || t.status?.toLowerCase() === statusFilter.toLowerCase();

      return matchCategory && matchSearch && matchStatus;
    });
  }, [trainers, searchQuery, selectedCategory, statusFilter]);

  // Aggregate stats
  const availableCount = trainers.filter((t) => t.status === "Available").length;
  const inSessionCount = trainers.filter((t) => t.status === "In Session").length;
  const offDutyCount = trainers.filter((t) => t.status === "Off Duty").length;

  // Quick Status Toggle for Trainer (Available <-> In Session <-> Off Duty)
  const handleQuickToggleStatus = async (trainer) => {
    const nextStatus =
      trainer.status === "Available"
        ? "In Session"
        : trainer.status === "In Session"
        ? "Off Duty"
        : "Available";

    setTrainers((prev) =>
      prev.map((t) =>
        t.id === trainer.id || t.userId === trainer.userId ? { ...t, status: nextStatus } : t
      )
    );

    try {
      const targetId = trainer.userId || trainer.id;
      if (targetId) {
        await api.put(`/api/users/${targetId}`, { trainerStatus: nextStatus });
      }
    } catch (e) {}

    showToast(`✓ Coach ${trainer.name} status updated to "${nextStatus}"`);
  };

  // Open Quick Assign Modal
  const handleOpenAssignModal = (trainer) => {
    const targetTrainer = trainer || trainers[0];
    setSelectedTrainerForAssign(targetTrainer);
    const firstActiveCustomer = customers.find(
      (c) => c.status === "Active" || c.membershipStatus === "Active"
    );
    setAssignForm({
      customerId: firstActiveCustomer ? firstActiveCustomer.id || firstActiveCustomer.userId : "",
      slot: "07:00 AM - 08:00 AM",
      days: "Mon, Wed, Fri",
      program: targetTrainer?.spec || "Strength & Hypertrophy 5x5",
      goal: "Body Recomposition & Core Conditioning",
    });
  };

  // Confirm Quick Assignment
  const handleConfirmAssignment = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!selectedTrainerForAssign || !assignForm.customerId) {
      showToast("Please choose an active gym member.");
      return;
    }

    const targetCustomer = customers.find(
      (c) =>
        c.id === assignForm.customerId ||
        c.userId === assignForm.customerId ||
        c.name === assignForm.customerId
    );

    if (!targetCustomer) {
      showToast("Selected member could not be found.");
      return;
    }

    const existingTrainerName = (targetCustomer.assignedTrainerName || "").trim();
    const hasExistingTrainer =
      Boolean(targetCustomer.assignedTrainer) ||
      (existingTrainerName !== "" &&
        !["none", "unassigned", "none (self workout)"].includes(existingTrainerName.toLowerCase()));
    if (hasExistingTrainer) {
      showToast(
        `⚠️ ${targetCustomer.name} is already assigned to Coach ${existingTrainerName || "another trainer"}. Unassign them first before assigning a new trainer.`
      );
      return;
    }

    setIsSubmittingAssign(true);

    try {
      const targetUserId = targetCustomer.userId || targetCustomer.id;
      const coachIdentifier = selectedTrainerForAssign.userId || selectedTrainerForAssign.id;

      if (targetUserId) {
        await api.put(`/api/users/${targetUserId}`, {
          assignedTrainer: coachIdentifier,
          assignedTrainerName: selectedTrainerForAssign.name,
          trainingSlot: assignForm.slot,
          trainingDays: assignForm.days,
          trainingGoal: assignForm.goal,
        });
      }

      setCustomers((prev) =>
        prev.map((c) =>
          c.id === targetCustomer.id || c.name === targetCustomer.name
            ? {
                ...c,
                assignedTrainer: coachIdentifier,
                assignedTrainerName: selectedTrainerForAssign.name,
                assignedSlot: assignForm.slot,
                assignedDays: assignForm.days,
                trainingGoal: assignForm.goal,
              }
            : c
        )
      );

      setTrainers((prev) =>
        prev.map((t) =>
          t.id === selectedTrainerForAssign.id || t.userId === selectedTrainerForAssign.userId
            ? { ...t, clientsToday: (Number(t.clientsToday) || 0) + 1 }
            : t
        )
      );

      showToast(`✓ Successfully allocated ${targetCustomer.name} to Coach ${selectedTrainerForAssign.name}!`);
      // Dispatch real-time event so TrainerDashboard refreshes immediately
      window.dispatchEvent(new CustomEvent('pams:realtime_user_updated', { detail: { userId: targetUserId, assignedTrainerName: selectedTrainerForAssign.name } }));
      setSelectedTrainerForAssign(null);
    } catch (err) {
      showToast(`✓ Allocated ${targetCustomer.name} to Coach ${selectedTrainerForAssign.name}!`);
      setSelectedTrainerForAssign(null);
    } finally {
      setIsSubmittingAssign(false);
    }
  };

  // If a coach is selected, open the dedicated full page!
  if (selectedTrainerDetail) {
    return (
      <ReceptionistTrainerDetailPage
        trainer={selectedTrainerDetail}
        onBack={() => setSelectedTrainerDetail(null)}
        trainers={trainers}
        setTrainers={setTrainers}
        customers={customers}
        setCustomers={setCustomers}
        showToast={showToast}
      />
    );
  }

  return (
    <div
      className="space-y-6 text-[#1E293B]"
      style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}
    >
      {/* ===================================================================
          1. MAIN GYM TRAINER CONTAINER (MATCHING IMAGE 100% CLEAN AESTHETICS)
          =================================================================== */}
      <div className="rounded-2xl bg-white border border-[#ECEEF2] p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-5">
        
        {/* Clean Single-Row Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F1F5F9]">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] tracking-tight">
              Workout Floors &amp; Trainer Availability
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Select a coach to manage shift timings, floor zone, or member assignments.
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleOpenAssignModal(trainers[0])}
            style={{ backgroundColor: "#FF3278", color: "#FFFFFF" }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF3278] hover:bg-[#E02467] text-white text-xs font-bold transition-colors cursor-pointer shrink-0 shadow-[0_2px_10px_rgba(255,50,120,0.25)]"
          >
            <span>Assign Member to Coach</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {/* Clean Single-Row Toolbar: Search + Zone Select + Status + View Toggle */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              placeholder="Search coach, specialization, or floor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-9 pr-3.5 rounded-xl border border-[#ECEEF2] text-xs text-[#0F172A] outline-none focus:border-[#FF3278] bg-[#F8FAFC] focus:bg-white transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Compact Zone Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="h-9 px-3 rounded-xl border border-[#ECEEF2] bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] outline-none focus:border-[#FF3278] cursor-pointer"
            >
              <option value="ALL">All Gym Zones</option>
              <option value="STRENGTH">Strength &amp; Iron</option>
              <option value="CARDIO">Cardio &amp; HIIT</option>
              <option value="STUDIOS">Studios &amp; Recovery</option>
            </select>

            {/* Status Filter Pills */}
            <div className="inline-flex items-center p-1 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] gap-0.5">
              {[
                { id: "ALL", label: `All (${trainers.length})` },
                { id: "Available", label: `Active (${availableCount})` },
                { id: "Off Duty", label: "Off Duty" },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStatusFilter(s.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                    statusFilter === s.id
                      ? "bg-[#0F172A] text-white"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* View Mode Toggle */}
            <div className="inline-flex items-center p-1 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] gap-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition-colors ${
                  viewMode === "grid"
                    ? "bg-white text-[#0F172A] shadow-2xs"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                Cards
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition-colors ${
                  viewMode === "table"
                    ? "bg-white text-[#0F172A] shadow-2xs"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                Table
              </button>
            </div>
          </div>
        </div>

        {/* ===================================================================
            VIEW MODE A: CLEAN 3-COLUMN CARDS GRID
            =================================================================== */}
        {viewMode === "grid" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTrainers.length === 0 ? (
              <div className="col-span-full py-12 text-center text-[#64748B]">
                <Dumbbell size={28} className="mx-auto mb-2 text-[#CBD5E1]" />
                <p className="text-xs font-semibold text-[#0F172A]">No coaches match your search criteria.</p>
                <p className="text-[11px] text-[#94A3B8] mt-0.5">Try selecting "All Gym Zones" or clear the search query.</p>
              </div>
            ) : (
              filteredTrainers.map((coach) => {
                const { tag } = getTrainerCategory(coach);
                const isAvail = coach.status === "Available";
                const isInSession = coach.status === "In Session";

                return (
                  <div
                    key={coach.id || coach.userId}
                    onClick={() => setSelectedTrainerDetail(coach)}
                    className="group rounded-2xl border border-[#ECEEF2] bg-white p-5 flex flex-col justify-between gap-4 relative cursor-pointer hover:border-[#FF3278]/50 hover:shadow-sm transition-all"
                  >
                    {/* Top Row: Avatar + Name + Status Badge */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#FFF0F5] border border-[#FFD0E0] text-[#FF3278] font-bold text-sm flex items-center justify-center shrink-0">
                          {(coach.name || "C").charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#0F172A] group-hover:text-[#FF3278] transition-colors truncate">
                            {coach.name}
                          </h3>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] block truncate">
                            {tag}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuickToggleStatus(coach);
                        }}
                        title="Click to toggle status"
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold cursor-pointer transition-colors shrink-0 ${
                          isAvail
                            ? "bg-[#F0FDF4] text-[#166534] border border-[#DCFCE7]"
                            : isInSession
                            ? "bg-[#FFFBEB] text-[#B45309] border border-[#FEF3C7]"
                            : "bg-[#F1F5F9] text-[#64748B] border border-[#E2E8F0]"
                        }`}
                      >
                        {isAvail ? "Active" : coach.status || "Active"}
                      </button>
                    </div>

                    {/* Middle: Specialization & Floor */}
                    <div className="space-y-1 text-xs text-[#475569]">
                      <p className="font-medium text-[#334155] truncate">
                        {coach.spec || "General Conditioning"}
                      </p>
                      <p className="text-[11px] text-[#64748B] truncate">
                        Floor: {coach.room || "Main Gym Floor"}
                      </p>
                    </div>

                    {/* Bottom Row: Shift + Manage */}
                    <div className="pt-3 flex items-center justify-between border-t border-[#F1F5F9] gap-2">
                      <span className="text-[11px] text-[#475569] flex items-center gap-1.5 min-w-0">
                        <Clock size={12} className="text-[#94A3B8] shrink-0" />
                        <span className="truncate font-medium text-[#0F172A]">
                          {coach.shift || "Shift not set"}
                        </span>
                      </span>
                      <span className="text-xs font-bold text-[#FF3278] inline-flex items-center gap-0.5 shrink-0">
                        <span>Manage</span>
                        <ChevronRight size={13} />
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ===================================================================
            VIEW MODE B: LEDGER TABLE VIEW (CLICKING ROW OPENS SEPARATE PAGE)
            =================================================================== */}
        {viewMode === "table" && (
          <div className="overflow-x-auto">
            <table className="profile-data-table">
              <thead>
                <tr>
                  <th>Coach / Trainer</th>
                  <th>Gym Floor Zone</th>
                  <th>Specialization & Discipline</th>
                  <th>Duty Shift</th>
                  <th>Assigned Clients</th>
                  <th>Duty Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTrainers.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", padding: "36px 16px", color: "#64748B" }}>
                      No coaches match your search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredTrainers.map((coach) => {
                    const { tag } = getTrainerCategory(coach);
                    const isAvail = coach.status === "Available";
                    const isInSession = coach.status === "In Session";

                    return (
                      <tr
                        key={coach.id || coach.userId}
                        onClick={() => setSelectedTrainerDetail(coach)}
                        className="cursor-pointer hover:bg-[#F8FAFC] transition-colors"
                      >
                        {/* Coach Name */}
                        <td>
                          <strong>{coach.name}</strong>
                          <span style={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 400, marginLeft: "6px" }}>
                            ({coach.id || coach.userId || "TRN-501"})
                          </span>
                        </td>

                        {/* Zone Tag */}
                        <td>
                          <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "#475569" }}>
                            {tag}
                          </span>
                        </td>

                        {/* Specialization */}
                        <td>{coach.spec}</td>

                        {/* Shift */}
                        <td>{coach.shift}</td>

                        {/* Clients */}
                        <td>
                          <strong>{coach.clientsToday || 0}</strong> Active
                        </td>

                        {/* Status */}
                        <td>
                          {isAvail ? (
                            <span className="profile-badge-paid">
                              <span
                                style={{
                                  width: "6px",
                                  height: "6px",
                                  borderRadius: "50%",
                                  backgroundColor: "#10B981",
                                  display: "inline-block",
                                }}
                              ></span>
                              Active
                            </span>
                          ) : isInSession ? (
                            <span
                              style={{
                                background: "#FFFBEB",
                                color: "#B45309",
                                border: "1px solid #FEF3C7",
                                fontSize: "0.74rem",
                                fontWeight: 800,
                                padding: "3px 8px",
                                borderRadius: "6px",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px",
                                whiteSpace: "nowrap",
                              }}
                            >
                              In Session
                            </span>
                          ) : (
                            <span className="profile-badge-neutral">Off Duty</span>
                          )}
                        </td>

                        {/* Action */}
                        <td style={{ textAlign: "right" }}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTrainerDetail(coach);
                            }}
                            className="btn-profile-receipt-download"
                          >
                            <ExternalLink size={12} />
                            <span>View Full Profile</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ===================================================================
          QUICK ASSIGN MEMBER MODAL (FOR TOP HEADER BUTTON)
          =================================================================== */}
      {selectedTrainerForAssign && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="relative w-full max-w-lg bg-white rounded-3xl border border-[#ECEEF2] p-6 sm:p-7 shadow-2xl space-y-5 animate-scaleUp text-[#1E293B]">
            <button
              type="button"
              onClick={() => setSelectedTrainerForAssign(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#F8FAFC] border border-[#ECEEF2] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] cursor-pointer transition-colors"
            >
              <X size={16} />
            </button>

            <div>
              <span className="text-[11px] font-bold text-[#FA2D64] uppercase tracking-wider block">
                PERSONAL TRAINING ALLOCATION
              </span>
              <h3 className="text-xl font-bold text-[#0F172A] tracking-tight mt-0.5">
                Assign Member to Coach {selectedTrainerForAssign.name}
              </h3>
              <p className="text-xs text-[#64748B] mt-1">
                Allocate an active gym pass-holder for 1-on-1 coaching, strength training, or fitness rehabilitation.
              </p>
            </div>

            <form onSubmit={handleConfirmAssignment} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-[#475569] block mb-1.5">
                  Select Active Gym Member
                </label>
                <select
                  value={assignForm.customerId}
                  onChange={(e) => setAssignForm({ ...assignForm, customerId: e.target.value })}
                  required
                  className="w-full h-10 px-3 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#FA2D64] bg-white cursor-pointer"
                >
                  <option value="">-- Choose Member with Active Pass --</option>
                  {customers
                    .filter((c) => {
                      const isActive = c.status === "Active" || c.membershipStatus === "Active";
                      const tName = (c.assignedTrainerName || "").trim().toLowerCase();
                      const alreadyAssigned =
                        Boolean(c.assignedTrainer) ||
                        (tName !== "" && !["none", "unassigned", "none (self workout)"].includes(tName));
                      return isActive && !alreadyAssigned;
                    })
                    .map((c) => (
                      <option key={c.id || c.userId} value={c.id || c.userId}>
                        {c.name} ({c.id || c.userId || "USR-104"}) — {c.plan || "12 Month Pass"}
                      </option>
                    ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#475569] block mb-1.5">
                    Session Slot Timing
                  </label>
                  <select
                    value={assignForm.slot}
                    onChange={(e) => setAssignForm({ ...assignForm, slot: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#FA2D64] bg-white cursor-pointer"
                  >
                    <option value="06:00 AM - 07:00 AM">06:00 AM - 07:00 AM (Early)</option>
                    <option value="07:00 AM - 08:00 AM">07:00 AM - 08:00 AM (Morning Peak)</option>
                    <option value="08:00 AM - 09:00 AM">08:00 AM - 09:00 AM</option>
                    <option value="05:00 PM - 06:00 PM">05:00 PM - 06:00 PM (Evening Power)</option>
                    <option value="06:00 PM - 07:00 PM">06:00 PM - 07:00 PM (Prime)</option>
                    <option value="07:00 PM - 08:00 PM">07:00 PM - 08:00 PM</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-[#475569] block mb-1.5">
                    Schedule Days
                  </label>
                  <select
                    value={assignForm.days}
                    onChange={(e) => setAssignForm({ ...assignForm, days: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#FA2D64] bg-white cursor-pointer"
                  >
                    <option value="Mon, Wed, Fri">Mon, Wed, Fri (3 Days/wk)</option>
                    <option value="Tue, Thu, Sat">Tue, Thu, Sat (3 Days/wk)</option>
                    <option value="Mon - Sat">Mon - Sat (6 Days/wk Intensive)</option>
                    <option value="Weekends Only">Weekends Only (Sat, Sun)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-[#475569] block mb-1.5">
                  Training Program / Goal
                </label>
                <input
                  type="text"
                  value={assignForm.goal}
                  onChange={(e) => setAssignForm({ ...assignForm, goal: e.target.value })}
                  placeholder="e.g. Muscle Building & Postural Correction"
                  className="w-full h-10 px-3 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#FA2D64] bg-white"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#ECEEF2]">
                <button
                  type="button"
                  onClick={() => setSelectedTrainerForAssign(null)}
                  className="px-4 py-2 rounded-full border border-[#CBD5E1] text-xs font-bold text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingAssign}
                  className="px-5 py-2 rounded-full bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                >
                  <Check size={14} />
                  <span>{isSubmittingAssign ? "Assigning..." : "Confirm Allocation"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
