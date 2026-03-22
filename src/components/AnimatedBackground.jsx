import { motion } from 'framer-motion';

export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 z-[-15] overflow-hidden pointer-events-none bg-[#05050a]">
      {/* Cyan Orb moving in a circular path */}
      <motion.div
        animate={{
          rotate: 360,
        }}
        transition={{
          duration: 40,
          repeat: Infinity,
          ease: "linear"
        }}
        className="absolute top-1/2 left-1/2 w-[80vw] h-[80vw] -ml-[40vw] -mt-[40vw] opacity-20"
      >
        <div className="absolute top-[-10%] left-[20%] w-full h-full rounded-full bg-[radial-gradient(circle,rgba(0,212,255,0.15)_0%,transparent_50%)] blur-[120px]" />
      </motion.div>

      {/* Violet Orb moving in opposite circular path */}
      <motion.div
        animate={{
          rotate: -360,
        }}
        transition={{
          duration: 45,
          repeat: Infinity,
          ease: "linear"
        }}
        className="absolute top-1/2 left-1/2 w-[80vw] h-[80vw] -ml-[40vw] -mt-[40vw] opacity-20"
      >
        <div className="absolute bottom-[-10%] right-[20%] w-full h-full rounded-full bg-[radial-gradient(circle,rgba(111,0,255,0.15)_0%,transparent_50%)] blur-[120px]" />
      </motion.div>

      {/* Scanline Texture Overlay (3% opacity) */}
      <div 
        className="absolute inset-0 z-[-10] opacity-[0.03] mix-blend-overlay"
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, transparent, transparent 1px, #fff 1px, #fff 2px)`
        }}
      />
    </div>
  );
}
