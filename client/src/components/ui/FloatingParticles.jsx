import { useState } from 'react';
import { motion } from 'framer-motion';

export default function FloatingParticles() {
  const [particles] = useState(() => Array.from({ length: 30 }, () => ({
    y: -30 - Math.random() * 40,
    x: (Math.random() - 0.5) * 30,
    duration: 3 + Math.random() * 4,
    delay: Math.random() * 3,
  })));
  return (
    <div className="hero__particles" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }}>
      {particles.map(({ x, y, duration, delay }, i) => (
        <motion.div
          key={i}
          className="particle"
          style={{ 
            '--i': i,
            position: 'absolute',
            width: '3px',
            height: '3px',
            borderRadius: '50%',
            background: 'rgba(160,120,255,0.7)',
            boxShadow: '0 0 6px rgba(160,120,255,0.8)',
            left: `calc(${i} * 3.33%)`,
            top: `calc(20% + (${i} % 5) * 12%)`
          }}
          animate={{
            y: [0, y, 0],
            x: [0, x, 0],
            opacity: [0.3, 0.9, 0.3],
            scale: [1, 1.3, 1],
          }}
          transition={{
            duration,
            repeat: Infinity,
            delay,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}
