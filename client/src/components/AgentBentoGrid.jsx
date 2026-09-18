import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ChatCircle,
  Brain,
  Database,
  TerminalWindow,
  Code,
  FileText,
  SlackLogo,
  NotionLogo,
  Check,
  CircleNotch,
  Clock,
  Minus,
  Globe,
} from "@phosphor-icons/react";
import "./AgentBentoGrid.css";

/* ──────────────────────────────────────────────────────
   FeatCard Container
────────────────────────────────────────────────────── */
export function FeatCard({ title, description, children, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={`bento-card-root ${className}`}
    >
      <div className="bento-card-header">
        <h3 className="bento-card-title">{title}</h3>
        <p className="bento-card-desc">{description}</p>
      </div>
      <div className="bento-card-content">{children}</div>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────
   Card1 – Agent Pipeline
   Minimalist precise node graph with real-time task flows
   ───────────────────────────────────────────── */

const VW = 320;
const VH = 200;

const NODES = [
  { id: 'A', x: 45, y: 100, icon: ChatCircle, label: "REQUEST", type: 'box' },
  { id: 'Router', x: 115, y: 100, type: 'circle' },
  { id: 'C', x: 185, y: 100, icon: Brain, label: "AGENT", type: 'box' },
  { id: 'B', x: 265, y: 45, icon: Database, label: "MEMORY", type: 'box' },
  { id: 'D', x: 265, y: 155, icon: TerminalWindow, label: "TOOLS", type: 'box' },
];

const PATHS = [
  {
    id: "a-to-router",
    d: "M 68 100 L 103 100",
    activeSteps: ["request"],
    color: "#06B6D4",
  },
  {
    id: "router-to-agent",
    d: "M 127 100 L 162 100",
    activeSteps: ["agent"],
    color: "#8B5CF6",
  },
  {
    id: "agent-to-memory",
    d: "M 185 75 L 185 45 L 240 45",
    activeSteps: ["memory"],
    color: "#D946EF",
  },
  {
    id: "agent-to-tools",
    d: "M 185 125 L 185 155 L 240 155",
    activeSteps: ["tools"],
    color: "#10B981",
  },
  {
    id: "response-flow-1",
    d: "M 162 100 L 127 100",
    activeSteps: ["response"],
    color: "#06B6D4",
  },
  {
    id: "response-flow-2",
    d: "M 103 100 L 68 100",
    activeSteps: ["response"],
    color: "#06B6D4",
  },
];

const NODE_COLORS = {
  A: {
    buttonBg: "linear-gradient(135deg, #06B6D4, #0891B2)",
    buttonBorder: "rgba(6, 182, 212, 0.8)",
  },
  Router: {
    buttonBg: "linear-gradient(135deg, #F59E0B, #D97706)",
    buttonBorder: "rgba(245, 158, 11, 0.8)",
  },
  C: {
    buttonBg: "linear-gradient(135deg, #8B5CF6, #7C3AED)",
    buttonBorder: "rgba(139, 92, 246, 0.8)",
  },
  B: {
    buttonBg: "linear-gradient(135deg, #D946EF, #C026D3)",
    buttonBorder: "rgba(217, 70, 239, 0.8)",
  },
  D: {
    buttonBg: "linear-gradient(135deg, #10B981, #059669)",
    buttonBorder: "rgba(16, 185, 129, 0.8)",
  },
};

export function Card1() {
  const [step, setStep] = useState("request");

  useEffect(() => {
    const steps = ["request", "router", "agent", "memory", "tools", "response"];
    let idx = 0;
    const interval = setInterval(() => {
      idx = (idx + 1) % steps.length;
      setStep(steps[idx]);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const isNodeActive = (nodeId) => {
    switch (step) {
      case 'request':
        return nodeId === 'A';
      case 'router':
        return nodeId === 'Router';
      case 'agent':
        return nodeId === 'C';
      case 'memory':
        return nodeId === 'C' || nodeId === 'B';
      case 'tools':
        return nodeId === 'C' || nodeId === 'D';
      case 'response':
        return nodeId === 'C' || nodeId === 'Router' || nodeId === 'A';
      default:
        return false;
    }
  };

  return (
    <div style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden", userSelect: "none", background: "rgba(8, 10, 15, 0.85)", display: "flex", alignItems: "center", justifyContent: "center", padding: "4px" }}>
      {/* Clean dotted grid */}
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} aria-hidden>
        <defs>
          <pattern id="clean-grid-neat" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="0.75" fill="rgba(255, 255, 255, 0.08)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#clean-grid-neat)" />
      </svg>

      {/* SVG Path Connections */}
      <svg
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        viewBox={`0 0 ${VW} ${VH}`}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden
      >
        <path d="M 68 100 L 103 100" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        <path d="M 127 100 L 162 100" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        <path d="M 185 75 L 185 45 L 240 45" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        <path d="M 185 125 L 185 155 L 240 155" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />

        {PATHS.map((p) => {
          const isActive = p.activeSteps.includes(step);
          if (!isActive) return null;

          return (
            <g key={p.id}>
              <motion.path
                d={p.d}
                fill="none"
                stroke={p.color}
                strokeWidth="3"
                strokeOpacity="0.25"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.75, ease: "easeInOut" }}
              />
              <motion.path
                d={p.d}
                fill="none"
                stroke={p.color}
                strokeWidth="1.5"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.75, ease: "easeInOut" }}
              />
            </g>
          );
        })}

        {NODES.map((node) => {
          const isBox = node.type === 'box';
          const w = isBox ? 48 : 22;
          const h = isBox ? 48 : 22;
          const isActive = isNodeActive(node.id);
          const colorStyles = NODE_COLORS[node.id];

          return (
            <foreignObject
              key={node.id}
              x={node.x - w / 2}
              y={node.y - h / 2}
              width={w}
              height={h}
              style={{ overflow: "visible" }}
            >
              <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {isBox && node.icon ? (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: 12,
                      border: `1px solid ${colorStyles.buttonBorder}`,
                      background: colorStyles.buttonBg,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      boxShadow: "0 4px 10px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.4)",
                    }}
                  >
                    <div style={{ marginBottom: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <node.icon size={16} weight="fill" />
                    </div>
                    <span style={{ fontSize: "7.5px", fontFamily: "monospace", fontWeight: "bold", letterSpacing: "0.5px", userSelect: "none" }}>
                      {node.label}
                    </span>
                  </div>
                ) : (
                  <div
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: "50%",
                      border: `1.5px solid ${isActive ? "rgba(245, 158, 11, 0.9)" : "rgba(255, 255, 255, 0.2)"}`,
                      background: isActive ? "rgba(245, 158, 11, 0.25)" : "rgba(20, 24, 34, 0.8)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
                      transition: "all 0.3s ease",
                    }}
                  >
                    <motion.div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        border: `1px dashed ${isActive ? "#F59E0B" : "rgba(255,255,255,0.4)"}`,
                      }}
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                    />
                  </div>
                )}
              </div>
            </foreignObject>
          );
        })}
      </svg>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Card2 – Live Token / Cost Monitor
───────────────────────────────────────────── */
export function Card2() {
  const bars = [45, 75, 35, 85, 60, 95, 50];
  const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

  const [activeIdx, setActiveIdx] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIdx((prev) => (prev === 0 ? 1 : 0));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", gap: 10, justifyContent: "space-between", padding: "10px 12px", boxSizing: "border-box" }}>
      {/* Top 2 offset metric cards */}
      <div style={{ display: "flex", gap: 10, paddingTop: 4, paddingRight: 4, paddingBottom: 2, paddingLeft: 2 }}>
        {[
          { label: "Tokens/min", value: "12.4k", trend: "+8%" },
          { label: "Cost/run", value: "$0.042", trend: "-3%" },
        ].map((s, i) => {
          const isActive = i === activeIdx || hoveredIdx === i;

          return (
            <div key={i} style={{ flex: 1, height: 62, position: "relative", userSelect: "none" }}>
              {/* Background Hatched Scale */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: 10,
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  backgroundImage: "repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(255,255,255,0.03) 5px, rgba(255,255,255,0.03) 6px)",
                }}
              />

              {/* Foreground Card */}
              <motion.div
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  borderRadius: 10,
                  background: "rgba(18, 22, 32, 0.92)",
                  border: "1px solid rgba(255, 255, 255, 0.12)",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
                  padding: "8px 10px",
                  backdropFilter: "blur(4px)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  cursor: "pointer",
                }}
                animate={{
                  x: isActive ? 5 : 0,
                  y: isActive ? -5 : 0,
                }}
                transition={{ type: "spring", stiffness: 220, damping: 16 }}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                  <span style={{ fontSize: "7.5px", color: "rgba(255,255,255,0.5)", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "0.8px" }}>{s.label}</span>
                  <span style={{ fontSize: "14px", fontWeight: "bold", fontFamily: "monospace", color: "#fff", marginTop: 2 }}>{s.value}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
                    <span style={{ fontSize: "7.5px", fontFamily: "monospace", fontWeight: "bold", color: s.trend.startsWith("+") ? "#10B981" : "#F87171" }}>
                      {s.trend}
                    </span>
                    <span style={{ fontSize: "7.5px", color: "rgba(255,255,255,0.35)", fontFamily: "monospace" }}>prev</span>
                  </div>
                </div>

                <div style={{ width: 38, height: 20, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <svg style={{ width: "100%", height: "100%", overflow: "visible" }} viewBox="0 0 48 24">
                    <motion.path
                      d={i === 0 ? "M 0 18 L 16 11 L 32 14 L 48 4" : "M 0 4 L 16 12 L 32 8 L 48 18"}
                      fill="none"
                      stroke="rgba(255,255,255,0.35)"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.8, delay: 0.2 + i * 0.15, ease: "easeOut" }}
                    />
                    {(i === 0
                      ? [{ x: 0, y: 18 }, { x: 16, y: 11 }, { x: 32, y: 14 }, { x: 48, y: 4 }]
                      : [{ x: 0, y: 4 }, { x: 16, y: 12 }, { x: 32, y: 8 }, { x: 48, y: 18 }]
                    ).map((pt, idx) => (
                      <motion.circle
                        key={idx}
                        cx={pt.x}
                        cy={pt.y}
                        r="1.6"
                        fill="#0B0E14"
                        stroke="#FF202B"
                        strokeWidth="1.2"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.4 + idx * 0.08, duration: 0.25 }}
                      />
                    ))}
                  </svg>
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Bar chart */}
      <div style={{ flex: 1, display: "flex", alignItems: "flex-end", gap: 6, padding: "0 2px", minHeight: 52 }}>
        {bars.map((h, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: "100%",
              borderRadius: 6,
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.06)",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <motion.div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                background: "linear-gradient(180deg, #FF202B 0%, #991B1B 100%)",
                borderRadius: "5px 5px 0 0",
                boxShadow: "0 0 8px rgba(255, 32, 43, 0.35)",
              }}
              initial={{ height: "0%" }}
              animate={{
                height: [
                  `${h}%`,
                  `${Math.min(95, h + 15)}%`,
                  `${Math.max(10, h - 20)}%`,
                  `${Math.min(90, h + 8)}%`,
                  `${h}%`
                ],
              }}
              transition={{
                repeat: Infinity,
                duration: 3 + (i % 3) * 0.8,
                ease: "easeInOut",
                delay: i * 0.1,
              }}
            />
          </div>
        ))}
      </div>

      {/* Days labels */}
      <div style={{ display: "flex", gap: 6, padding: "0 2px" }}>
        {days.map((d, i) => (
          <p key={i} style={{ flex: 1, textAlign: "center", fontSize: "7.5px", color: "rgba(255,255,255,0.4)", fontFamily: "monospace", margin: 0 }}>
            {d}
          </p>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Card3 – Stacked Infinite-Scroll Activity Feed
   ───────────────────────────────────────────── */

const STATUS_ICONS = {
  done: { icon: Check, color: "#84CC16", bg: "rgba(132, 204, 22, 0.15)", gradient: "linear-gradient(180deg, #84CC16, #65A30D)", border: "#65A30D" },
  running: { icon: CircleNotch, color: "#60A5FA", bg: "rgba(96, 165, 250, 0.15)", gradient: "linear-gradient(180deg, #60A5FA, #2563EB)", border: "#2563EB" },
  waiting: { icon: Clock, color: "#FBBF24", bg: "rgba(251, 191, 36, 0.15)", gradient: "linear-gradient(180deg, #FBBF24, #D97706)", border: "#D97706" },
  idle: { icon: Minus, color: "#94A3B8", bg: "rgba(148, 163, 184, 0.15)", gradient: "linear-gradient(180deg, #94A3B8, #64748B)", border: "#64748B" },
};

export function Card3() {
  const logs = [
    { agent: "Arena Sync", action: "Updated court schedule & bookings", status: "done", t: "0.2s" },
    { agent: "Live Pulse", action: "Queried IoT turnstiles & court capacity", status: "done", t: "1.4s" },
    { agent: "Coach Allocator", action: "Assigning coaches to VIP athlete...", status: "running", t: "3.1s" },
    { agent: "Billing Audit", action: "Reconciling daily UPI settlements", status: "waiting", t: "—" },
    { agent: "Security Sentinel", action: "Idle — standby monitoring", status: "idle", t: "—" },
  ];

  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % logs.length);
    }, 2400);
    return () => clearInterval(interval);
  }, [logs.length]);

  const getSlot = (i) => {
    const N = logs.length;
    let rel = i - activeIdx;
    if (rel > Math.floor(N / 2)) rel -= N;
    if (rel < -Math.floor(N / 2)) rel += N;
    return rel;
  };

  const Y = { "-2": -52, "-1": -28, "0": 0, "1": 28, "2": 52 };

  return (
    <div style={{ width: "100%", height: "100%", position: "relative", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      {logs.map((l, i) => {
        const slot = getSlot(i);
        const si = STATUS_ICONS[l.status];
        const abs = Math.abs(slot);
        const isActive = slot === 0;
        const isVisible = abs <= 2;

        const yOffset = Y[String(slot)] ?? (slot < 0 ? -90 : 90);
        const scale = isActive ? 1 : abs === 1 ? 0.94 : 0.88;
        const opacity = isActive ? 1 : abs === 1 ? 0.65 : 0.35;
        const zIndex = isActive ? 30 : abs === 1 ? 20 : 10;

        return (
          <motion.div
            key={l.agent}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              margin: "0 auto",
              padding: "0 10px",
              zIndex,
            }}
            animate={{
              y: isVisible ? yOffset : slot < 0 ? -110 : 110,
              scale,
              opacity: isVisible ? opacity : 0,
            }}
            transition={{
              y: { type: "spring", stiffness: 500, damping: 35 },
              scale: { type: "spring", stiffness: 500, damping: 35 },
              opacity: { duration: 0.25, ease: "easeOut" },
            }}
          >
            <div
              style={{
                width: "100%",
                borderRadius: 12,
                border: isActive ? "1px solid rgba(255,32,43,0.4)" : "1px solid rgba(255, 255, 255, 0.08)",
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: isActive ? "8px 10px" : "6px 8px",
                background: isActive ? "rgba(18, 22, 32, 0.95)" : "rgba(14, 17, 24, 0.7)",
                boxShadow: isActive ? "0 8px 18px rgba(0,0,0,0.45)" : "none",
              }}
            >
              {/* Icon badge */}
              <div
                style={{
                  flexShrink: 0,
                  borderRadius: 7,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  background: si.gradient,
                  border: `1px solid ${si.border}`,
                  width: isActive ? 26 : 20,
                  height: isActive ? 26 : 20,
                  boxShadow: "0 2px 4px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.4)",
                }}
              >
                <si.icon size={isActive ? 14 : 11} weight="bold" />
              </div>

              {/* Text info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <span style={{ fontFamily: "monospace", fontWeight: "bold", color: "#fff", fontSize: isActive ? "9.5px" : "8.5px" }}>
                    {l.agent}
                  </span>
                  <span
                    style={{
                      fontFamily: "monospace",
                      textTransform: "uppercase",
                      fontSize: isActive ? "6.5px" : "5.5px",
                      padding: "1.5px 4px",
                      borderRadius: 3,
                      background: si.bg,
                      color: si.color,
                      fontWeight: "bold",
                    }}
                  >
                    {l.status}
                  </span>
                </div>
                {isActive && (
                  <p style={{ fontSize: "8.5px", color: "#94A3B8", margin: "1.5px 0 0 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {l.action}
                  </p>
                )}
              </div>

              {isActive && (
                <span style={{ fontSize: "8.5px", fontFamily: "monospace", color: "#64748B", flexShrink: 0 }}>
                  {l.t}
                </span>
              )}
            </div>
          </motion.div>
        );
      })}

      {/* Progress indicator pill */}
      <div style={{ position: "absolute", bottom: 6, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 3.5 }}>
        {logs.map((_, i) => (
          <motion.div
            key={i}
            style={{ borderRadius: 999, background: "#FF202B", height: 3 }}
            animate={{
              width: i === activeIdx ? 12 : 3.5,
              opacity: i === activeIdx ? 0.9 : 0.2,
            }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Card4 – Memory / Knowledge Base Namespaces (Span 2)
   ───────────────────────────────────────────── */

const NS_ICONS = {
  codebase: Code,
  docs: FileText,
  slack: SlackLogo,
  notion: NotionLogo,
};

const NS_COLORS = {
  codebase: { bar: "linear-gradient(90deg, #8B5CF6, #A78BFA)", dot: "#8B5CF6", badge: "rgba(139, 92, 246, 0.2)", badgeText: "#C4B5FD", buttonBg: "linear-gradient(135deg, #8B5CF6, #6D28D9)", buttonBorder: "#7C3AED" },
  docs: { bar: "linear-gradient(90deg, #0EA5E9, #38BDF8)", dot: "#0EA5E9", badge: "rgba(14, 165, 233, 0.2)", badgeText: "#7DD3FC", buttonBg: "linear-gradient(135deg, #0EA5E9, #0284C7)", buttonBorder: "#0369A1" },
  slack: { bar: "linear-gradient(90deg, #10B981, #34D399)", dot: "#10B981", badge: "rgba(16, 185, 129, 0.2)", badgeText: "#6EE7B7", buttonBg: "linear-gradient(135deg, #10B981, #059669)", buttonBorder: "#047857" },
  notion: { bar: "linear-gradient(90deg, #F59E0B, #FBBF24)", dot: "#F59E0B", badge: "rgba(245, 158, 11, 0.2)", badgeText: "#FDE68A", buttonBg: "linear-gradient(135deg, #F59E0B, #D97706)", buttonBorder: "#B45309" },
};

const RETRIEVAL_QUERIES = [
  { ns: "codebase", q: "court slot booking concurrency locks", t: "0.2s" },
  { ns: "docs", q: "BWF tournament arena standard spec", t: "1.1s" },
  { ns: "codebase", q: "Redis member attendance cache keys", t: "2.4s" },
  { ns: "slack", q: "coach roster schedule #turf-eng", t: "4.0s" },
  { ns: "notion", q: "Annual Championship VIP perks deck", t: "5.8s" },
  { ns: "docs", q: "FIFA grade turf shock absorption", t: "7.2s" },
];

export function Card4() {
  const namespaces = [
    { name: "codebase", hits: 342, fill: 88 },
    { name: "docs", hits: 218, fill: 56 },
    { name: "slack", hits: 97, fill: 25 },
    { name: "notion", hits: 54, fill: 14 },
  ];

  const [tick, setTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTick((prev) => (prev + 1) % RETRIEVAL_QUERIES.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const activeNs = RETRIEVAL_QUERIES[tick].ns;
  const recentQueries = [0, 1, 2, 3].map(
    (offset) => RETRIEVAL_QUERIES[(tick - offset + RETRIEVAL_QUERIES.length) % RETRIEVAL_QUERIES.length]
  );

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", gap: 14, padding: "10px 14px", boxSizing: "border-box" }}>
      {/* Left panel: Namespace progress bars */}
      <div style={{ flex: "1.2", display: "flex", flexDirection: "column", minWidth: 0, paddingRight: 4 }}>
        <p style={{ fontSize: "7.5px", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "0.8px", color: "rgba(255,255,255,0.45)", margin: "0 0 8px 0" }}>
          Arena Knowledge Namespaces
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
          {namespaces.map((ns, i) => {
            const c = NS_COLORS[ns.name];
            const isActive = ns.name === activeNs;
            const Icon = NS_ICONS[ns.name] || Database;

            return (
              <div key={ns.name} style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
                {/* 3D button icon */}
                <div
                  style={{
                    position: "relative",
                    display: "flex",
                    flexShrink: 0,
                    alignItems: "center",
                    justifyContent: "center",
                    width: 26,
                    height: 26,
                    borderRadius: 8,
                    border: `1px solid ${isActive ? c.buttonBorder : "rgba(255,255,255,0.08)"}`,
                    background: isActive ? c.buttonBg : "rgba(255,255,255,0.04)",
                    color: isActive ? "#fff" : "#94A3B8",
                    boxShadow: isActive ? "0 4px 8px rgba(0,0,0,0.3)" : "none",
                    transform: isActive ? "scale(1.04)" : "scale(1)",
                    transition: "all 0.3s ease",
                  }}
                >
                  <Icon size={13} weight={isActive ? "fill" : "regular"} />
                </div>

                {/* Namespace label */}
                <span style={{ fontSize: "9.5px", fontFamily: "monospace", width: 52, flexShrink: 0, color: isActive ? "#fff" : "#94A3B8", fontWeight: isActive ? 700 : 500 }}>
                  {ns.name}
                </span>

                {/* Laser scanning bar track */}
                <div style={{ flex: 1, height: 5, background: "rgba(255,255,255,0.06)", borderRadius: 999, overflow: "hidden", position: "relative" }}>
                  <motion.div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      bottom: 0,
                      borderRadius: 999,
                      background: c.bar,
                    }}
                    initial={{ width: "0%" }}
                    animate={{ width: `${ns.fill}%`, opacity: isActive ? 1 : 0.25 }}
                    transition={{
                      width: { duration: 1.1, delay: i * 0.1, type: "spring", bounce: 0.2 },
                      opacity: { duration: 0.35 },
                    }}
                  >
                    {isActive && (
                      <motion.div
                        style={{
                          position: "absolute",
                          inset: "0 0 0 0",
                          width: "100%",
                          background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.8), transparent)",
                        }}
                        initial={{ x: "-100%" }}
                        animate={{ x: "100%" }}
                        transition={{ repeat: Infinity, duration: 1.4, ease: "linear" }}
                      />
                    )}
                  </motion.div>
                </div>

                {/* Hit count */}
                <div style={{ display: "flex", alignItems: "center", gap: 4, width: 32, justifyContent: "flex-end" }}>
                  <span style={{ fontSize: "8.5px", fontFamily: "monospace", color: isActive ? "#fff" : "rgba(255,255,255,0.4)" }}>
                    {ns.hits}
                  </span>
                  {isActive && (
                    <motion.div
                      style={{ width: 3.5, height: 3.5, borderRadius: "50%", background: c.dot }}
                      animate={{ opacity: [1, 0.2, 1], scale: [1, 1.4, 1] }}
                      transition={{ repeat: Infinity, duration: 1 }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Live radar indicator */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, paddingTop: 4, marginTop: "auto" }}>
          <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", width: 7, height: 7 }}>
            <motion.div
              style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "rgba(16, 185, 129, 0.4)" }}
              animate={{ scale: [1, 2.2, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            />
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#10B981" }} />
          </div>
          <span style={{ fontSize: "7.5px", fontFamily: "monospace", color: "rgba(255,255,255,0.5)", fontWeight: 600 }}>Live Neural Indexing Active</span>
        </div>
      </div>

      {/* Thin divider */}
      <div style={{ width: 1, background: "rgba(255, 255, 255, 0.08)", alignSelf: "stretch", flexShrink: 0 }} />

      {/* Right panel: Retrieval log */}
      <div style={{ flex: "1", flexShrink: 0, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <p style={{ fontSize: "7.5px", fontFamily: "monospace", textTransform: "uppercase", letterSpacing: "0.8px", color: "rgba(255,255,255,0.45)", margin: "0 0 8px 0" }}>
          Retrieval Stream
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 5, flex: 1, overflow: "hidden" }}>
          {recentQueries.map((q, qi) => {
            const c = NS_COLORS[q.ns];
            return (
              <motion.div
                key={`${q.ns}-${q.q}-${qi}`}
                style={{
                  borderRadius: 8,
                  border: "1px solid rgba(255, 255, 255, 0.07)",
                  background: "rgba(14, 17, 24, 0.8)",
                  padding: "5px 7px",
                }}
                initial={{ opacity: 0, y: -6 }}
                animate={{
                  opacity: qi === 0 ? 1 : qi === 1 ? 0.75 : qi === 2 ? 0.45 : 0.2,
                  y: 0,
                }}
                transition={{ type: "spring", stiffness: 500, damping: 35, delay: qi * 0.04 }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 2 }}>
                  <span style={{ fontSize: "6px", fontFamily: "monospace", fontWeight: "bold", textTransform: "uppercase", padding: "1px 3.5px", borderRadius: 3, background: c.badge, color: c.badgeText }}>
                    {q.ns}
                  </span>
                  <span style={{ fontSize: "6.5px", fontFamily: "monospace", color: "rgba(255,255,255,0.3)", marginLeft: "auto" }}>{q.t}</span>
                </div>
                <p style={{ fontSize: "7.5px", color: "rgba(255,255,255,0.8)", margin: 0, fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {q.q}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Card5 – Tool Call Inspector (Span 1)
───────────────────────────────────────────── */
export function Card5() {
  const tools = [
    { name: "court_sync", calls: 14, icon: Globe, latency: "280ms", color: "linear-gradient(180deg, #38BDF8, #0284C7)", borderColor: "#0284C7" },
    { name: "turnstile_io", calls: 8, icon: TerminalWindow, latency: "1.2s", color: "linear-gradient(180deg, #34D399, #059669)", borderColor: "#059669" },
    { name: "pass_verify", calls: 22, icon: FileText, latency: "12ms", color: "linear-gradient(180deg, #FBBF24, #D97706)", borderColor: "#D97706" },
    { name: "vip_reconcile", calls: 31, icon: Brain, latency: "95ms", color: "linear-gradient(180deg, #A78BFA, #7C3AED)", borderColor: "#7C3AED" },
  ];

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: "8px 10px", boxSizing: "border-box" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7, width: "100%" }}>
        {tools.map((t, i) => (
          <motion.div
            key={i}
            style={{
              position: "relative",
              borderRadius: 11,
              border: "1px solid rgba(255, 255, 255, 0.08)",
              background: "rgba(14, 18, 26, 0.8)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "7px 8px",
            }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, type: "spring", stiffness: 300, damping: 25 }}
            whileHover={{ borderColor: "rgba(255,32,43,0.4)", translateY: -2 }}
          >
            {/* Top Row: Icon + Call Count */}
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 6,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  background: t.color,
                  border: `1px solid ${t.borderColor}`,
                  boxShadow: "0 2px 5px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.4)",
                }}
              >
                <t.icon weight="fill" size={12} />
              </div>

              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                <span style={{ fontSize: "10px", fontFamily: "monospace", fontWeight: "bold", color: "#fff" }}>{t.calls}</span>
                <span style={{ fontSize: "6px", fontFamily: "monospace", color: "rgba(255,255,255,0.4)", textTransform: "uppercase" }}>Calls</span>
              </div>
            </div>

            {/* Bottom Row: Name + Latency Meter */}
            <div style={{ marginTop: 5, display: "flex", flexDirection: "column", gap: 3.5 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "8.5px", fontFamily: "monospace", fontWeight: 600, color: "#fff" }}>{t.name}</span>
                <span style={{ fontSize: "7px", fontFamily: "monospace", color: "rgba(255,255,255,0.4)" }}>{t.latency}</span>
              </div>
              <div style={{ width: "100%", height: 3.5, background: "rgba(255,255,255,0.06)", borderRadius: 999, overflow: "hidden", position: "relative" }}>
                <motion.div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    borderRadius: 999,
                    background: t.color,
                  }}
                  initial={{ width: "0%" }}
                  animate={{ width: `${(t.calls / 31) * 100}%` }}
                  transition={{ delay: 0.3 + i * 0.08, duration: 0.75, ease: "easeOut" }}
                />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Main Grid Layout Component
───────────────────────────────────────────── */
const CARDS = [
  {
    title: "Arena Agent Pipeline",
    description: "Visualise how sports court tasks & member flows route across AI agents in real time.",
    visual: <Card1 />,
    colSpan: "bento-col-span-1",
  },
  {
    title: "Real-Time Telemetry Monitor",
    description: "Track system compute velocity, API latency, and real-time load across sports zones.",
    visual: <Card2 />,
    colSpan: "bento-col-span-1",
  },
  {
    title: "Live Operations Feed",
    description: "Real-time stream of member check-ins, coach assignments, and billing reconciliations.",
    visual: <Card3 />,
    colSpan: "bento-col-span-1",
  },
  {
    title: "Arena Intelligence Knowledge Base",
    description: "Semantic search across arena court specs, coach certifications, and athlete logs.",
    visual: <Card4 />,
    colSpan: "bento-col-span-2",
  },
  {
    title: "Arena Subsystem Inspector",
    description: "Monitor turnstile IoT, court scheduling, and VIP reconciliation health.",
    visual: <Card5 />,
    colSpan: "bento-col-span-1",
  },
];

export function AgentBentoGrid({ className = "" }) {
  return (
    <div className={`bento-grid-wrapper ${className}`}>
      {CARDS.map((card, idx) => (
        <FeatCard
          key={idx}
          title={card.title}
          description={card.description}
          className={card.colSpan}
        >
          {card.visual}
        </FeatCard>
      ))}
    </div>
  );
}

export default AgentBentoGrid;
