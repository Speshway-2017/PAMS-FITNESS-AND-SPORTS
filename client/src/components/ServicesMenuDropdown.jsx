import React, { useState, useRef, useEffect } from 'react';
import './ServicesMenuDropdown.css';

export default function ServicesMenuDropdown({
  onSelectService,
  currentService = 'fitness',
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleSelect = (serviceKey) => {
    setIsOpen(false);
    if (onSelectService) {
      onSelectService(serviceKey);
    }
  };

  const services = [
    {
      id: 'landing',
      icon: '🏠',
      title: 'Landing Page',
      subtitle: 'Users, Admin & CMS Details',
      badge: 'CMS Studio',
    },
    {
      id: 'fitness',
      icon: '🏋️',
      title: 'Fitness Services',
      subtitle: 'Gym, Yoga, Zumba Accordions',
      badge: '7 Accordions',
    },
    {
      id: 'sports',
      icon: '🏸',
      title: 'Sports Arenas',
      subtitle: '6 Court Arenas & Passes',
      badge: 'Arena Hub',
    },
  ];

  return (
    <div className={`services-dropdown-wrapper ${className}`} ref={dropdownRef}>
      <button
        type="button"
        className={`btn-services-toggle ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title="Select Service Dashboard"
      >
        <span className="services-icon-grid">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            <rect x="3" y="3" width="7" height="7"></rect>
            <rect x="14" y="3" width="7" height="7"></rect>
            <rect x="14" y="14" width="7" height="7"></rect>
            <rect x="3" y="14" width="7" height="7"></rect>
          </svg>
        </span>
        <span className="services-label-text">Services</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className={`services-caret ${isOpen ? 'open' : ''}`}
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>

      {isOpen && (
        <div className="services-direct-menu">
          <div className="services-menu-header-bar">
            <span>PLATFORM SERVICE DASHBOARDS</span>
          </div>

          <div className="services-list-container">
            {services.map((item) => {
              const isActive = currentService === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`service-direct-item ${isActive ? 'selected' : ''}`}
                  onClick={() => handleSelect(item.id)}
                >
                  <div className={`service-icon-box ${item.id}`}>
                    {item.icon}
                  </div>
                  <div className="service-text-group">
                    <div className="service-title-row">
                      <strong className="service-main-title">{item.title}</strong>
                    </div>
                    <span className="service-sub-title">{item.subtitle}</span>
                  </div>
                  <span className="service-arrow-chevron">›</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
