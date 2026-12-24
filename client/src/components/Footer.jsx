import { useContent } from '../data/content';
import { useState } from 'react';
import { request } from '../data/api';
import SiteIcon from '../components/SiteIcon';
import { Link } from 'react-router-dom';
import { FiMail, FiPhone, FiMapPin, FiArrowRight } from 'react-icons/fi';
import codeforgeLogo from '../assets/codeforge-logo.png';
import './Footer.css';

export default function Footer() {
  const { footerPage: copy, footerCompany, footerServices, footerSupport, socials } = useContent();
  const [subscription, setSubscription] = useState('');
  async function subscribe(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setSubscription('Saving…');
    try {
      await request('/newsletter', 'POST', { email: form.elements.email.value });
      form.reset();
      setSubscription('You’re subscribed.');
    } catch {
      setSubscription('Could not subscribe. Please try again.');
    }
  }
  return (
    <footer className="footer">
      {/* Newsletter CTA */}
      <div className="footer__newsletter">
        <div className="container footer__newsletter-inner">
          <div>
            <h3>{copy.newsletterTitle}</h3>
            <p>{copy.newsletterIntro}</p>
          </div>
          <form className="footer__newsletter-form" onSubmit={subscribe}>
            <input type="email" name="email" aria-label="Newsletter email" placeholder="Enter your email address" className="footer__newsletter-input" required />
            <button type="submit" disabled={subscription === 'Saving…'} className="btn btn-primary">
              {copy.subscribeButton} <FiArrowRight />
            </button>
          </form>
          {subscription && <span role="status">{subscription}</span>}
        </div>
      </div>

      <div className="footer__main">
        <div className="container footer__grid">
          {/* Brand */}
          <div className="footer__brand">
            <Link to="/" className="footer__logo">
              <img
                src={codeforgeLogo}
                alt={`${copy.brand}${copy.accent} logo`}
                className="footer__logo-img"
              />
              <span>{copy.brand}<span className="logo-accent">{copy.accent}</span> {copy.suffix}</span>
            </Link>
            <p className="footer__tagline">
              {copy.tagline}
            </p>
            <div className="footer__socials">
              {socials.map(({ icon, href, label }) => {
                const isExternal = /^https?:\/\//i.test(href);
                return (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className="footer__social-link"
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                  >
                    <SiteIcon name={icon} size={16} />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Links */}
          {Object.entries({ Company: footerCompany, Services: footerServices, Support: footerSupport }).map(([heading, links]) => (
            <div key={heading} className="footer__col">
              <h4 className="footer__col-title">{heading}</h4>
              <ul className="footer__col-links">
                {links.map(({ label, to }) => (
                  <li key={label}>
                    <Link to={to} className="footer__col-link">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact */}
          <div className="footer__col">
            <h4 className="footer__col-title">{copy.contactTitle}</h4>
            <ul className="footer__contact-list">
              <li>
                <FiMapPin className="contact-icon" />
                <span>{copy.address}<br />{copy.city}</span>
              </li>
              <li>
                <FiPhone className="contact-icon" />
                <a href={"tel:" + copy.phoneLink}>{copy.phone}</a>

              </li>
              <li>
                <FiMail className="contact-icon" />
                <a href={"mailto:" + copy.primaryEmailLink}>{copy.primaryEmail}</a>
                <a href={"mailto:" + copy.secondaryEmail}>{copy.secondaryEmail}</a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p>&copy; {new Date().getFullYear()} {copy.copyright}</p>
          <p>{copy.credit}</p>
        </div>
      </div>
    </footer>
  );
}
