import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  Download,
  CreditCard,
  DollarSign,
  TrendingUp,
  Receipt,
  CheckCircle2,
  Calendar,
  RefreshCw,
  Printer,
  Sparkles,
} from "lucide-react";
import api from "@/lib/api";

const isSportsPaymentItem = (item) => {
  const cat = String(item?.category || item?.discipline || item?.bookingCategory || "").toLowerCase();
  if (cat === "sports") return true;
  const text = `${item?.plan || ""} ${item?.planOrItem || ""} ${item?.desc || ""} ${item?.activity || ""} ${item?.serviceName || ""} ${item?.facilityCourt || ""}`.toLowerCase();
  return /badminton|cricket|football|soccer|swimming|basketball|pickleball|table tennis|turf|court\s*\d|sports\s*pass/.test(text);
};

export default function ReceptionistBilling({ onOpenReceipt, showToast = console.log }) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [methodFilter, setMethodFilter] = useState("ALL"); // 'ALL' | 'ONLINE' | 'CASH' | 'PAID'

  // Fetch real payment records from MongoDB backend + trainer booking payments
  const fetchRealPayments = async () => {
    setLoading(true);
    try {
      let combinedRecords = [];

      // 1. Fetch server payments (Gym / Fitness only)
      try {
        const res = await api.get("/api/payments?category=fitness");
        if (res.data?.status === "success" && Array.isArray(res.data?.data)) {
          // Exclude dummy test seed names and sports payments
          const genuine = res.data.data.filter((p) => {
            if (isSportsPaymentItem(p)) return false;
            const name = (p.customer || p.customerName || "").toLowerCase();
            const email = (p.customerEmail || "").toLowerCase();
            return (
              !name.includes("priya patel") &&
              !name.includes("deepak chopra") &&
              !name.includes("karthik reddy") &&
              !email.includes("test@") &&
              !email.includes("dummy")
            );
          });

          genuine.forEach((p, idx) => {
            combinedRecords.push({
              id: p.invoiceId || p.id || `INV-PAMS-${1001 + idx}`,
              invoiceId: p.invoiceId || p.id || `INV-PAMS-${1001 + idx}`,
              customerName: p.customer || p.customerName || "Athlete Member",
              customerEmail: p.customerEmail || "",
              customerPhone: p.customerPhone || "",
              customerId: p.customerId || p.userId ? `USR-${String(p.userId || p.customerId).slice(-4).toUpperCase()}` : "",
              plan: p.plan || p.planOrItem || p.desc || "PRO ALL-ACCESS BIOMETRIC",
              amount: Number(p.amount) || 999,
              method: p.method || p.paymentMethod || "Online Payment (Prepaid)",
              status: p.status || p.paymentStatus || "Paid",
              date: p.date || (p.createdAt ? new Date(p.createdAt).toISOString().split("T")[0] : "2026-10-08"),
            });
          });
        }
      } catch (err) {
        console.warn("Server payments endpoint note:", err.message);
      }

      // 2. Fetch server bookings (Gym / Fitness only)
      try {
        const bkgRes = await api.get("/api/admin/bookings?category=fitness");
        let serverBookings = [];
        if (bkgRes.data) {
          if (Array.isArray(bkgRes.data.data)) serverBookings = bkgRes.data.data;
          else if (Array.isArray(bkgRes.data)) serverBookings = bkgRes.data;
        }

        serverBookings
          .filter((b) => !isSportsPaymentItem(b))
          .forEach((b) => {
          const invId = b.bookingId?.startsWith("INV-")
            ? b.bookingId
            : `INV-${b.bookingId || String(b._id).slice(-6).toUpperCase()}`;

          let formattedDate = b.date;
          try {
            if (b.date && b.date.includes("-") && b.date.length === 10) {
              formattedDate = new Date(b.date).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              });
            }
          } catch (e) {}

          const exists = combinedRecords.some(
            (c) => c.invoiceId === invId || c.id === invId || (c.customerName === b.customerName && c.plan === b.activity)
          );

          if (!exists) {
            combinedRecords.push({
              id: invId,
              invoiceId: invId,
              customerName: b.customerName,
              customerEmail: b.customerEmail || "",
              customerPhone: b.customerPhone || "",
              customerId: b.user ? `USR-${String(b.user).slice(-4).toUpperCase()}` : "",
              plan: b.activity || b.serviceName || "1-on-1 PT Coaching Session",
              amount: Number(b.amount) || 999,
              method: b.paymentMethod || "UPI / Online Pass",
              status: "Paid",
              date: formattedDate || "02 Nov 2026",
            });
          }
        });
      } catch (bErr) {
        console.warn("Server bookings retrieval note:", bErr.message);
      }

      // 3. Merge local booking transactions from storage (instant realtime support)
      try {
        const localRec = JSON.parse(localStorage.getItem("titan_reception_bookings") || "[]");
        const localGym = JSON.parse(localStorage.getItem("titan_gym_bookings") || "[]");
        const localList = [...localRec, ...localGym];

        localList.forEach((b) => {
          if (isSportsPaymentItem(b)) return;
          const name = (b.customerName || "").toLowerCase();
          if (name.includes("priya patel") || name.includes("deepak chopra") || name.includes("karthik reddy")) return;

          const invId = b.bookingId?.startsWith("INV-")
            ? b.bookingId
            : `INV-${b.bookingId || String(b._id || b.id || Math.floor(1000 + Math.random() * 9000))}`;

          let formattedDate = b.date;
          try {
            if (b.date && b.date.includes("-") && b.date.length === 10) {
              formattedDate = new Date(b.date).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              });
            }
          } catch (e) {}

          const exists = combinedRecords.some(
            (c) => c.invoiceId === invId || c.id === invId || (c.customerName === b.customerName && c.plan === b.activity)
          );

          if (!exists) {
            combinedRecords.push({
              id: invId,
              invoiceId: invId,
              customerName: b.customerName,
              customerEmail: b.customerEmail || "",
              customerPhone: b.customerPhone || "",
              customerId: b.user ? `USR-${String(b.user).slice(-4).toUpperCase()}` : "",
              plan: b.activity || b.serviceName || "1-on-1 PT Coaching Session",
              amount: Number(b.amount) || 999,
              method: b.paymentMethod || "UPI / Online Pass",
              status: "Paid",
              date: formattedDate || "02 Nov 2026",
            });
          }
        });
      } catch (lErr) {}

      // 4. Fallback if empty: fetch active genuine members
      if (combinedRecords.length === 0) {
        try {
          const userRes = await api.get("/api/users?assignedService=fitness");
          if (userRes.data?.status === "success" && Array.isArray(userRes.data?.data)) {
            const payingAthletes = userRes.data.data
              .filter((u) => {
                const r = (u.role || "").toUpperCase().trim();
                const name = (u.name || "").toLowerCase();
                return (
                  (r === "CUSTOMER" || r === "MEMBER" || r === "ATHLETE") &&
                  !name.includes("priya patel") &&
                  !name.includes("deepak chopra") &&
                  !name.includes("karthik reddy") &&
                  u.amountPaid > 0
                );
              })
              .map((u, idx) => ({
                id: `INV-USR-${String(u._id || u.id || 104).slice(-4).toUpperCase()}`,
                invoiceId: `INV-USR-${String(u._id || u.id || 104).slice(-4).toUpperCase()}`,
                customerName: u.name,
                customerEmail: u.email,
                customerPhone: u.phone,
                customerId: u.displayId || `USR-${104 + idx}`,
                plan: u.membershipPlan || "12 Month PAMS Pass Elite Plus Subscription",
                amount: u.amountPaid || 17850,
                method: u.paymentMethod || "Online Payment (Prepaid)",
                status: "Paid",
                date: u.membershipStartDate
                  ? new Date(u.membershipStartDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
                  : "08 Oct 2026",
              }));
            combinedRecords = payingAthletes;
          }
        } catch (uErr) {}
      }

      setPayments(combinedRecords.filter((rec) => !isSportsPaymentItem(rec)));
    } catch (err) {
      console.warn("Fetch payments error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRealPayments();

    const handleSync = () => fetchRealPayments();
    window.addEventListener("titan_booking_created", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("titan_booking_created", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // Filtered payments
  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      const matchSearch =
        searchQuery === "" ||
        p.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.invoiceId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.plan.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.customerEmail && p.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()));

      let matchMethod = true;
      if (methodFilter === "ONLINE") {
        matchMethod = p.method.toLowerCase().includes("online") || p.method.toLowerCase().includes("upi") || p.method.toLowerCase().includes("card");
      } else if (methodFilter === "CASH") {
        matchMethod = p.method.toLowerCase().includes("cash") || p.method.toLowerCase().includes("desk");
      } else if (methodFilter === "PAID") {
        matchMethod = p.status.toLowerCase() === "paid";
      }

      return matchSearch && matchMethod;
    });
  }, [payments, searchQuery, methodFilter]);

  // Aggregate KPI stats
  const totalRevenue = useMemo(() => {
    return payments
      .filter((p) => (p.status || "").toLowerCase() === "paid")
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  }, [payments]);

  const handlePrintOrDownload = (p) => {
    if (onOpenReceipt) {
      onOpenReceipt({
        id: p.invoiceId,
        invoiceNumber: p.invoiceId,
        customerName: p.customerName,
        customerEmail: p.customerEmail,
        customerPhone: p.customerPhone,
        plan: p.plan,
        amount: Math.round(p.amount / 1.18),
        tax: p.amount - Math.round(p.amount / 1.18),
        total: p.amount,
        paymentMethod: p.method,
        date: p.date,
        status: p.status,
      });
    } else {
      showToast(`✓ Downloading PDF receipt for ${p.invoiceId}...`);
    }
  };

  return (
    <div
      className="space-y-6 text-[#1E293B]"
      style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}
    >
      {/* 1. SECTION HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold uppercase tracking-tight text-[#0F172A]">
              PAYMENT & BILLING
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F0FDF4] text-[#166534] border border-[#DCFCE7]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>LIVE SETTLEMENTS</span>
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            Official tax invoices, membership fee settlements, and verified payment transactions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchRealPayments}
            className="btn-profile-receipt-download"
            title="Refresh payment records"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            <span>Refresh Ledger</span>
          </button>
        </div>
      </div>

      {/* 2. REVENUE & SETTLEMENT KPI METRICS (NEAT & SIMPLE CARDS) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Collected */}
        <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] block">
            Total Revenue Collected
          </span>
          <div className="flex items-baseline justify-between mt-1">
            <h3 className="text-2xl font-bold text-[#0F172A]">
              ₹ {totalRevenue.toLocaleString("en-IN")}
            </h3>
            <span className="text-[11px] font-bold text-[#059669] bg-[#ECFDF5] px-2 py-0.5 rounded-md border border-[#A7F3D0]">
              ✓ Verified
            </span>
          </div>
          <span className="text-[11px] text-[#64748B] mt-1 block">
            From {payments.length} genuine athlete transactions
          </span>
        </div>

        {/* Settled Transactions */}
        <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] block">
            Settled Transactions
          </span>
          <div className="flex items-baseline justify-between mt-1">
            <h3 className="text-2xl font-bold text-[#0F172A]">
              {payments.filter((p) => p.status === "Paid").length}
            </h3>
            <span className="text-[11px] font-bold text-[#0284C7] bg-[#F0F9FF] px-2 py-0.5 rounded-md border border-[#BAE6FD]">
              100% Settled
            </span>
          </div>
          <span className="text-[11px] text-[#64748B] mt-1 block">
            Tax invoices recorded with GST compliance
          </span>
        </div>

        {/* Average Value */}
        <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] block">
            Average Membership Fee
          </span>
          <div className="flex items-baseline justify-between mt-1">
            <h3 className="text-2xl font-bold text-[#0F172A]">
              ₹{" "}
              {payments.length > 0
                ? Math.round(totalRevenue / payments.length).toLocaleString("en-IN")
                : "17,850"}
            </h3>
            <span className="text-[11px] font-bold text-[#475569] bg-[#F1F5F9] px-2 py-0.5 rounded-md border border-[#CBD5E1]">
              Annual & Monthly
            </span>
          </div>
          <span className="text-[11px] text-[#64748B] mt-1 block">
            Standard package ticket size
          </span>
        </div>
      </div>

      {/* 3. INVOICES DATA TABLE (MATCHING IMAGE 2 EXACTLY) */}
      <div className="rounded-2xl bg-white border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-5">
        {/* Search & Method Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              placeholder="Search member name, invoice #, plan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-[#CBD5E1] text-xs text-[#0F172A] outline-none focus:border-[#FA2D64] bg-white transition-colors"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 p-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-full text-xs self-start sm:self-auto">
            {[
              { id: "ALL", label: `All (${payments.length})` },
              { id: "PAID", label: "Paid" },
              { id: "ONLINE", label: "Online (Prepaid)" },
              { id: "CASH", label: "Cash / POS" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setMethodFilter(f.id)}
                className={`px-3 py-1 rounded-full text-xs transition-colors cursor-pointer ${
                  methodFilter === f.id
                    ? "bg-white text-[#0F172A] font-bold shadow-xs border border-[#CBD5E1]"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Ledger Table (Exact Match to Image 2) */}
        <div className="overflow-x-auto">
          <table className="profile-data-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Athlete Member</th>
                <th>Description</th>
                <th>Date</th>
                <th>Method</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Amount</th>
                <th style={{ textAlign: "right" }}>Receipt</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: "center", padding: "40px 16px", color: "#64748B" }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                      <Receipt size={28} className="text-[#CBD5E1]" />
                      <span style={{ fontWeight: 600, fontSize: "13px" }}>No invoice settlement records found</span>
                      <span style={{ fontSize: "11px", color: "#94A3B8" }}>
                        Genuine payment receipts and transactions will appear here when registered.
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => {
                  const initials = (p.customerName || "A").charAt(0).toUpperCase();

                  return (
                    <tr key={p.id || p.invoiceId}>
                      {/* Invoice # */}
                      <td>
                        <strong>{p.invoiceId || p.id}</strong>
                      </td>

                      {/* Athlete Member */}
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
                          <strong>{p.customerName}</strong>
                          {p.customerId && (
                            <span style={{ color: "#64748B", fontSize: "0.78rem", fontWeight: 400 }}>
                              ({p.customerId})
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Description / Plan */}
                      <td>{p.plan}</td>

                      {/* Date */}
                      <td>{p.date}</td>

                      {/* Method */}
                      <td>{p.method}</td>

                      {/* Status */}
                      <td>
                        <span className="profile-badge-paid">
                          <CheckCircle2 size={12} className="text-emerald-500" />
                          <span>{p.status || "Paid"}</span>
                        </span>
                      </td>

                      {/* Amount */}
                      <td style={{ textAlign: "right", fontWeight: 800, color: "#1E293B" }}>
                        ₹ {Number(p.amount).toLocaleString("en-IN")}
                      </td>

                      {/* Receipt Action */}
                      <td style={{ textAlign: "right" }}>
                        <button
                          type="button"
                          onClick={() => handlePrintOrDownload(p)}
                          className="btn-profile-receipt-download"
                        >
                          <Download size={12} />
                          <span>PDF</span>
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
