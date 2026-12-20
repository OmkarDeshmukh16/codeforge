import { useContent } from '../data/content';
import { imageUrl } from '../data/images';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiArrowRight, FiExternalLink, FiCode, FiTrendingUp } from 'react-icons/fi';
import LightningSystem from '../components/ui/LightningSystem';
import './Portfolio.css';

const revealVariants = {
  hidden: { opacity: 0, y: 40, filter: 'blur(6px)' },
  visible: (i = 0) => ({
    opacity: 1, y: 0, filter: 'blur(0px)',
    transition: { duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function Portfolio() {
  const { portfolioPage: copy, projects: allProjects } = useContent();
  const projects = allProjects.filter(project => project.showInPortfolio);
  const filters = ['All', ...new Set(projects.map(project => project.category))];
  const [selected, setActiveFilter] = useState('All');
  const activeFilter = filters.includes(selected) ? selected : 'All';

  const filtered = activeFilter === 'All'
    ? projects
    : projects.filter(p => p.category === activeFilter);

  return (
    <div className="portfolio-page">
      {/* Header */}
      <section className="page-header">
        <LightningSystem active={true} />
        <div className="container">
          <span className="section-badge section-badge--glow">{copy.badge}</span>
          <h1>{copy.heading} <span className="gradient-text">{copy.emphasis}</span></h1>
          <p>{copy.introduction}</p>
        </div>
      </section>

      {/* Filter Tabs */}
      <section className="portfolio-filters section">
        <div className="container">
          <motion.div
            className="portfolio-filters__tabs"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
          >
            {filters.map((f, i) => (
              <motion.button
                key={f}
                variants={revealVariants}
                custom={i}
                className={`portfolio-filter-btn ${activeFilter === f ? 'active' : ''}`}
                aria-pressed={activeFilter === f}
                onClick={() => setActiveFilter(f)}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
              >
                {f}
              </motion.button>
            ))}
          </motion.div>

          {/* Projects Grid */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFilter}
              className="portfolio-grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {filtered.map((project, idx) => (
                <motion.article
                  key={project.id}
                  className="portfolio-card"
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                  variants={revealVariants}
                  custom={idx * 0.15}
                  whileHover={{ y: -8 }}
                >
                  {/* Screenshot */}
                  <div className="portfolio-card__img-wrap">
                    <img
                      src={imageUrl(project.image)}
                      alt={`${project.name} website screenshot`}
                      className="portfolio-card__img"
                      loading="lazy"
                    />
                    <div className="portfolio-card__overlay">
                      <a
                        href={project.link || imageUrl(project.image)}
                        className="portfolio-card__view-btn"
                        target="_blank"
                        rel="noreferrer"
                      >
                        <FiExternalLink size={18} /> {project.linkLabel || (project.link ? 'View Project' : 'View Screenshot')}
                      </a>
                    </div>
                    <span className="portfolio-card__category" style={{ '--clr': project.color }}>
                      {project.category}
                    </span>
                  </div>

                  <div className="portfolio-card__body">
                    {/* Highlight badge */}
                    <div className="portfolio-card__highlight" style={{ '--clr': project.color }}>
                      <FiTrendingUp size={13} /> {project.highlight}
                    </div>

                    <h3 className="portfolio-card__title">{project.name}</h3>

                    {/* Tech stack */}
                    <div className="portfolio-card__tech">
                      {project.tech.map(t => (
                        <span key={t} className="tech-tag">{t}</span>
                      ))}
                    </div>

                    {/* Problem / Result */}
                    <div className="portfolio-card__details">
                      <div className="portfolio-detail">
                        <span className="portfolio-detail__label">
                          <FiCode size={13} /> {copy.challenge}
                        </span>
                        <p>{project.problem}</p>
                      </div>
                      <div className="portfolio-detail">
                        <span className="portfolio-detail__label" style={{ color: project.color }}>
                          <FiTrendingUp size={13} /> {copy.result}
                        </span>
                        <p>{project.result}</p>
                      </div>
                    </div>
                  </div>

                  {/* Bottom shimmer bar */}
                  <div className="portfolio-card__shimmer" style={{ background: project.color }} />
                </motion.article>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* CTA */}
      <section className="portfolio-cta section">
        <LightningSystem active={true} />
        <div className="portfolio-cta__orb portfolio-cta__orb--1" />
        <div className="portfolio-cta__orb portfolio-cta__orb--2" />
        <motion.div
          className="container section-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={{ visible: { transition: { staggerChildren: 0.12 } } }}
        >
          <motion.span className="section-badge section-badge--glow" variants={revealVariants}>
            {copy.ctaBadge}
          </motion.span>
          <motion.h2 variants={revealVariants} custom={1}>
            {copy.ctaHeading} <span className="gradient-text gradient-text--animated">{copy.ctaEmphasis}</span>
          </motion.h2>
          <motion.p variants={revealVariants} custom={2} style={{ margin: '1rem auto 2.5rem', maxWidth: 520 }}>
            {copy.ctaIntro}
          </motion.p>
          <motion.div variants={revealVariants} custom={3} style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/contact" className="btn btn-primary btn-lg btn--glow">
              {copy.ctaButton} <FiArrowRight />
            </Link>
            <Link to="/pricing" className="btn btn-outline btn-lg">
              {copy.ctaSecondary}
            </Link>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
}
