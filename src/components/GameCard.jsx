import { useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

export function GameCard({ game, index, transitionType }) {
  const cardRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const isTouch = shouldReduceMotion || (typeof window !== 'undefined' && window.matchMedia("(pointer: coarse)").matches);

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

  return (
    <motion.div
      layout
      initial={initial}
      animate={{ opacity: 1, y: 0, scale: 1, x: 0, rotate: 0 }}
      exit={exit}
      transition={{ ...transitionOpts, exit: exitTransition }}
      className="relative w-full aspect-[3/4] perspective-1000"
      style={{ zIndex: isHovered && !isTouch ? 50 : 1 }}
    >
      <motion.div
        ref={cardRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        animate={{
          y: isHovered && !isTouch ? -6 : 0,
          boxShadow: isHovered && !isTouch 
            ? \`0 0 0 1px \${statusColor}, 0 12px 40px \${statusColor}33\` 
            : '0 10px 20px rgba(0,0,0,0.5)',
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className="w-full h-full rounded-xl flex flex-col overflow-hidden bg-[#0d0d1a] relative cursor-pointer"
      >
        {/* Steam CDN Header Art Peek */}
        <AnimatePresence>
          {isHovered && !isTouch && game?.steamAppId && (
            <motion.img 
               initial={{ opacity: 0 }} 
               animate={{ opacity: 1 }} 
               exit={{ opacity: 0 }} 
               transition={{ duration: 0.25 }}
               src={\`https://cdn.akamai.steamstatic.com/steam/apps/\${game.steamAppId}/header.jpg\`}
               loading="lazy"
               className="absolute inset-0 w-full h-full object-cover z-0"
            />
          )}
        </AnimatePresence>

        {/* Readability gradient */}
        <div className={\`absolute inset-0 bg-gradient-to-b from-transparent to-[#05050a] pointer-events-none transition-opacity duration-300 \${isHovered && game?.steamAppId ? 'opacity-55' : 'opacity-90'} z-10\`} />

        {/* Content Structure */}
        <div className="relative z-20 flex flex-col justify-end h-full p-4 pointer-events-none">
           <div className="flex items-center justify-between mb-3 w-full">
             <div className="w-2 h-2 rounded-full shadow-[0_0_5px_currentColor]" style={{ backgroundColor: statusColor, color: statusColor }} />
           </div>
           
           <h3 className={\`font-heading text-lg lg:text-xl text-left break-words drop-shadow-lg transition-colors duration-300 \${isHovered ? 'text-white' : 'text-white/80'}\`}>{game.name}</h3>

           {/* Revealing Subtext */}
           <AnimatePresence>
             {isHovered && !isTouch && (
                <motion.div 
                   initial={{ opacity: 0, height: 0 }} 
                   animate={{ opacity: 1, height: 'auto' }} 
                   exit={{ opacity: 0, height: 0 }} 
                   className="text-[9px] text-white/50 tracking-widest mt-1 font-mono uppercase overflow-hidden"
                >
                   ACTION • DEVELOPER • 2026
                </motion.div>
             )}
           </AnimatePresence>
        </div>

        {/* Sweeping Scanline */}
        <AnimatePresence>
          {isHovered && !isTouch && (
            <motion.div
               initial={{ scaleX: 0 }}
               animate={{ scaleX: 1 }}
               exit={{ opacity: 0, scaleX: 0 }}
               transition={{ duration: 0.3, ease: "easeOut" }}
               className="absolute bottom-0 left-0 w-full h-[1px] z-50 pointer-events-none"
               style={{ backgroundColor: statusColor, boxShadow: \`0 0 10px \${statusColor}\`, transformOrigin: 'left' }}
            />
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
