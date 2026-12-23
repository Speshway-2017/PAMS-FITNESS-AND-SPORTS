import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function ProtectedRoute({ allowedRoles = [], fallbackView = "home", children }) {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0B0B] text-white flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-[#E50914]/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="relative z-10 flex flex-col items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#FF2E4C] via-[#FF526B] to-[#00F0FF] p-[2px] shadow-[0_0_30px_rgba(255,46,76,0.4)] animate-pulse">
            <div className="w-full h-full bg-[#090C0E] rounded-[14px] flex items-center justify-center">
              <span className="font-heading font-black text-2xl text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-[#FF2E4C]">
                P
              </span>
            </div>
          </div>
          <div className="flex flex-col items-center gap-1">
            <h2 className="font-heading font-black text-2xl tracking-wider text-white">
              PAMS
            </h2>
            <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#8A94A0]">
              VERIFYING CREDENTIALS...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // If unauthenticated, redirect to home or login page
  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-[70vh] bg-[#090C0E] text-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#E50914]/15 border border-[#E50914]/30 flex items-center justify-center mb-4 text-[#E50914]">
          <ShieldAlert size={32} />
        </div>
        <h2 className="text-2xl font-bold font-heading mb-2">Authentication Required</h2>
        <p className="text-[#8A94A0] max-w-md text-sm mb-6">
          You must be signed in with an authorized account to access this management dashboard.
        </p>
        <button
          onClick={() => {
            window.location.hash = "#auth-page";
            window.location.reload();
          }}
          className="px-6 py-2.5 bg-[#E50914] text-white rounded-xl font-semibold text-sm hover:bg-[#c40811] transition shadow-lg shadow-[#E50914]/20"
        >
          Sign In Now
        </button>
      </div>
    );
  }

  // Role validation
  if (allowedRoles && allowedRoles.length > 0) {
    const rawRole = String(user?.role || "CUSTOMER").toUpperCase().trim();
    const userRole = (rawRole === "SUPERADMIN" || rawRole === "SUPER_ADMIN")
      ? "SUPER_ADMIN"
      : (rawRole === "COACH" || rawRole === "GYM_TRAINER" || rawRole === "GYM-TRAINER" || rawRole === "SPORTS_TRAINER" || rawRole === "SPORTS-TRAINER")
      ? "TRAINER"
      : rawRole;
    const normalizedAllowed = allowedRoles.map((r) => {
      const u = String(r).toUpperCase().trim();
      return (u === "SUPERADMIN" || u === "SUPER_ADMIN") ? "SUPER_ADMIN" : u;
    });

    const isSuperAdmin = userRole === "SUPER_ADMIN";
    const hasPermission =
      isSuperAdmin ||
      normalizedAllowed.includes(userRole) ||
      (normalizedAllowed.includes("ADMIN") && userRole === "ADMIN");

    if (!hasPermission) {
      return (
        <div className="min-h-[70vh] bg-[#090C0E] text-white flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#E50914]/15 border border-[#E50914]/30 flex items-center justify-center mb-4 text-[#E50914]">
            <ShieldAlert size={32} />
          </div>
          <h2 className="text-2xl font-bold font-heading mb-2">Access Denied (403)</h2>
          <p className="text-[#8A94A0] max-w-md text-sm mb-2">
            Your current account role (<span className="text-[#00F0FF] font-semibold">{user.role}</span>) does not have authorization to view this administrative resource.
          </p>
          <p className="text-xs text-[#525E6F] mb-6 font-mono">
            Required Permissions: {normalizedAllowed.join(" | ")}
          </p>
          <button
            onClick={() => {
              window.location.hash = "#home";
              window.location.reload();
            }}
            className="flex items-center gap-2 px-6 py-2.5 bg-white/10 hover:bg-white/15 text-white rounded-xl font-semibold text-sm transition"
          >
            <ArrowLeft size={16} /> Return to Home
          </button>
        </div>
      );
    }
  }

  return children ? children : null;
}
