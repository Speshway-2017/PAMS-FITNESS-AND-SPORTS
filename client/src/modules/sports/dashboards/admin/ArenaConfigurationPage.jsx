import React, { useState } from "react";
import {
  Trophy,
  Sliders,
  CreditCard,
  Clock,
  ArrowLeft,
  ChevronRight,
  CheckCircle2,
  Activity,
  Sparkles,
  Info,
  RotateCcw,
  Plus,
  X,
  Tag,
  Image as ImageIcon,
  Check,
} from "lucide-react";
import {
  resolveArenaImage,
  ARENA_IMAGE_PRESETS,
  getStandardDefaultSlots,
} from "../../../../services/sportsConfigService";

export default function ArenaConfigurationPage({
  arenaView,
  arenaForm,
  setArenaForm,
  onSubmit,
  onCancel,
  resetArenaForm,
}) {
  const isCreate = arenaView === "create";
  const [newSlotInput, setNewSlotInput] = useState("");
  const [activePreviewSlot, setActivePreviewSlot] = useState(null);

  const currentSlots =
    Array.isArray(arenaForm.slots) && arenaForm.slots.length > 0
      ? arenaForm.slots
      : getStandardDefaultSlots();

  const handleToggleSlot = (slot) => {
    if (currentSlots.includes(slot)) {
      if (currentSlots.length <= 1) return;
      setArenaForm({ ...arenaForm, slots: currentSlots.filter((s) => s !== slot) });
    } else {
      setArenaForm({ ...arenaForm, slots: [...currentSlots, slot] });
    }
  };

  const handleAddCustomSlot = (e) => {
    e?.preventDefault();
    const trimmed = newSlotInput.trim();
    if (!trimmed) return;
    if (!currentSlots.includes(trimmed)) {
      setArenaForm({ ...arenaForm, slots: [...currentSlots, trimmed] });
    }
    setNewSlotInput("");
  };

  const handleRemoveSlot = (slotToRemove) => {
    if (currentSlots.length <= 1) return;
    setArenaForm({ ...arenaForm, slots: currentSlots.filter((s) => s !== slotToRemove) });
  };

  const handleResetSlots = () => {
    setArenaForm({ ...arenaForm, slots: getStandardDefaultSlots() });
  };

  const previewImage = resolveArenaImage(arenaForm);
  const selectedPreviewSlot = activePreviewSlot || currentSlots[0] || "06:00 AM";

  return (
    <div className="sports-arena-page-view">
      {/* Breadcrumb & Navigation Row */}
      <div className="sports-page-breadcrumb-bar">
        <div className="sports-breadcrumb-trail">
          <span className="sports-breadcrumb-link" onClick={onCancel}>
            Arenas & Pricing
          </span>
          <ChevronRight size={14} color="#94A3B8" />
          <span style={{ color: "#10B981", fontWeight: 700 }}>
            {isCreate ? "Create New Arena" : `Edit ${arenaForm.name || "Arena"}`}
          </span>
        </div>

        <button type="button" onClick={onCancel} className="sports-back-btn">
          <ArrowLeft size={16} /> Back to Arenas Directory
        </button>
      </div>

      {/* Header Banner Box */}
      <div className="sports-page-header-box">
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div className="sports-banner-icon" style={{ width: 54, height: 54, borderRadius: 14 }}>
            <Trophy size={28} />
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
              <span className="sports-discipline-tag" style={{ fontSize: "0.7rem", padding: "2px 10px" }}>
                <Sparkles size={12} /> ARENA CONFIGURATION STUDIO
              </span>
              <span
                style={{
                  fontSize: "0.7rem",
                  fontWeight: 800,
                  background: isCreate ? "#ECFDF5" : "#EFF6FF",
                  color: isCreate ? "#059669" : "#2563EB",
                  padding: "2px 8px",
                  borderRadius: 4,
                }}
              >
                {isCreate ? "NEW FACILITY CREATION" : "FACILITY UPDATE MODE"}
              </span>
            </div>
            <h2 style={{ margin: 0, fontSize: "1.45rem", fontWeight: 900, color: "#0F172A", letterSpacing: "-0.3px" }}>
              {isCreate ? "Create New Sports Arena" : `Edit Arena: ${arenaForm.name || "Facility"}`}
            </h2>
            <p style={{ margin: "4px 0 0 0", fontSize: "0.85rem", color: "#64748B" }}>
              Control all settings visible on the Sports Home Page: live time slots, hourly rates, badges, certification, and operational telemetry.
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <button type="button" onClick={onCancel} className="btn-sports-secondary">
            Cancel
          </button>
          <button
            type="submit"
            form="sports-arena-master-form"
            className="btn-sports-pill"
            style={{ padding: "10px 22px", fontSize: "0.88rem" }}
          >
            <CheckCircle2 size={16} />
            {isCreate ? "Create Arena Facility" : "Save Arena Changes"}
          </button>
        </div>
      </div>

      {/* Main 2-Column Responsive Form & Live Preview Grid */}
      <form id="sports-arena-master-form" onSubmit={onSubmit} className="sports-arena-layout-grid">
        {/* Left Column: Form Cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Section 1: Facility Identity */}
          <div className="sports-form-card">
            <div className="sports-form-card-title">
              <div className="sports-form-card-icon">
                <Trophy size={18} />
              </div>
              <span>1. Facility Identity & Category</span>
            </div>
            <div className="sports-form-card-subtitle">
              Define the arena's official title, primary sport discipline, and facility type.
            </div>

            <div className="sports-field-group">
              <label className="sports-field-label">
                Arena / Facility Name <span style={{ color: "#EF4444" }}>*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Shuttle Badminton Arena"
                value={arenaForm.name}
                onChange={(e) => setArenaForm({ ...arenaForm, name: e.target.value })}
                className="sports-field-input"
              />
              <span style={{ fontSize: "0.74rem", color: "#94A3B8" }}>
                This name will appear on court scheduling, athlete reservations, and the sports home page.
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
              <div className="sports-field-group">
                <label className="sports-field-label">Sport Discipline</label>
                <select
                  value={arenaForm.sport}
                  onChange={(e) => {
                    const chosen = e.target.value;
                    const presetMatch = ARENA_IMAGE_PRESETS.find((p) => p.id === chosen.toLowerCase());
                    setArenaForm({
                      ...arenaForm,
                      sport: chosen,
                      imageKey: presetMatch ? presetMatch.id : arenaForm.imageKey || chosen.toLowerCase(),
                    });
                  }}
                  className="sports-field-select"
                >
                  <option value="Badminton">🏸 Badminton</option>
                  <option value="Cricket">🏏 Cricket Turf</option>
                  <option value="Football">⚽ Football Turf</option>
                  <option value="Swimming">🏊 Swimming Aquatics</option>
                  <option value="Basketball">🏀 Basketball Court</option>
                  <option value="Pickleball">🏓 Pickleball</option>
                  <option value="Tennis">🎾 Lawn Tennis</option>
                  <option value="Table Tennis">🏓 Table Tennis</option>
                  <option value="Squash">🎾 Squash Court</option>
                  <option value="Volleyball">🏐 Volleyball</option>
                </select>
              </div>

              <div className="sports-field-group">
                <label className="sports-field-label">Facility Category</label>
                <select
                  value={arenaForm.category}
                  onChange={(e) => setArenaForm({ ...arenaForm, category: e.target.value })}
                  className="sports-field-select"
                >
                  <option value="Indoor Courts">Indoor Courts</option>
                  <option value="Outdoor Turf">Outdoor Turf</option>
                  <option value="Aquatics">Aquatics</option>
                  <option value="Championship Arena">Championship Arena</option>
                  <option value="Multi-Sport Complex">Multi-Sport Complex</option>
                  <option value="Shuttle Arena">Shuttle Arena</option>
                  <option value="Heated Aquatics">Heated Aquatics</option>
                  <option value="Hardwood Court">Hardwood Court</option>
                  <option value="Pickleball Court">Pickleball Court</option>
                </select>
              </div>
            </div>

            {/* Certification / Badge Tag */}
            <div className="sports-field-group">
              <label className="sports-field-label">
                Certification Badge / Highlight Tag (Shown on Card Header)
              </label>
              <input
                type="text"
                placeholder="e.g. BWF Certified, FINA 50m Pool, FIBA Regulation"
                value={arenaForm.badge || ""}
                onChange={(e) => setArenaForm({ ...arenaForm, badge: e.target.value })}
                className="sports-field-input"
              />
              <div className="sports-preset-row">
                <span style={{ fontSize: "0.72rem", color: "#64748B", fontWeight: 600 }}>Quick Presets:</span>
                {["BWF Certified", "FINA 50m Pool", "FIBA Regulation", "Tournament Spec", "FIFA 2-Star Astroturf", "Olympic Standard"].map((b) => (
                  <button
                    key={b}
                    type="button"
                    className="sports-preset-chip"
                    onClick={() => setArenaForm({ ...arenaForm, badge: b })}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
              <div className="sports-field-group">
                <label className="sports-field-label">Operational Status</label>
                <select
                  value={arenaForm.status}
                  onChange={(e) => setArenaForm({ ...arenaForm, status: e.target.value })}
                  className="sports-field-select"
                >
                  <option value="Active">🟢 Active (Open for Booking)</option>
                  <option value="Maintenance">🟡 Maintenance (Notice on Home Page)</option>
                  <option value="Closed">🔴 Closed (Seasonal / Off-Duty)</option>
                </select>
              </div>

              <div className="sports-field-group">
                <label className="sports-field-label">Head Instructor / Court Supervisor</label>
                <input
                  type="text"
                  placeholder="e.g. Head Court Instructor"
                  value={arenaForm.trainerName}
                  onChange={(e) => setArenaForm({ ...arenaForm, trainerName: e.target.value })}
                  className="sports-field-input"
                />
              </div>
            </div>
          </div>

          {/* Section: Arena Visual Representation / 3D Asset */}
          <div className="sports-form-card">
            <div className="sports-form-card-title">
              <div className="sports-form-card-icon">
                <ImageIcon size={18} />
              </div>
              <span>Arena Visual Representation & Image</span>
            </div>
            <div className="sports-form-card-subtitle">
              Choose a high-definition 3D rendering preset or provide a custom image URL.
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 10, marginTop: 4 }}>
              {ARENA_IMAGE_PRESETS.map((preset) => {
                const isSelected =
                  (!arenaForm.image || arenaForm.image === "") &&
                  (arenaForm.imageKey === preset.id || (arenaForm.sport || "").toLowerCase().includes(preset.id));

                return (
                  <div
                    key={preset.id}
                    onClick={() => setArenaForm({ ...arenaForm, imageKey: preset.id, image: "" })}
                    style={{
                      border: isSelected ? "2px solid #10B981" : "1px solid #E2E8F0",
                      background: isSelected ? "#F0FDF4" : "#FFFFFF",
                      borderRadius: 10,
                      padding: 8,
                      cursor: "pointer",
                      textAlign: "center",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <img
                      src={preset.src}
                      alt={preset.label}
                      style={{ width: "100%", height: 60, objectFit: "cover", borderRadius: 6, marginBottom: 4 }}
                    />
                    <div style={{ fontSize: "0.72rem", fontWeight: 700, color: isSelected ? "#059669" : "#334155" }}>
                      {preset.label}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="sports-field-group" style={{ marginTop: 12 }}>
              <label className="sports-field-label">Custom Image URL (Optional override)</label>
              <input
                type="text"
                placeholder="https://... or data:image/..."
                value={arenaForm.image || ""}
                onChange={(e) => setArenaForm({ ...arenaForm, image: e.target.value })}
                className="sports-field-input"
              />
            </div>
          </div>

          {/* Section 2: Court Engineering & Specs */}
          <div className="sports-form-card">
            <div className="sports-form-card-title">
              <div className="sports-form-card-icon">
                <Sliders size={18} />
              </div>
              <span>2. Court Engineering & Capacity Specifications</span>
            </div>
            <div className="sports-form-card-subtitle">
              Surface specifications, pitch counts, and simultaneous athlete occupancy limits.
            </div>

            <div className="sports-field-group">
              <label className="sports-field-label">Surface Specification</label>
              <input
                type="text"
                placeholder="e.g. BWF Certified 8-Layer Synthetic Floor"
                value={arenaForm.surface}
                onChange={(e) => setArenaForm({ ...arenaForm, surface: e.target.value })}
                className="sports-field-input"
              />
              <div className="sports-preset-row">
                <span style={{ fontSize: "0.72rem", color: "#64748B", fontWeight: 600 }}>Quick Presets:</span>
                <button
                  type="button"
                  className="sports-preset-chip"
                  onClick={() => setArenaForm({ ...arenaForm, surface: "BWF Certified Synthetic Floor" })}
                >
                  BWF Synthetic Floor
                </button>
                <button
                  type="button"
                  className="sports-preset-chip"
                  onClick={() => setArenaForm({ ...arenaForm, surface: "FIFA Standard 2-Star Astroturf" })}
                >
                  FIFA Standard Astroturf
                </button>
                <button
                  type="button"
                  className="sports-preset-chip"
                  onClick={() => setArenaForm({ ...arenaForm, surface: "Olympic Blue Ceramic Anti-Slip" })}
                >
                  Olympic Ceramic Tiles
                </button>
                <button
                  type="button"
                  className="sports-preset-chip"
                  onClick={() => setArenaForm({ ...arenaForm, surface: "Hard Court Acrylic Cushion" })}
                >
                  Acrylic Cushion Court
                </button>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
              <div className="sports-field-group">
                <label className="sports-field-label">Number of Courts / Pitches</label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  required
                  value={arenaForm.courts}
                  onChange={(e) => setArenaForm({ ...arenaForm, courts: Number(e.target.value) || 1 })}
                  className="sports-field-input"
                />
                <span style={{ fontSize: "0.74rem", color: "#94A3B8" }}>
                  Individual courts available for concurrent slot scheduling.
                </span>
              </div>

              <div className="sports-field-group">
                <label className="sports-field-label">Max Simultaneous Players</label>
                <input
                  type="number"
                  min="1"
                  max="200"
                  required
                  value={arenaForm.capacity}
                  onChange={(e) => setArenaForm({ ...arenaForm, capacity: Number(e.target.value) || 1 })}
                  className="sports-field-input"
                />
                <span style={{ fontSize: "0.74rem", color: "#94A3B8" }}>
                  Maximum athlete capacity across all courts combined.
                </span>
              </div>
            </div>
          </div>

          {/* Section 3: Pricing Architecture */}
          <div className="sports-form-card">
            <div className="sports-form-card-title">
              <div className="sports-form-card-icon">
                <CreditCard size={18} />
              </div>
              <span>3. Dynamic Pricing Architecture</span>
            </div>
            <div className="sports-form-card-subtitle">
              Define standard hourly slot pricing and peak hour high-demand tariffs.
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
              <div className="sports-field-group">
                <label className="sports-field-label">Regular Slot Rate (₹/hr)</label>
                <div style={{ position: "relative" }}>
                  <span
                    style={{
                      position: "absolute",
                      left: 14,
                      top: "50%",
                      transform: "translateY(-50%)",
                      fontWeight: 800,
                      color: "#10B981",
                    }}
                  >
                    ₹
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    required
                    value={arenaForm.pricePerHour}
                    onChange={(e) => setArenaForm({ ...arenaForm, pricePerHour: Number(e.target.value) || 0 })}
                    className="sports-field-input"
                    style={{ paddingLeft: 30 }}
                  />
                </div>
                <span style={{ fontSize: "0.74rem", color: "#94A3B8" }}>Standard booking fee shown on the sports home page</span>
              </div>

              <div className="sports-field-group">
                <label className="sports-field-label">Peak Hour Rate (₹/hr)</label>
                <div style={{ position: "relative" }}>
                  <span
                    style={{
                      position: "absolute",
                      left: 14,
                      top: "50%",
                      transform: "translateY(-50%)",
                      fontWeight: 800,
                      color: "#059669",
                    }}
                  >
                    ₹
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    required
                    value={arenaForm.peakPricePerHour}
                    onChange={(e) => setArenaForm({ ...arenaForm, peakPricePerHour: Number(e.target.value) || 0 })}
                    className="sports-field-input"
                    style={{ paddingLeft: 30 }}
                  />
                </div>
                <span style={{ fontSize: "0.74rem", color: "#94A3B8" }}>Prime slots (evening 6:00 PM – 10:00 PM & weekends)</span>
              </div>
            </div>
          </div>

          {/* Section 4: Operating Hours & Amenities */}
          <div className="sports-form-card">
            <div className="sports-form-card-title">
              <div className="sports-form-card-icon">
                <Clock size={18} />
              </div>
              <span>4. Operating Timings & Facility Amenities</span>
            </div>
            <div className="sports-form-card-subtitle">
              Daily operational schedule, lighting specs, and athlete facility features.
            </div>

            <div className="sports-field-group">
              <label className="sports-field-label">Operating Timings</label>
              <input
                type="text"
                required
                placeholder="e.g. 05:00 AM – 11:00 PM"
                value={arenaForm.timings}
                onChange={(e) => setArenaForm({ ...arenaForm, timings: e.target.value })}
                className="sports-field-input"
              />
            </div>

            <div className="sports-field-group">
              <label className="sports-field-label">Description & Court Specifications (Shown on Arena Card)</label>
              <textarea
                rows={3}
                placeholder="e.g. BWF-certified wooden synthetic courts with anti-glare pro lighting."
                value={arenaForm.description}
                onChange={(e) => setArenaForm({ ...arenaForm, description: e.target.value })}
                className="sports-field-textarea"
              />
            </div>
          </div>

          {/* Section 5: Live Court Slot Inventory & Timings */}
          <div className="sports-form-card" style={{ border: "2px solid #10B981" }}>
            <div className="sports-form-card-title">
              <div className="sports-form-card-icon" style={{ background: "#ECFDF5", color: "#059669" }}>
                <Clock size={18} />
              </div>
              <span style={{ color: "#065F46" }}>5. Live Court Slot Inventory & Timings (Controlled from Here)</span>
            </div>
            <div className="sports-form-card-subtitle">
              Select or add the exact time slots available for booking on the Sports Home Page.
            </div>

            {/* Currently Configured Slots List */}
            <div style={{ marginTop: 8 }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#1E2024", marginBottom: 6 }}>
                Active Slots ({currentSlots.length}):
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {currentSlots.map((slot) => (
                  <div
                    key={slot}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      background: "#ECFDF5",
                      border: "1px solid #10B981",
                      color: "#065F46",
                      padding: "6px 12px",
                      borderRadius: 20,
                      fontSize: "0.82rem",
                      fontWeight: 700,
                    }}
                  >
                    <span>{slot}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(slot)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#059669",
                        cursor: "pointer",
                        padding: 0,
                        display: "flex",
                        alignItems: "center",
                      }}
                      title="Remove Slot"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Preset Slots Toggle Bar */}
            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#64748B", marginBottom: 6 }}>
                Quick Toggle Standard Slots:
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {[
                  "06:00 AM",
                  "07:00 AM",
                  "08:00 AM",
                  "09:00 AM",
                  "04:00 PM",
                  "05:00 PM",
                  "06:00 PM",
                  "06:30 PM",
                  "07:00 PM",
                  "08:00 PM",
                  "09:00 PM",
                ].map((s) => {
                  const isActive = currentSlots.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleToggleSlot(s)}
                      style={{
                        padding: "4px 10px",
                        fontSize: "0.76rem",
                        borderRadius: 6,
                        border: isActive ? "1px solid #10B981" : "1px solid #CBD5E1",
                        background: isActive ? "#059669" : "#FFFFFF",
                        color: isActive ? "#FFFFFF" : "#475569",
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      {isActive && <Check size={12} />}
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Add Custom Slot */}
            <div style={{ marginTop: 14, display: "flex", gap: 10, alignItems: "center" }}>
              <input
                type="text"
                placeholder="e.g. 10:00 PM or 05:30 AM"
                value={newSlotInput}
                onChange={(e) => setNewSlotInput(e.target.value)}
                className="sports-field-input"
                style={{ width: 220 }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCustomSlot();
                  }
                }}
              />
              <button
                type="button"
                onClick={handleAddCustomSlot}
                className="btn-sports-pill"
                style={{ padding: "8px 16px", fontSize: "0.82rem" }}
              >
                <Plus size={14} /> Add Slot
              </button>
              <button
                type="button"
                onClick={handleResetSlots}
                style={{
                  background: "none",
                  border: "none",
                  color: "#64748B",
                  fontSize: "0.8rem",
                  cursor: "pointer",
                  textDecoration: "underline",
                  marginLeft: "auto",
                }}
              >
                Reset to Defaults
              </button>
            </div>
          </div>

          {/* Form Bottom Action Bar */}
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center", paddingTop: 8 }}>
            <button
              type="submit"
              className="btn-sports-pill"
              style={{ padding: "12px 28px", fontSize: "0.92rem", borderRadius: 10 }}
            >
              <CheckCircle2 size={18} />
              {isCreate ? "Create Arena Facility" : "Save Arena Changes"}
            </button>

            <button
              type="button"
              onClick={onCancel}
              className="btn-sports-secondary"
              style={{ padding: "12px 24px" }}
            >
              Cancel & Return
            </button>

            <button
              type="button"
              onClick={resetArenaForm}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "none",
                border: "none",
                color: "#64748B",
                fontSize: "0.82rem",
                fontWeight: 600,
                cursor: "pointer",
                marginLeft: "auto",
                textDecoration: "underline",
              }}
            >
              <RotateCcw size={14} /> Reset Form
            </button>
          </div>
        </div>

        {/* Right Column: Sticky Live Preview & Telemetry Simulation */}
        <div className="sports-preview-sticky">
          <div className="sports-form-card" style={{ borderTop: "4px solid #10B981" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: "#10B981",
                    boxShadow: "0 0 8px #10B981",
                  }}
                ></span>
                <span style={{ fontSize: "0.75rem", fontWeight: 800, color: "#059669", letterSpacing: "0.8px" }}>
                  LIVE SPORTS HOME CARD PREVIEW
                </span>
              </div>
              <span
                style={{
                  fontSize: "0.68rem",
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: 12,
                  background:
                    arenaForm.status === "Active"
                      ? "#DCFCE7"
                      : arenaForm.status === "Maintenance"
                      ? "#FEF3C7"
                      : "#FEE2E2",
                  color:
                    arenaForm.status === "Active"
                      ? "#166534"
                      : arenaForm.status === "Maintenance"
                      ? "#92400E"
                      : "#991B1B",
                }}
              >
                ● {arenaForm.status || "Active"}
              </span>
            </div>

            {/* Exactly Mirrors the Sports Home Page Arena Detail Card */}
            <div
              style={{
                background: "#FFFFFF",
                border: "1px solid #ECEEF2",
                borderRadius: 18,
                overflow: "hidden",
                boxShadow: "0 4px 16px rgba(0, 0, 0, 0.05)",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Image Header with Badge and Price */}
              <div style={{ position: "relative", height: 180, overflow: "hidden", background: "#0F172A" }}>
                <img
                  src={previewImage}
                  alt={arenaForm.name || "Arena"}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
                <span
                  style={{
                    position: "absolute",
                    top: 14,
                    left: 14,
                    background: "#059669",
                    color: "#FFFFFF",
                    fontWeight: 800,
                    fontSize: "0.74rem",
                    padding: "4px 10px",
                    borderRadius: 6,
                    letterSpacing: "0.3px",
                  }}
                >
                  {arenaForm.badge || `${arenaForm.sport || "Sport"} Certified`}
                </span>
                <span
                  style={{
                    position: "absolute",
                    top: 14,
                    right: 14,
                    background: "#FFFFFF",
                    color: "#0F172A",
                    fontWeight: 900,
                    fontSize: "0.88rem",
                    padding: "4px 10px",
                    borderRadius: 6,
                    boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                  }}
                >
                  ₹{arenaForm.pricePerHour || 500}/hr
                </span>
              </div>

              {/* Card Body */}
              <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 800, color: "#0F172A" }}>
                    {arenaForm.name || "Arena Facility Name"}
                  </h3>
                  <p style={{ margin: "6px 0 0 0", fontSize: "0.82rem", color: "#64748B", lineHeight: 1.4 }}>
                    {arenaForm.description || arenaForm.surface || "Tournament-grade sports facility with pro lighting."}
                  </p>
                </div>

                {/* Slot Picker */}
                <div>
                  <span style={{ fontSize: "0.72rem", fontWeight: 800, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                    SELECT SLOT:
                  </span>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
                    {currentSlots.map((slot) => {
                      const isSelected = selectedPreviewSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setActivePreviewSlot(slot)}
                          style={{
                            padding: "6px 12px",
                            fontSize: "0.76rem",
                            fontWeight: 700,
                            borderRadius: 6,
                            border: isSelected ? "1px solid #10B981" : "1px solid #E2E8F0",
                            background: isSelected ? "#059669" : "#F8FAFC",
                            color: isSelected ? "#FFFFFF" : "#1E293B",
                            cursor: "pointer",
                            transition: "all 0.15s ease",
                          }}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Book Slot Button */}
                <button
                  type="button"
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    background: arenaForm.status === "Maintenance" ? "#F59E0B" : arenaForm.status === "Closed" ? "#EF4444" : "#059669",
                    color: "#FFFFFF",
                    fontWeight: 800,
                    fontSize: "0.88rem",
                    padding: "12px",
                    borderRadius: 8,
                    border: "none",
                    cursor: "pointer",
                    marginTop: 4,
                  }}
                >
                  {arenaForm.status === "Maintenance"
                    ? "Under Maintenance"
                    : arenaForm.status === "Closed"
                    ? "Currently Closed"
                    : `Book Slot (${selectedPreviewSlot}) →`}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
