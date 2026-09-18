import React from 'react';
import { useLandingContent } from '../utils/landingContent';

const Footer = () => {
  const landingContent = useLandingContent();
  const contact = landingContent?.contact || {};

  return (
    <footer className="footer-section">
      <div className="footer-container">
        <div className="footer-top">
          <div className="footer-brand">
            <div className="brand-logo">
              <div className="logo-icon-wrap">
                <svg className="logo-svg" viewBox="0 0 40 40" fill="none">
                  <path
                    d="M8 32V8L22 8C27.5228 8 32 12.4772 32 18C32 23.5228 27.5228 28 22 28H14"
                    stroke="#FF202B"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M12 20L25 32"
                    stroke="#FF202B"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <div className="logo-text-group">
                <span className="logo-title">PAMS</span>
                <span className="logo-subtitle">FITNESS & SPORTS</span>
              </div>
            </div>
            <p className="footer-tagline">
              {contact.tagline || 'Elevate your body and mind with our state-of-the-art gyms, multi-sport arenas, and elite trainers.'}
            </p>
          </div>

          <div className="footer-links-grid">
            <div className="footer-col">
              <h4>Explore</h4>
              <ul>
                <li><a href="#gyms">Gym Facilities</a></li>
                <li><a href="#sports">Sports Arenas</a></li>
                <li><a href="#trainers">Personal Trainers</a></li>
                <li><a href="#membership">Membership Plans</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Programs</h4>
              <ul>
                <li><a href="#gym">Strength & Conditioning</a></li>
                <li><a href="#cricket">Cricket Turf & Nets</a></li>
                <li><a href="#basketball">Basketball Arenas</a></li>
                <li><a href="#badminton">Badminton Courts</a></li>
                <li><a href="#swimming">Olympic Swimming</a></li>
                <li><a href="#yoga">Yoga & Mindfulness</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Contact</h4>
              <ul>
                <li><span className="footer-meta">📍 {contact.address || 'Plot 42, Sports Arena, Hitech City, Hyderabad'}</span></li>
                <li><span className="footer-meta">📞 {contact.phone || '+91 98765 43210'}</span></li>
                <li><span className="footer-meta">✉️ {contact.supportEmail || contact.email || 'support@pamsfitness.com'}</span></li>
                <li><span className="footer-meta">⏰ {contact.workingHours || 'Mon-Sun: 5:00 AM – 11:00 PM'}</span></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>{contact.copyrightText || `© ${new Date().getFullYear()} PAMS Fitness & Sports Arena. All rights reserved.`}</p>
          <div className="footer-bottom-links">
            <a href="#privacy">Privacy Policy</a>
            <span>•</span>
            <a href="#terms">Terms of Service</a>
            <span>•</span>
            <a href="#cookies">Cookie Preferences</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
