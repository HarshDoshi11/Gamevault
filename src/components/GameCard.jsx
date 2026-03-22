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

  const [origin, setOrigin] = useState('center');

  const handleMouseEnter = (e) => {
    if (isTouch) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ww = window.innerWidth;
    
    // Dynamic breakout origin detection to avoid clipping screen edges
    if (rect.left < ww * 0.2) setOrigin('left');
    else if (rect.right > ww * 0.8) setOrigin('right');
    else setOrigin('center');
    
    if (setHoveredCardId) setHoveredCardId(game.id);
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

  // Entry transitions (kept from prior version)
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
    // Outer placeholder maintains grid structure during absolute breakout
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
          scale: isDimmed ? 0.96 : 1,
          top: isExpanded ? '-30%' : '0%',
          left: isExpanded ? (origin === 'left' ? '0%' : origin === 'right' ? 'auto' : '-60%') : '0%',
          right: isExpanded ? (origin === 'right' ? '0%' : 'auto') : 'auto',
          width: isExpanded ? '220%' : '100%',
          height: isExpanded ? '160%' : '100%',
        }}
        transition={{ type: 'spring', stiffness: 280, damping: 26 }}
        style={shouldReduceMotion ? {} : { 
          rotateX: isExpanded ? rotateX : 0, 
          rotateY: isExpanded ? rotateY : 0, 
          transformStyle: "preserve-3d" 
        }}
        className={`absolute rounded-xl flex flex-col overflow-hidden bg-[#0d0d1a] transition-shadow duration-300 ${
           isExpanded ? 'z-50 shadow-[0_30px_60px_rgba(0,0,0,0.8),0_0_40px_rgba(0,212,255,0.2)]' : 'z-10 shadow-lg cursor-pointer'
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
            {/* Ken Burns Background */}
            <motion.img 
              src={`https://cdn.akamai.steamstatic.com/steam/apps/${game.steamAppId}/library_hero.jpg`}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover"
              style={{ filter: 'brightness(0.5)' }}
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            />
            {/* Character Mask Overlay */}
            <img 
              src={`https://cdn.akamai.steamstatic.com/steam/apps/${game.steamAppId}/library_600x900.jpg`}
              loading="lazy"
              className="absolute right-0 bottom-0 h-[120%] object-contain"
              style={{ 
                 WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 25%)',
                 maskImage: 'linear-gradient(to right, transparent 0%, black 25%)' 
              }}
            />
          </motion.div>
        )}

        {/* Fallback gradient / Overlay gradient */}
        <div className={`absolute inset-0 bg-gradient-to-b from-transparent to-[#05050a] pointer-events-none ${isExpanded ? 'opacity-90 md:opacity-75' : 'opacity-90'} z-10 transition-opacity`} />
        
        {/* Specular 3D Highlight Tracker */}
        {isExpanded && !isTouch && (
            <motion.div
              className="absolute pointer-events-none z-50 mix-blend-screen opacity-15"
              style={{
                width: 120, height: 120, borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255,255,255,1) 0%, transparent 70%)',
                // Offset the center based on container size
                left: useTransform(smoothX, [-1, 1], [-60, 200]),
                top: useTransform(smoothY, [-1, 1], [-60, 200]),
              }}
            />
        )}

        {/* Actionable Content Layer */}
        <div className="relative z-20 flex flex-col justify-end h-full p-4 lg:p-6" style={shouldReduceMotion ? {} : { transform: "translateZ(30px)" }}>
           {isExpanded ? (
               <motion.div 
                 initial="hidden" animate="visible" exit="hidden"
                 variants={{ visible: { transition: { staggerChildren: 0.04 } } }}
                 className="flex flex-col gap-1 w-3/4 max-w-[280px]"
               >
                 <motion.div variants={contentVariants} className="flex items-center gap-2 mb-2">
                   <div className="w-2 h-2 rounded-full shadow-[0_0_5px_currentColor]" style={{ backgroundColor: statusColor, color: statusColor }} />
                   <span className="text-[0.6rem] font-bold tracking-widest uppercase" style={{ color: statusColor }}>{game.status}</span>
                 </motion.div>
                 
                 <motion.h3 variants={contentVariants} className="font-heading text-3xl lg:text-4xl text-white font-bold drop-shadow-lg leading-tight mb-1">{game.name}</motion.h3>
                 
                 <motion.p variants={contentVariants} className="text-white/40 text-[10px] lg:text-xs font-medium tracking-wide mb-4">STUDIO • ACTION • DEFAULT</motion.p>
                 
                 <motion.div variants={contentVariants} className="flex items-center gap-1 mb-4 text-[#e8c06a]">
                    <Star className="w-3 h-3 fill-current" /><Star className="w-3 h-3 fill-current" /><Star className="w-3 h-3 fill-current" /><Star className="w-3 h-3 fill-current" /><Star className="w-3 h-3 opacity-30" />
                 </motion.div>
                 
                 <motion.div variants={contentVariants} className="flex items-center gap-2 text-white/50 text-xs mb-6 font-mono">
                    <Clock className="w-3 h-3" /> {Math.floor(Math.random() * 50) + 1} hrs on record
                 </motion.div>

                 {/* Progress Line */}
                 <motion.div variants={contentVariants} className="w-full h-[2px] bg-white/10 rounded-full mb-6 overflow-hidden">
                    <div className="h-full rounded-full shadow-[0_0_10px_currentColor]" style={{ 
                      width: game.status==='completed'?'100%':game.status==='playing'?'45%':'0%', 
                      backgroundColor: statusColor, color: statusColor 
                    }} />
                 </motion.div>

                 {/* CTA Buttons */}
                 <motion.div variants={contentVariants} className="flex items-center gap-3">
                    <button className="flex-1 bg-white/10 hover:bg-white/20 border border-white/10 text-white text-[10px] lg:text-xs font-bold tracking-wider uppercase py-3 rounded flex items-center justify-center gap-2 transition-colors">
                      <Info className="w-4 h-4" /> View Details
                    </button>
                    <button className="w-10 h-10 shrink-0 bg-white/5 hover:bg-white/15 border border-white/10 text-white rounded flex items-center justify-center transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                 </motion.div>
               </motion.div>
           ) : (
               <div className="flex flex-col items-center">
                  <div className="absolute top-3 right-3 z-40 flex items-center justify-center">
                    <div className="relative w-2 h-2 rounded-full shadow-[0_0_5px_currentColor]" style={{ backgroundColor: statusColor, color: statusColor }} />
                  </div>
                  <h3 className="font-heading text-lg lg:text-xl text-center text-white break-words drop-shadow-lg">{game.name}</h3>
               </div>
           )}
        </div>
      </motion.div>
    </motion.div>
  );
}
