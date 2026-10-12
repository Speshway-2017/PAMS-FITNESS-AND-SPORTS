import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Users,
  CalendarCheck,
  RotateCw,
  CreditCard,
  LifeBuoy,
  UserCheck,
  Dumbbell,
  Clock,
  ArrowRight,
  ShieldCheck,
  UserPlus,
  HelpCircle,
  Key,
  CheckCircle2,
  Sparkles,
  Activity,
  Flame,
  ChevronRight,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function ReceptionistOverviewDashboard({
  activeInsideCount = 0,
  customersCount = 0,
  dueSoonCount = 0,
  invoicesCount = 0,
  ticketsCount = 0,
  onNavigateTab = () => {},
  attendanceLogs = [],
  trainers = [],
  customers = [],
  onNewCustomer = () => {},
  onNewEnquiry = () => {},
}) {
  const [currentTime, setCurrentTime] = useState(() => {
    return new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(
        new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const todayDateFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  // Recent attendance stream (first 6 logs)
  const recentLogs = attendanceLogs.slice(0, 6);

  // Active trainers (first 4)
  const activeTrainers = trainers.slice(0, 4);

  // Membership tier counts
  const proCount = customers.filter(
    (c) =>
      c.plan?.toLowerCase().includes("pro") ||
      c.plan?.toLowerCase().includes("all-access")
  ).length;

  const eliteCount = customers.filter(
    (c) => c.plan?.toLowerCase().includes("elite") || c.plan?.toLowerCase().includes("vip")
  ).length;

  const ptCount = customers.filter(
    (c) => c.plan?.toLowerCase().includes("pt") || c.plan?.toLowerCase().includes("coach")
  ).length;

  return (
    <div className="space-y-6 font-['Inter',sans-serif] animate-fadeIn text-[#1E293B]">
      {/* 1. Header Overview & Live Shift Banner (Clean White Card Matching Admin) */}
      <div className="p-6 sm:p-7 rounded-2xl bg-white border border-[#ECEEF2] shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10B981]" />
            <h2 className="text-xl sm:text-2xl font-black text-[#0F172A] tracking-tight font-['Outfit',sans-serif]">
              Front Desk Concierge Mission Control
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono tracking-wider">
              GATE A1 ONLINE
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#64748B] font-normal">
            Real-time turnstile biometric telemetry, athlete check-ins, and concierge service desk.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-[#F8FAFC] border border-[#ECEEF2] px-4 py-2.5 rounded-xl self-start lg:self-center shadow-xs">
          <div className="w-8 h-8 rounded-lg bg-[#FFF0F5] border border-[#FFE4EC] text-[#FA2D64] flex items-center justify-center shrink-0">
            <Clock size={16} />
          </div>
          <div className="text-right">
            <div className="font-mono text-sm sm:text-base font-bold text-[#0F172A]">
              {currentTime}
            </div>
            <div className="text-[11px] text-[#64748B] font-medium">
              {todayDateFormatted}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Key Metric KPI Cards (5 Cards in Clean White with Curated Palettes) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {/* Active Inside */}
        <button
          onClick={() => onNavigateTab("checkin")}
          className="p-4 rounded-2xl bg-white border border-[#ECEEF2] hover:border-emerald-500/50 hover:shadow-md transition-all text-left group cursor-pointer shadow-sm flex flex-col justify-between h-32"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
              Active Inside
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-600 group-hover:scale-105 transition-transform">
              <UserCheck size={18} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl sm:text-3xl font-black text-emerald-600 tracking-tight font-['Outfit',sans-serif]">
              {activeInsideCount}
            </h3>
            <span className="text-[11px] text-[#94A3B8] font-medium flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              In arena workout
            </span>
          </div>
        </button>

        {/* Total Members */}
        <button
          onClick={() => onNavigateTab("customers")}
          className="p-4 rounded-2xl bg-white border border-[#ECEEF2] hover:border-[#FA2D64]/50 hover:shadow-md transition-all text-left group cursor-pointer shadow-sm flex flex-col justify-between h-32"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
              Total Members
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#FFF0F5] border border-[#FFE4EC] flex items-center justify-center text-[#FA2D64] group-hover:scale-105 transition-transform">
              <Users size={18} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight font-['Outfit',sans-serif]">
              {customersCount}
            </h3>
            <span className="text-[11px] text-[#94A3B8] font-medium">Registered athletes</span>
          </div>
        </button>

        {/* Pending Renewals */}
        <button
          onClick={() => onNavigateTab("renewals")}
          className="p-4 rounded-2xl bg-white border border-[#ECEEF2] hover:border-amber-500/50 hover:shadow-md transition-all text-left group cursor-pointer shadow-sm flex flex-col justify-between h-32"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
              Renewals Due
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-600 group-hover:scale-105 transition-transform">
              <RotateCw size={18} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl sm:text-3xl font-black text-amber-600 tracking-tight font-['Outfit',sans-serif]">
              {dueSoonCount}
            </h3>
            <span className="text-[11px] text-[#94A3B8] font-medium">Follow-up needed</span>
          </div>
        </button>

        {/* Payment & Billing */}
        <button
          onClick={() => onNavigateTab("billing")}
          className="p-4 rounded-2xl bg-white border border-[#ECEEF2] hover:border-rose-500/50 hover:shadow-md transition-all text-left group cursor-pointer shadow-sm flex flex-col justify-between h-32"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
              Settlements
            </span>
            <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200/80 flex items-center justify-center text-[#FA2D64] group-hover:scale-105 transition-transform">
              <CreditCard size={18} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl sm:text-3xl font-black text-[#FA2D64] tracking-tight font-['Outfit',sans-serif]">
              {invoicesCount}
            </h3>
            <span className="text-[11px] text-[#94A3B8] font-medium">Invoices cleared</span>
          </div>
        </button>

        {/* Support Helpdesk */}
        <button
          onClick={() => onNavigateTab("tickets")}
          className="p-4 rounded-2xl bg-white border border-[#ECEEF2] hover:border-cyan-500/50 hover:shadow-md transition-all text-left group cursor-pointer shadow-sm flex flex-col justify-between h-32 col-span-2 sm:col-span-1"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider flex items-center gap-1.5">
              <span>Support Desk</span>
              {ticketsCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#FA2D64] animate-pulse" />
              )}
            </span>
            <div className="w-9 h-9 rounded-xl bg-cyan-50 border border-cyan-200/80 flex items-center justify-center text-cyan-600 group-hover:scale-105 transition-transform">
              <LifeBuoy size={18} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl sm:text-3xl font-black text-cyan-700 tracking-tight font-['Outfit',sans-serif]">
              {ticketsCount}
            </h3>
            <span className="text-[11px] text-[#94A3B8] font-medium">Open tickets</span>
          </div>
        </button>
      </div>

      {/* 3. Main Dashboard Body (2 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Live Turnstile Gate Activity Stream & Tiers */}
        <div className="lg:col-span-2 space-y-6">
          {/* Live Turnstile Admissions Stream Card */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#ECEEF2] shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3.5 border-b border-[#ECEEF2]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-600">
                  <CalendarCheck size={18} />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#0F172A] tracking-tight">
                    Live Turnstile Admissions Stream
                  </h3>
                  <p className="text-xs text-[#64748B] font-normal">
                    Real-time member biometric passage and check-in logs
                  </p>
                </div>
              </div>
              <button
                onClick={() => onNavigateTab("checkin")}
                className="px-3.5 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-[#FFF0F5] border border-[#ECEEF2] hover:border-[#FA2D64]/30 text-xs font-bold text-[#475569] hover:text-[#FA2D64] flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
              >
                <span>Full Gate Terminal</span> <ArrowRight size={13} />
              </button>
            </div>

            {/* List of Recent Check-ins */}
            <div className="divide-y divide-[#ECEEF2]">
              {recentLogs.length === 0 ? (
                <div className="p-10 text-center text-xs text-[#94A3B8]">
                  No attendance records logged today yet.
                </div>
              ) : (
                recentLogs.map((log) => {
                  const isInside = log.status === "Active Inside";
                  return (
                    <div
                      key={log.id}
                      className="py-3 sm:py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors rounded-xl px-2"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] flex items-center justify-center font-black text-xs text-[#0F172A] uppercase shrink-0 shadow-xs">
                          {log.name?.charAt(0) || "A"}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs sm:text-sm text-[#0F172A] truncate">
                              {log.name}
                            </span>
                            <span className="font-mono text-[10px] text-[#64748B] bg-[#F1F5F9] px-2 py-0.5 rounded border border-[#E2E8F0]">
                              {log.customerId}
                            </span>
                          </div>
                          <span className="text-xs text-[#64748B] truncate block mt-0.5">
                            {log.plan} • {log.terminal || "Gate Alpha-1"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <div className="font-mono text-xs font-bold text-[#0F172A]">
                            {log.timeIn}
                          </div>
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-block mt-0.5 ${
                              isInside
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-slate-100 text-[#64748B] border border-slate-200"
                            }`}
                          >
                            {log.status || "Checked In"}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Membership Tier Distribution Progress */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#ECEEF2] shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#0F172A] tracking-tight">
                  Membership Tier Breakdown
                </h3>
                <p className="text-xs text-[#64748B] font-normal">
                  Distribution of active gym athlete subscriptions
                </p>
              </div>
              <button
                onClick={() => onNavigateTab("memberships")}
                className="text-xs text-[#FA2D64] hover:underline font-bold cursor-pointer"
              >
                View Plans →
              </button>
            </div>

            <div className="space-y-3.5 pt-1">
              <div>
                <div className="flex justify-between text-xs mb-1.5 font-semibold">
                  <span className="text-[#475569]">PAMS Pro All-Access</span>
                  <span className="text-[#0F172A] font-mono">{proCount} Members</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan-500 rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, Math.max(10, (proCount / (customersCount || 1)) * 100))}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5 font-semibold">
                  <span className="text-[#475569]">Elite VIP Athlete Pass</span>
                  <span className="text-[#0F172A] font-mono">{eliteCount} Members</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#FA2D64] rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, Math.max(8, (eliteCount / (customersCount || 1)) * 100))}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5 font-semibold">
                  <span className="text-[#475569]">1-on-1 PT Master Coaching</span>
                  <span className="text-[#0F172A] font-mono">{ptCount} Members</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all"
                    style={{
                      width: `${Math.min(100, Math.max(5, (ptCount / (customersCount || 1)) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Column: Fast Actions & Coaches On Floor */}
        <div className="space-y-6">
          {/* Quick Front Desk Actions */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#ECEEF2] shadow-sm space-y-3.5">
            <h3 className="text-sm font-bold text-[#0F172A] tracking-tight">
              Front Desk Fast Actions
            </h3>

            <div className="grid grid-cols-1 gap-2.5">
              <button
                onClick={() => {
                  if (onNewCustomer) onNewCustomer();
                  else onNavigateTab("customers");
                }}
                className="w-full p-3 rounded-xl bg-[#F8FAFC] hover:bg-[#FFF0F5] border border-[#ECEEF2] hover:border-[#FA2D64]/30 text-left transition-all flex items-center justify-between group cursor-pointer shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200/80 flex items-center justify-center text-[#FA2D64]">
                    <UserPlus size={16} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#0F172A]">
                      Register Member
                    </h4>
                    <span className="text-[11px] text-[#64748B]">Onboard athlete</span>
                  </div>
                </div>
                <ArrowRight
                  size={14}
                  className="text-[#94A3B8] group-hover:text-[#FA2D64] transition-colors"
                />
              </button>

              <button
                onClick={() => onNavigateTab("manual-login")}
                className="w-full p-3 rounded-xl bg-[#F8FAFC] hover:bg-emerald-50/60 border border-[#ECEEF2] hover:border-emerald-300 text-left transition-all flex items-center justify-between group cursor-pointer shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-emerald-600">
                    <Key size={16} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#0F172A]">
                      Manual OTP Clock-In
                    </h4>
                    <span className="text-[11px] text-[#64748B]">Verify member gate</span>
                  </div>
                </div>
                <ArrowRight
                  size={14}
                  className="text-[#94A3B8] group-hover:text-emerald-600 transition-colors"
                />
              </button>

              <button
                onClick={() => {
                  if (onNewEnquiry) onNewEnquiry();
                  else onNavigateTab("dashboard");
                }}
                className="w-full p-3 rounded-xl bg-[#F8FAFC] hover:bg-cyan-50/60 border border-[#ECEEF2] hover:border-cyan-300 text-left transition-all flex items-center justify-between group cursor-pointer shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-cyan-50 border border-cyan-200/80 flex items-center justify-center text-cyan-600">
                    <HelpCircle size={16} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#0F172A]">
                      Capture Prospect Lead
                    </h4>
                    <span className="text-[11px] text-[#64748B]">Walk-in visitor</span>
                  </div>
                </div>
                <ArrowRight
                  size={14}
                  className="text-[#94A3B8] group-hover:text-cyan-600 transition-colors"
                />
              </button>

              <button
                onClick={() => onNavigateTab("tickets")}
                className="w-full p-3 rounded-xl bg-[#F8FAFC] hover:bg-amber-50/60 border border-[#ECEEF2] hover:border-amber-300 text-left transition-all flex items-center justify-between group cursor-pointer shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-600">
                    <LifeBuoy size={16} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#0F172A]">
                      Support Tickets Desk
                    </h4>
                    <span className="text-[11px] text-[#64748B]">Resolve issues</span>
                  </div>
                </div>
                <ArrowRight
                  size={14}
                  className="text-[#94A3B8] group-hover:text-amber-600 transition-colors"
                />
              </button>
            </div>
          </div>

          {/* Coaches On Floor */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#ECEEF2] shadow-sm space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Dumbbell size={16} className="text-amber-500" />
                <h3 className="text-sm font-bold text-[#0F172A] tracking-tight">
                  Trainers On Duty ({trainers.length})
                </h3>
              </div>
              <button
                onClick={() => onNavigateTab("trainers")}
                className="text-xs text-[#FA2D64] hover:underline font-bold transition-colors cursor-pointer"
              >
                All →
              </button>
            </div>

            <div className="space-y-2.5">
              {activeTrainers.length === 0 ? (
                <div className="p-4 text-center text-xs text-[#94A3B8]">
                  No coaches currently assigned.
                </div>
              ) : (
                activeTrainers.map((tr) => (
                  <div
                    key={tr.id}
                    className="p-3 rounded-xl bg-[#F8FAFC] border border-[#ECEEF2] flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200/80 text-amber-700 font-bold text-xs flex items-center justify-center shrink-0">
                        {tr.name?.charAt(0) || "T"}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-[#0F172A] truncate">
                          {tr.name}
                        </h4>
                        <span className="text-[10px] text-[#64748B] truncate block">
                          {tr.spec?.slice(0, 24)}...
                        </span>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        tr.status === "Available"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : tr.status === "In Session"
                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                          : "bg-slate-100 text-[#64748B] border border-slate-200"
                      }`}
                    >
                      {tr.status || "Available"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
