import { useRef, useState } from 'react';
import { motion, useMotionValue, useTransform, useSpring, useMotionTemplate } from 'framer-motion';

export function GameCard({ game, index }) {
  const cardRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 20, stiffness: 200, mass: 0.5 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [-1, 1], [15, -15]);
  const rotateY = useTransform(smoothX, [-1, 1], [-15, 15]);

  const glowX = useTransform(smoothX, [-1, 1], [0, 100]);
  const glowY = useTransform(smoothY, [-1, 1], [0, 100]);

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
    playing: 'rgba(85,232,160,0.8)',
    completed: 'rgba(85,153,232,0.8)',
    dropped: 'rgba(232,90,90,0.8)',
    wishlist: 'rgba(232,192,106,0.8)',
    backlog: 'rgba(255,255,255,0.4)',
  };
  const statusGlow = statusColors[game?.status] || 'rgba(0,240,255,0.5)';

  const bgTemplate = useMotionTemplate`radial-gradient(circle 120px at ${glowX}% ${glowY}%, ${statusGlow}, transparent 80%)`;
  const maskTemplate = useMotionTemplate`radial-gradient(circle 150px at ${glowX}% ${glowY}%, black 20%, transparent 100%)`;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 40, scale: 0.9 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -50px 0px" }}
      transition={{ duration: 0.5, delay: index * 0.1, type: 'spring' }}
      className="perspective-1000"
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
        className="relative group cursor-pointer glass-panel aspect-[3/4] rounded-2xl flex flex-col justify-end overflow-hidden p-4 border border-white/5 bg-space-800/80 transition-shadow hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
      >
        {/* Glow effect that tracks mouse */}
        {isHovered && (
          <motion.div
            className="absolute inset-0 z-0 opacity-40 mix-blend-screen pointer-events-none"
            style={{ background: bgTemplate }}
          />
        )}
        
        {/* Border glow */}
        {isHovered && (
          <motion.div 
            className="absolute inset-0 z-10 rounded-2xl border-2 pointer-events-none"
            style={{ 
              borderColor: statusGlow,
              opacity: 0.8,
              maskImage: maskTemplate,
              WebkitMaskImage: maskTemplate
            }}
          />
        )}

        <div 
          className="relative z-20 flex flex-col items-center justify-center h-full w-full pointer-events-none" 
          style={{ transform: "translateZ(40px)" }}
        >
          {game?.name ? (
             <h3 className="font-heading text-3xl text-center break-words drop-shadow-md">{game.name}</h3>
          ) : (
            <p className="text-space-600 text-sm font-medium tracking-wider uppercase">Empty Slot</p>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
