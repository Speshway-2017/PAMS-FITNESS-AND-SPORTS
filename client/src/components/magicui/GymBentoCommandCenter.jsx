import React, { useRef, useState, useEffect } from "react";
import {
  Shield,
  CreditCard,
  Smartphone,
  Server,
  MessageSquare,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BentoGrid, BentoCard } from "./bento-grid";
import { Marquee } from "./marquee";
import { AnimatedBeam } from "./animated-beam";
import { Calendar } from "@/components/ui/calendar";

// ---------------------------------------------------------------------------
// 1. Digital Passes & Files Dataset (Gym Admin & Athletes)
// ---------------------------------------------------------------------------
const gymFiles = [
  {
    name: "Titan_Pass_Elite.pdf",
    type: "VIP Pass",
    size: "1.4 MB",
    body: "Annual 12-Month Membership pass with 24/7 biometric RFID turnstile access & cryotherapy suite inclusion.",
    icon: "🎟️",
  },
  {
    name: "Gate_Attendance.xlsx",
    type: "Daily Log",
    size: "820 KB",
    body: "Live RFID scan logs, turnstile throughput telemetry, peak hours index, and athlete check-in records.",
    icon: "📊",
  },
  {
    name: "Tax_Invoice_Aug26.pdf",
    type: "GST Invoice",
    size: "2.1 MB",
    body: "Official GST tax breakdown, Razorpay online settlements, and automated counter sales receipts.",
    icon: "🧾",
  },
  {
    name: "Macro_Protocols.pdf",
    type: "Nutrition",
    size: "950 KB",
    body: "Customized hypertrophy meal matrix, pre-workout nutrition protocols, and calorie target schedules.",
    icon: "🥗",
  },
  {
    name: "Trainer_Duty_Roster.gpg",
    type: "Security Key",
    size: "64 KB",
    body: "Encrypted on-duty coach shift rosters, biometric authorisations, and personal trainer booking slots.",
    icon: "🔒",
  },
  {
    name: "3D_Muscle_BioScan.pdf",
    type: "Telemetry",
    size: "3.2 MB",
    body: "Comprehensive 3D body composition scan results, visceral fat index, and muscle density audits.",
    icon: "⚡",
  },
];

// ---------------------------------------------------------------------------
// 2. Animated List Component & Feed (Live Gym Telemetry & Notifications)
// ---------------------------------------------------------------------------
const liveActivityNotifications = [
  {
    name: "Biometric Check-In",
    description: "Rahul Sharma punched in at Strength Arena Gate A1",
    time: "Just now",
    icon: "⚡",
    color: "#FF3278",
    bg: "#FFF0F5",
  },
  {
    name: "Pass Order Settled",
    description: "₹11,546 received for 12-Month Titan Elite Pass",
    time: "2m ago",
    icon: "💳",
    color: "#10B981",
    bg: "#ECFDF5",
  },
  {
    name: "Coach On-Duty",
    description: "Trainer Arjun clocked in for Morning Shift (06:00 AM)",
    time: "5m ago",
    icon: "🏋️",
    color: "#8B5CF6",
    bg: "#F5F3FF",
  },
  {
    name: "Telemetry Assessment",
    description: "Sneha Patel synced 3D Bio-Composition Scan telemetry",
    time: "12m ago",
    icon: "📊",
    color: "#0284C7",
    bg: "#F0F9FF",
  },
  {
    name: "New Athlete Onboarded",
    description: "Ananya Verma registered for Pro Membership Tier",
    time: "18m ago",
    icon: "👤",
    color: "#D97706",
    bg: "#FEF3C7",
  },
];

export function AnimatedListDemo({ className }) {
  const [items, setItems] = useState(liveActivityNotifications.slice(0, 3));

  useEffect(() => {
    const interval = setInterval(() => {
      setItems((prev) => {
        const nextIndex =
          (liveActivityNotifications.findIndex((i) => i.name === prev[0]?.name) + 1) %
          liveActivityNotifications.length;
        const newItem = liveActivityNotifications[nextIndex];
        return [newItem, ...prev.slice(0, 2)];
      });
    }, 3600);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={cn("flex flex-col gap-2.5 overflow-hidden w-full max-w-lg p-1", className)}>
      {items.map((item, idx) => (
        <figure
          key={`${item.name}-${idx}`}
          className={cn(
            "relative mx-auto w-full cursor-pointer overflow-hidden rounded-xl p-3.5",
            "transition-all duration-300 ease-in-out hover:scale-[1.01]",
            "bg-white border border-[#E2E8F0] shadow-[0_2px_8px_rgba(0,0,0,0.03)]",
            "hover:border-[#CBD5E1] hover:shadow-[0_4px_14px_rgba(0,0,0,0.06)]"
          )}
        >
          <div className="flex flex-row items-center gap-3">
            <div
              className="flex size-9 items-center justify-center rounded-xl text-base shrink-0 shadow-sm"
              style={{ backgroundColor: item.bg, border: `1px solid ${item.color}30` }}
            >
              <span>{item.icon}</span>
            </div>
            <div className="flex flex-col overflow-hidden flex-1">
              <div className="flex flex-row items-center justify-between">
                <span className="text-xs font-bold text-[#0F172A]">{item.name}</span>
                <span className="text-[10px] text-[#94A3B8] font-mono font-medium">{item.time}</span>
              </div>
              <p className="text-[11px] text-[#475569] mt-0.5 truncate font-medium">{item.description}</p>
            </div>
          </div>
        </figure>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 3. Animated Beam Multiple Output Demo (Connected Gym Ecosystem)
// ---------------------------------------------------------------------------
export function AnimatedBeamMultipleOutputDemo({ className }) {
  const containerRef = useRef(null);
  const div1Ref = useRef(null); // Gate
  const div2Ref = useRef(null); // POS
  const div3Ref = useRef(null); // Mobile App
  const div4Ref = useRef(null); // Central Hub
  const div5Ref = useRef(null); // Cloud DB
  const div6Ref = useRef(null); // WhatsApp / SMS
  const div7Ref = useRef(null); // Biometrics

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden p-6",
        className
      )}
    >
      <div className="flex size-full max-w-lg flex-row items-center justify-between gap-6 sm:gap-10">
        {/* Left Column (Inputs: Gate, POS, Mobile) */}
        <div className="flex flex-col justify-between items-center gap-4">
          <div className="flex flex-col items-center">
            <div
              ref={div1Ref}
              className="z-10 flex size-11 items-center justify-center rounded-xl bg-white border border-[#E2E8F0] text-emerald-600 shadow-sm transition-all hover:scale-110 hover:border-emerald-400 cursor-pointer"
              title="Biometric RFID Turnstiles"
            >
              <Shield size={18} />
            </div>
            <span className="text-[10px] font-bold text-[#64748B] mt-1">Turnstiles</span>
          </div>

          <div className="flex flex-col items-center">
            <div
              ref={div2Ref}
              className="z-10 flex size-11 items-center justify-center rounded-xl bg-white border border-[#E2E8F0] text-blue-600 shadow-sm transition-all hover:scale-110 hover:border-blue-400 cursor-pointer"
              title="Razorpay / UPI POS Terminal"
            >
              <CreditCard size={18} />
            </div>
            <span className="text-[10px] font-bold text-[#64748B] mt-1">POS Terminal</span>
          </div>

          <div className="flex flex-col items-center">
            <div
              ref={div3Ref}
              className="z-10 flex size-11 items-center justify-center rounded-xl bg-white border border-[#E2E8F0] text-purple-600 shadow-sm transition-all hover:scale-110 hover:border-purple-400 cursor-pointer"
              title="Athlete Mobile Companion App"
            >
              <Smartphone size={18} />
            </div>
            <span className="text-[10px] font-bold text-[#64748B] mt-1">Mobile App</span>
          </div>
        </div>

        {/* Center Node (PAMS Cloud Hub) */}
        <div className="flex flex-col items-center justify-center">
          <div
            ref={div4Ref}
            className="z-10 flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF3278] to-[#E6004C] text-white shadow-[0_4px_18px_rgba(255,50,120,0.35)] border-2 border-white transition-transform hover:scale-110 cursor-pointer"
            title="PAMS Gym Central Command"
          >
            <span className="text-xl font-black">⚡</span>
          </div>
          <span className="text-[11px] font-extrabold text-[#0F172A] mt-1.5 tracking-tight">PAMS Cloud</span>
        </div>

        {/* Right Column (Outputs: Database, WhatsApp, Telemetry) */}
        <div className="flex flex-col justify-between items-center gap-4">
          <div className="flex flex-col items-center">
            <div
              ref={div5Ref}
              className="z-10 flex size-11 items-center justify-center rounded-xl bg-white border border-[#E2E8F0] text-amber-600 shadow-sm transition-all hover:scale-110 hover:border-amber-400 cursor-pointer"
              title="MongoDB Cloud Server"
            >
              <Server size={18} />
            </div>
            <span className="text-[10px] font-bold text-[#64748B] mt-1">Cloud DB</span>
          </div>

          <div className="flex flex-col items-center">
            <div
              ref={div6Ref}
              className="z-10 flex size-11 items-center justify-center rounded-xl bg-white border border-[#E2E8F0] text-green-600 shadow-sm transition-all hover:scale-110 hover:border-green-400 cursor-pointer"
              title="WhatsApp & Email Alerts Gateway"
            >
              <MessageSquare size={18} />
            </div>
            <span className="text-[10px] font-bold text-[#64748B] mt-1">Alerts</span>
          </div>

          <div className="flex flex-col items-center">
            <div
              ref={div7Ref}
              className="z-10 flex size-11 items-center justify-center rounded-xl bg-white border border-[#E2E8F0] text-cyan-600 shadow-sm transition-all hover:scale-110 hover:border-cyan-400 cursor-pointer"
              title="Trainer & Attendance Telemetry"
            >
              <Activity size={18} />
            </div>
            <span className="text-[10px] font-bold text-[#64748B] mt-1">Telemetry</span>
          </div>
        </div>
      </div>

      {/* Animated Beams connecting inputs to central core */}
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={div1Ref}
        toRef={div4Ref}
        gradientStartColor="#10B981"
        gradientStopColor="#FF3278"
        duration={3}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={div2Ref}
        toRef={div4Ref}
        gradientStartColor="#3B82F6"
        gradientStopColor="#FF3278"
        duration={3.5}
        delay={0.4}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={div3Ref}
        toRef={div4Ref}
        gradientStartColor="#8B5CF6"
        gradientStopColor="#FF3278"
        duration={3.2}
        delay={0.8}
      />

      {/* Animated Beams connecting central core to outputs */}
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={div4Ref}
        toRef={div5Ref}
        gradientStartColor="#FF3278"
        gradientStopColor="#F59E0B"
        duration={3}
        delay={0.2}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={div4Ref}
        toRef={div6Ref}
        gradientStartColor="#FF3278"
        gradientStopColor="#22C55E"
        duration={3.6}
        delay={0.6}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={div4Ref}
        toRef={div7Ref}
        gradientStartColor="#FF3278"
        gradientStopColor="#06B6D4"
        duration={3.4}
        delay={1.0}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// 4. Main Gym Bento Command Center Component (Pure White & Neat Theme)
// ---------------------------------------------------------------------------
export default function GymBentoCommandCenter({ onNavigateTab }) {
  return (
    <div className="w-full space-y-3.5 my-2">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A] tracking-tight flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF3278] animate-pulse" />
            Arena Bento Command Center
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5 font-medium">
            Real-time digital pass storage, biometric notifications, connected gateways, and scheduling matrix.
          </p>
        </div>
      </div>

      <BentoGrid className="lg:grid-rows-2">
        {/* 1. Digital Passes & Records Marquee */}
        <BentoCard
          className="col-span-3 lg:col-span-1 cursor-pointer hover:border-[#FF3278]/40"
          onClick={() => onNavigateTab && onNavigateTab("customer-mgmt")}
        >
          <div className="flex flex-col justify-center gap-3.5 w-full h-full py-4 [mask-image:linear-gradient(to_right,transparent_0%,black_8%,black_92%,transparent_100%)]">
            <Marquee pauseOnHover className="[--duration:24s] [--gap:0.75rem]">
              {gymFiles.slice(0, 3).map((f, idx) => (
                <figure
                  key={idx}
                  className={cn(
                    "relative w-44 cursor-pointer overflow-hidden rounded-xl border p-3",
                    "border-[#E2E8F0] bg-white shadow-sm hover:bg-[#F8FAFC]",
                    "transform-gpu transition-all duration-300 ease-out hover:border-[#FF3278]/40 hover:shadow-md"
                  )}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-lg shrink-0">{f.icon}</span>
                    <div className="flex flex-col overflow-hidden">
                      <figcaption className="text-xs font-bold text-[#0F172A] truncate">
                        {f.name}
                      </figcaption>
                      <span className="text-[9px] text-[#FF3278] font-mono font-bold uppercase">
                        {f.type}
                      </span>
                    </div>
                  </div>
                  <blockquote className="text-[10px] text-[#64748B] line-clamp-2 leading-relaxed">
                    {f.body}
                  </blockquote>
                </figure>
              ))}
            </Marquee>

            <Marquee reverse pauseOnHover className="[--duration:26s] [--gap:0.75rem]">
              {gymFiles.slice(3, 6).map((f, idx) => (
                <figure
                  key={idx}
                  className={cn(
                    "relative w-44 cursor-pointer overflow-hidden rounded-xl border p-3",
                    "border-[#E2E8F0] bg-white shadow-sm hover:bg-[#F8FAFC]",
                    "transform-gpu transition-all duration-300 ease-out hover:border-[#FF3278]/40 hover:shadow-md"
                  )}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-lg shrink-0">{f.icon}</span>
                    <div className="flex flex-col overflow-hidden">
                      <figcaption className="text-xs font-bold text-[#0F172A] truncate">
                        {f.name}
                      </figcaption>
                      <span className="text-[9px] text-[#FF3278] font-mono font-bold uppercase">
                        {f.type}
                      </span>
                    </div>
                  </div>
                  <blockquote className="text-[10px] text-[#64748B] line-clamp-2 leading-relaxed">
                    {f.body}
                  </blockquote>
                </figure>
              ))}
            </Marquee>
          </div>
        </BentoCard>

        {/* 2. Live Notifications & Biometric Stream */}
        <BentoCard
          className="col-span-3 lg:col-span-2 cursor-pointer hover:border-[#FF3278]/40"
          onClick={() => onNavigateTab && onNavigateTab("attendance-monitoring")}
        >
          <div className="flex h-full w-full items-center justify-center p-4">
            <AnimatedListDemo className="w-full max-w-lg" />
          </div>
        </BentoCard>

        {/* 3. Arena Ecosystem Integrations (Animated Beam) */}
        <BentoCard
          className="col-span-3 lg:col-span-2 cursor-pointer hover:border-[#FF3278]/40"
          onClick={() => onNavigateTab && onNavigateTab("settings")}
        >
          <div className="flex h-full w-full items-center justify-center p-4">
            <AnimatedBeamMultipleOutputDemo className="h-full w-full" />
          </div>
        </BentoCard>

        {/* 4. Interactive Schedule Calendar */}
        <BentoCard
          className="col-span-3 lg:col-span-1 hover:border-[#FF3278]/40"
          onClick={() => onNavigateTab && onNavigateTab("trainer-mgmt")}
        >
          <div className="flex h-full w-full items-center justify-center p-4">
            <Calendar
              mode="single"
              selected={new Date()}
              className="shadow-none border-0 p-0"
            />
          </div>
        </BentoCard>
      </BentoGrid>
    </div>
  );
}
