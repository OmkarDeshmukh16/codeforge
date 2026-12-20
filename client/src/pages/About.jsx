import { useContent } from '../data/content';
import SiteIcon from '../components/SiteIcon';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import './About.css';
import LightningSystem from '../components/ui/LightningSystem';

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: i => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.15, duration: 0.6, ease: 'easeOut' }
  })
};

export default function About() {
  const { aboutPage: copy, values, milestones, aboutStats } = useContent();
  return (
    <div className="about-page">
      {/* Header */}
      <section className="page-header">
        <LightningSystem active={true} />
        <div className="container">
          <span className="section-badge">{copy.badge}</span>
          <h1>{copy.heading} <span className="gradient-text">{copy.emphasis}</span></h1>
          <p>{copy.introduction}</p>
        </div>
      </section>

      {/* Story */}
      <section className="section about-story">
        <div className="container about-story__inner">
          <div className="about-story__content">
            <span className="section-badge">{copy.storyBadge}</span>
            <h2>{copy.storyHeading}<br /><span className="gradient-text">{copy.storyEmphasis}</span></h2>
            <p>{copy.story}</p>
            <p style={{ marginTop: '1rem' }}>{copy.teamStory}</p>
            <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/contact" className="btn btn-primary">{copy.contactButton} <FiArrowRight /></Link>
              <Link to="/team" className="btn btn-outline">{copy.teamButton}</Link>
            </div>
          </div>
          <div className="about-story__visual">
            <div className="about-story__img-wrapper">
              <div className="about-story__main-stat">
                <div className="about-story__stats-grid">
                  {aboutStats.map(({ icon, value, label }) => (
                    <div className="about-mini-stat" key={label}>
                      <div className="about-mini-stat__icon"><SiteIcon name={icon} /></div>
                      <div className="about-mini-stat__value">{value}</div>
                      <div className="about-mini-stat__label">{label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Founder 
      <section className="section about-founder">
        <div className="container about-founder__inner">
          <motion.div
            className="about-founder__img-wrap"
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <img src={founderImg} alt="Omraje — Founder of CodeForge Solutions" className="about-founder__photo" />
            <div className="about-founder__badge">Founder &amp; CEO</div>
          </motion.div>
          <motion.div
            className="about-founder__content"
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="section-badge">Meet The Founder</span>
            <h2>Hi, I&apos;m <span className="gradient-text">Omraje</span></h2>
            <p style={{ marginTop: '1rem' }}>
              I&apos;m the founder of CodeForge Solutions. I started this agency with a clear goal — to help schools and local businesses build a strong online presence through modern websites and digital solutions.
            </p>
            <p style={{ marginTop: '1rem' }}>
              What started as freelance projects for local businesses quickly grew into a full agency. Today, we build websites that are fast, beautiful, and actually bring in customers — not just look pretty.
            </p>
            <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/contact" className="btn btn-primary">Work With Us <FiArrowRight /></Link>
              <a href="https://wa.me/919764781298" target="_blank" rel="noreferrer" className="btn btn-outline">WhatsApp Me</a>
            </div>
          </motion.div>
        </div>
      </section>*/}

      {/* Values */}
      <section className="section section-center about-values">
        <div className="container">
          <span className="section-badge">{copy.valuesBadge}</span>
          <h2 className="section-title">{copy.valuesHeading} <span className="gradient-text">{copy.valuesEmphasis}</span></h2>
          <p className="section-subtitle">{copy.valuesIntro}</p>
          <div className="grid-4">
            {values.map(({ icon, title, desc }, i) => (
              <motion.div
                key={title}
                className="value-card"
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={cardVariants}
              >
                <div className="value-card__icon"><SiteIcon name={icon} size={24} /></div>
                <h4>{title}</h4>
                <p>{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="section about-timeline">
        <div className="container">
          <div className="section-center" style={{ marginBottom: '3rem' }}>
            <span className="section-badge">{copy.timelineBadge}</span>
            <h2>{copy.timelineHeading} <span className="gradient-text">{copy.timelineEmphasis}</span></h2>
          </div>
          <div className="timeline">
            {milestones.map(({ year, title, desc }, i) => (
              <motion.div
                key={i}
                className={`timeline-item ${i % 2 === 0 ? 'left' : 'right'}`}
                initial={{ opacity: 0, x: i % 2 === 0 ? -40 : 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
              >
                <div className="timeline-content">
                  <span className="timeline-year">{year}</span>
                  <h4>{title}</h4>
                  <p>{desc}</p>
                </div>
                <div className="timeline-dot" />
              </motion.div>
            ))}
            <div className="timeline-line" />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section section-center">
        <div className="container">
          <div className="about-cta">
            <h2>{copy.ctaHeading} <span className="gradient-text">{copy.ctaEmphasis}</span></h2>
            <p>{copy.ctaIntro}</p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '2rem' }}>
              <Link to="/contact" className="btn btn-primary btn-lg">{copy.ctaButton} <FiArrowRight /></Link>
              <Link to="/services" className="btn btn-outline btn-lg">{copy.ctaSecondary}</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
