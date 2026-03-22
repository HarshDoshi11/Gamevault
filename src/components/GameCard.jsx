import { useRef, useState } from 'react';
import { motion, useMotionValue, useTransform, useSpring, useReducedMotion, AnimatePresence } from 'framer-motion';
import { Clock, Star, Info, Edit2 } from 'lucide-react';

export function GameCard({ game, index, transitionType, hoveredCardId, setHoveredCardId }) {
  const cardRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 20, stiffness: 300, mass: 0.5 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [-1, 1], [6, -6]);
  const rotateY = useTransform(smoothX, [-1, 1], [-10, 10]);

  const isExpanded = hoveredCardId === game.id;
  const isDimmed = hoveredCardId && hoveredCardId !== game.id;
  const isTouch = shouldReduceMotion || (typeof window !== 'undefined' && window.matchMedia("(pointer: coarse)").matches);

  const handleMouseEnter = () => {
    if (!isTouch && setHoveredCardId) setHoveredCardId(game.id);
  };

  const handleMouseLeave = () => {
    if (isTouch) return;
    if (setHoveredCardId) setHoveredCardId(null);
    mouseX.set(0); 
    mouseY.set(0);
  };

  const handleMouseMove = (e) => {
    if (shouldReduceMotion || !cardRef.current || !isExpanded) return;
    const { left, top, width, height } = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - left - width / 2) / (width / 2);
    const y = (e.clientY - top - height / 2) / (height / 2);
    mouseX.set(x);
    mouseY.set(y);
  };

  const statusColors = {
    playing: '#55e8a0', completed: '#5599e8', dropped: '#e85a5a',
    wishlist: '#e8c06a', backlog: '#f0f0f8',
  };
  const statusColor = statusColors[game?.status] || '#00d4ff';

  // Entry transitions
  const [randX] = useState(() => (Math.random() - 0.5) * 3000);
  const [randY] = useState(() => (Math.random() - 0.5) * 3000);
  const [randR] = useState(() => (Math.random() - 0.5) * 1080);
  
  let initial = { opacity: 0, y: -150, scale: 1.1, x: 0, rotate: 0 };
  let exit = { opacity: 0, scale: 0.95, x: 0, y: 0, rotate: 0 };
  let transitionOpts = { type: 'spring', stiffness: 400, damping: 28, delay: index * 0.04 };
  let exitTransition = { duration: 0.3 };

  if (transitionType === 'all') {
    initial = { opacity: 0, scale: 0.2, x: 0, y: 0, rotate: 0 };
    exit = { opacity: 0, x: randX, y: randY, rotate: randR, scale: 0.5 };
    exitTransition = { duration: 0.6, ease: "easeIn" };
    transitionOpts = { type: 'spring', stiffness: 300, damping: 25, delay: index * 0.03 };
  } else if (transitionType === 'playing') {
    exit = { opacity: 0 }; exitTransition = { duration: 0.05 };
  } else if (transitionType === 'completed') {
    initial = { opacity: 0, scale: 0.9, y: 20 };
  } else if (transitionType === 'dropped') {
    exit = { opacity: 0 }; exitTransition = { duration: 0 }; transitionOpts.delay = 0;
  } else if (transitionType === 'backlog') {
    initial = { opacity: 0, scale: 0.4, y: 0 };
    exit = { opacity: 0, scale: 1.8, y: 0 };
    exitTransition = { duration: 0.6, ease: "easeIn" };
    transitionOpts = { type: 'spring', stiffness: 200, damping: 25, delay: index * 0.05 };
  } else if (transitionType === 'wishlist') {
    initial = { opacity: 0, scale: 1.5, y: -50 };
  }

  if (shouldReduceMotion) {
    initial = { opacity: 0, scale: 1, x: 0, y: 0 };
    exit = { opacity: 0, scale: 1, x: 0, y: 0 };
  }

  const contentVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.div
      layout
      initial={initial}
      animate={{ opacity: 1, y: 0, scale: 1, x: 0, rotate: 0 }}
      exit={exit}
      transition={{ ...transitionOpts, exit: exitTransition }}
      className="relative w-full aspect-[3/4] perspective-1000"
      style={{ zIndex: isExpanded ? 50 : 1 }}
    >
      <motion.div
        layout
        ref={cardRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseMove={handleMouseMove}
        animate={{
          opacity: isDimmed ? 0.35 : 1,
          scale: isExpanded ? 1.18 : isDimmed ? 0.96 : 1,
        }}
        transition={{ type: 'spring', stiffness: 280, damping: 26 }}
        style={shouldReduceMotion ? {} : { 
          rotateX: isExpanded ? rotateX : 0, 
          rotateY: isExpanded ? rotateY : 0, 
          transformStyle: "preserve-3d" 
        }}
        className={`absolute inset-0 w-full h-full rounded-xl flex flex-col overflow-hidden bg-[#0d0d1a] transition-shadow duration-300 ${
           isExpanded ? 'shadow-[0_20px_40px_rgba(0,0,0,0.8),0_0_20px_rgba(0,212,255,0.15)] ring-1 ring-[#00d4ff]/20' : 'shadow-lg cursor-pointer'
        }`}
      >
        {/* Steam CDN Cinematic Assets */}
        {isExpanded && !isTouch && game?.steamAppId && (
          <motion.div
             initial={{ opacity: 0 }} 
             animate={{ opacity: 1 }} 
             exit={{ opacity: 0 }} 
             transition={{ duration: 0.4 }}
             className="absolute inset-0 z-0 pointer-events-none"
          >
            {/* Background art */}
            <motion.img 
              src={`https://cdn.akamai.steamstatic.com/steam/apps/${game.steamAppId}/library_hero.jpg`}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover"
              style={{ filter: 'brightness(0.5)' }}
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            />
            {/* Character overlay on right */}
            <img 
              src={`https://cdn.akamai.steamstatic.com/steam/apps/${game.steamAppId}/library_600x900.jpg`}
              loading="lazy"
              className="absolute right-0 bottom-0 h-full w-[80%] object-cover object-right-bottom"
              style={{ 
                 WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 50%)',
                 maskImage: 'linear-gradient(to right, transparent 0%, black 50%)' 
              }}
            />
          </motion.div>
        )}

        {/* Maintain readability gradient overlay */}
        <div className={`absolute inset-0 bg-gradient-to-b from-transparent to-[#05050a] pointer-events-none ${isExpanded ? 'opacity-80' : 'opacity-90'} z-10 transition-opacity`} />
        
        {/* Specular 3D Highlight */}
        {isExpanded && !isTouch && (
            <motion.div
              className="absolute pointer-events-none z-50 mix-blend-screen opacity-15"
              style={{
                width: 120, height: 120, borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255,255,255,1) 0%, transparent 70%)',
                // Offset the center based on container size dynamically
                left: useTransform(smoothX, [-1, 1], [-60, 200]),
                top: useTransform(smoothY, [-1, 1], [-60, 200]),
              }}
            />
        )}

        {/* Main Interface Content */}
        <div className="relative z-20 flex flex-col justify-end h-full p-4" style={shouldReduceMotion ? {} : { transform: "translateZ(30px)" }}>
           {isExpanded ? (
               <motion.div 
                 initial="hidden" animate="visible" exit="hidden"
                 variants={{ visible: { transition: { staggerChildren: 0.04 } } }}
                 className="flex flex-col gap-1 w-full"
               >
                 <motion.div variants={contentVariants} className="flex items-center gap-2 mb-2">
                   <div className="w-2 h-2 rounded-full shadow-[0_0_5px_currentColor]" style={{ backgroundColor: statusColor, color: statusColor }} />
                   <span className="text-[0.5rem] font-bold tracking-widest uppercase" style={{ color: statusColor }}>{game.status}</span>
                 </motion.div>
                 
                 <motion.h3 variants={contentVariants} className="font-heading text-xl text-white font-bold drop-shadow-lg leading-tight mb-1 truncate">{game.name}</motion.h3>
                 
                 <motion.p variants={contentVariants} className="text-white/40 text-[9px] font-medium tracking-wide mb-3 truncate">ACTION • RECORDED</motion.p>
                 
                 <motion.div variants={contentVariants} className="flex items-center gap-1 mb-3 text-[#e8c06a]">
                    <Star className="w-3 h-3 fill-current" /><Star className="w-3 h-3 fill-current" /><Star className="w-3 h-3 fill-current" /><Star className="w-3 h-3 opacity-30" />
                 </motion.div>

                 <motion.div variants={contentVariants} className="w-full h-[2px] bg-white/10 rounded-full mb-4 overflow-hidden">
                    <div className="h-full rounded-full shadow-[0_0_10px_currentColor]" style={{ 
                      width: game.status==='completed'?'100%':game.status==='playing'?'45%':'0%', 
                      backgroundColor: statusColor, color: statusColor 
                    }} />
                 </motion.div>

                 <motion.div variants={contentVariants} className="flex items-center gap-2">
                    <button className="flex-1 bg-white/10 hover:bg-white/20 border border-white/10 text-white text-[9px] font-bold tracking-wider uppercase py-2 rounded flex items-center justify-center gap-1 transition-colors">
                      <Info className="w-3 h-3" /> View
                    </button>
                    <button className="w-8 h-8 shrink-0 bg-white/5 hover:bg-white/15 border border-white/10 text-white rounded flex items-center justify-center transition-colors">
                      <Edit2 className="w-3 h-3" />
                    </button>
                 </motion.div>
               </motion.div>
           ) : (
               <div className="flex flex-col items-center">
                  <div className="absolute top-3 right-3 z-40 flex items-center justify-center">
                    <div className="relative w-2 h-2 rounded-full shadow-[0_0_5px_currentColor]" style={{ backgroundColor: statusColor, color: statusColor }} />
                  </div>
                  <h3 className="font-heading text-lg text-center text-white break-words drop-shadow-lg">{game.name}</h3>
               </div>
           )}
        </div>
      </motion.div>
    </motion.div>
  );
}
