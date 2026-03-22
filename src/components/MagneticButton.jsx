import { useRef, useState } from 'react';
import { motion, useSpring } from 'framer-motion';

export function MagneticButton({ children, className, onClick }) {
  const ref = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  
  const springConfig = { stiffness: 150, damping: 15, mass: 0.1 };
  const x = useSpring(0, springConfig);
  const y = useSpring(0, springConfig);

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    
    // Calculate distance from cursor to center of button
    const { clientX, clientY } = e;
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    const middleX = clientX - (left + width / 2);
    const middleY = clientY - (top + height / 2);
    
    // Magnetic pull strength (lower div is stronger)
    x.set(middleX / 3);
    y.set(middleY / 3);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      style={{ x, y }}
      className="inline-block" // Ensure it wraps content tightly, but allows transforming
    >
      <button 
        onClick={onClick}
        className={`${className} transition-colors ${isHovered ? 'scale-105' : 'scale-100'} duration-200`}
      >
        {children}
      </button>
    </motion.div>
  );
}
