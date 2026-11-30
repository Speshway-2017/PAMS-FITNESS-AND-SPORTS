import React from "react";
import {
  ArrowLeft,
  ChevronRight,
  User,
  Mail,
  Phone,
  Calendar,
  Award,
  Sparkles,
  Trophy,
  CheckCircle2,
  Clock,
  Printer,
  ShieldCheck,
  CreditCard,
  Activity,
} from "lucide-react";

export default function AthleteDetailPage({
  athlete,
  bookingsList = [],
  onBack,
}) {
  if (!athlete) return null;

  // Filter bookings for this athlete
  const athleteBookings = (bookingsList || []).filter((b) => {
    const bName = (b.customerName || b.userName || b.name || "").toLowerCase();
    const bEmail = (b.customerEmail || b.userEmail || b.email || "").toLowerCase();
    const bPhone = String(b.customerPhone || b.userPhone || b.phone || "");
    const athName = (athlete.name || "").toLowerCase();
    const athEmail = (athlete.email || "").toLowerCase();
    const athPhone = String(athlete.phone || "");
    return (
      (athEmail && bEmail && bEmail === athEmail) ||
      (athName && bName && bName.includes(athName)) ||
      (athPhone && athPhone !== "—" && bPhone && bPhone.includes(athPhone))
    );
  });

  const isActive = (athlete.status || "").toLowerCase() === "active";

  return (
    <div className="sports-arena-page-view" style={{ animation: "sportsFadeIn 0.25s ease-out" }}>
      {/* Breadcrumb & Navigation Bar */}
      <div className="sports-page-breadcrumb-bar">
        <div className="sports-breadcrumb-trail">
          <span className="sports-breadcrumb-link" onClick={onBack}>
            Athlete Management
          </span>
          <ChevronRight size={14} color="#94A3B8" />
          <span style={{ color: "#10B981", fontWeight: 700 }}>
            {athlete.name} ({athlete.id})
          </span>
        </div>

        <button type="button" onClick={onBack} className="sports-back-btn">
          <ArrowLeft size={16} /> Back to Athletes Directory
        </button>
      </div>

      {/* Main Athlete Banner Header */}
      <div className="sports-page-header-box">
        <div style={{ display: "flex", alignItems: "center", gap: 18, flex: 1, minWidth: 260 }}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: "50%",
              background: "#10B981",
              color: "#FFFFFF",
              fontSize: "1.6rem",
              fontWeight: 900,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 6px 16px rgba(16, 185, 129, 0.35)",
              flexShrink: 0,
            }}
          >
            {athlete.name?.charAt(0)?.toUpperCase() || "A"}
          </div>

          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
              <span className="sports-discipline-tag" style={{ fontSize: "0.7rem", padding: "2px 10px" }}>
                <Sparkles size={12} /> ATHLETE PROFILE
              </span>
              <span
                style={{
                  fontSize: "0.7rem",
                  fontWeight: 800,
                  background: "#F1F5F9",
                  color: "#475569",
                  padding: "2px 8px",
                  borderRadius: 4,
                }}
              >
                ID: {athlete.id}
              </span>
              <span
                style={{
                  fontSize: "0.7rem",
                  fontWeight: 800,
                  background: isActive ? "#ECFDF5" : "#FEF2F2",
                  color: isActive ? "#059669" : "#DC2626",
                  padding: "2px 8px",
                  borderRadius: 4,
                }}
              >
                ● {athlete.status?.toUpperCase() || "ACTIVE"}
              </span>
            </div>

            <h2 style={{ margin: 0, fontSize: "1.45rem", fontWeight: 900, color: "#0F172A", letterSpacing: "-0.3px" }}>
              {athlete.name}
            </h2>
            <p style={{ margin: "4px 0 0 0", fontSize: "0.84rem", color: "#64748B" }}>
              {athlete.email} • {athlete.phone || "No phone registered"}
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          {athlete.email && (
            <a
              href={`mailto:${athlete.email}`}
              className="sports-back-btn"
              style={{ textDecoration: "none" }}
            >
              <Mail size={15} color="#10B981" /> Email Athlete
            </a>
          )}
          {athlete.phone && athlete.phone !== "—" && (
            <a
              href={`tel:${athlete.phone}`}
              className="sports-back-btn"
              style={{ textDecoration: "none" }}
            >
              <Phone size={15} color="#10B981" /> Call Athlete
            </a>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="sports-back-btn"
            title="Print Athlete Profile"
          >
            <Printer size={15} /> Print
          </button>
        </div>
      </div>

      {/* 4 KPI Metrics Strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
        <div style={{ background: "#FFFFFF", border: "1px solid #ECEEF2", borderRadius: 14, padding: "16px 18px", boxShadow: "0 2px 6px rgba(0, 0, 0, 0.02)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: "#ECFDF5", color: "#059669", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Trophy size={18} />
            </div>
            <div>
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Primary Discipline</div>
              <div style={{ fontSize: "1.05rem", fontWeight: 900, color: "#0F172A", marginTop: 2 }}>
                {athlete.sport || "General Sports"}
              </div>
            </div>
          </div>
        </div>

        <div style={{ background: "#FFFFFF", border: "1px solid #ECEEF2", borderRadius: 14, padding: "16px 18px", boxShadow: "0 2px 6px rgba(0, 0, 0, 0.02)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: "#EFF6FF", color: "#2563EB", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <CreditCard size={18} />
            </div>
            <div>
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Membership Pass</div>
              <div style={{ fontSize: "0.95rem", fontWeight: 900, color: "#0F172A", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {athlete.plan || "Explorer Pass"}
              </div>
            </div>
          </div>
        </div>

        <div style={{ background: "#FFFFFF", border: "1px solid #ECEEF2", borderRadius: 14, padding: "16px 18px", boxShadow: "0 2px 6px rgba(0, 0, 0, 0.02)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: "#F5F3FF", color: "#7C3AED", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Calendar size={18} />
            </div>
            <div>
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Pass Expiry</div>
              <div style={{ fontSize: "0.95rem", fontWeight: 900, color: "#0F172A", marginTop: 2 }}>
                {athlete.expiry || "Active"}
              </div>
            </div>
          </div>
        </div>

        <div style={{ background: "#FFFFFF", border: "1px solid #ECEEF2", borderRadius: 14, padding: "16px 18px", boxShadow: "0 2px 6px rgba(0, 0, 0, 0.02)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: "#FEF3C7", color: "#D97706", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Award size={18} />
            </div>
            <div>
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Assigned Coach</div>
              <div style={{ fontSize: "0.95rem", fontWeight: 900, color: "#0F172A", marginTop: 2 }}>
                {athlete.assignedCoach || "Unassigned"}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Split Layout */}
      <div className="sports-arena-layout-grid" style={{ marginTop: 4 }}>
        {/* LEFT COLUMN: IDENTITY & MEMBERSHIP PRIVILEGES */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* Detailed Info Card */}
          <div className="sports-card-section" style={{ padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid #F1F5F9", paddingBottom: 12, marginBottom: 16 }}>
              <User size={18} color="#10B981" />
              <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: "#0F172A" }}>
                Athlete Information & Identity
              </h3>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, fontSize: "0.85rem" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 4, background: "#F8FAFC", padding: "10px 14px", borderRadius: 10, border: "1px solid #ECEEF2" }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Full Name</span>
                <strong style={{ color: "#0F172A", fontSize: "0.92rem" }}>{athlete.name}</strong>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 4, background: "#F8FAFC", padding: "10px 14px", borderRadius: 10, border: "1px solid #ECEEF2" }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Athlete Identifier</span>
                <strong style={{ color: "#0F172A", fontSize: "0.92rem" }}>{athlete.id}</strong>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 4, background: "#F8FAFC", padding: "10px 14px", borderRadius: 10, border: "1px solid #ECEEF2" }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Email Address</span>
                <strong style={{ color: "#0F172A", fontSize: "0.92rem" }}>{athlete.email}</strong>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 4, background: "#F8FAFC", padding: "10px 14px", borderRadius: 10, border: "1px solid #ECEEF2" }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Mobile Phone</span>
                <strong style={{ color: "#0F172A", fontSize: "0.92rem" }}>{athlete.phone}</strong>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 4, background: "#F8FAFC", padding: "10px 14px", borderRadius: 10, border: "1px solid #ECEEF2" }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Primary Discipline</span>
                <strong style={{ color: "#059669", fontSize: "0.92rem" }}>{athlete.sport}</strong>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 4, background: "#F8FAFC", padding: "10px 14px", borderRadius: 10, border: "1px solid #ECEEF2" }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Status</span>
                <strong style={{ color: isActive ? "#10B981" : "#64748B", fontSize: "0.92rem" }}>
                  ● {athlete.status}
                </strong>
              </div>
            </div>
          </div>

          {/* Membership Plan Privileges Card */}
          <div className="sports-card-section" style={{ padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid #F1F5F9", paddingBottom: 12, marginBottom: 16 }}>
              <ShieldCheck size={18} color="#10B981" />
              <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: "#0F172A" }}>
                Sports Pass & Membership Benefits
              </h3>
            </div>

            <div style={{ background: "linear-gradient(135deg, #F8FAFC 0%, #ECFDF5 100%)", border: "1px solid #A7F3D0", borderRadius: 14, padding: 18, marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <span style={{ fontSize: "0.75rem", fontWeight: 800, color: "#059669", textTransform: "uppercase" }}>CURRENT ENROLLED PASS</span>
                <span style={{ fontSize: "0.75rem", fontWeight: 800, background: "#10B981", color: "#FFFFFF", padding: "2px 8px", borderRadius: 4 }}>
                  ACTIVE TIER
                </span>
              </div>
              <h4 style={{ margin: "0 0 4px 0", fontSize: "1.2rem", fontWeight: 900, color: "#0F172A" }}>
                {athlete.plan || "Sports Arena Explorer Pass"}
              </h4>
              <p style={{ margin: 0, fontSize: "0.82rem", color: "#475569" }}>
                Valid through: <strong>{athlete.expiry || "Continuous Active"}</strong>
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: "0.84rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#334155" }}>
                <CheckCircle2 size={16} color="#10B981" />
                <span>Unlimited court reservations across {athlete.sport || "all sports arenas"}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#334155" }}>
                <CheckCircle2 size={16} color="#10B981" />
                <span>Complimentary pro equipment, racquets, bats & ball rentals</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#334155" }}>
                <CheckCircle2 size={16} color="#10B981" />
                <span>Digital QR code entry & automated gate check-in</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#334155" }}>
                <CheckCircle2 size={16} color="#10B981" />
                <span>Full access to locker rooms, shower suites & hydration lounge</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: COURT BOOKINGS HISTORY & TELEMETRY */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* Reservations History */}
          <div className="sports-card-section" style={{ padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #F1F5F9", paddingBottom: 12, marginBottom: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Clock size={18} color="#10B981" />
                <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: "#0F172A" }}>
                  Court & Turf Bookings
                </h3>
              </div>
              <span className="sports-discipline-tag" style={{ fontSize: "0.72rem", padding: "2px 8px" }}>
                {athleteBookings.length} Recorded
              </span>
            </div>

            {athleteBookings.length === 0 ? (
              <div style={{ textAlign: "center", padding: "36px 16px", background: "#F8FAFC", borderRadius: 12, border: "1px dashed #CBD5E1" }}>
                <Activity size={32} style={{ margin: "0 auto 8px", color: "#94A3B8" }} />
                <strong style={{ display: "block", color: "#0F172A", fontSize: "0.9rem" }}>No match reservations found</strong>
                <span style={{ fontSize: "0.8rem", color: "#64748B" }}>Court bookings reserved by this athlete will appear here in real-time.</span>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 380, overflowY: "auto" }}>
                {athleteBookings.map((bk, bIdx) => (
                  <div
                    key={bIdx}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      background: "#F8FAFC",
                      border: "1px solid #ECEEF2",
                      borderRadius: 12,
                      padding: "12px 16px",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <div>
                      <strong style={{ color: "#0F172A", fontSize: "0.9rem", display: "block" }}>
                        {bk.serviceName || bk.arenaName || bk.activity || "Sports Arena"}
                      </strong>
                      <div style={{ color: "#64748B", fontSize: "0.78rem", marginTop: 2 }}>
                        {bk.bookingDate || bk.date} • {bk.timeSlot || bk.selectedSlot || "General Slot"}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontWeight: 900, color: "#059669", fontSize: "0.95rem" }}>
                        ₹{Number(bk.amount || bk.price || 0).toLocaleString("en-IN")}
                      </div>
                      <span
                        style={{
                          fontSize: "0.68rem",
                          fontWeight: 800,
                          padding: "2px 6px",
                          borderRadius: 4,
                          background: "#ECFDF5",
                          color: "#059669",
                          display: "inline-block",
                          marginTop: 2,
                        }}
                      >
                        ● {bk.status || "Confirmed"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Coach / Staff Assignment Card */}
          <div className="sports-card-section" style={{ padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid #F1F5F9", paddingBottom: 12, marginBottom: 14 }}>
              <Award size={18} color="#10B981" />
              <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: "#0F172A" }}>
                Coaching & Instructor Assignment
              </h3>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 14, background: "#F8FAFC", border: "1px solid #ECEEF2", borderRadius: 12, padding: "14px 16px" }}>
              <div style={{ width: 42, height: 42, borderRadius: "50%", background: "#ECFDF5", color: "#059669", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>
                {athlete.assignedCoach ? athlete.assignedCoach.charAt(0).toUpperCase() : "C"}
              </div>
              <div style={{ flex: 1 }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748B", textTransform: "uppercase" }}>Dedicated Instructor</span>
                <h4 style={{ margin: "2px 0 0 0", fontSize: "0.95rem", fontWeight: 800, color: "#0F172A" }}>
                  {athlete.assignedCoach || "No Dedicated Coach Assigned"}
                </h4>
                <p style={{ margin: "2px 0 0 0", fontSize: "0.78rem", color: "#64748B" }}>
                  {athlete.assignedCoach ? "Assigned for form analysis, match scheduling & court drills." : "Can be paired with an arena instructor in Coaches tab."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

