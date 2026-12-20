import { useContent } from '../data/content';
import SiteIcon from '../components/SiteIcon';
import { useState } from 'react';
import { request } from '../data/api';
import { motion } from 'framer-motion';
import { FiMapPin, FiSend, FiCheck, FiAlertCircle } from 'react-icons/fi';
import './Contact.css';
import LightningSystem from '../components/ui/LightningSystem';

const initialForm = { name: '', email: '', phone: '', subject: '', message: '' };

export default function Contact() {
  const { contactPage: copy, contactInfo } = useContent();
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [error, setError] = useState('');

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setStatus('loading');
    setError('');
    try {
      await request('/contact', 'POST', form);
      setStatus('success');
      setForm(initialForm);
    } catch {
      setStatus('error');
      setError('Failed to send message. Please try again or email us directly.');
    }
  };

  return (
    <div className="contact-page">
      <section className="page-header">
        <LightningSystem active={true} />
        <div className="container">
          <span className="section-badge">{copy.badge}</span>
          <h1>{copy.heading} <span className="gradient-text">{copy.emphasis}</span></h1>
          <p>{copy.introduction}</p>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section className="contact-info-section section">
        <div className="container">
          <div className="contact-info-grid">
            {contactInfo.map(({ icon, title, lines, color }) => (
              <motion.div
                key={title}
                className="contact-info-card"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                whileHover={{ y: -5 }}
              >
                <div className="contact-info-card__icon" style={{ '--c': color }}>
                  <SiteIcon name={icon} size={22} />
                </div>
                <h4>{title}</h4>
                {lines.map((line, i) => <p key={i}>{line}</p>)}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Form + Map */}
      <section className="section contact-form-section">
        <div className="container contact-form-grid">
          {/* Form */}
          <motion.div
            className="contact-form-wrapper"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="contact-form-header">
              <h2>{copy.formHeading} <span className="gradient-text">{copy.formEmphasis}</span></h2>
              <p>{copy.formIntro}</p>
            </div>

            {status === 'success' ? (
              <div className="contact-success">
                <div className="contact-success__icon"><FiCheck size={32} /></div>
                <h3>{copy.successHeading}</h3>
                <p>{copy.successMessage}</p>
                <button className="btn btn-primary" onClick={() => setStatus('idle')}>
                  {copy.anotherMessage}
                </button>
              </div>
            ) : (
              <form className="contact-form" onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">{copy.nameLabel}</label>
                    <input
                      type="text" name="name" value={form.name}
                      onChange={handleChange} className="form-input"
                      placeholder="Rahul Sharma" required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{copy.emailLabel}</label>
                    <input
                      type="email" name="email" value={form.email}
                      onChange={handleChange} className="form-input"
                      placeholder="rahul@company.com" required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">{copy.phoneLabel}</label>
                    <input
                      type="tel" name="phone" value={form.phone}
                      onChange={handleChange} className="form-input"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{copy.subjectLabel}</label>
                    <select name="subject" value={form.subject} onChange={handleChange} className="form-select">
                      <option value="">{copy.selectSubject}</option>
                      {copy.subjects.map(subject => <option key={subject}>{subject}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">{copy.messageLabel}</label>
                  <textarea
                    name="message" value={form.message}
                    onChange={handleChange} className="form-textarea"
                    placeholder="Tell us about your project, timeline, and budget..."
                    rows={5} required
                  />
                </div>
                {status === 'error' && (
                  <div className="contact-error">
                    <FiAlertCircle /> {error}
                  </div>
                )}
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={status === 'loading'}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  {status === 'loading'
                    ? <><span className="spinner" /> {copy.sending}</>
                    : <><FiSend /> {copy.submitButton}</>
                  }
                </button>
              </form>
            )}
          </motion.div>

          {/* Map/Visual */}
          <motion.div
            className="contact-map-wrapper"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="contact-map">
              <div className="contact-map__inner">
                <div className="map-pin-container">
                  <div className="map-pin">
                    <FiMapPin size={28} />
                  </div>
                  <div className="map-ripple" />
                  <div className="map-ripple map-ripple--2" />
                </div>
                <div className="map-info">
                  <h4>{copy.locationName}</h4>
                  <p>{copy.address}</p>
                  <p style={{ marginTop: '0.5rem' }}>{copy.city}</p>
                  <a
                    href={copy.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary"
                    style={{ marginTop: '1.5rem', display: 'inline-flex' }}
                  >
                    {copy.mapButton} <FiMapPin />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
