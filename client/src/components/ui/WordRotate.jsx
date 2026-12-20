import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function WordRotate({ words, className = '' }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, 2500);
    return () => clearInterval(timer);
  }, [words.length]);

  return (
    <span className={`inline-flex items-center justify-center ${className}`}>
      <AnimatePresence mode="wait">
        <motion.span
          key={words[index % words.length]}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -20, opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="inline-block"
        >
          {words[index % words.length]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
