import React from 'react';

const Footer = ({ onNavigate, theme = 'default' }) => {
  const logoColor =
    theme === 'gym' || theme === 'fitness'
      ? '#FF3278'
      : theme === 'sports'
      ? '#10B981'
      : '#F59E0B';

  const handleLinkClick = (e, targetId) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate(targetId);
    } else {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  return (
    <footer className="pams-footer-section" id="footer">
      <div className="pams-footer-container">
        <div className="pams-footer-top">
          {/* Brand Info */}
          <div className="pams-footer-brand-col">
            <div className="pams-brand-logo" onClick={(e) => handleLinkClick(e, 'home')}>
              <div className="pams-logo-mark">
                <svg className="pams-logo-svg" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M6 32V8L22 8C27.5228 8 32 12.4772 32 18C32 23.5228 27.5228 28 22 28H12"
                    stroke={logoColor}
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M12 20L25 32"
                    stroke={logoColor}
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <circle cx="32" cy="10" r="3" fill={logoColor} />
                </svg>
              </div>
              <div className="pams-logo-text">
                <span className="pams-logo-main">PAMS</span>
                <span className="pams-logo-sub" style={{ color: logoColor }}>FITNESS & SPORTS</span>
              </div>
            </div>

            <p className="pams-footer-tagline">
              One premier destination for world-class fitness, athletic sports academies, expert coaches, and science-backed body transformations.
            </p>

            {/* Social Links with 3D Flip & Slide Hover Effects */}
            <div className="pams-social-wrapper">
              <ul className="pams-social-icons-list">
                <li className="social-item facebook">
                  <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                    <i className="fab fa-facebook-f icon"></i>
                  </a>
                </li>
                <li className="social-item twitter">
                  <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">
                    <i className="fab fa-twitter icon"></i>
                  </a>
                </li>
                <li className="social-item linkedin">
                  <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                    <i className="fab fa-linkedin-in icon"></i>
                  </a>
                </li>
                <li className="social-item instagram">
                  <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                    <i className="fab fa-instagram icon"></i>
                  </a>
                </li>
                <li className="social-item youtube">
                  <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">
                    <i className="fab fa-youtube icon"></i>
                  </a>
                </li>
                <li className="social-item google-plus">
                  <a href="https://google.com" target="_blank" rel="noreferrer" aria-label="Google Plus">
                    <i className="fab fa-google-plus-g icon"></i>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Quick Links Column */}
          <div className="pams-footer-nav-col">
            <h4 className="footer-col-title">Quick Links</h4>
            <ul className="footer-links-list">
              <li><a href="#fitness" onClick={(e) => handleLinkClick(e, 'fitness')}>Fitness</a></li>
              <li><a href="#sports" onClick={(e) => handleLinkClick(e, 'sports')}>Sports</a></li>
              <li><a href="#programs" onClick={(e) => handleLinkClick(e, 'programs')}>Programs</a></li>
              <li><a href="#trainers" onClick={(e) => handleLinkClick(e, 'trainers')}>Trainers</a></li>
              <li><a href="#pams-elite" onClick={(e) => handleLinkClick(e, 'pams-elite')}>PAMS Elite</a></li>
              <li><a href="#pams-pro" onClick={(e) => handleLinkClick(e, 'pams-pro')}>PAMS Pro</a></li>
              <li><a href="#pams-transform" onClick={(e) => handleLinkClick(e, 'pams-transform')}>PAMS Transform</a></li>
            </ul>
          </div>

          {/* Support Column */}
          <div className="pams-footer-nav-col">
            <h4 className="footer-col-title">Support</h4>
            <ul className="footer-links-list">
              <li><a href="#contact" onClick={(e) => handleLinkClick(e, 'faqs')}>Contact Us</a></li>
              <li><a href="#faqs" onClick={(e) => handleLinkClick(e, 'faqs')}>FAQs</a></li>
              <li><a href="#membership" onClick={(e) => handleLinkClick(e, 'membership')}>Membership</a></li>
              <li><a href="#terms" onClick={(e) => handleLinkClick(e, 'terms')}>Terms & Conditions</a></li>
              <li><a href="#privacy" onClick={(e) => handleLinkClick(e, 'privacy')}>Privacy Policy</a></li>
            </ul>
          </div>

          {/* Locations & Contact Info */}
          <div className="pams-footer-nav-col">
            <h4 className="footer-col-title">Flagship Hub</h4>
            <div className="footer-contact-details">
              <p>📍 Plot 42, Mindspace Circle, Hitech City, Hyderabad, 500081</p>
              <p>📞 +91 98765 43210 / +91 91234 56789</p>
              <p>✉️ support@pamsfitness.com</p>
              <p>⏰ Open 7 Days: 5:00 AM – 11:00 PM</p>
            </div>
          </div>
        </div>

        {/* Footer Bottom Bar */}
        <div className="pams-footer-bottom">
          <p className="footer-copyright">
            © 2026 PAMS Fitness & Sports. All Rights Reserved.
          </p>
          <div className="footer-bottom-links">
            <a href="#privacy">Privacy Policy</a>
            <span>•</span>
            <a href="#terms">Terms & Conditions</a>
            <span>•</span>
            <a href="#membership">Membership Pass</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
