import React, { useState } from 'react';

const FAQ_DATA = [
  {
    id: 'faq-1',
    category: 'passes',
    question: 'What is included in the PAMS PASS ELITE?',
    answer: 'PAMS PASS ELITE provides 100% all-inclusive access to all trainer-led group fitness classes (Yoga, Dance Fitness, Strength+, HRX Conditioning), all ELITE & PRO gym workout floors, Olympic-standard swimming pools, tournament badminton & basketball arenas, complimentary InBody body composition tracking, and two 1-on-1 Master Coach orientation sessions.',
  },
  {
    id: 'faq-2',
    category: 'passes',
    question: 'Can I pause my membership if I travel or fall sick?',
    answer: 'Yes! PAMS PASS ELITE includes a flexible membership pause pack (up to 60 days on 12-month passes, 30 days on 6-month passes, and 10 days on 3-month passes). You can activate and resume your pause anytime with one tap on the PAMS mobile app or dashboard with zero hidden fees.',
  },
  {
    id: 'faq-3',
    category: 'facilities',
    question: 'Can I use my pass across different centres and cities in India?',
    answer: 'Absolutely. PAMS PASS ELITE features seamless multi-city and multi-club roaming access. You can book workout slots, hit the gym floor, or use the swimming pool in any PAMS partner centre across India using your digital QR pass.',
  },
  {
    id: 'faq-4',
    category: 'classes',
    question: 'How do I book trainer-led group classes?',
    answer: 'Group classes open for reservations 4 days in advance directly through the PAMS web dashboard or mobile app. Simply select your preferred format, time slot, and trainer to instantly confirm your spot. Walk-ins are also accommodated based on real-time availability.',
  },
  {
    id: 'faq-5',
    category: 'classes',
    question: 'What is the Free Kickstart Onboarding Pack?',
    answer: 'Every new PAMS member receives two complimentary 1-on-1 personal coaching sessions with a certified Master Trainer. During these sessions, our coach will conduct an InBody scan, evaluate your posture and movement mechanics, and design a customized weekly training roadmap.',
  },
  {
    id: 'faq-6',
    category: 'passes',
    question: 'Can I transfer my membership to a friend or family member?',
    answer: 'Yes. All multi-month PAMS passes allow a one-time free membership transfer to any non-member within the eligible transfer window (up to 90 days from enrollment).',
  },
  {
    id: 'faq-7',
    category: 'facilities',
    question: 'Do I need to bring my own equipment for badminton or swimming?',
    answer: 'While members are welcome to bring their own gear, all PAMS centres provide premium tournament shuttlecocks, racquets for rent, buoyancy kickboards, and locker amenities. Proper non-marking sports shoes and synthetic swimwear are required.',
  },
  {
    id: 'faq-8',
    category: 'facilities',
    question: 'What hygiene, locker, and shower facilities are provided?',
    answer: 'All PAMS facilities feature keyless digital smart lockers, private luxury shower & steam suites, sanitized towel service, filtered electrolyte water stations, and 24/7 CCTV security.',
  },
];

const FAQSection = ({ onExplorePass }) => {
  const [openFaqId, setOpenFaqId] = useState('faq-1'); // First FAQ open by default
  const [showSupportModal, setShowSupportModal] = useState(false);

  const toggleFaq = (id) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="pams-section pams-faq-section" id="faqs" aria-label="Frequently Asked Questions">
      <div className="pams-section-container">
        {/* Sleek Premium Section Header */}
        <div className="faq-section-header">
          <div className="faq-badge-pill">
            <span className="faq-badge-dot"></span>
            <span>HELP &amp; FAQ CENTER</span>
          </div>
          <h2 className="faq-section-title">
            Frequently Asked <span className="faq-title-highlight">Questions</span>
          </h2>
          <p className="faq-section-subtitle">
            Find answers to commonly asked questions about PAMS Elite passes, class reservations, facilities, and workout perks.
          </p>
        </div>

        {/* FAQ Accordion List */}
        <div className="faq-accordion-container">
          {FAQ_DATA.map((faq, index) => {
            const isOpen = openFaqId === faq.id;
            const displayIndex = index < 9 ? `0${index + 1}` : `${index + 1}`;
            return (
              <div
                key={faq.id}
                className={`faq-accordion-item ${isOpen ? 'open' : ''}`}
              >
                <button
                  type="button"
                  className="faq-question-btn"
                  onClick={() => toggleFaq(faq.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${faq.id}`}
                >
                  <div className="faq-question-left">
                    <span className="faq-question-index">{displayIndex}</span>
                    <span className="faq-question-text">{faq.question}</span>
                  </div>
                  <div className="faq-toggle-icon-wrap" aria-hidden="true">
                    <svg
                      className="faq-chevron-icon"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </div>
                </button>

                <div
                  id={`faq-answer-${faq.id}`}
                  className="faq-answer-collapse"
                  style={{
                    maxHeight: isOpen ? '320px' : '0px',
                    opacity: isOpen ? 1 : 0,
                  }}
                >
                  <div className="faq-answer-inner">
                    <div className="faq-answer-bar"></div>
                    <p>{faq.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Support Assistance Banner */}
        <div className="faq-support-help-card">
          <div className="help-card-content">
            <div className="help-icon-bubble">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
            </div>
            <div className="help-text-block">
              <h4 className="help-card-title">Still have questions?</h4>
              <p className="help-card-desc">Our dedicated concierge and member support team is available 24/7 to assist you.</p>
            </div>
          </div>
          <div className="help-card-actions">
            {onExplorePass && (
              <button
                type="button"
                className="btn-faq-explore"
                onClick={onExplorePass}
              >
                View Pass Plans
              </button>
            )}
            <button
              type="button"
              className="btn-faq-support"
              onClick={() => setShowSupportModal(true)}
            >
              Contact Support
            </button>
          </div>
        </div>
      </div>

      {/* Contact Support Dialog Box */}
      {showSupportModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(2, 6, 23, 0.78)',
            backdropFilter: 'blur(6px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
          onClick={() => setShowSupportModal(false)}
        >
          <div
            style={{
              background: '#0F172A',
              border: '1px solid rgba(245, 158, 11, 0.35)',
              borderRadius: 18,
              maxWidth: 460,
              width: '100%',
              padding: '26px 28px',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.55)',
              color: '#F8FAFC',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 12,
                    background: 'rgba(245, 158, 11, 0.15)',
                    border: '1px solid rgba(245, 158, 11, 0.3)',
                    color: '#F59E0B',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.1rem',
                  }}
                >
                  <i className="fa-solid fa-headset"></i>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#FFFFFF' }}>
                    Contact Member Support
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.78rem', color: '#94A3B8', marginTop: 2 }}>
                    24/7 PAMS Concierge & Front Desk Assistance
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSupportModal(false)}
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: 'none',
                  color: '#CBD5E1',
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontSize: '1rem',
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
              <a
                href="tel:+919876543210"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: '#1E293B',
                  border: '1px solid #334155',
                  textDecoration: 'none',
                  color: '#F8FAFC',
                }}
              >
                <i className="fa-solid fa-phone" style={{ color: '#10B981', fontSize: '1rem' }}></i>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>
                    24/7 Helpline Phone
                  </div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#FFFFFF' }}>+91 98765 43210</div>
                </div>
              </a>

              <a
                href="mailto:support@pamsfitness.com"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: '#1E293B',
                  border: '1px solid #334155',
                  textDecoration: 'none',
                  color: '#F8FAFC',
                }}
              >
                <i className="fa-solid fa-envelope" style={{ color: '#F59E0B', fontSize: '1rem' }}></i>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>
                    Support Email
                  </div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#FFFFFF' }}>support@pamsfitness.com</div>
                </div>
              </a>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: '#1E293B',
                  border: '1px solid #334155',
                }}
              >
                <i className="fa-solid fa-clock" style={{ color: '#38BDF8', fontSize: '1rem' }}></i>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>
                    Arena & Front Desk Hours
                  </div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#E2E8F0' }}>
                    Mon – Sun: 05:30 AM – 11:00 PM
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: '#1E293B',
                  border: '1px solid #334155',
                }}
              >
                <i className="fa-solid fa-location-dot" style={{ color: '#F43F5E', fontSize: '1rem' }}></i>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase' }}>
                    Club Location
                  </div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#E2E8F0' }}>
                    PAMS Fitness & Sports Arena, Main Complex
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSupportModal(false)}
              style={{
                width: '100%',
                padding: '11px 16px',
                borderRadius: 10,
                border: 'none',
                background: '#F59E0B',
                color: '#0F172A',
                fontWeight: 800,
                fontSize: '0.90rem',
                cursor: 'pointer',
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default FAQSection;
