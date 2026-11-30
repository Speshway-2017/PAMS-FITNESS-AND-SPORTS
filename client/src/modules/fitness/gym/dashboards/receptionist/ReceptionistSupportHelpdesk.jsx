import React, { useState, useMemo, useEffect } from "react";
import {
  Search,
  LifeBuoy,
  Plus,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  AlertTriangle,
  X,
  Check,
  ArrowRight,
  ExternalLink,
  MessageSquare,
  Sparkles,
  User,
  Phone,
  Mail,
  ShieldCheck,
  Send,
  RefreshCw,
  Printer,
  ChevronDown,
  Layers,
  FileText,
  Sliders,
  Calendar,
  Zap,
} from "lucide-react";
import api from "@/lib/api";

const DEFAULT_DEMO_TICKETS = [
  {
    id: "TCK-1084",
    ticketId: "TCK-1084",
    customerName: "Shiva",
    customerId: "USR-104",
    customerPhone: "8074407095",
    customerEmail: "shiva@gmail.com",
    plan: "12 Month PAMS Pass Elite Plus",
    subject: "Turnstile Gate 1 Biometric RFID not recognizing fingerprint",
    category: "Turnstile & RFID Access",
    priority: "High",
    status: "Open",
    date: "Today, 08:30 AM",
    createdAt: new Date().toISOString(),
    description:
      "Fingerprint scanner at Gate Alpha-1 gave yellow blink twice. Needed receptionist manual gate unlock to enter floor.",
    reply: "",
    assignedTo: "Front Desk Staff",
  },
  {
    id: "TCK-1082",
    ticketId: "TCK-1082",
    customerName: "Rahul Verma",
    customerId: "USR-108",
    customerPhone: "+91 98765 43210",
    customerEmail: "rahul.v@gmail.com",
    plan: "PRO Unlimited Annual Pass",
    subject: "Smart Locker #42 keypad lock not opening",
    category: "Smart Locker & Facility",
    priority: "Critical",
    status: "In Progress",
    date: "Today, 07:15 AM",
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    description:
      "Gym bag and car keys locked inside Locker 42 on 1st floor locker room. Keypad shows red LED.",
    reply: "Attendant dispatched with master RFID override key to Locker #42.",
    replyBy: "Front Desk Receptionist",
    replyAt: "Today at 07:35 AM",
    assignedTo: "Facility Maintenance",
  },
  {
    id: "TCK-1079",
    ticketId: "TCK-1079",
    customerName: "Ananya Roy",
    customerId: "USR-102",
    customerPhone: "+91 98450 99881",
    customerEmail: "ananya.roy@gmail.com",
    plan: "3 Month Strength & Conditioning Pass",
    subject: "Treadmill #4 magnetic safety stop cord loose",
    category: "Equipment & Gym Floor",
    priority: "Medium",
    status: "Resolved",
    date: "Yesterday, 06:00 PM",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    description:
      "Magnetic safety clip on treadmill 4 in cardio section keeps disconnecting intermittently.",
    reply:
      "Technician calibrated sensor magnet and verified full safety lock operation. Machine operational.",
    replyBy: "Operations Team",
    replyAt: "Yesterday at 07:45 PM",
    assignedTo: "Gym Floor Tech",
  },
  {
    id: "TCK-1075",
    ticketId: "TCK-1075",
    customerName: "Vikram Seth",
    customerId: "USR-105",
    customerPhone: "+91 98920 11442",
    customerEmail: "vikram.seth@gmail.com",
    plan: "6 Month Hypertrophy Elite",
    subject: "Request to reschedule PT session with Coach Vishnu",
    category: "Trainer & Coaching",
    priority: "Normal",
    status: "Resolved",
    date: "Yesterday, 04:30 PM",
    createdAt: new Date(Date.now() - 93600000).toISOString(),
    description:
      "Travelling Saturday morning. Need to shift personal training hour from 07:00 AM to Sunday 05:00 PM.",
    reply:
      "Slot moved to Sunday 05:00 PM with Coach Vishnu. Notification sent to member portal.",
    replyBy: "Front Desk Receptionist",
    replyAt: "Yesterday at 05:10 PM",
    assignedTo: "Coach Vishnu",
  },
  {
    id: "TCK-1071",
    ticketId: "TCK-1071",
    customerName: "Pooja Sharma",
    customerId: "USR-112",
    customerPhone: "+91 98220 33411",
    customerEmail: "pooja.s@gmail.com",
    plan: "Annual Zumba & Group Studio Pass",
    subject: "Formal Tax Invoice receipt copy required for reimbursement",
    category: "Billing & Invoices",
    priority: "Low",
    status: "Resolved",
    date: "2 days ago",
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    description:
      "Need official corporate GST Tax Invoice receipt for annual gym pass submission.",
    reply:
      "GST Tax Invoice INV-2026-99 emailed to pooja.s@gmail.com with digital stamp.",
    replyBy: "Billing Desk",
    replyAt: "2 days ago at 11:20 AM",
    assignedTo: "Billing Admin",
  },
];

export default function ReceptionistSupportHelpdesk({
  tickets = [],
  setTickets = () => {},
  customers = [],
  trainers = [],
  showToast = console.log,
  user = {},
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [viewMode, setViewMode] = useState("cards"); // 'cards' | 'table'

  // Modals state
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [ticketStatusInput, setTicketStatusInput] = useState("Resolved");
  const [assignedStaffInput, setAssignedStaffInput] = useState("Front Desk Staff");
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  // New Walk-in Ticket State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTicketForm, setNewTicketForm] = useState({
    customerId: "",
    guestName: "",
    guestPhone: "",
    category: "Turnstile & RFID Access",
    priority: "High",
    subject: "",
    description: "",
    assignedTo: "Front Desk Staff",
  });
  const [isCreatingTicket, setIsCreatingTicket] = useState(false);

  // Ensure default tickets exist if empty
  useEffect(() => {
    if (!tickets || tickets.length === 0) {
      try {
        const saved = localStorage.getItem("titan_global_support_tickets");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setTickets(parsed);
            return;
          }
        }
      } catch (e) {}
      setTickets(DEFAULT_DEMO_TICKETS);
      try {
        localStorage.setItem(
          "titan_global_support_tickets",
          JSON.stringify(DEFAULT_DEMO_TICKETS)
        );
      } catch (e) {}
    }
  }, [tickets, setTickets]);

  // Aggregate tickets list
  const allTickets = useMemo(() => {
    return Array.isArray(tickets) && tickets.length > 0
      ? tickets
      : DEFAULT_DEMO_TICKETS;
  }, [tickets]);

  // Filtered tickets
  const filteredTickets = useMemo(() => {
    return allTickets.filter((t) => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        t.subject?.toLowerCase().includes(q) ||
        t.customerName?.toLowerCase().includes(q) ||
        t.id?.toLowerCase().includes(q) ||
        t.ticketId?.toLowerCase().includes(q) ||
        t.category?.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q);

      const status = (t.status || "Open").toLowerCase();
      const matchStatus =
        statusFilter === "ALL" ||
        (statusFilter === "OPEN" && (status === "open" || status === "pending")) ||
        (statusFilter === "IN_PROGRESS" && status === "in progress") ||
        (statusFilter === "RESOLVED" && (status === "resolved" || status === "closed"));

      const matchPriority =
        priorityFilter === "ALL" ||
        t.priority?.toLowerCase() === priorityFilter.toLowerCase();

      const matchCategory =
        categoryFilter === "ALL" ||
        t.category?.toLowerCase().includes(categoryFilter.toLowerCase());

      return matchSearch && matchStatus && matchPriority && matchCategory;
    });
  }, [allTickets, searchQuery, statusFilter, priorityFilter, categoryFilter]);

  // Stats calculation
  const totalCount = allTickets.length;
  const openCount = allTickets.filter(
    (t) => (t.status || "Open").toLowerCase() === "open"
  ).length;
  const inProgressCount = allTickets.filter(
    (t) => (t.status || "").toLowerCase() === "in progress"
  ).length;
  const resolvedCount = allTickets.filter((t) => {
    const s = (t.status || "").toLowerCase();
    return s === "resolved" || s === "closed";
  }).length;

  // Open ticket detail/reply modal
  const handleOpenTicketModal = (tck) => {
    setSelectedTicket(tck);
    setReplyText(
      tck.reply && !tck.reply.includes("Ticket logged with Front Desk")
        ? tck.reply
        : ""
    );
    setTicketStatusInput(
      tck.status === "Open" ? "In Progress" : tck.status || "In Progress"
    );
    setAssignedStaffInput(tck.assignedTo || "Front Desk Staff");
  };

  // Submit reply / update ticket status
  const handleSaveTicketReply = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!selectedTicket) return;

    setIsSubmittingReply(true);
    const targetId = selectedTicket.ticketId || selectedTicket.id;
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
    const replyAuthor = user?.name || "Front Desk Receptionist";

    const defaultReply =
      ticketStatusInput === "Resolved"
        ? "Issue verified and resolved by Front Desk operations. Please let us know if you need any further assistance."
        : ticketStatusInput === "In Progress"
        ? "Front Desk is currently investigating and resolving your issue."
        : "Ticket is being processed.";

    const updatedObj = {
      ...selectedTicket,
      status: ticketStatusInput,
      reply: replyText.trim() || defaultReply,
      replyBy: replyAuthor,
      replyAt: `${nowDateStr} at ${nowTimeStr}`,
      assignedTo: assignedStaffInput,
      updatedAt: new Date().toISOString(),
    };

    // Update local state
    setTickets((prev) =>
      prev.map((t) => ((t.ticketId || t.id) === targetId ? updatedObj : t))
    );

    // Save to localStorage
    try {
      const globalKey = "titan_global_support_tickets";
      const saved = JSON.parse(localStorage.getItem(globalKey) || "[]");
      const nextSaved = [
        updatedObj,
        ...saved.filter((t) => (t.ticketId || t.id) !== targetId),
      ];
      localStorage.setItem(globalKey, JSON.stringify(nextSaved));

      // Customer storage sync
      const custId = updatedObj.customerId || updatedObj.userId;
      if (custId) {
        const custKey = `titan_support_tickets_${custId}`;
        const custSaved = JSON.parse(localStorage.getItem(custKey) || "[]");
        const nextCust = [
          updatedObj,
          ...custSaved.filter((t) => (t.ticketId || t.id) !== targetId),
        ];
        localStorage.setItem(custKey, JSON.stringify(nextCust));
      }
    } catch (err) {}

    // Dispatch broadcast events
    window.dispatchEvent(
      new CustomEvent("titan_ticket_updated", { detail: updatedObj })
    );
    window.dispatchEvent(
      new CustomEvent("titan_ticket_sync", { detail: updatedObj })
    );

    // Backend API update
    try {
      await api.put(`/api/tickets/${targetId}`, {
        status: ticketStatusInput,
        reply: updatedObj.reply,
        replyBy: replyAuthor,
        assignedTo: assignedStaffInput,
      });
    } catch (apiErr) {}

    setIsSubmittingReply(false);
    setSelectedTicket(null);
    showToast(
      `✓ Ticket #${targetId} marked as [${ticketStatusInput}] and dispatched to member!`
    );
  };

  // 1-Click Quick Resolve
  const handleQuickResolve = async (tck, e) => {
    if (e) e.stopPropagation();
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
    const replyAuthor = user?.name || "Front Desk Receptionist";

    const updatedObj = {
      ...tck,
      status: "Resolved",
      reply:
        tck.reply ||
        "Issue verified and cleared at the front desk terminal. All systems operational.",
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
    } catch (err) {}

    window.dispatchEvent(
      new CustomEvent("titan_ticket_updated", { detail: updatedObj })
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

  // Create New Walk-in Support Ticket
  const handleCreateTicket = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!newTicketForm.subject.trim()) {
      showToast("Please enter an issue subject.");
      return;
    }

    setIsCreatingTicket(true);
    let cName = newTicketForm.guestName.trim() || "Walk-In Member";
    let cId = "USR-WALKIN";
    let cPhone = newTicketForm.guestPhone.trim() || "Not Provided";
    let cEmail = "guest@pamsfitness.com";
    let cPlan = "General Member";

    if (newTicketForm.customerId) {
      const found = customers.find(
        (c) =>
          c.id === newTicketForm.customerId ||
          c.userId === newTicketForm.customerId ||
          c.name === newTicketForm.customerId
      );
      if (found) {
        cName = found.name;
        cId = found.id || found.userId || "USR-MEMBER";
        cPhone = found.phone || "Not Provided";
        cEmail = found.email || "";
        cPlan = found.plan || found.membershipPlan || "Active Membership";
      }
    }

    const newTicketId = `TCK-${Math.floor(1000 + Math.random() * 9000)}`;
    const newRecord = {
      id: newTicketId,
      ticketId: newTicketId,
      customerName: cName,
      customerId: cId,
      customerPhone: cPhone,
      customerEmail: cEmail,
      plan: cPlan,
      category: newTicketForm.category,
      priority: newTicketForm.priority,
      subject: newTicketForm.subject.trim(),
      description: newTicketForm.description.trim() || "Reported at front desk.",
      status: "Open",
      assignedTo: newTicketForm.assignedTo,
      date: "Today, Just now",
      createdAt: new Date().toISOString(),
      reply: "",
    };

    setTickets((prev) => [newRecord, ...prev]);

    try {
      const globalKey = "titan_global_support_tickets";
      const saved = JSON.parse(localStorage.getItem(globalKey) || "[]");
      localStorage.setItem(
        globalKey,
        JSON.stringify([newRecord, ...saved])
      );
    } catch (err) {}

    window.dispatchEvent(
      new CustomEvent("titan_ticket_created", { detail: newRecord })
    );

    try {
      await api.post("/api/tickets", newRecord);
    } catch (e) {}

    setIsCreatingTicket(false);
    setShowCreateModal(false);
    setNewTicketForm({
      customerId: "",
      guestName: "",
      guestPhone: "",
      category: "Turnstile & RFID Access",
      priority: "High",
      subject: "",
      description: "",
      assignedTo: "Front Desk Staff",
    });
    showToast(`✓ Ticket #${newTicketId} created successfully for ${cName}!`);
  };

  // Export / Print Support Log
  const handlePrintReport = () => {
    showToast("Generating Front Desk Support & Helpdesk Report...");
    setTimeout(() => {
      window.print();
    }, 400);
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
          1. STATS METRICS STRIP (CLEAN & NEAT MATCHING ESTABLISHED THEME)
          =================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Total Tickets */}
        <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
              TOTAL LOGGED ISSUES
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] flex items-center justify-center">
              <LifeBuoy size={16} />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-[#0F172A]">{totalCount}</h3>
            <span className="text-xs text-[#64748B] mt-0.5 block">
              Gym Floor & Desk Requests
            </span>
          </div>
        </div>

        {/* Metric 2: Open / Action Required */}
        <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
              PENDING / OPEN TICKETS
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#FFF0F5] border border-[#FF3278]/20 text-[#FF3278] flex items-center justify-center">
              <AlertCircle size={16} />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-[#FF3278] flex items-center gap-2">
              <span>{openCount}</span>
              {openCount > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF0F5] border border-[#FF3278]/30 animate-pulse">
                  Requires Attention
                </span>
              )}
            </h3>
            <span className="text-xs text-[#64748B] mt-0.5 block">
              Awaiting Front Desk Response
            </span>
          </div>
        </div>

        {/* Metric 3: In Progress */}
        <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
              UNDER INVESTIGATION
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#FFFBEB] border border-[#FEF3C7] text-[#D97706] flex items-center justify-center">
              <Clock size={16} />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-[#D97706]">{inProgressCount}</h3>
            <span className="text-xs text-[#64748B] mt-0.5 block">
              Technician / Staff Assigned
            </span>
          </div>
        </div>

        {/* Metric 4: Resolved */}
        <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
              RESOLVED ISSUES
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] flex items-center justify-center">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-bold text-[#059669]">{resolvedCount}</h3>
            <span className="text-xs text-[#059669] font-medium mt-0.5 block">
              Avg. Resolution: ~18 mins
            </span>
          </div>
        </div>
      </div>

      {/* ===================================================================
          2. MAIN HELP-DESK CONTAINER (CARDS + TABLE + ACTIONS)
          =================================================================== */}
      <div className="rounded-3xl bg-white border border-[#ECEEF2] p-6 sm:p-8 shadow-xs space-y-6">
        {/* Header & Primary Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#F1F5F9]">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF3278] block">
              RECEPTION OPERATIONS
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight mt-0.5">
              Support & Helpdesk Desk
            </h2>
            <p className="text-xs text-[#64748B] mt-1">
              Manage turnstile biometric glitches, smart locker resets, equipment repairs, and member inquiries.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handlePrintReport}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-xs font-bold text-[#475569] shadow-2xs transition-all cursor-pointer"
            >
              <Printer size={14} />
              <span>Print Report</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <Plus size={14} className="text-[#FF3278]" />
              <span>Log Walk-In Issue</span>
            </button>
          </div>
        </div>

        {/* Toolbar: Search + Multidimensional Filter Pills + View Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-1">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]"
            />
            <input
              type="text"
              placeholder="Search by ticket ID, member name, subject, or issue..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-9 pr-4 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#FF3278] bg-[#F8FAFC] transition-colors"
            />
          </div>

          {/* Filter Pills Strip */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter */}
            <div className="inline-flex items-center p-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs">
              {[
                { id: "ALL", label: `All (${totalCount})` },
                { id: "OPEN", label: `Open (${openCount})` },
                { id: "IN_PROGRESS", label: `In Progress (${inProgressCount})` },
                { id: "RESOLVED", label: `Resolved (${resolvedCount})` },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStatusFilter(s.id)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                    statusFilter === s.id
                      ? "bg-white text-[#0F172A] shadow-xs border border-[#CBD5E1]"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Category Dropdown */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-9 px-3 rounded-xl border border-[#CBD5E1] text-xs font-semibold text-[#475569] bg-white outline-none cursor-pointer"
            >
              <option value="ALL">All Categories</option>
              <option value="Turnstile">Biometric & RFID Turnstiles</option>
              <option value="Locker">Smart Lockers & Amenities</option>
              <option value="Equipment">Gym Floor Equipment</option>
              <option value="Trainer">Coaching & Trainers</option>
              <option value="Billing">Billing & Membership</option>
            </select>

            {/* View Mode Toggle */}
            <div className="inline-flex items-center p-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs">
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                  viewMode === "cards"
                    ? "bg-white text-[#0F172A] shadow-xs"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                Cards
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                  viewMode === "table"
                    ? "bg-white text-[#0F172A] shadow-xs"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                Ledger
              </button>
            </div>
          </div>
        </div>

        {/* ===================================================================
            VIEW A: BENTO TICKETS CARDS GRID
            =================================================================== */}
        {viewMode === "cards" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTickets.length === 0 ? (
              <div className="col-span-full py-16 text-center text-[#64748B]">
                <LifeBuoy size={32} className="mx-auto mb-2 text-[#CBD5E1]" />
                <p className="text-sm font-bold text-[#0F172A]">No tickets match your filters.</p>
                <p className="text-xs text-[#94A3B8] mt-1">Try clearing search or changing the status filter.</p>
              </div>
            ) : (
              filteredTickets.map((tck) => {
                const s = (tck.status || "Open").toLowerCase();
                const isOpen = s === "open" || s === "pending";
                const isInProg = s === "in progress";
                const isResolved = s === "resolved" || s === "closed";

                const isCritical = (tck.priority || "").toLowerCase() === "critical";
                const isHigh = (tck.priority || "").toLowerCase() === "high";

                return (
                  <div
                    key={tck.ticketId || tck.id}
                    onClick={() => handleOpenTicketModal(tck)}
                    className="rounded-2xl border border-[#E2E8F0] bg-white p-5 flex flex-col justify-between shadow-2xs hover:border-[#0F172A] hover:shadow-md transition-all cursor-pointer group space-y-4"
                  >
                    {/* Top Row: Ticket ID + Status Badge */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#64748B] group-hover:text-[#FF3278] transition-colors">
                          #{tck.ticketId || tck.id}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md border ${
                            isCritical
                              ? "bg-rose-50 text-rose-600 border-rose-200"
                              : isHigh
                              ? "bg-amber-50 text-amber-600 border-amber-200"
                              : "bg-slate-50 text-slate-600 border-slate-200"
                          }`}
                        >
                          {tck.priority || "Normal"}
                        </span>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          isOpen
                            ? "bg-[#FFF0F5] text-[#FF3278] border-[#FF3278]/30"
                            : isInProg
                            ? "bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]"
                            : "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isOpen
                              ? "bg-[#FF3278] animate-ping"
                              : isInProg
                              ? "bg-[#D97706]"
                              : "bg-[#059669]"
                          }`}
                        />
                        <span>{tck.status || "Open"}</span>
                      </span>
                    </div>

                    {/* Middle: Subject & Description Preview */}
                    <div className="space-y-1.5">
                      <h4 className="text-sm font-bold text-[#0F172A] leading-snug group-hover:text-[#FF3278] transition-colors line-clamp-2">
                        {tck.subject}
                      </h4>
                      <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                        {tck.description}
                      </p>
                    </div>

                    {/* Category Tag & Member Info */}
                    <div className="pt-2 border-t border-[#F1F5F9] space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 text-[#475569] font-semibold">
                          <User size={13} className="text-[#94A3B8]" />
                          <span className="truncate max-w-[140px]">{tck.customerName}</span>
                        </div>
                        <span className="text-[11px] text-[#64748B]">
                          {tck.date || "Today"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1 text-[11px]">
                        <span className="font-semibold text-[#64748B] px-2 py-0.5 bg-[#F8FAFC] rounded-md border border-[#E2E8F0] truncate max-w-[170px]">
                          {tck.category}
                        </span>

                        {isOpen ? (
                          <button
                            type="button"
                            onClick={(e) => handleQuickResolve(tck, e)}
                            className="text-[11px] font-bold text-[#059669] hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Check size={12} />
                            <span>Quick Resolve</span>
                          </button>
                        ) : (
                          <span className="text-[#FF3278] font-bold inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                            <span>Inspect</span>
                            <ArrowRight size={11} />
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ===================================================================
            VIEW B: LEDGER TABLE VIEW
            =================================================================== */}
        {viewMode === "table" && (
          <div className="overflow-x-auto">
            <table className="profile-data-table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Member / Athlete</th>
                  <th>Category</th>
                  <th>Issue Subject</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned Staff</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: "center", padding: "36px 16px", color: "#64748B" }}>
                      No tickets match your filters.
                    </td>
                  </tr>
                ) : (
                  filteredTickets.map((tck) => {
                    const s = (tck.status || "Open").toLowerCase();
                    const isOpen = s === "open" || s === "pending";
                    const isInProg = s === "in progress";

                    return (
                      <tr
                        key={tck.ticketId || tck.id}
                        onClick={() => handleOpenTicketModal(tck)}
                        className="cursor-pointer hover:bg-[#F8FAFC] transition-colors"
                      >
                        <td className="font-mono text-xs font-bold text-[#0F172A]">
                          #{tck.ticketId || tck.id}
                        </td>
                        <td>
                          <div>
                            <strong className="text-xs text-[#0F172A] block">{tck.customerName}</strong>
                            <span className="text-[11px] text-[#64748B]">
                              {tck.customerId || "Member"} • {tck.plan || "Pass"}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className="text-[11px] font-semibold text-[#475569] px-2 py-0.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md">
                            {tck.category}
                          </span>
                        </td>
                        <td>
                          <span className="text-xs font-bold text-[#0F172A] line-clamp-1 max-w-xs">
                            {tck.subject}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md border ${
                              (tck.priority || "").toLowerCase() === "critical"
                                ? "bg-rose-50 text-rose-600 border-rose-200"
                                : (tck.priority || "").toLowerCase() === "high"
                                ? "bg-amber-50 text-amber-600 border-amber-200"
                                : "bg-slate-50 text-slate-600 border-slate-200"
                            }`}
                          >
                            {tck.priority || "Normal"}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              isOpen
                                ? "bg-[#FFF0F5] text-[#FF3278] border-[#FF3278]/30"
                                : isInProg
                                ? "bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]"
                                : "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]"
                            }`}
                          >
                            <span>●</span>
                            <span>{tck.status || "Open"}</span>
                          </span>
                        </td>
                        <td>
                          <span className="text-xs text-[#64748B] font-medium">
                            {tck.assignedTo || "Front Desk Staff"}
                          </span>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenTicketModal(tck);
                            }}
                            className="px-3 py-1 bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg text-xs font-bold text-[#0F172A] transition-colors cursor-pointer"
                          >
                            Inspect & Reply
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
          MODAL 1: TICKET DETAIL & RESOLUTION DRAWER / MODAL
          =================================================================== */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-[#CBD5E1] space-y-5 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-[#E2E8F0]">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-extrabold text-[#FF3278]">
                    #{selectedTicket.ticketId || selectedTicket.id}
                  </span>
                  <span className="text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569]">
                    {selectedTicket.category}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#0F172A] leading-snug">
                  {selectedTicket.subject}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="w-8 h-8 rounded-full bg-[#F8FAFC] border border-[#CBD5E1] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Member Snapshot Card */}
            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center font-bold text-sm border border-[#FF3278]/20">
                  {(selectedTicket.customerName || "M")[0]}
                </div>
                <div>
                  <div className="font-bold text-sm text-[#0F172A]">
                    {selectedTicket.customerName}
                  </div>
                  <div className="text-[11px] text-[#64748B]">
                    ID: {selectedTicket.customerId || "USR-104"} • {selectedTicket.plan || "Pass"}
                  </div>
                </div>
              </div>

              <div className="text-right text-[11px] text-[#64748B]">
                <div>Phone: <strong className="text-[#0F172A]">{selectedTicket.customerPhone || "Not Provided"}</strong></div>
                <div>Reported: <strong className="text-[#0F172A]">{selectedTicket.date || "Today"}</strong></div>
              </div>
            </div>

            {/* Member Problem Statement */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] block">
                MEMBER PROBLEM STATEMENT
              </label>
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs sm:text-sm text-[#1E293B] leading-relaxed">
                {selectedTicket.description}
              </div>
            </div>

            {/* Existing Reply if any */}
            {selectedTicket.reply && (
              <div className="space-y-1.5">
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#059669] block">
                  OFFICIAL RESOLUTION ON RECORD
                </label>
                <div className="p-3.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs text-[#065F46] space-y-1">
                  <p>{selectedTicket.reply}</p>
                  <div className="text-[10px] text-[#059669] font-medium">
                    By {selectedTicket.replyBy || "Front Desk"} • {selectedTicket.replyAt || "Recent"}
                  </div>
                </div>
              </div>
            )}

            {/* Front Desk Resolution Form */}
            <form onSubmit={handleSaveTicketReply} className="space-y-4 pt-2 border-t border-[#E2E8F0] text-xs">
              {/* Quick Preset Action Templates */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
                  <Sparkles size={12} className="text-[#FF3278]" />
                  <span>Quick Resolution Templates (Click to fill)</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    "⚡ Turnstile gate biometric pass recalibrated. Please scan again at Gate Alpha-1.",
                    "🔒 Smart RFID locker credentials reprogrammed and assigned to athlete.",
                    "🛠️ Facility technician dispatched to gym floor equipment. Sensor calibrated.",
                    "💳 Subscription & payment verified; pass active in member portal.",
                    "🏋️ Personal training session rescheduled on coach floor calendar.",
                  ].map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setReplyText(preset)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[11px] text-[#475569] text-left cursor-pointer transition-colors"
                    >
                      {preset.slice(0, 42)}...
                    </button>
                  ))}
                </div>
              </div>

              {/* Status & Assigned Staff Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                    Update Ticket Status
                  </label>
                  <select
                    value={ticketStatusInput}
                    onChange={(e) => setTicketStatusInput(e.target.value)}
                    className="w-full bg-white border border-[#CBD5E1] rounded-xl px-3 py-2 font-semibold text-[#0F172A] outline-none focus:border-[#FF3278]"
                  >
                    <option value="Open">● Open / Action Required</option>
                    <option value="In Progress">● In Progress (Technician Assigned)</option>
                    <option value="Resolved">● Resolved (Complete)</option>
                    <option value="Closed">● Closed / Archived</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                    Assigned Responder
                  </label>
                  <select
                    value={assignedStaffInput}
                    onChange={(e) => setAssignedStaffInput(e.target.value)}
                    className="w-full bg-white border border-[#CBD5E1] rounded-xl px-3 py-2 font-semibold text-[#0F172A] outline-none focus:border-[#FF3278]"
                  >
                    <option value="Front Desk Staff">Front Desk Staff (Reception)</option>
                    <option value="Facility Maintenance">Facility Maintenance & RFID Team</option>
                    <option value="Gym Floor Tech">Gym Floor Equipment Specialist</option>
                    <option value="Head Coach Vishnu">Head Coach Vishnu</option>
                    <option value="Billing Admin">Billing & Invoices Desk</option>
                  </select>
                </div>
              </div>

              {/* Resolution Message Textarea */}
              <div>
                <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                  Front Desk Resolution Message / Reply
                </label>
                <textarea
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type official response or explanation shown to the member in their athlete dashboard..."
                  className="w-full bg-white border border-[#CBD5E1] rounded-xl p-3 text-xs text-[#0F172A] outline-none focus:border-[#FF3278] resize-none leading-relaxed"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-xs font-bold text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReply}
                  className="px-6 py-2.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold shadow-md transition-all cursor-pointer flex items-center gap-2"
                >
                  <Send size={13} className="text-[#FF3278]" />
                  <span>{isSubmittingReply ? "Saving..." : "Save & Dispatch to Member"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================
          MODAL 2: LOG NEW WALK-IN TICKET MODAL
          =================================================================== */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-[#CBD5E1] space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#FFF0F5] text-[#FF3278] flex items-center justify-center font-bold">
                  <Plus size={15} />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#0F172A]">Log New Front Desk Issue</h3>
                  <p className="text-[11px] text-[#64748B]">Walk-in athlete or gym floor request</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-3.5 text-xs">
              {/* Member Selector or Walk-in Name */}
              <div>
                <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                  Registered Member (or select Walk-In)
                </label>
                <select
                  value={newTicketForm.customerId}
                  onChange={(e) =>
                    setNewTicketForm({ ...newTicketForm, customerId: e.target.value })
                  }
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2 font-semibold text-[#0F172A] outline-none focus:border-[#FF3278]"
                >
                  <option value="">-- Choose Gym Member --</option>
                  {customers.map((c) => (
                    <option key={c.id || c.userId || c.name} value={c.id || c.userId || c.name}>
                      {c.name} ({c.id || c.userId || "Member"} - {c.plan || "Pass"})
                    </option>
                  ))}
                </select>
              </div>

              {!newTicketForm.customerId && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                      Walk-In Guest Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Ramesh Kumar"
                      value={newTicketForm.guestName}
                      onChange={(e) =>
                        setNewTicketForm({ ...newTicketForm, guestName: e.target.value })
                      }
                      className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2 font-semibold text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                      Contact Phone
                    </label>
                    <input
                      type="text"
                      placeholder="+91 98765 00000"
                      value={newTicketForm.guestPhone}
                      onChange={(e) =>
                        setNewTicketForm({ ...newTicketForm, guestPhone: e.target.value })
                      }
                      className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2 font-semibold text-[#0F172A]"
                    />
                  </div>
                </div>
              )}

              {/* Category & Priority */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                    Issue Category
                  </label>
                  <select
                    value={newTicketForm.category}
                    onChange={(e) =>
                      setNewTicketForm({ ...newTicketForm, category: e.target.value })
                    }
                    className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2 font-semibold text-[#0F172A]"
                  >
                    <option value="Turnstile & RFID Access">Turnstile & RFID Access</option>
                    <option value="Smart Locker & Facility">Smart Locker & Facility</option>
                    <option value="Equipment & Gym Floor">Equipment & Gym Floor</option>
                    <option value="Trainer & Coaching">Trainer & Coaching</option>
                    <option value="Billing & Invoices">Billing & Invoices</option>
                    <option value="General Support">General Support</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                    Priority Level
                  </label>
                  <select
                    value={newTicketForm.priority}
                    onChange={(e) =>
                      setNewTicketForm({ ...newTicketForm, priority: e.target.value })
                    }
                    className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2 font-semibold text-[#0F172A]"
                  >
                    <option value="Normal">Normal / Routine</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="High">High (Immediate Desk Action)</option>
                    <option value="Critical">Critical (Locker / Turnstile Lockout)</option>
                  </select>
                </div>
              </div>

              {/* Subject */}
              <div>
                <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                  Issue Subject Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Turnstile RFID wristband not scanning at Gate 2"
                  value={newTicketForm.subject}
                  onChange={(e) =>
                    setNewTicketForm({ ...newTicketForm, subject: e.target.value })
                  }
                  required
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl px-3 py-2 font-semibold text-[#0F172A]"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-[11px] font-bold text-[#64748B] mb-1">
                  Problem Description / Notes
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe member feedback, equipment location, or locker number..."
                  value={newTicketForm.description}
                  onChange={(e) =>
                    setNewTicketForm({ ...newTicketForm, description: e.target.value })
                  }
                  className="w-full bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl p-3 text-xs text-[#0F172A] outline-none focus:border-[#FF3278]"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-[#64748B] font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingTicket}
                  className="px-5 py-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-bold cursor-pointer transition-all"
                >
                  {isCreatingTicket ? "Creating..." : "Log & Dispatch Ticket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
