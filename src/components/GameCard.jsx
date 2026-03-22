import { useRef, useState } from 'react';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';

export function GameCard({ game, index }) {
  const cardRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);

  // 3D Tilt calculations
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 20, stiffness: 300, mass: 0.5 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [-1, 1], [12, -12]);
  const rotateY = useTransform(smoothX, [-1, 1], [-12, 12]);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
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

  return (
    <motion.div
      layout
      // Drops in from top with spring bounce
      initial={{ opacity: 0, y: -50, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ 
        type: 'spring', 
        stiffness: 400, 
        damping: 25, 
        delay: index * 0.05 
      }}
      className="perspective-1000 w-full"
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className="relative group cursor-pointer aspect-[3/4] rounded-xl flex flex-col justify-end overflow-hidden p-4 bg-[#0d0d1a] transition-all duration-300"
      >
        {/* Base Border & Background Layer */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#05050a]/90 z-10" />
        <div className={`absolute inset-0 border border-white/5 rounded-xl z-20 transition-all duration-300 ${isHovered ? 'border-[#00d4ff] shadow-[0_0_20px_rgba(0,212,255,0.4)]' : ''}`} />

        {/* Shimmer sweep effect */}
        {isHovered && (
          <motion.div
            initial={{ x: '-150%' }}
            animate={{ x: '150%' }}
            transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 0.5, ease: "linear" }}
            className="absolute inset-0 z-30 w-[200%] h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 pointer-events-none"
          />
        )}

        {/* Status Indicator Dot (PlayStation style pulse) */}
        <div className="absolute top-3 right-3 z-40 flex items-center justify-center">
          <motion.div
            animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute w-full h-full rounded-full blur-[4px]"
            style={{ backgroundColor: statusColor }}
          />
          <div 
            className="relative w-2 h-2 rounded-full shadow-[0_0_5px_currentColor]" 
            style={{ backgroundColor: statusColor, color: statusColor }}
          />
        </div>

        {/* Content Layer (3D Pop) */}
        <div 
          className="relative z-40 flex flex-col items-center justify-center h-full w-full pointer-events-none" 
          style={{ transform: "translateZ(35px)" }}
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
