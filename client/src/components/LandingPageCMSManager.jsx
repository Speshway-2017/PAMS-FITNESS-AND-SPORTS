import React, { useState, useEffect } from 'react';
import {
  getStoredLandingContent,
  saveStoredLandingContent,
  resetStoredLandingContent,
  DEFAULT_LANDING_CONTENT,
} from '../utils/landingContent';
import './LandingPageCMSManager.css';

export default function LandingPageCMSManager({ token, onPreviewSite, showToast }) {
  const [content, setContent] = useState(getStoredLandingContent);
  const [activeSubTab, setActiveSubTab] = useState('hero'); // 'hero' | 'announcement' | 'sports' | 'gym' | 'memberships' | 'contact'
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  const [activeMembershipTab, setActiveMembershipTab] = useState('gym'); // 'gym' | 'sports'
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sync from backend if available
  useEffect(() => {
    const fetchRemoteContent = async () => {
      try {
        const res = await fetch('/api/admin/landing-content');
        if (res.ok) {
          const json = await res.json();
          if (json.success && json.data) {
            // merge with defaults
            const merged = { ...DEFAULT_LANDING_CONTENT, ...json.data };
            setContent(merged);
            saveStoredLandingContent(merged);
          }
        }
      } catch (e) {
        // Fallback gracefully to local storage
      }
    };
    fetchRemoteContent();
  }, []);

  const handlePublishChanges = async () => {
    setIsSaving(true);
    try {
      // 1. Save to local storage and trigger live event across app
      saveStoredLandingContent(content);

      // 2. Persist to MongoDB backend if token exists
      if (token) {
        await fetch('/api/admin/landing-content', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(content),
        });
      }

      setIsSaving(false);
      setSaveSuccess(true);
      if (showToast) showToast('All landing page updates published live successfully!');
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setIsSaving(false);
      if (showToast) showToast('Saved locally. Backend sync warning: ' + err.message, 'error');
    }
  };

  const handleResetDefaults = () => {
    if (window.confirm('Are you sure you want to reset all landing page content back to defaults?')) {
      const def = resetStoredLandingContent();
      setContent(def);
      if (showToast) showToast('Reset all landing page content to factory defaults.');
    }
  };

  // Helper mutation functions
  const updateAnnouncement = (field, value) => {
    setContent((prev) => ({
      ...prev,
      announcement: {
        ...prev.announcement,
        [field]: value,
      },
    }));
  };

  const updateHeroSlide = (slideIdx, field, value) => {
    setContent((prev) => {
      const newSlides = [...prev.hero.slides];
      newSlides[slideIdx] = {
        ...newSlides[slideIdx],
        [field]: value,
      };
      return {
        ...prev,
        hero: {
          ...prev.hero,
          slides: newSlides,
        },
      };
    });
  };

  const updateSportsMeta = (field, value) => {
    setContent((prev) => ({
      ...prev,
      sports: {
        ...prev.sports,
        [field]: value,
      },
    }));
  };

  const updateSportItem = (sportIdx, field, value) => {
    setContent((prev) => {
      const items = [...prev.sports.items];
      items[sportIdx] = {
        ...items[sportIdx],
        [field]: value,
      };
      return {
        ...prev,
        sports: {
          ...prev.sports,
          items,
        },
      };
    });
  };

  const handleAddSport = () => {
    const newSport = {
      id: `sport-${Date.now()}`,
      name: 'New Sport Arena',
      type: 'Indoor',
      pricePerHour: 750,
      courtsCount: 2,
      description: 'Championship grade court facility with professional illumination',
    };
    setContent((prev) => ({
      ...prev,
      sports: {
        ...prev.sports,
        items: [...prev.sports.items, newSport],
      },
    }));
  };

  const handleDeleteSport = (sportIdx) => {
    setContent((prev) => {
      const items = prev.sports.items.filter((_, idx) => idx !== sportIdx);
      return {
        ...prev,
        sports: {
          ...prev.sports,
          items,
        },
      };
    });
  };

  const updateGymMeta = (field, value) => {
    setContent((prev) => ({
      ...prev,
      gym: {
        ...prev.gym,
        [field]: value,
      },
    }));
  };

  const updateGymStat = (statIdx, field, value) => {
    setContent((prev) => {
      const stats = [...prev.gym.stats];
      stats[statIdx] = {
        ...stats[statIdx],
        [field]: value,
      };
      return {
        ...prev,
        gym: {
          ...prev.gym,
          stats,
        },
      };
    });
  };

  const updateGymFeature = (featIdx, field, value) => {
    setContent((prev) => {
      const features = [...prev.gym.features];
      features[featIdx] = {
        ...features[featIdx],
        [field]: value,
      };
      return {
        ...prev,
        gym: {
          ...prev.gym,
          features,
        },
      };
    });
  };

  const updateMembershipPlan = (category, planIdx, field, value) => {
    setContent((prev) => {
      const catPlans = [...prev.memberships[category]];
      catPlans[planIdx] = {
        ...catPlans[planIdx],
        [field]: value,
      };
      return {
        ...prev,
        memberships: {
          ...prev.memberships,
          [category]: catPlans,
        },
      };
    });
  };

  const updatePlanFeatures = (category, planIdx, featuresString) => {
    const featuresList = featuresString
      .split('\n')
      .map((f) => f.trim())
      .filter(Boolean);
    setContent((prev) => {
      const catPlans = [...prev.memberships[category]];
      catPlans[planIdx] = {
        ...catPlans[planIdx],
        features: featuresList,
      };
      return {
        ...prev,
        memberships: {
          ...prev.memberships,
          [category]: catPlans,
        },
      };
    });
  };

  const updateContact = (field, value) => {
    setContent((prev) => ({
      ...prev,
      contact: {
        ...prev.contact,
        [field]: value,
      },
    }));
  };

  return (
    <div className="cms-studio-wrapper">
      {/* CMS HEADER & ACTION BAR */}
      <div className="cms-top-action-bar">
        <div className="cms-header-text">
          <div className="cms-badge-tag">⚡ LIVE CONTENT STUDIO</div>
          <h2 className="cms-heading">Landing Page Content Manager</h2>
          <p className="cms-subheading">
            Customize headlines, slides, sports pricing, membership packages, and contact information. All updates reflect instantly on the public website.
          </p>
        </div>

        <div className="cms-actions-group">
          <button type="button" className="btn-cms-reset" onClick={handleResetDefaults}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
              <path d="M3 3v5h5"></path>
            </svg>
            Reset Defaults
          </button>

          {onPreviewSite && (
            <button type="button" className="btn-cms-preview" onClick={onPreviewSite}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
              View Live Website
            </button>
          )}

          <button
            type="button"
            className={`btn-cms-publish ${isSaving ? 'loading' : ''} ${saveSuccess ? 'success' : ''}`}
            onClick={handlePublishChanges}
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <span className="cms-spinner" /> Publishing...
              </>
            ) : saveSuccess ? (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                Published Live!
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                  <polyline points="17 21 17 13 7 13 7 21"></polyline>
                  <polyline points="7 3 7 8 15 8"></polyline>
                </svg>
                Publish Live Changes
              </>
            )}
          </button>
        </div>
      </div>

      {/* SUB-SECTION SELECTOR TABS */}
      <div className="cms-tabs-pill-row">
        <button
          className={`cms-tab-btn ${activeSubTab === 'hero' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('hero')}
        >
          <span>🌟</span> Hero Carousel & Banner
        </button>
        <button
          className={`cms-tab-btn ${activeSubTab === 'announcement' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('announcement')}
        >
          <span>📢</span> Top Announcement Notice
        </button>
        <button
          className={`cms-tab-btn ${activeSubTab === 'sports' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('sports')}
        >
          <span>⚽</span> Sports Showcase & Courts
        </button>
        <button
          className={`cms-tab-btn ${activeSubTab === 'gym' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('gym')}
        >
          <span>🏋️</span> Gym, Fitness & Stats
        </button>
        <button
          className={`cms-tab-btn ${activeSubTab === 'memberships' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('memberships')}
        >
          <span>💳</span> Membership Plans & Rates
        </button>
        <button
          className={`cms-tab-btn ${activeSubTab === 'contact' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('contact')}
        >
          <span>📞</span> Contact, Location & Footer
        </button>
      </div>

      {/* SUB-TAB 1: HERO CAROUSEL */}
      {activeSubTab === 'hero' && (
        <div className="cms-card-section">
          <div className="cms-section-header">
            <div>
              <h3>Hero Showcase Slides & Headlines</h3>
              <p>Configure the 3 rotating hero banners that greet visitors when they enter the website.</p>
            </div>

            {/* Slide Selector Buttons */}
            <div className="cms-slide-buttons">
              {content.hero.slides.map((slide, idx) => (
                <button
                  key={slide.id || idx}
                  className={`cms-slide-select-btn ${activeHeroSlide === idx ? 'active' : ''}`}
                  onClick={() => setActiveHeroSlide(idx)}
                >
                  Slide #{idx + 1} {idx === 0 ? '(Fitness)' : idx === 1 ? '(Cricket/Arena)' : '(Swimming)'}
                </button>
              ))}
            </div>
          </div>

          {/* Current Slide Form */}
          {content.hero.slides[activeHeroSlide] && (
            <div className="cms-form-grid">
              <div className="cms-form-group">
                <label>Top Category Breadcrumb (e.g. FITNESS / SPORTS / WELLNESS)</label>
                <input
                  type="text"
                  value={content.hero.slides[activeHeroSlide].categoryTracker || ''}
                  onChange={(e) => updateHeroSlide(activeHeroSlide, 'categoryTracker', e.target.value)}
                  placeholder="FITNESS / SPORTS / WELLNESS"
                />
              </div>

              <div className="cms-form-group">
                <label>Floating Accent Badge (e.g. Strength & Performance)</label>
                <input
                  type="text"
                  value={content.hero.slides[activeHeroSlide].badge || ''}
                  onChange={(e) => updateHeroSlide(activeHeroSlide, 'badge', e.target.value)}
                  placeholder="Strength & Performance"
                />
              </div>

              <div className="cms-form-group">
                <label>Top Line Headline (White Text)</label>
                <input
                  type="text"
                  value={content.hero.slides[activeHeroSlide].headlineTop || ''}
                  onChange={(e) => updateHeroSlide(activeHeroSlide, 'headlineTop', e.target.value)}
                  placeholder="TRAIN HARD."
                />
              </div>

              <div className="cms-form-group">
                <label>Highlighted Accent Phrase (Red Gradient Text)</label>
                <input
                  type="text"
                  value={content.hero.slides[activeHeroSlide].headlineHighlight || ''}
                  onChange={(e) => updateHeroSlide(activeHeroSlide, 'headlineHighlight', e.target.value)}
                  placeholder="PLAY HARDER."
                />
              </div>

              <div className="cms-form-group full-width">
                <label>Hero Subtext Description</label>
                <textarea
                  rows="3"
                  value={content.hero.slides[activeHeroSlide].subtext || ''}
                  onChange={(e) => updateHeroSlide(activeHeroSlide, 'subtext', e.target.value)}
                  placeholder="Get access to world-class gyms, expert trainers, and multiple sports..."
                />
              </div>

              <div className="cms-form-group">
                <label>Primary CTA Button Label</label>
                <input
                  type="text"
                  value={content.hero.slides[activeHeroSlide].ctaPrimary || 'Join Now'}
                  onChange={(e) => updateHeroSlide(activeHeroSlide, 'ctaPrimary', e.target.value)}
                  placeholder="Join Now"
                />
              </div>

              <div className="cms-form-group">
                <label>Secondary CTA Button Label</label>
                <input
                  type="text"
                  value={content.hero.slides[activeHeroSlide].ctaSecondary || 'Explore Sports'}
                  onChange={(e) => updateHeroSlide(activeHeroSlide, 'ctaSecondary', e.target.value)}
                  placeholder="Explore Sports"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: ANNOUNCEMENT BAR */}
      {activeSubTab === 'announcement' && (
        <div className="cms-card-section">
          <div className="cms-section-header">
            <div>
              <h3>Public Top Notice & Announcement Bar</h3>
              <p>Show a prominent banner at the very top of the homepage for tournaments, offers, or arena advisories.</p>
            </div>
            <label className="cms-toggle-switch">
              <input
                type="checkbox"
                checked={content.announcement?.enabled ?? true}
                onChange={(e) => updateAnnouncement('enabled', e.target.checked)}
              />
              <span className="cms-toggle-slider"></span>
              <span className="cms-toggle-label">
                {content.announcement?.enabled ? 'Banner Active' : 'Banner Hidden'}
              </span>
            </label>
          </div>

          <div className="cms-form-grid">
            <div className="cms-form-group">
              <label>Banner Badge Text</label>
              <input
                type="text"
                value={content.announcement?.badge || 'Special Event'}
                onChange={(e) => updateAnnouncement('badge', e.target.value)}
                placeholder="Special Event / Limited Offer"
              />
            </div>

            <div className="cms-form-group">
              <label>Anchor Destination Link (e.g. #sports, #membership)</label>
              <input
                type="text"
                value={content.announcement?.link || '#sports'}
                onChange={(e) => updateAnnouncement('link', e.target.value)}
                placeholder="#sports"
              />
            </div>

            <div className="cms-form-group full-width">
              <label>Announcement Headline Message</label>
              <input
                type="text"
                value={content.announcement?.text || ''}
                onChange={(e) => updateAnnouncement('text', e.target.value)}
                placeholder="🔥 PAMS Arena Championships 2026: Open Registration is Now Live across all sports categories!"
              />
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: SPORTS SHOWCASE & COURTS */}
      {activeSubTab === 'sports' && (
        <div className="cms-card-section">
          <div className="cms-section-header">
            <div>
              <h3>Sports Arena & Court Booking Showcase</h3>
              <p>Configure sport names, court counts, hourly booking rates, and court descriptions.</p>
            </div>
            <button type="button" className="btn-cms-add" onClick={handleAddSport}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Add New Sport
            </button>
          </div>

          <div className="cms-form-grid" style={{ marginBottom: 24 }}>
            <div className="cms-form-group">
              <label>Section Title</label>
              <input
                type="text"
                value={content.sports?.sectionTitle || 'SPORTS'}
                onChange={(e) => updateSportsMeta('sectionTitle', e.target.value)}
                placeholder="SPORTS"
              />
            </div>
            <div className="cms-form-group">
              <label>Section Subtitle / Tagline</label>
              <input
                type="text"
                value={content.sports?.sectionSubtitle || 'Play. Compete. Grow.'}
                onChange={(e) => updateSportsMeta('sectionSubtitle', e.target.value)}
                placeholder="Play. Compete. Grow."
              />
            </div>
          </div>

          <div className="cms-items-list-grid">
            {content.sports?.items?.map((sport, idx) => (
              <div key={sport.id || idx} className="cms-item-card">
                <div className="cms-item-card-header">
                  <div className="cms-item-num">#{idx + 1}</div>
                  <input
                    type="text"
                    className="cms-item-title-input"
                    value={sport.name}
                    onChange={(e) => updateSportItem(idx, 'name', e.target.value)}
                    placeholder="Sport Name"
                  />
                  <select
                    className="cms-item-select"
                    value={sport.type}
                    onChange={(e) => updateSportItem(idx, 'type', e.target.value)}
                  >
                    <option value="Indoor">Indoor</option>
                    <option value="Outdoor">Outdoor</option>
                  </select>
                  <button
                    type="button"
                    className="btn-cms-delete"
                    onClick={() => handleDeleteSport(idx)}
                    title="Delete Sport"
                  >
                    ✕
                  </button>
                </div>

                <div className="cms-item-fields">
                  <div className="cms-field-row">
                    <div>
                      <label>Court/Turf Count</label>
                      <input
                        type="number"
                        value={sport.courtsCount || 1}
                        onChange={(e) => updateSportItem(idx, 'courtsCount', parseInt(e.target.value, 10) || 1)}
                      />
                    </div>
                    <div>
                      <label>Rate / Hour (₹)</label>
                      <input
                        type="number"
                        value={sport.pricePerHour || 500}
                        onChange={(e) => updateSportItem(idx, 'pricePerHour', parseInt(e.target.value, 10) || 500)}
                      />
                    </div>
                  </div>

                  <div>
                    <label>Court Specifications / Description</label>
                    <input
                      type="text"
                      value={sport.description || ''}
                      onChange={(e) => updateSportItem(idx, 'description', e.target.value)}
                      placeholder="e.g. FIFA standard synthetic turf..."
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: GYM, FITNESS & STATS */}
      {activeSubTab === 'gym' && (
        <div className="cms-card-section">
          <div className="cms-section-header">
            <div>
              <h3>Gym, Fitness Facilities & Live Metrics</h3>
              <p>Update gym floor highlights, equipment metrics, and specialty training zones.</p>
            </div>
          </div>

          <div className="cms-form-grid" style={{ marginBottom: 24 }}>
            <div className="cms-form-group">
              <label>Section Title</label>
              <input
                type="text"
                value={content.gym?.sectionTitle || 'GYM & FITNESS'}
                onChange={(e) => updateGymMeta('sectionTitle', e.target.value)}
              />
            </div>
            <div className="cms-form-group">
              <label>Section Subtitle</label>
              <input
                type="text"
                value={content.gym?.sectionSubtitle || 'Engineered For Peak Physical Performance'}
                onChange={(e) => updateGymMeta('sectionSubtitle', e.target.value)}
              />
            </div>
            <div className="cms-form-group full-width">
              <label>Facility Tagline Badge</label>
              <input
                type="text"
                value={content.gym?.tagline || 'STATE-OF-THE-ART EQUIPMENT & BIO-TRACKING'}
                onChange={(e) => updateGymMeta('tagline', e.target.value)}
              />
            </div>
          </div>

          <h4 className="cms-subsection-title">Live Facility Metrics & Badges</h4>
          <div className="cms-stats-edit-grid">
            {content.gym?.stats?.map((stat, idx) => (
              <div key={idx} className="cms-stat-edit-box">
                <label>Metric #{idx + 1} Label</label>
                <input
                  type="text"
                  value={stat.label}
                  onChange={(e) => updateGymStat(idx, 'label', e.target.value)}
                />
                <label style={{ marginTop: 8 }}>Displayed Metric Value</label>
                <input
                  type="text"
                  value={stat.value}
                  onChange={(e) => updateGymStat(idx, 'value', e.target.value)}
                />
              </div>
            ))}
          </div>

          <h4 className="cms-subsection-title" style={{ marginTop: 24 }}>Specialized Training Zones</h4>
          <div className="cms-items-list-grid">
            {content.gym?.features?.map((feat, idx) => (
              <div key={idx} className="cms-item-card">
                <label>Zone Title</label>
                <input
                  type="text"
                  value={feat.title}
                  onChange={(e) => updateGymFeature(idx, 'title', e.target.value)}
                  style={{ marginBottom: 8 }}
                />
                <label>Description & Features</label>
                <textarea
                  rows="2"
                  value={feat.desc}
                  onChange={(e) => updateGymFeature(idx, 'desc', e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 5: MEMBERSHIP PLANS & RATES */}
      {activeSubTab === 'memberships' && (
        <div className="cms-card-section">
          <div className="cms-section-header">
            <div>
              <h3>Membership Tiers, Pricing & Inclusions</h3>
              <p>Set membership pricing for Monthly, Quarterly, and Yearly cycles, feature bullet lists, and popular tags.</p>
            </div>

            <div className="cms-slide-buttons">
              <button
                className={`cms-slide-select-btn ${activeMembershipTab === 'gym' ? 'active' : ''}`}
                onClick={() => setActiveMembershipTab('gym')}
              >
                🏋️ Gym & Fitness Plans
              </button>
              <button
                className={`cms-slide-select-btn ${activeMembershipTab === 'sports' ? 'active' : ''}`}
                onClick={() => setActiveMembershipTab('sports')}
              >
                🏸 Sports Arena Passes
              </button>
            </div>
          </div>

          <div className="cms-pricing-grid">
            {content.memberships?.[activeMembershipTab]?.map((plan, idx) => (
              <div key={plan.id || idx} className={`cms-plan-card ${plan.popular ? 'popular' : ''}`}>
                <div className="cms-plan-header">
                  <div className="cms-plan-title-row">
                    <input
                      type="text"
                      className="cms-plan-name-input"
                      value={plan.name}
                      onChange={(e) => updateMembershipPlan(activeMembershipTab, idx, 'name', e.target.value)}
                      placeholder="Plan Name"
                    />
                    <label className="cms-popular-toggle" title="Toggle Most Popular badge">
                      <input
                        type="checkbox"
                        checked={plan.popular || false}
                        onChange={(e) => updateMembershipPlan(activeMembershipTab, idx, 'popular', e.target.checked)}
                      />
                      ★ Popular
                    </label>
                  </div>
                  <input
                    type="text"
                    className="cms-plan-subtitle-input"
                    value={plan.subtitle || ''}
                    onChange={(e) => updateMembershipPlan(activeMembershipTab, idx, 'subtitle', e.target.value)}
                    placeholder="Subtitle (e.g. For regulars)"
                  />
                </div>

                <div className="cms-plan-prices">
                  <div className="cms-price-input-row">
                    <span>Monthly (₹):</span>
                    <input
                      type="text"
                      value={plan.monthlyPrice || ''}
                      onChange={(e) => updateMembershipPlan(activeMembershipTab, idx, 'monthlyPrice', e.target.value)}
                      placeholder="1,499"
                    />
                  </div>
                  <div className="cms-price-input-row">
                    <span>Quarterly (₹):</span>
                    <input
                      type="text"
                      value={plan.quarterlyPrice || ''}
                      onChange={(e) => updateMembershipPlan(activeMembershipTab, idx, 'quarterlyPrice', e.target.value)}
                      placeholder="3,999"
                    />
                  </div>
                  <div className="cms-price-input-row">
                    <span>Yearly (₹):</span>
                    <input
                      type="text"
                      value={plan.yearlyPrice || ''}
                      onChange={(e) => updateMembershipPlan(activeMembershipTab, idx, 'yearlyPrice', e.target.value)}
                      placeholder="13,999"
                    />
                  </div>
                </div>

                <div className="cms-plan-features-box">
                  <label>Features & Inclusions (1 per line):</label>
                  <textarea
                    rows="4"
                    value={(plan.features || []).join('\n')}
                    onChange={(e) => updatePlanFeatures(activeMembershipTab, idx, e.target.value)}
                    placeholder="Gym Access&#10;Group Classes&#10;Locker Facility"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 6: CONTACT, LOCATION & FOOTER */}
      {activeSubTab === 'contact' && (
        <div className="cms-card-section">
          <div className="cms-section-header">
            <div>
              <h3>Arena Contact Numbers, Address & Social Profiles</h3>
              <p>Configure customer support hotlines, arena location address, operating hours, and social media links.</p>
            </div>
          </div>

          <div className="cms-form-grid">
            <div className="cms-form-group">
              <label>Primary Phone / WhatsApp Hotline</label>
              <input
                type="text"
                value={content.contact?.phone || ''}
                onChange={(e) => updateContact('phone', e.target.value)}
                placeholder="+91 98765 43210"
              />
            </div>

            <div className="cms-form-group">
              <label>Alternate Booking Hotline</label>
              <input
                type="text"
                value={content.contact?.altPhone || ''}
                onChange={(e) => updateContact('altPhone', e.target.value)}
                placeholder="+91 87654 32109"
              />
            </div>

            <div className="cms-form-group">
              <label>General Inquiries Email</label>
              <input
                type="email"
                value={content.contact?.email || ''}
                onChange={(e) => updateContact('email', e.target.value)}
                placeholder="contact@pamsfitness.com"
              />
            </div>

            <div className="cms-form-group">
              <label>Member Support & Billing Email</label>
              <input
                type="email"
                value={content.contact?.supportEmail || ''}
                onChange={(e) => updateContact('supportEmail', e.target.value)}
                placeholder="support@pamsfitness.com"
              />
            </div>

            <div className="cms-form-group full-width">
              <label>Arena Physical Address</label>
              <input
                type="text"
                value={content.contact?.address || ''}
                onChange={(e) => updateContact('address', e.target.value)}
                placeholder="Plot 42, Silicon Valley Sports Arena, Hitech City Main Road, Hyderabad, Telangana 500081"
              />
            </div>

            <div className="cms-form-group full-width">
              <label>Facility Operating Timings</label>
              <input
                type="text"
                value={content.contact?.workingHours || ''}
                onChange={(e) => updateContact('workingHours', e.target.value)}
                placeholder="Monday – Sunday: 5:00 AM – 11:00 PM"
              />
            </div>

            <div className="cms-form-group">
              <label>Instagram Handle URL</label>
              <input
                type="text"
                value={content.contact?.instagram || ''}
                onChange={(e) => updateContact('instagram', e.target.value)}
                placeholder="https://instagram.com/pams_fitness"
              />
            </div>

            <div className="cms-form-group">
              <label>Facebook Page URL</label>
              <input
                type="text"
                value={content.contact?.facebook || ''}
                onChange={(e) => updateContact('facebook', e.target.value)}
                placeholder="https://facebook.com/pamsfitness"
              />
            </div>

            <div className="cms-form-group">
              <label>X / Twitter URL</label>
              <input
                type="text"
                value={content.contact?.twitter || ''}
                onChange={(e) => updateContact('twitter', e.target.value)}
                placeholder="https://x.com/pamsfitness"
              />
            </div>

            <div className="cms-form-group">
              <label>YouTube Channel URL</label>
              <input
                type="text"
                value={content.contact?.youtube || ''}
                onChange={(e) => updateContact('youtube', e.target.value)}
                placeholder="https://youtube.com/@pamsfitness"
              />
            </div>

            <div className="cms-form-group full-width">
              <label>Footer Copyright Statement</label>
              <input
                type="text"
                value={content.contact?.copyrightText || ''}
                onChange={(e) => updateContact('copyrightText', e.target.value)}
                placeholder="© 2026 PAMS Fitness & Sports Arena. All Rights Reserved."
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
