import React from "react";

/**
 * ExerciseMovementIllustration
 * Vector illustrations for workout protocol exercises matching the exact aesthetic of
 * the trainer dashboard protocol editor.
 */
export const ExerciseIllustration = ({ name = "", className = "" }) => {
  const n = (name || "").toLowerCase();

  // 1. Bench Press
  if (n.includes("bench") || (n.includes("chest") && n.includes("press"))) {
    return (
      <svg
        viewBox="0 0 54 38"
        className={`w-11 h-8 ${className}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Bench base */}
        <line x1="6" y1="26" x2="42" y2="26" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="12" y1="26" x2="12" y2="34" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="36" y1="26" x2="36" y2="34" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="6" y1="34" x2="18" y2="34" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
        <line x1="30" y1="34" x2="42" y2="34" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
        {/* Athlete lying on bench */}
        <circle cx="10" cy="22" r="3" fill="#0F172A" />
        <path d="M13 24 H30 L36 32" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Arms pressing up */}
        <path d="M22 24 L21 13 L23 11" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        {/* Barbell & Plates */}
        <line x1="14" y1="10" x2="32" y2="10" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="14" y="6" width="3" height="8" rx="1.5" fill="#334155" />
        <rect x="29" y="6" width="3" height="8" rx="1.5" fill="#334155" />
      </svg>
    );
  }

  // 2. Incline Flyes
  if (n.includes("fly") || n.includes("flyes")) {
    return (
      <svg
        viewBox="0 0 54 38"
        className={`w-11 h-8 ${className}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Incline bench */}
        <line x1="10" y1="32" x2="34" y2="16" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="10" y1="32" x2="22" y2="32" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="26" y1="21" x2="26" y2="32" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
        <line x1="8" y1="33" x2="28" y2="33" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
        {/* Athlete leaning back */}
        <circle cx="31" cy="13" r="3" fill="#0F172A" />
        <path d="M29 16 L18 24 L22 32" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Wide spread arms holding dumbbells */}
        <path d="M23 19 Q16 12 12 15" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        <path d="M25 19 Q32 10 38 11" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        {/* Dumbbells */}
        <circle cx="11" cy="15" r="2.5" fill="#334155" />
        <circle cx="39" cy="11" r="2.5" fill="#334155" />
      </svg>
    );
  }

  // 3. Cable Crossovers
  if (n.includes("cable") || n.includes("crossover") || n.includes("cross")) {
    return (
      <svg
        viewBox="0 0 54 38"
        className={`w-11 h-8 ${className}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Left & Right cable towers */}
        <line x1="6" y1="4" x2="6" y2="34" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="48" y1="4" x2="48" y2="34" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="6" cy="12" r="2" fill="#475569" />
        <circle cx="48" cy="12" r="2" fill="#475569" />
        {/* Diagonal cables to center */}
        <line x1="7" y1="13" x2="23" y2="22" stroke="#64748B" strokeWidth="1.2" strokeDasharray="1 0.5" />
        <line x1="47" y1="13" x2="31" y2="22" stroke="#64748B" strokeWidth="1.2" strokeDasharray="1 0.5" />
        {/* Athlete in center */}
        <circle cx="27" cy="11" r="3" fill="#0F172A" />
        <line x1="27" y1="14" x2="27" y2="26" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        {/* Legs in split stance */}
        <path d="M27 26 L23 34 M27 26 L31 34" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        {/* Arms holding handles crossed in front */}
        <path d="M27 16 L22 22 M27 16 L32 22" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        <circle cx="22" cy="22" r="1.5" fill="#FF3278" />
        <circle cx="32" cy="22" r="1.5" fill="#FF3278" />
      </svg>
    );
  }

  // 4. Parallel Bar Dips
  if (n.includes("dip") || n.includes("parallel") || n.includes("dips")) {
    return (
      <svg
        viewBox="0 0 54 38"
        className={`w-11 h-8 ${className}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Dip Station Bars */}
        <line x1="12" y1="18" x2="42" y2="18" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="16" y1="18" x2="16" y2="34" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
        <line x1="38" y1="18" x2="38" y2="34" stroke="#475569" strokeWidth="2" strokeLinecap="round" />
        {/* Athlete suspended */}
        <circle cx="27" cy="8" r="3" fill="#0F172A" />
        <line x1="27" y1="11" x2="26" y2="23" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        {/* Arms pressing down on bars */}
        <path d="M27 13 L21 16 L21 18" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        <path d="M27 13 L33 16 L33 18" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        {/* Bent legs suspended */}
        <path d="M26 23 L22 27 L27 29" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {/* Weighted belt & plate */}
        <line x1="25" y1="21" x2="25" y2="26" stroke="#FF3278" strokeWidth="1.5" />
        <circle cx="25" cy="28" r="3" fill="#475569" stroke="#0F172A" strokeWidth="1" />
      </svg>
    );
  }

  // 5. Overhead Tricep Extension
  if (n.includes("tricep") || n.includes("rope") || n.includes("overhead") || n.includes("pushdown")) {
    return (
      <svg
        viewBox="0 0 54 38"
        className={`w-11 h-8 ${className}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* High cable pulley frame on right */}
        <line x1="44" y1="4" x2="44" y2="34" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="44" cy="6" r="2" fill="#475569" />
        {/* Cable coming from top pulley to athlete's hands */}
        <line x1="43" y1="6" x2="28" y2="10" stroke="#64748B" strokeWidth="1.3" />
        {/* Athlete leaning forward */}
        <circle cx="25" cy="11" r="3" fill="#0F172A" />
        <path d="M24 14 L21 24 L16 34" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="21" y1="24" x2="27" y2="34" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        {/* Arms holding overhead rope attachment */}
        <path d="M24 15 L28 11 L31 15" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {/* Rope ball ends */}
        <circle cx="31" cy="15" r="1.5" fill="#FF3278" />
      </svg>
    );
  }

  // 6. Squats / Legs
  if (n.includes("squat") || n.includes("leg") || n.includes("quad")) {
    return (
      <svg
        viewBox="0 0 54 38"
        className={`w-11 h-8 ${className}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Barbell across traps */}
        <line x1="14" y1="12" x2="40" y2="12" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="14" y="8" width="3.5" height="8" rx="1" fill="#334155" />
        <rect x="36.5" y="8" width="3.5" height="8" rx="1" fill="#334155" />
        {/* Athlete deep in squat */}
        <circle cx="27" cy="9" r="3" fill="#0F172A" />
        <path d="M27 12 L26 21 L18 24 L20 33" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M26 21 L34 24 L32 33" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Hands on bar */}
        <circle cx="21" cy="12" r="1.5" fill="#475569" />
        <circle cx="33" cy="12" r="1.5" fill="#475569" />
      </svg>
    );
  }

  // 7. Deadlift / Back / Row
  if (n.includes("deadlift") || n.includes("row") || n.includes("pull") || n.includes("lat")) {
    return (
      <svg
        viewBox="0 0 54 38"
        className={`w-11 h-8 ${className}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Athlete hinging over barbell */}
        <circle cx="35" cy="11" r="3" fill="#0F172A" />
        <path d="M33 13 L23 18 L19 26 L17 34" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Arm hanging down gripping bar */}
        <line x1="27" y1="16" x2="27" y2="28" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        {/* Barbell on floor / mid shin */}
        <line x1="16" y1="28" x2="38" y2="28" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="17" cy="28" r="4.5" fill="#334155" stroke="#0F172A" strokeWidth="1" />
        <circle cx="37" cy="28" r="4.5" fill="#334155" stroke="#0F172A" strokeWidth="1" />
      </svg>
    );
  }

  // 8. Bicep Curl
  if (n.includes("curl") || n.includes("bicep")) {
    return (
      <svg
        viewBox="0 0 54 38"
        className={`w-11 h-8 ${className}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="27" cy="8" r="3" fill="#0F172A" />
        <line x1="27" y1="11" x2="27" y2="24" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="27" y1="24" x2="23" y2="34" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        <line x1="27" y1="24" x2="31" y2="34" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        {/* Arm curling up */}
        <path d="M27 14 L24 20 L28 16" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="28" cy="15" r="3" fill="#334155" />
      </svg>
    );
  }

  // Default / Universal Barbell Gym Movement
  return (
    <svg
      viewBox="0 0 54 38"
      className={`w-11 h-8 ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Barbell shaft */}
      <line x1="10" y1="19" x2="44" y2="19" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
      {/* Knurling center marks */}
      <line x1="22" y1="17.5" x2="22" y2="20.5" stroke="#94A3B8" strokeWidth="1" />
      <line x1="32" y1="17.5" x2="32" y2="20.5" stroke="#94A3B8" strokeWidth="1" />
      {/* Outer Weight Plates */}
      <rect x="12" y="10" width="3" height="18" rx="1.5" fill="#334155" />
      <rect x="16" y="12" width="2.5" height="14" rx="1" fill="#475569" />
      <rect x="39" y="10" width="3" height="18" rx="1.5" fill="#334155" />
      <rect x="35.5" y="12" width="2.5" height="14" rx="1" fill="#475569" />
      {/* Pink Collar Pin */}
      <circle cx="19" cy="19" r="1.5" fill="#FF3278" />
      <circle cx="35" cy="19" r="1.5" fill="#FF3278" />
    </svg>
  );
};

export default ExerciseIllustration;
