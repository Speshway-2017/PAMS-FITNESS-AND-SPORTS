import React, { useState, useEffect } from 'react';
import { fetchAdminServices } from '../services/api';
import { ServiceIcon } from '../pages/SuperAdminDashboard';
import './PamsServicesSection.css';

const DEFAULT_LANDING_SERVICES = [
  {
    _id: 'srv_zumba',
    name: 'Zumba Fitness Studio',
    category: 'fitness',
    icon: 'zumba',
    tagline: 'High-Energy Latin Dance, Cardio Burnout & Rhythmic Toning',
    description: 'Dynamic coach-led Latin dance fitness classes, aerobic core conditioning, and calorie-burning dance routines.',
    timings: '07:00 AM – 09:00 PM',
    capacity: 35,
    dayPassPrice: 349,
    monthlyPrice: 2199,
    status: 'active',
  },
  {
    _id: 'srv_cardio',
    name: 'Cardio & HIIT Arena',
    category: 'fitness',
    icon: 'cardio',
    tagline: 'Assault Runners, Concept2 Ergometers & Metabolic Circuits',
    description: 'High-intensity interval training floor with curved treadmills, air bikes, and live heart-rate zone telemetry.',
    timings: '06:00 AM – 10:00 PM',
    capacity: 40,
    dayPassPrice: 249,
    monthlyPrice: 1999,
    status: 'active',
  },
  {
    _id: 'srv_crossfit',
    name: 'CrossFit & Functional Rig',
    category: 'fitness',
    icon: 'crossfit',
    tagline: 'Olympic Lifting, Kettlebell Complexes & Calisthenics WODs',
    description: 'Pro gymnastics rings, rig cages, bumper plates, sled pushes, and daily strength-endurance conditioning.',
    timings: '06:00 AM – 09:30 PM',
    capacity: 30,
    dayPassPrice: 399,
    monthlyPrice: 2999,
    status: 'active',
  },
  {
    _id: 'srv_yoga',
    name: 'Yoga & Mindful Sanctuary',
    category: 'fitness',
    icon: 'yoga',
    tagline: 'Vinyasa Flow, Restorative Yin & Breathwork Pranayama',
    description: 'Serene bamboo floor studio for mobility restoration, spinal alignment, posture recovery, and deep guided meditation.',
    timings: '06:00 AM – 08:30 PM',
    capacity: 30,
    dayPassPrice: 299,
    monthlyPrice: 2299,
    status: 'active',
  },
  {
    _id: 'srv_badminton',
    name: 'Shuttle Badminton Arena',
    category: 'sports',
    icon: 'badminton',
    tagline: '6-Court BWF Synthetic Arena & Professional Coaching',
    description: 'Tournament-grade wooden synthetic courts, anti-glare overhead LED lighting, and private coaching nets.',
    timings: '05:30 AM – 11:00 PM',
    capacity: 48,
    dayPassPrice: 499,
    monthlyPrice: 3499,
    status: 'active',
  },
  {
    _id: 'srv_cricket',
    name: 'Cricket Box & Turf Arena',
    category: 'sports',
    icon: 'cricket',
    tagline: 'Floodlit AstroTurf Pitch with Automated Bowling Machines',
    description: 'Professional batting nets with programmable ball speed machines and night tournament floodlight setups.',
    timings: '06:00 AM – 11:30 PM',
    capacity: 30,
    dayPassPrice: 599,
    monthlyPrice: 3999,
    status: 'active',
  },
  {
    _id: 'srv_football',
    name: 'Football Turf & Futsal Cage',
    category: 'sports',
    icon: 'football',
    tagline: 'FIFA-Standard Shock-Pad AstroTurf for 5v5 & 7v7 Matches',
    description: 'Non-abrasive infill artificial turf engineered for rapid agility, footwork drills, and friendly leagues.',
    timings: '05:00 AM – 11:30 PM',
    capacity: 40,
    dayPassPrice: 699,
    monthlyPrice: 4499,
    status: 'active',
  },
  {
    _id: 'srv_swimming',
    name: 'Olympic Swimming Complex',
    category: 'sports',
    icon: 'swimming',
    tagline: 'Temperature-Controlled 50m 8-Lane Aquatic Center',
    description: 'Ozone-purified heated Olympic pool with certified aquatic lifeguards and stroke technique coaching.',
    timings: '06:00 AM – 09:30 PM',
    capacity: 50,
    dayPassPrice: 449,
    monthlyPrice: 3299,
    status: 'active',
  },
];

export default function PamsServicesSection({
  onBookService,
  onExplorePricing,
  onOpenArenaDetail,
}) {
  const [servicesList, setServicesList] = useState(DEFAULT_LANDING_SERVICES);
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'fitness' | 'sports'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadServices = async () => {
      try {
        const token = sessionStorage.getItem('pams_auth_token') || sessionStorage.getItem('titan_token');
        let liveData = [];
        try {
          const res = await fetchAdminServices(token);
          if (res?.data && Array.isArray(res.data) && res.data.length > 0) {
            liveData = res.data;
          }
        } catch (e) {}

        // Check sports configured by admin
        let adminSports = [];
        try {
          const spCatalog = JSON.parse(localStorage.getItem('pams_admin_sports_catalog') || '[]');
          const spArenas = JSON.parse(localStorage.getItem('pams_sports_arenas_data') || '[]');
          const spServices = JSON.parse(localStorage.getItem('pams_sports_services') || '[]');
          adminSports = [...spCatalog, ...spArenas, ...spServices];
        } catch (e) {}

        // Check fitness services
        let fitnessList = [];
        try {
          fitnessList = JSON.parse(localStorage.getItem('pams_fitness_services') || '[]');
        } catch (e) {}

        if (fitnessList.length === 0) {
          fitnessList = DEFAULT_LANDING_SERVICES.filter(s => s.category === 'fitness');
        }

        // Deduplicate and combine
        const combined = [...fitnessList];
        const seenNames = new Set(combined.map(s => s.name?.toLowerCase().trim()));

        for (const sp of adminSports) {
          const nameClean = sp.name?.toLowerCase().trim();
          if (nameClean && !seenNames.has(nameClean)) {
            seenNames.add(nameClean);
            combined.push({
              _id: sp._id || sp.id || `sp_${Date.now()}`,
              name: sp.name,
              category: 'sports',
              sport: sp.sport || sp.name,
              icon: sp.icon || 'trophy',
              tagline: sp.tagline || sp.desc || `${sp.facilities || 4} Courts & Facilities`,
              description: sp.description || sp.desc || 'Professional sports training and court booking.',
              timings: sp.timings || '06:00 AM – 10:00 PM',
              capacity: sp.capacity || 20,
              dayPassPrice: sp.dayPassPrice || sp.pricePerHour || 499,
              monthlyPrice: sp.monthlyPrice || 3499,
              status: sp.status || 'active',
              image: sp.image || '',
            });
          }
        }

        if (isMounted) {
          setServicesList(combined);
          setLoading(false);
        }
      } catch (e) {
        if (isMounted) setLoading(false);
      }
    };

    loadServices();

    const handleSync = () => {
      loadServices();
    };

    window.addEventListener('pams:sports_data_updated', handleSync);
    window.addEventListener('pams_services_updated', handleSync);
    window.addEventListener('storage', handleSync);

    return () => {
      isMounted = false;
      window.removeEventListener('pams:sports_data_updated', handleSync);
      window.removeEventListener('pams_services_updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  const filteredServices = servicesList.filter((s) => {
    if (activeFilter === 'all') return true;
    const cat = (s.category || '').toLowerCase();
    if (activeFilter === 'sports') {
      return cat === 'sports' || ['badminton', 'cricket', 'football', 'swimming', 'basketball', 'tennis'].includes(cat);
    }
    return cat === 'fitness' || cat === 'gym' || ['yoga', 'zumba', 'cardio', 'crossfit'].includes(cat) || !cat;
  });

  const handleBook = (service) => {
    if (onBookService) {
      onBookService({
        id: service._id,
        title: service.name,
        activity: service.name,
        category: service.category || 'fitness',
        pricePerHour: service.dayPassPrice || 299,
        amount: service.dayPassPrice || 299,
        duration: 'Single Session',
      });
    } else if (onExplorePricing) {
      onExplorePricing();
    }
  };

  return (
    <section className="pams-landing-services-section" id="services" aria-label="Available Services and Facilities">
      <div className="services-section-container">
        {/* Section Header */}
        <div className="services-section-header">
          <div className="services-header-tag">
            <span className="services-tag-dot" />
            <span>AUTHENTIC DISCIPLINES & ARENAS</span>
          </div>
          <h2 className="services-section-title">
            Featured Training Services & Sports Arenas
          </h2>
          <p className="services-section-subhead">
            All services and disciplines configured by administrators are active, staffed, and open for athlete bookings.
          </p>

          {/* Filter Segmented Controls */}
          <div className="services-filter-bar">
            <button
              type="button"
              className={`services-filter-pill ${activeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setActiveFilter('all')}
            >
              All Services ({servicesList.length})
            </button>
            <button
              type="button"
              className={`services-filter-pill ${activeFilter === 'fitness' ? 'active fitness' : ''}`}
              onClick={() => setActiveFilter('fitness')}
            >
              <i className="fa-solid fa-dumbbell" style={{ marginRight: 6 }}></i>
              Gym & Fitness
            </button>
            <button
              type="button"
              className={`services-filter-pill ${activeFilter === 'sports' ? 'active sports' : ''}`}
              onClick={() => setActiveFilter('sports')}
            >
              <i className="fa-solid fa-trophy" style={{ marginRight: 6 }}></i>
              Sports Arenas
            </button>
          </div>
        </div>

        {/* Services Cards Grid */}
        <div className="services-cards-grid">
          {filteredServices.map((service) => {
            const isSport = (service.category || '').toLowerCase() === 'sports' ||
              ['badminton', 'cricket', 'football', 'swimming', 'tennis'].includes((service.category || '').toLowerCase());

            return (
              <div
                key={service._id}
                className={`landing-service-card ${isSport ? 'theme-sports' : 'theme-fitness'}`}
              >
                {/* Card Top Pill & Icon */}
                <div className="service-card-top">
                  <div className={`service-icon-box ${isSport ? 'sports' : 'fitness'}`}>
                    <ServiceIcon
                      name={service.icon || (isSport ? 'badminton' : 'dumbbell')}
                      size={24}
                      color="#FFFFFF"
                    />
                  </div>
                  <div className="service-top-meta">
                    <span className={`service-category-pill ${isSport ? 'sports' : 'fitness'}`}>
                      {isSport ? 'Sports Arena' : 'Fitness Discipline'}
                    </span>
                    <span className="service-live-indicator">
                      <span className="dot-live" />
                      Live & Open
                    </span>
                  </div>
                </div>

                {/* Card Title & Tagline */}
                <div className="service-card-headline">
                  <h3 className="service-card-title">{service.name}</h3>
                  <p className="service-card-tagline">
                    {service.tagline || service.description || 'Professional training environment with world-class amenities.'}
                  </p>
                </div>

                {/* Quick Specs 2x2 Bento Mini-Strip */}
                <div className="service-specs-strip">
                  <div className="spec-item">
                    <span className="spec-label">
                      <i className="fa-regular fa-clock"></i> Hours
                    </span>
                    <span className="spec-value">{service.timings || '06:00 AM – 10:00 PM'}</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">
                      <i className="fa-solid fa-users"></i> Capacity
                    </span>
                    <span className="spec-value">{service.capacity || 35} Athletes</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">
                      <i className="fa-solid fa-ticket"></i> Day Pass
                    </span>
                    <span className="spec-value price">₹ {Number(service.dayPassPrice || 299).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">
                      <i className="fa-solid fa-calendar-check"></i> Monthly
                    </span>
                    <span className="spec-value price">₹ {Number(service.monthlyPrice || 2499).toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div className="service-card-actions">
                  <button
                    type="button"
                    className={`btn-book-service ${isSport ? 'sports' : 'fitness'}`}
                    onClick={() => handleBook(service)}
                  >
                    <i className="fa-solid fa-bolt"></i>
                    <span>Book Session (₹{service.dayPassPrice || 299})</span>
                  </button>
                  <button
                    type="button"
                    className="btn-view-membership"
                    onClick={onExplorePricing}
                  >
                    View Plans
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

