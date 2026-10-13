import React from "react";
import { Check, X, Printer, ArrowRight, Sparkles, Calendar, CreditCard, ShieldCheck } from "lucide-react";

export default function RenewalSuccessSplashModal({
  isOpen = false,
  onClose = () => {},
  renewalData = null,
}) {
  if (!isOpen || !renewalData) return null;

  const member = renewalData.member || {};
  const pkg = renewalData.package || {};
  const newExpiry = renewalData.newExpiry || "2028-10-08";
  const startDate = renewalData.startDate || member.startDate || member.membershipStartDate || "2026-10-08";
  const paidAmount = renewalData.paidAmount || (pkg.price ? `₹ ${pkg.price.toLocaleString("en-IN")}` : "₹ 17,850");
  const paymentMode = renewalData.paymentMode || "UPI / GPay";

  return (
    <div className="fixed inset-0 z-[500] bg-black/65 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="relative w-full max-w-md bg-white rounded-[32px] border border-[#ECEEF2] p-7 sm:p-9 shadow-2xl text-center overflow-hidden animate-scaleUp">
        
        {/* ========================================================== */}
        {/* BACKGROUND SLANTED PILLS & SHAPES (FROM IMAGE 3)           */}
        {/* ========================================================== */}
        <div className="absolute -top-12 -left-12 w-48 h-20 bg-blue-50/70 rounded-full -rotate-45 pointer-events-none" />
        <div className="absolute top-16 -right-16 w-48 h-16 bg-indigo-50/60 rounded-full -rotate-45 pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-44 h-16 bg-pink-50/50 rounded-full -rotate-45 pointer-events-none" />

        {/* ========================================================== */}
        {/* FLOATING COLORFUL CONFETTI PARTICLES (FROM IMAGE 4 & 3)    */}
        {/* ========================================================== */}
        {/* Top-left streamer */}
        <div className="absolute top-3 left-6 w-3 h-6 bg-[#FA2D64] -rotate-12 rounded-sm opacity-90 animate-pulse pointer-events-none" />
        <div className="absolute top-10 left-12 w-2 h-2 rounded-full bg-[#EF4444] pointer-events-none" />
        {/* Yellow triangle from Image 3 */}
        <div
          className="absolute top-8 left-20 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[10px] border-b-[#F59E0B] rotate-12 pointer-events-none"
        />
        {/* Red ring from Image 3 */}
        <div className="absolute top-14 left-28 w-3 h-3 rounded-full border-2 border-[#EF4444] pointer-events-none" />
        {/* Blue outline square from Image 3 */}
        <div className="absolute top-6 right-20 w-3 h-3 border-2 border-[#3B82F6] rotate-45 pointer-events-none" />
        {/* Yellow confetti streamer */}
        <div className="absolute top-2 right-12 w-2.5 h-7 bg-[#F59E0B] rotate-45 rounded-sm opacity-90 pointer-events-none" />
        {/* Purple streamer */}
        <div className="absolute top-12 right-6 w-3 h-5 bg-[#8B5CF6] -rotate-12 rounded-sm opacity-90 pointer-events-none" />
        {/* Cyan dot */}
        <div className="absolute top-20 right-14 w-2.5 h-2.5 rounded-full bg-[#06B6D4] pointer-events-none" />
        {/* Red ring right */}
        <div className="absolute top-24 right-4 w-3.5 h-3.5 rounded-full border-2 border-[#EF4444] pointer-events-none" />
        {/* Bottom floating shapes */}
        <div className="absolute bottom-16 left-5 w-2.5 h-6 bg-[#10B981] rotate-45 rounded-sm opacity-80 pointer-events-none" />
        <div className="absolute bottom-20 right-6 w-2.5 h-6 bg-[#F97316] -rotate-45 rounded-sm opacity-80 pointer-events-none" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-[#64748B] hover:text-[#0F172A] flex items-center justify-center transition-colors cursor-pointer z-10"
        >
          <X size={16} />
        </button>

        {/* ========================================================== */}
        {/* CENTER HERO BADGE: COMBINING 3D CHECKMARK (IMG 3) + POPPER */}
        {/* ========================================================== */}
        <div className="relative mx-auto w-28 h-28 flex items-center justify-center my-1">
          {/* Subtle glowing halo */}
          <div className="absolute inset-0 rounded-full bg-[#FA2D64]/10 blur-xl animate-pulse" />

          {/* Party Horn / Popper Cone Burst (From Image 4) */}
          <div className="absolute -top-1 -right-1 text-3xl select-none animate-bounce">
            🎉
          </div>

          {/* 3D Magenta Checkmark Emblem (From Image 3) */}
          <div className="relative w-22 h-22 rounded-3xl bg-gradient-to-tr from-[#E11D48] via-[#FA2D64] to-[#FB7185] flex items-center justify-center shadow-[0_12px_28px_rgba(250,45,100,0.35)] transform -rotate-3 hover:rotate-0 transition-transform">
            <Check size={48} strokeWidth={3.5} className="text-white drop-shadow-md" />

            {/* Small circular calendar/star emblem overlay at bottom-right (From Image 3) */}
            <div className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-full bg-white shadow-md border-2 border-[#FFF0F5] flex items-center justify-center text-[#FA2D64]">
              <Calendar size={14} strokeWidth={2.5} />
            </div>
          </div>
        </div>

        {/* ========================================================== */}
        {/* TYPOGRAPHY (FROM IMAGE 3 & 4)                              */}
        {/* ========================================================== */}
        <div className="mt-4 space-y-1">
          <h2
            className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight"
            style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
          >
            All right!
          </h2>
          <p className="text-sm font-bold text-[#475569]">
            Your membership has been renewed.
          </p>
          <p className="text-xs text-[#FA2D64] font-semibold">
            Ready to rock ultimate fitness sessions ?
          </p>
        </div>

        {/* ========================================================== */}
        {/* MEMBERSHIP EXTENSION SUMMARY CARD                          */}
        {/* ========================================================== */}
        <div className="mt-5 rounded-2xl bg-[#F8FAFC] border border-[#ECEEF2] p-4 text-xs text-left space-y-2.5 shadow-inner">
          <div className="flex items-center justify-between pb-2 border-b border-[#ECEEF2]">
            <span className="text-[#64748B]">Athlete Member:</span>
            <span
              className="font-bold text-[#0F172A] text-sm"
              style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
            >
              {member.name || "shiva"}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[#64748B]">Member ID:</span>
            <span className="font-mono font-bold text-[#0F172A]">{member.id || "USR-104"}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[#64748B]">Extended Plan:</span>
            <span className="font-bold text-[#FA2D64]">{pkg.label || "+12 Months Extension"}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[#64748B]">Starting Registration:</span>
            <span className="font-mono text-[#475569]">{startDate}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[#64748B]">New Valid Expiry:</span>
            <span className="font-mono font-black text-[#10B981] text-sm">
              {newExpiry}
            </span>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-[#ECEEF2]">
            <span className="text-[#64748B]">Amount Settled:</span>
            <span className="font-bold text-[#0F172A]">{paidAmount} ({paymentMode})</span>
          </div>
        </div>

        {/* ========================================================== */}
        {/* VIBRANT ACTION BUTTONS (FROM IMAGE 4 & 3)                  */}
        {/* ========================================================== */}
        <div className="mt-6 space-y-2.5">
          {/* Orange/Coral Let's go button from Image 4 with forward arrow from Image 3 */}
          <button
            type="button"
            onClick={onClose}
            className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#FF6B00] via-[#FF5500] to-[#FA2D64] hover:brightness-105 text-white font-extrabold text-sm transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25"
            style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
          >
            <span>Let's go !</span>
            <ArrowRight size={17} strokeWidth={2.5} />
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="w-full h-10 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] text-xs font-bold transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <Printer size={14} />
            <span>Print Tax Invoice Receipt</span>
          </button>
        </div>

      </div>
    </div>
  );
}
