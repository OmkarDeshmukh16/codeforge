import { useContent } from '../data/content';
import SiteIcon from '../components/SiteIcon';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCheck } from 'react-icons/fi';
import './Services.css';
import LightningSystem from '../components/ui/LightningSystem';

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: i => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.5 }
  })
};

export default function Services() {
  const { servicesPage: copy, services, process } = useContent();
  return (
    <div className="services-page">
      <section className="page-header">
        <LightningSystem active={true} />
        <div className="container">
          <span className="section-badge">{copy.badge}</span>
          <h1>{copy.heading} <span className="gradient-text">{copy.emphasis}</span></h1>
          <p>{copy.introduction}</p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="section services-grid-section">
        <div className="container">
          <div className="services-grid">
            {services.map(({ icon, title, color, desc, features, badge }, i) => (
              <motion.div
                key={title}
                className="service-card"
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={cardVariants}
                whileHover={{ y: -8 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                {badge && <span className="service-card__badge">{badge}</span>}
                <div className="service-card__icon" style={{ '--color': color }}>
                  <SiteIcon name={icon} size={26} />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
                <ul className="service-card__features">
                  {features.map(f => (
                    <li key={f}><FiCheck size={13} className="feat-check" /> {f}</li>
                  ))}
                </ul>
                <Link to="/contact" className="service-card__cta">
                  {copy.quoteButton} <FiArrowRight size={14} />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="section section-center services-process">
        <div className="container">
          <span className="section-badge">{copy.processBadge}</span>
          <h2 className="section-title">{copy.processHeading} <span className="gradient-text">{copy.processEmphasis}</span></h2>
          <p className="section-subtitle">{copy.processIntro}</p>
          <div className="process-steps">
            {process.map(({ step, title, desc }, i) => (
              <motion.div
                key={step}
                className="process-step"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.5 }}
              >
                <div className="process-step__num">{step}</div>
                <h4>{title}</h4>
                <p>{desc}</p>
                {i < process.length - 1 && <div className="process-step__connector" />}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="services-cta">
        <div className="container section-center">
          <h2>{copy.ctaHeading} <span className="gradient-text">{copy.ctaEmphasis}</span></h2>
          <p style={{ margin: '1rem auto 2rem', maxWidth: '500px', color: 'rgba(255,255,255,0.7)' }}>
            {copy.ctaIntro}
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/contact" className="btn btn-white btn-lg">{copy.ctaButton} <FiArrowRight /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
