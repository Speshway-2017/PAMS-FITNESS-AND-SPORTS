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

const CATEGORIES = [
  { id: 'all', label: 'All Questions' },
  { id: 'passes', label: 'Passes & Membership' },
  { id: 'classes', label: 'Classes & Training' },
  { id: 'facilities', label: 'Facilities & Access' },
];

const FAQSection = ({ onExplorePass }) => {
  const [openFaqId, setOpenFaqId] = useState('faq-1'); // First FAQ open by default
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const toggleFaq = (id) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  const filteredFaqs = FAQ_DATA.filter((faq) => {
    const matchesCat = activeCategory === 'all' || faq.category === activeCategory;
    const matchesSearch =
      searchQuery.trim() === '' ||
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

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

          {/* Search Bar & Category Filter Pills */}
          <div className="faq-toolbar-container">
            <div className="faq-search-wrapper">
              <svg
                className="faq-search-icon"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                className="faq-search-input"
                placeholder="Search questions (e.g. pause pass, swimming pool, coach)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search FAQs"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="faq-search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="faq-category-pills">
              {CATEGORIES.map((cat) => {
                const count =
                  cat.id === 'all'
                    ? FAQ_DATA.length
                    : FAQ_DATA.filter((item) => item.category === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className={`faq-cat-pill ${activeCategory === cat.id ? 'active' : ''}`}
                    onClick={() => setActiveCategory(cat.id)}
                  >
                    <span>{cat.label}</span>
                    <span className="faq-cat-count">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* FAQ Accordion List */}
        <div className="faq-accordion-container">
          {filteredFaqs.length === 0 ? (
            <div className="faq-no-results">
              <div className="faq-no-results-icon">🔍</div>
              <h4 className="faq-no-results-title">No matching questions found</h4>
              <p className="faq-no-results-desc">
                Try searching with different keywords or switch category filter to view all questions.
              </p>
              <button
                type="button"
                className="btn-faq-reset"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filteredFaqs.map((faq, index) => {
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
            })
          )}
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
            <a
              href="mailto:support@pamsfitness.com"
              className="btn-faq-support"
            >
              Contact Support
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
