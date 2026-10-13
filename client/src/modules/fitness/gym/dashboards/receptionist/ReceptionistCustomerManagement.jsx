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

export default function ReceptionistCustomerManagement({
  customers = [],
  trainers = [],
  attendanceLogs = [],
  onCheckInMember = () => {},
  showToast = (msg) => console.log(msg),
}) {
  const [selectedCustomer, setSelectedCustomer] = useState(null);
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

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#64748B]">Total Registered:</span>
          <span
            className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#F1F5F9] text-[#0F172A] border border-[#E2E8F0]"
            style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
          >
            {customers.length} Members
          </span>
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
      <div className="rounded-2xl bg-white border border-[#ECEEF2] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#ECEEF2] bg-[#F8FAFC] text-[#64748B] uppercase tracking-wider font-bold text-[11px]">
                <th className="py-3.5 px-5">Member Name</th>
                <th className="py-3.5 px-4">Contact Info</th>
                <th className="py-3.5 px-4">Membership Plan</th>
                <th className="py-3.5 px-4">Expiry Date</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No matching gym members found.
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
                      className="hover:bg-[#F8FAFC] cursor-pointer transition-colors group"
                    >
                      {/* Member Name with Initials Avatar */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#FA2D64] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                            {initials}
                          </div>
                          <div>
                            <span
                              className="font-bold text-[#0F172A] block text-sm group-hover:text-[#FA2D64] transition-colors"
                              style={{ fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif" }}
                            >
                              {cust.name}
                            </span>
                            <span className="text-[11px] text-[#64748B] font-mono">
                              ID: {cust.id || cust.userId || "USR-104"}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Contact Info */}
                      <td className="py-4 px-4 text-[#475569]">
                        <span className="block font-medium">{cust.email || "Not Provided"}</span>
                        <span className="text-[11px] text-[#64748B] block mt-0.5">
                          {cust.phone && cust.phone !== "N/A" ? cust.phone : "Phone: Not Provided"}
                        </span>
                      </td>

                      {/* Membership Plan */}
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0]">
                          <Dumbbell size={12} className="mr-1.5 text-[#FA2D64]" />
                          {cust.plan || cust.membershipPlan || "12 Month PAMS Pass Elite Plus"}
                        </span>
                      </td>

                      {/* Expiry */}
                      <td className="py-4 px-4 font-medium text-[#475569]">
                        {cust.expiryDate || cust.membershipExpiry || "2027-10-08"}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                            cust.status === "Active" || cust.membershipStatus === "Active"
                              ? "bg-[#F0FDF4] text-[#166534] border-[#DCFCE7]"
                              : cust.status === "Due Soon"
                              ? "bg-[#FEFCE8] text-[#854D0E] border-[#FEF08A]"
                              : "bg-[#F8FAFC] text-[#64748B] border-[#E2E8F0]"
                          }`}
                        >
                          ● {cust.status || "Active"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCustomer(cust);
                          }}
                          className="btn-customer-view-profile px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-sm"
                          style={{
                            backgroundColor: "#0F172A",
                            color: "#FFFFFF",
                            border: "1px solid #1E293B",
                            fontFamily: "'BrandonTextWeb-Bold', 'Inter-Bold', sans-serif",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = "#FA2D64";
                            e.currentTarget.style.borderColor = "#FA2D64";
                            e.currentTarget.style.color = "#FFFFFF";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = "#0F172A";
                            e.currentTarget.style.borderColor = "#1E293B";
                            e.currentTarget.style.color = "#FFFFFF";
                          }}
                        >
                          <Eye size={13} color="#FFFFFF" />
                          <span style={{ color: "#FFFFFF" }}>View Profile</span>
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
    </div>
  );
}
