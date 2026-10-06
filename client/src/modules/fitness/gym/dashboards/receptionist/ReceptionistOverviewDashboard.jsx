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
    <div className="space-y-6 font-['Plus_Jakarta_Sans',sans-serif] animate-fadeIn text-slate-900">
      {/* 1. Header Overview & Live Shift Banner */}
      <div className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10B981]" />
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1E2024] tracking-tight">
              Front Desk Concierge Mission Control
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#FF3278]/10 text-[#FF3278] border border-[#FF3278]/25 font-mono">
              GATE ALPHA-1 ONLINE
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Real-time biometric attendance, turnstile telemetry, and member services desk.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl self-start lg:self-center shadow-inner">
          <div className="text-right">
            <div className="font-mono text-sm sm:text-base font-extrabold text-[#1E2024]">
              {currentTime}
            </div>
            <div className="text-[11px] text-slate-500 font-semibold">
              {todayDateFormatted}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Key Metric KPI Cards (5 Cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {/* Active Inside */}
        <button
          onClick={() => onNavigateTab("manual-login")}
          className="p-4 rounded-xl bg-white border border-slate-200/90 hover:border-emerald-500 hover:shadow-md transition-all text-left group cursor-pointer shadow-sm flex flex-col justify-between h-28"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              Active Inside
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 group-hover:scale-105 transition-transform">
              <UserCheck size={16} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-emerald-600 tracking-tight">
              {activeInsideCount}
            </h3>
            <span className="text-[11px] text-slate-400 font-medium">In arena session</span>
          </div>
        </button>

        {/* Total Members */}
        <button
          onClick={() => onNavigateTab("customers")}
          className="p-4 rounded-xl bg-white border border-slate-200/90 hover:border-[#FF3278] hover:shadow-md transition-all text-left group cursor-pointer shadow-sm flex flex-col justify-between h-28"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              Total Members
            </span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 group-hover:scale-105 transition-transform">
              <Users size={16} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-[#1E2024] tracking-tight">
              {customersCount}
            </h3>
            <span className="text-[11px] text-slate-400 font-medium">Registered athletes</span>
          </div>
        </button>

        {/* Pending Renewals */}
        <button
          onClick={() => onNavigateTab("billing")}
          className="p-4 rounded-xl bg-white border border-slate-200/90 hover:border-amber-500 hover:shadow-md transition-all text-left group cursor-pointer shadow-sm flex flex-col justify-between h-28"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              Renewals Due
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 group-hover:scale-105 transition-transform">
              <RotateCw size={16} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-amber-600 tracking-tight">
              {dueSoonCount}
            </h3>
            <span className="text-[11px] text-slate-400 font-medium">Follow-up needed</span>
          </div>
        </button>

        {/* Payment & Billing */}
        <button
          onClick={() => onNavigateTab("billing")}
          className="p-4 rounded-xl bg-white border border-slate-200/90 hover:border-[#FF3278] hover:shadow-md transition-all text-left group cursor-pointer shadow-sm flex flex-col justify-between h-28"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">
              Settlements
            </span>
            <div className="w-8 h-8 rounded-lg bg-pink-50 border border-pink-200 flex items-center justify-center text-[#FF3278] group-hover:scale-105 transition-transform">
              <CreditCard size={16} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-[#FF3278] tracking-tight">
              {invoicesCount}
            </h3>
            <span className="text-[11px] text-slate-400 font-medium">Invoices cleared</span>
          </div>
        </button>

        {/* Support Helpdesk */}
        <button
          onClick={() => onNavigateTab("tickets")}
          className="p-4 rounded-xl bg-white border border-slate-200/90 hover:border-cyan-500 hover:shadow-md transition-all text-left group cursor-pointer shadow-sm flex flex-col justify-between h-28 col-span-2 sm:col-span-1"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <span>Support Desk</span>
              {ticketsCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#FF3278] animate-pulse" />
              )}
            </span>
            <div className="w-8 h-8 rounded-lg bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-600 group-hover:scale-105 transition-transform">
              <LifeBuoy size={16} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-cyan-600 tracking-tight">
              {ticketsCount}
            </h3>
            <span className="text-[11px] text-slate-400 font-medium">Open tickets</span>
          </div>
        </button>
      </div>

      {/* 3. Main Dashboard Body (2 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Live Turnstile Gate Activity Stream */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                  <CalendarCheck size={16} />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-[#1E2024] tracking-tight">
                    Live Turnstile Admissions Stream
                  </h3>
                  <p className="text-xs text-slate-500 font-normal">
                    Real-time member biometric passage and check-in logs
                  </p>
                </div>
              </div>
              <button
                onClick={() => onNavigateTab("manual-login")}
                className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 hover:text-slate-900 flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <span>Manual Verification</span> <ArrowRight size={12} />
              </button>
            </div>

            {/* List of Recent Check-ins */}
            <div className="divide-y divide-slate-100">
              {recentLogs.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  No attendance records logged today yet.
                </div>
              ) : (
                recentLogs.map((log) => {
                  const isInside = log.status === "Active Inside";
                  return (
                    <div
                      key={log.id}
                      className="py-3 sm:py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors rounded-xl px-2.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-xs text-slate-800 uppercase shrink-0">
                          {log.name?.charAt(0) || "A"}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs sm:text-sm text-[#1E2024] truncate">
                              {log.name}
                            </span>
                            <span className="font-mono text-[10px] text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 font-bold">
                              {log.customerId}
                            </span>
                          </div>
                          <span className="text-xs text-slate-500 truncate block font-medium">
                            {log.plan} • {log.terminal || "Gate Alpha-1"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <div className="font-mono text-xs font-bold text-[#1E2024]">
                            {log.timeIn}
                          </div>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-block ${
                              isInside
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-slate-100 text-slate-600 border border-slate-200"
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
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#1E2024] tracking-tight">
                  Membership Tier Breakdown
                </h3>
                <p className="text-xs text-slate-500 font-normal">
                  Distribution of active gym athlete subscriptions
                </p>
              </div>
              <button
                onClick={() => onNavigateTab("memberships")}
                className="text-xs text-[#FF3278] hover:underline font-bold cursor-pointer"
              >
                View Plans →
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <div className="flex justify-between text-xs mb-1 font-semibold">
                  <span className="text-slate-700">Titan Pro All-Access</span>
                  <span className="text-[#1E2024] font-mono font-bold">{proCount} Members</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan-500 rounded-full"
                    style={{
                      width: `${Math.min(100, Math.max(10, (proCount / (customersCount || 1)) * 100))}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1 font-semibold">
                  <span className="text-slate-700">Elite VIP Athlete Pass</span>
                  <span className="text-[#1E2024] font-mono font-bold">{eliteCount} Members</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#FF3278] rounded-full"
                    style={{
                      width: `${Math.min(100, Math.max(8, (eliteCount / (customersCount || 1)) * 100))}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1 font-semibold">
                  <span className="text-slate-700">1-on-1 PT Master Coaching</span>
                  <span className="text-[#1E2024] font-mono font-bold">{ptCount} Members</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full"
                    style={{
                      width: `${Math.min(100, Math.max(5, (ptCount / (customersCount || 1)) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Column: Quick Actions & Coaches On Duty */}
        <div className="space-y-6">
          {/* Quick Front Desk Actions */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-3.5">
            <h3 className="text-sm font-extrabold text-[#1E2024] tracking-tight">
              Front Desk Fast Actions
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              <button
                onClick={() => {
                  if (onNewCustomer) onNewCustomer();
                  else onNavigateTab("customers");
                }}
                className="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-all flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-pink-50 border border-pink-200 flex items-center justify-center text-[#FF3278] group-hover:scale-105 transition-transform">
                    <UserPlus size={16} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1E2024]">
                      Register Member
                    </h4>
                    <span className="text-[11px] text-slate-500 font-medium">Onboard athlete</span>
                  </div>
                </div>
                <ArrowRight
                  size={14}
                  className="text-slate-400 group-hover:text-[#FF3278] group-hover:translate-x-0.5 transition-all"
                />
              </button>

              <button
                onClick={() => onNavigateTab("manual-login")}
                className="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-all flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 group-hover:scale-105 transition-transform">
                    <Key size={16} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1E2024]">
                      Manual OTP Clock-In
                    </h4>
                    <span className="text-[11px] text-slate-500 font-medium">Verify member gate</span>
                  </div>
                </div>
                <ArrowRight
                  size={14}
                  className="text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all"
                />
              </button>

              <button
                onClick={() => {
                  if (onNewEnquiry) onNewEnquiry();
                  else onNavigateTab("dashboard");
                }}
                className="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-all flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-600 group-hover:scale-105 transition-transform">
                    <HelpCircle size={16} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1E2024]">
                      Capture Prospect Lead
                    </h4>
                    <span className="text-[11px] text-slate-500 font-medium">Walk-in visitor</span>
                  </div>
                </div>
                <ArrowRight
                  size={14}
                  className="text-slate-400 group-hover:text-cyan-600 group-hover:translate-x-0.5 transition-all"
                />
              </button>

              <button
                onClick={() => onNavigateTab("tickets")}
                className="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-all flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 group-hover:scale-105 transition-transform">
                    <LifeBuoy size={16} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1E2024]">
                      Support Tickets Desk
                    </h4>
                    <span className="text-[11px] text-slate-500 font-medium">Resolve issues</span>
                  </div>
                </div>
                <ArrowRight
                  size={14}
                  className="text-slate-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-all"
                />
              </button>
            </div>
          </div>

          {/* Coaches On Floor */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Dumbbell size={16} className="text-amber-500" />
                <h3 className="text-sm font-extrabold text-[#1E2024] tracking-tight">
                  Trainers On Duty ({trainers.length})
                </h3>
              </div>
              <button
                onClick={() => onNavigateTab("trainers")}
                className="text-xs text-slate-500 hover:text-[#FF3278] font-bold transition-colors cursor-pointer"
              >
                All →
              </button>
            </div>

            <div className="space-y-2.5">
              {activeTrainers.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  No coaches currently assigned.
                </div>
              ) : (
                activeTrainers.map((tr) => (
                  <div
                    key={tr.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-amber-100 border border-amber-200 text-amber-800 font-extrabold text-xs flex items-center justify-center shrink-0">
                        {tr.name?.charAt(0) || "T"}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-[#1E2024] truncate">
                          {tr.name}
                        </h4>
                        <span className="text-[10px] text-slate-500 truncate block font-medium">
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
                          : "bg-slate-100 text-slate-600 border border-slate-200"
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
