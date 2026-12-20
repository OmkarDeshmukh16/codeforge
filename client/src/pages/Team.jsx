import { useContent } from '../data/content';
import { motion } from 'framer-motion';
import { FiExternalLink, FiLinkedin, FiTwitter, FiGithub, FiMail } from 'react-icons/fi';
import './Team.css';
import LightningSystem from '../components/ui/LightningSystem';

const cardVariants = {
  hidden: { opacity: 0, y: 40, rotateX: 10 },
  visible: i => ({
    opacity: 1, y: 0, rotateX: 0,
    transition: { delay: i * 0.15, duration: 0.7, ease: 'easeOut' }
  })
};

export default function Team() {
  const { teamPage: copy, team } = useContent();
  return (
    <div className="team-page">
      <section className="page-header">
        <LightningSystem active={true} />
        <div className="container">
          <span className="section-badge">{copy.badge}</span>
          <h1>{copy.heading} <span className="gradient-text">{copy.emphasis}</span></h1>
          <p>{copy.introduction}</p>
        </div>
      </section>

      <section className="section team-section">
        <div className="container">
          <div className="team-grid">
            {team.map(({ name, portfolio, role, initials, color, bio, skills, linkedin, twitter, github, email }, i) => (
              <motion.div
                key={name}
                className="team-card"
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={cardVariants}
                whileHover={{ y: -10 }}
                style={{ '--accent-color': color }}
              >
                <div className="team-card__header">
                  <div className="team-card__avatar" style={{ background: `linear-gradient(135deg, ${color}, ${color}88)` }}>
                    {initials}
                  </div>
                  <div className="team-card__glow" style={{ background: `radial-gradient(circle, ${color}22 0%, transparent 70%)` }} />
                </div>

                <div className="team-card__body">
                  <h3>
                    <a
                      className="team-card__portfolio"
                      href={portfolio}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View ${name}’s portfolio (opens in a new tab)`}
                    >
                      {name} <FiExternalLink size={15} aria-hidden="true" />
                    </a>
                  </h3>
                  <span className="team-card__role">{role}</span>
                  <p className="team-card__bio">{bio}</p>

                  <div className="team-card__skills">
                    {skills.map(skill => (
                      <span key={skill} className="skill-tag">{skill}</span>
                    ))}
                  </div>

                  <div className="team-card__socials">
                    <a href={linkedin} aria-label="LinkedIn" className="social-link" style={{ '--hover': color }}>
                      <FiLinkedin size={16} />
                    </a>
                    <a href={twitter} aria-label="Twitter" className="social-link" style={{ '--hover': color }}>
                      <FiTwitter size={16} />
                    </a>
                    <a href={github} aria-label="GitHub" className="social-link" style={{ '--hover': color }}>
                      <FiGithub size={16} />
                    </a>
                    <a href={`mailto:${email}`} aria-label="Email" className="social-link" style={{ '--hover': color }}>
                      <FiMail size={16} />
                    </a>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Join Us */}
      <section className="section team-join">
        <div className="container team-join__inner">
          <div>
            <span className="section-badge">{copy.hiringBadge}</span>
            <h2>{copy.hiringHeading} <span className="gradient-text">{copy.hiringEmphasis}</span></h2>
            <p style={{ marginTop: '1rem', maxWidth: '480px' }}>
              {copy.hiringIntro}
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-start' }}>
            {copy.openRoles.map(role => (
              <div key={role} className="open-role">
                <span>{role}</span>
                <span className="open-role__badge">{copy.roleStatus}</span>
              </div>
            ))}
            <a href={"mailto:" + copy.careersEmail} className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
              <FiMail /> {copy.applyButton}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
