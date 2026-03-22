import { useRef, useState } from 'react';
import { motion, useMotionValue, useTransform, useSpring, useReducedMotion } from 'framer-motion';

export function GameCard({ game, index }) {
  const cardRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 20, stiffness: 300, mass: 0.5 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [-1, 1], [12, -12]);
  const rotateY = useTransform(smoothX, [-1, 1], [-12, 12]);

  const handleMouseMove = (e) => {
    if (shouldReduceMotion || !cardRef.current) return;
    const { left, top, width, height } = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - left - width / 2) / (width / 2);
    const y = (e.clientY - top - height / 2) / (height / 2);
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  const statusColors = {
    playing: '#55e8a0',
    completed: '#5599e8',
    dropped: '#e85a5a',
    wishlist: '#e8c06a',
    backlog: '#f0f0f8',
  };
  const statusColor = statusColors[game?.status] || '#00d4ff';

  const slamSpring = { type: 'spring', stiffness: 400, damping: 28 };

  return (
    <motion.div
      layout
      // Heavy slam dropping in from -150px
      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : -150, scale: shouldReduceMotion ? 1 : 1.1 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ 
        ...(shouldReduceMotion ? { duration: 0.3 } : slamSpring), 
        delay: index * 0.04 
      }}
      className="perspective-1000 w-full"
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        style={shouldReduceMotion ? {} : {
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className="relative group cursor-pointer aspect-[3/4] rounded-xl flex flex-col justify-end overflow-hidden p-4 bg-[#0d0d1a] transition-all duration-300"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#05050a]/90 z-10" />
        <div className={`absolute inset-0 border border-white/5 rounded-xl z-20 transition-all duration-300 ${isHovered ? 'border-[#00d4ff] shadow-[0_0_20px_rgba(0,212,255,0.4)]' : ''}`} />

        {isHovered && !shouldReduceMotion && (
          <motion.div
            initial={{ x: '-150%' }}
            animate={{ x: '150%' }}
            transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 0.5, ease: "linear" }}
            className="absolute inset-0 z-30 w-[200%] h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 pointer-events-none"
          />
        )}

        <div className="absolute top-3 right-3 z-40 flex items-center justify-center">
          {!shouldReduceMotion && (
            <motion.div
              animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              className="absolute w-full h-full rounded-full blur-[4px]"
              style={{ backgroundColor: statusColor }}
            />
          )}
          <div 
            className="relative w-2 h-2 rounded-full shadow-[0_0_5px_currentColor]" 
            style={{ backgroundColor: statusColor, color: statusColor }}
          />
        </div>

        <div 
          className="relative z-40 flex flex-col items-center justify-center h-full w-full pointer-events-none" 
          style={shouldReduceMotion ? {} : { transform: "translateZ(35px)" }}
        >
          {game?.name ? (
             <h3 className="font-heading text-2xl text-center break-words drop-shadow-lg text-white">{game.name}</h3>
          ) : (
            <p className="text-white/40 text-xs font-bold tracking-widest uppercase">Empty Slot</p>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
