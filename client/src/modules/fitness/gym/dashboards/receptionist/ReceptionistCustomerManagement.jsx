import React, { useState, useMemo } from "react";
import {
  Search,
  Users,
  Eye,
  CheckCircle2,
  AlertCircle,
  Filter,
  UserPlus,
  Dumbbell,
  ShieldCheck,
  Calendar,
  Phone,
  Mail,
  ChevronRight,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import AthleteMemberProfilePage from "@/components/AthleteMemberProfilePage";
import ReceptionistCustomerOnboardingPage from "./ReceptionistCustomerOnboardingPage";

export default function ReceptionistCustomerManagement({
  customers = [],
  setCustomers = () => {},
  trainers = [],
  attendanceLogs = [],
  setAttendanceLogs = () => {},
  invoices = [],
  setInvoices = () => {},
  onCheckInMember = () => {},
  showToast = (msg) => console.log(msg),
  user = {},
  plans = [],
}) {
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Filtered customers list
  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        c.name?.toLowerCase().includes(q) ||
        c.id?.toLowerCase().includes(q) ||
        c.userId?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.phone?.toLowerCase().includes(q) ||
        c.plan?.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && (c.status === "Active" || c.membershipStatus === "Active")) ||
        (statusFilter === "EXPIRING" && (c.status === "Due Soon" || c.status === "Expiring Soon")) ||
        (statusFilter === "EXPIRED" && c.status === "Expired");

      return matchesSearch && matchesStatus;
    });
  }, [customers, searchQuery, statusFilter]);

  // If a customer is selected, open the 360° Profile Page (Matching Image 2 from Admin Dashboard)
  if (selectedCustomer) {
    return (
      <div className="animate-fadeIn">
        <AthleteMemberProfilePage
          user={{
            ...selectedCustomer,
            id: selectedCustomer.id || selectedCustomer.userId || "USR-104",
            name: selectedCustomer.name || "Member Athlete",
            email: selectedCustomer.email || "member@gmail.com",
            phone: selectedCustomer.phone && selectedCustomer.phone !== "N/A" ? selectedCustomer.phone : "Not Provided",
            plan: selectedCustomer.plan || selectedCustomer.membershipPlan || "12 Month PAMS Pass Elite Plus",
            membershipPlan: selectedCustomer.membershipPlan || selectedCustomer.plan || "12 Month PAMS Pass Elite Plus",
            status: selectedCustomer.status || "Active",
            joinDate: selectedCustomer.membershipStartDate || selectedCustomer.startDate || "2026-10-08",
            membershipStartDate: selectedCustomer.membershipStartDate || selectedCustomer.startDate || "2026-10-08",
            membershipExpiry: selectedCustomer.membershipExpiry || selectedCustomer.expiryDate || "2027-10-08",
            bioTag: selectedCustomer.bioTag || "RFID-R104",
            amountPaid: selectedCustomer.amountPaid || 17850,
            assignedTrainerName: selectedCustomer.assignedTrainerName || selectedCustomer.trainer || "Vikram Singh",
            attendanceLogs: selectedCustomer.attendanceLogs || attendanceLogs.filter(a => a.name === selectedCustomer.name),
            payments: selectedCustomer.payments || [
              {
                id: `INV-${selectedCustomer.id || "104"}`,
                desc: `${selectedCustomer.plan || "Pass"} Subscription`,
                date: selectedCustomer.startDate || "2026-10-08",
                method: selectedCustomer.paymentMethod || "UPI / GPay",
                status: "Paid",
                amount: `₹ ${(selectedCustomer.amountPaid || 17850).toLocaleString("en-IN")}`,
              },
            ],
            bookings: selectedCustomer.bookings || [],
          }}
          disciplineConfig={{
            name: "Gym & Strength Operations",
            shortName: "Gym & Fitness",
            tagline: "Hypertrophy, Powerlifting & Cardio Zone",
            accentColor: "#FA2D64",
            accentClass: "gym",
          }}
          currentDiscipline="gym"
          onBack={() => setSelectedCustomer(null)}
          onCheckIn={(user) => {
            if (onCheckInMember) {
              onCheckInMember({
                id: `LOG-${Date.now().toString().slice(-4)}`,
                name: user.name,
                customerId: user.id,
                plan: user.plan,
                terminal: "Main Strength & Conditioning Floor",
                timeIn: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                status: "Active Inside",
              });
            }
            showToast(`✓ Check-in recorded for ${user.name}!`);
          }}
          showToast={showToast}
        />
      </div>
    );
  }

  // If Onboarding mode is active, open the dedicated Customer Onboarding Page
  if (isOnboarding) {
    return (
      <ReceptionistCustomerOnboardingPage
        onBack={() => setIsOnboarding(false)}
        customers={customers}
        setCustomers={setCustomers}
        trainers={trainers}
        setInvoices={setInvoices}
        showToast={showToast}
        user={user}
        plans={plans}
      />
    );
  }

  // Customer Management Directory List
  return (
    <div
      className="space-y-6 text-[#1E293B]"
      style={{ fontFamily: "'BrandonTextWeb-Regular', 'Inter-Medium', 'Inter', sans-serif" }}
    >
      {/* SECTION TITLE MATCHING IMAGE 2 EXACTLY */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#ECEEF2]">
        <div>
          <h1
            className="text-xl sm:text-2xl font-bold uppercase tracking-tight text-[#0F172A]"
            style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
          >
            CUSTOMER MANAGEMENT
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Click on any customer name to view their complete 360° member profile and attendance history.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#64748B]">Total Registered:</span>
            <span
              className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F1F5F9] text-[#0F172A] border border-[#E2E8F0]"
              style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
            >
              {customers.length} Members
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsOnboarding(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
          >
            <UserPlus size={14} className="text-[#FA2D64]" />
            <span>+ Onboard Customer</span>
          </button>
        </div>
      </div>

      {/* SEARCH AND FILTER BAR */}
      <div className="rounded-2xl bg-white border border-[#ECEEF2] p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
          <input
            type="text"
            placeholder="Search by name, ID (e.g. shiva, USR-104), phone, email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-[#ECEEF2] text-xs text-[#0F172A] outline-none focus:border-[#CBD5E1] bg-[#F8FAFC]"
          />
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 p-1 bg-[#F8FAFC] border border-[#ECEEF2] rounded-full text-xs self-start sm:self-auto">
          {[
            { id: "ALL", label: "All Members" },
            { id: "ACTIVE", label: "Active" },
            { id: "EXPIRING", label: "Due Soon" },
            { id: "EXPIRED", label: "Expired" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`px-3 py-1 rounded-full text-xs transition-colors cursor-pointer ${
                statusFilter === f.id
                  ? "bg-white text-[#0F172A] font-bold shadow-xs border border-[#CBD5E1]"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* CUSTOMERS DIRECTORY TABLE */}
      <div className="overflow-x-auto">
        <table className="profile-data-table">
          <thead>
            <tr>
              <th>Athlete Member</th>
              <th>Contact Info</th>
              <th>Membership Plan</th>
              <th>Expiry Date</th>
              <th>Status</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: "36px 16px", color: "#64748B" }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontWeight: 600, fontSize: "13px" }}>No matching gym members found</span>
                    <span style={{ fontSize: "11px", color: "#94A3B8" }}>
                      Registered athletes will appear in this directory.
                    </span>
                  </div>
                </td>
              </tr>
            ) : (
              filteredCustomers.map((cust) => {
                const initials = (cust.name || "M")
                  .split(" ")
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase();

                return (
                  <tr
                    key={cust.id || cust._id}
                    onClick={() => setSelectedCustomer(cust)}
                    className="cursor-pointer"
                  >
                    {/* Member Name with Initials Avatar - Single Line */}
                    <td>
                      <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", verticalAlign: "middle" }}>
                        <span
                          style={{
                            width: "24px",
                            height: "24px",
                            borderRadius: "50%",
                            backgroundColor: "#FA2D64",
                            color: "#FFFFFF",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "11px",
                            fontWeight: 700,
                            flexShrink: 0,
                          }}
                        >
                          {initials}
                        </span>
                        <strong>{cust.name}</strong>
                        <span style={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 400 }}>
                          ({cust.id || cust.userId || "USR-104"})
                        </span>
                      </div>
                    </td>

                    {/* Contact Info */}
                    <td>
                      <span>{cust.email || cust.phone || "Not Provided"}</span>
                    </td>

                    {/* Membership Plan */}
                    <td>{cust.plan || cust.membershipPlan || "12 Month PAMS Pass Elite Plus"}</td>

                    {/* Expiry */}
                    <td>{cust.expiryDate || cust.membershipExpiry || "2027-10-08"}</td>

                    {/* Status */}
                    <td>
                      {cust.status === "Active" || cust.membershipStatus === "Active" ? (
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
                      ) : (
                        <span className="profile-badge-neutral">
                          {cust.status || "Inactive"}
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td style={{ textAlign: "right" }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCustomer(cust);
                        }}
                        className="btn-profile-receipt-download"
                      >
                        <Eye size={12} />
                        <span>View Profile</span>
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
