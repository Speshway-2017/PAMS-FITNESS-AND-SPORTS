import React, { useState, useEffect, useMemo } from "react";
import { Edit2, ArrowLeft, Calendar, Trophy, CreditCard, X, Check } from "lucide-react";
import api from "../lib/api";

export default function SportsProfilePage({
  user,
  initialSubTab = "my-games",
  onBackToSports,
  onOpenFullDashboard,
  onUpdateUser,
}) {
  const [activeTab, setActiveTab] = useState(
    initialSubTab === "bookings"
      ? "bookings"
      : initialSubTab === "passbook"
      ? "passbook"
      : "my-games"
  );
  const [gameFilter, setGameFilter] = useState("upcoming");
  const [bookingFilter, setBookingFilter] = useState("upcoming");
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    name: user?.name || "",
    phone: user?.phone && user.phone !== "N/A" ? user.phone : "",
  });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    setActiveTab(
      initialSubTab === "bookings"
        ? "bookings"
        : initialSubTab === "passbook"
        ? "passbook"
        : "my-games"
    );
  }, [initialSubTab]);

  useEffect(() => {
    setEditForm({
      name: user?.name || "",
      phone: user?.phone && user.phone !== "N/A" ? user.phone : "",
    });
  }, [user?.name, user?.phone]);

  useEffect(() => {
    const fetchSportsData = async () => {
      setLoading(true);
      try {
        const [bRes, pRes] = await Promise.allSettled([
          api.get("/api/bookings/my-bookings"),
          api.get("/api/payments"),
        ]);
        if (bRes.status === "fulfilled") {
          const list = bRes.value?.data?.data || bRes.value?.data?.bookings || [];
          const sportsOnly = Array.isArray(list)
            ? list.filter((b) => {
                const cat = `${b.category || ""} ${b.sport || ""} ${b.activity || ""} ${b.courtName || ""} ${b.arenaName || ""} ${b.title || ""}`.toLowerCase();
                return !cat.includes("gym") && !cat.includes("coaching");
              })
            : [];
          setBookings(sportsOnly);
        }
        if (pRes.status === "fulfilled") {
          const pList = pRes.value?.data?.data || pRes.value?.data?.payments || [];
          const sportsPay = Array.isArray(pList)
            ? pList.filter((p) => {
                const s = `${p.category || ""} ${p.description || ""} ${p.plan || ""}`.toLowerCase();
                return (
                  s.includes("sport") ||
                  s.includes("badminton") ||
                  s.includes("cricket") ||
                  s.includes("football") ||
                  s.includes("tennis") ||
                  s.includes("swim") ||
                  s.includes("court") ||
                  s.includes("turf")
                );
              })
            : [];
          setPayments(sportsPay);
        }
      } catch (e) {}
      setLoading(false);
    };
    fetchSportsData();
  }, []);

  const filteredGames = useMemo(() => {
    const now = new Date();
    return bookings.filter((b) => {
      const status = (b.status || "").toLowerCase();
      if (gameFilter === "upcoming") {
        if (status === "completed" || status === "cancelled") return false;
        if (b.date) {
          const d = new Date(b.date);
          if (!isNaN(d.getTime()) && d < new Date(now.toDateString())) return false;
        }
        return true;
      } else {
        if (status === "completed") return true;
        if (b.date) {
          const d = new Date(b.date);
          if (!isNaN(d.getTime()) && d < new Date(now.toDateString())) return true;
        }
        return false;
      }
    });
  }, [bookings, gameFilter]);

  const filteredBookings = useMemo(() => {
    const now = new Date();
    return bookings.filter((b) => {
      const status = (b.status || "").toLowerCase();
      if (bookingFilter === "cancelled") return status === "cancelled";
      if (bookingFilter === "gift-cards") return (b.type || b.passType || "").toLowerCase().includes("gift");
      if (bookingFilter === "past") {
        if (status === "completed") return true;
        if (b.date) {
          const d = new Date(b.date);
          if (!isNaN(d.getTime()) && d < new Date(now.toDateString())) return true;
        }
        return false;
      }
      // upcoming
      if (status === "completed" || status === "cancelled") return false;
      return true;
    });
  }, [bookings, bookingFilter]);

  const lastPlayedText = useMemo(() => {
    if (bookings.length > 0 && bookings[0].date) {
      return `Last played ${bookings[0].date}`;
    }
    return "PAMS Sports Athlete";
  }, [bookings]);

  const karmaPoints = bookings.length * 25 + payments.length * 10;

  const handleSavePersonalInfo = async (e) => {
    e.preventDefault();
    const targetId = user?._id || user?.id;
    if (!targetId) return;
    setSaving(true);
    try {
      await api.put(`/api/users/${targetId}`, {
        name: editForm.name,
        phone: editForm.phone,
      });
      if (onUpdateUser) {
        onUpdateUser({ ...user, name: editForm.name, phone: editForm.phone });
      }
      setToast("Personal info updated!");
      setTimeout(() => setToast(""), 3000);
      setShowEditModal(false);
    } catch (err) {
      setToast("Could not update profile.");
      setTimeout(() => setToast(""), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-112px)] bg-[#F5F7F9] text-[#0F172A] py-5 px-4 sm:px-6 font-sans">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold shadow-lg flex items-center gap-2">
          <Check size={14} className="text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      <div className="max-w-6xl mx-auto space-y-3.5">
        {/* 2-Column Layout Matching Reference Image 2 & 3 neatly */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT COLUMN (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            {/* Profile Summary Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-full border-2 border-slate-200 bg-emerald-50 flex items-center justify-center overflow-hidden shrink-0">
                  {user?.avatar && user.avatar.trim() ? (
                    <img
                      src={user.avatar}
                      alt={user.name || "Athlete"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xl font-black text-[#059669]">
                      {(user?.name || "A").charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-extrabold text-slate-900 leading-snug break-words">
                    {user?.name || "Sports Athlete"}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">{lastPlayedText}</p>
                </div>
              </div>

              <div className="divide-y divide-slate-100 text-xs sm:text-sm">
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-600 font-medium">Games played</span>
                  <span className="font-bold text-slate-900">{bookings.length}</span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-600 font-medium">Karma Points</span>
                  <span className="font-bold text-slate-900">{karmaPoints}</span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-600 font-medium">Playpals</span>
                  <span className="font-bold text-slate-900">0</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowEditModal(true)}
                className="w-full pt-1 flex items-center justify-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#059669] hover:text-[#047857] cursor-pointer transition-colors"
              >
                <span>UPDATE PERSONAL INFO</span>
                <Edit2 size={13} />
              </button>
            </div>

            {/* My Sports Stats Card */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-2.5">
              <h3 className="text-sm font-extrabold text-slate-900">My Sports Stats</h3>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs">
                <span className="text-slate-600 font-medium">Active Bookings</span>
                <span className="font-bold text-[#059669]">
                  {bookings.filter((b) => (b.status || "").toLowerCase() !== "cancelled").length}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs">
                <span className="text-slate-600 font-medium">Favorite Arena</span>
                <span className="font-bold text-slate-900 truncate max-w-[150px]">
                  {bookings[0]?.courtName || bookings[0]?.arenaName || "PAMS Sports Arena"}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (8 cols) */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-xs min-h-[400px] flex flex-col">
            {/* Top Tabs */}
            <div className="px-5 pt-3.5 border-b border-slate-100 flex items-center gap-7">
              {[
                { id: "my-games", label: "My Games" },
                { id: "bookings", label: "Bookings" },
                { id: "passbook", label: "Passbook" },
              ].map((t) => {
                const isActive = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
                      isActive
                        ? "border-slate-900 text-slate-900"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Body */}
            <div className="p-5 flex-1 flex flex-col">
              {/* TAB 1: MY GAMES */}
              {activeTab === "my-games" && (
                <div className="flex-1 flex flex-col">
                  <div className="flex items-center gap-2.5 mb-5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setGameFilter("upcoming")}
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                        gameFilter === "upcoming"
                          ? "bg-[#10B981] text-white shadow-xs"
                          : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      UPCOMING
                    </button>
                    <button
                      type="button"
                      onClick={() => setGameFilter("past")}
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                        gameFilter === "past"
                          ? "bg-[#10B981] text-white shadow-xs"
                          : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      PAST
                    </button>
                  </div>

                  {loading ? (
                    <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
                      Loading games...
                    </div>
                  ) : filteredGames.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center py-10 text-center space-y-2.5">
                      <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                        <Trophy size={24} />
                      </div>
                      <p className="text-sm font-semibold text-slate-500">
                        {gameFilter === "upcoming" ? "No Upcoming Games Found" : "No Past Games Found"}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredGames.map((g, i) => (
                        <div
                          key={g._id || g.id || i}
                          className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3 hover:border-emerald-300 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                              <Calendar size={18} />
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-slate-900 truncate">
                                {g.sport || g.activity || g.courtName || "Court Session"}
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5 truncate">
                                {g.courtName || "Main Arena"} • {g.date || "Scheduled"} • {g.timeSlot || g.startTime || g.slot || "Slot"}
                              </div>
                            </div>
                          </div>
                          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold shrink-0">
                            {g.status || "Confirmed"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: BOOKINGS */}
              {activeTab === "bookings" && (
                <div className="flex-1 flex flex-col">
                  <div className="flex items-center gap-2.5 mb-5 flex-wrap">
                    {[
                      { id: "upcoming", label: "UPCOMING" },
                      { id: "past", label: "PAST" },
                      { id: "cancelled", label: "CANCELLED" },
                      { id: "gift-cards", label: "GIFT CARDS" },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setBookingFilter(f.id)}
                        className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                          bookingFilter === f.id
                            ? "bg-[#10B981] text-white shadow-xs"
                            : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {loading ? (
                    <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
                      Loading bookings...
                    </div>
                  ) : filteredBookings.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center py-10 text-center space-y-2.5">
                      <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                        <Calendar size={24} />
                      </div>
                      <p className="text-sm font-semibold text-slate-500">No Results Found</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredBookings.map((b, i) => (
                        <div
                          key={b._id || b.id || i}
                          className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3 hover:border-emerald-300 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-slate-900 truncate">
                              {b.sport || b.activity || b.title || "Sports Booking"} — {b.courtName || "Court"}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {b.date || "--"} • {b.timeSlot || b.startTime || b.slot || "--"}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-sm font-extrabold text-slate-900">
                              {b.amount ? `₹${b.amount}` : "Paid"}
                            </div>
                            <span className="text-[11px] font-bold text-emerald-600">{b.status || "Confirmed"}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: PASSBOOK */}
              {activeTab === "passbook" && (
                <div className="flex-1">
                  {payments.length === 0 ? (
                    <div className="py-12 text-center text-sm font-semibold text-slate-500">
                      No Sports Passbook Transactions Yet
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {payments.map((p, i) => (
                        <div
                          key={p._id || p.id || i}
                          className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                              <CreditCard size={16} />
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-slate-900 truncate">
                                {p.description || p.plan || "Sports Payment"}
                              </div>
                              <div className="text-xs text-slate-500">
                                {p.date || (p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "--")}
                              </div>
                            </div>
                          </div>
                          <span className="text-sm font-black text-emerald-600 shrink-0">
                            ₹{p.amount || 0}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Personal Info Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Update Personal Info</h3>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSavePersonalInfo} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Full Name</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 outline-none focus:border-[#10B981]"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 outline-none focus:border-[#10B981]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white font-bold cursor-pointer disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
