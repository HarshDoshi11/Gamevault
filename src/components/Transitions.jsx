import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

export function TVStatic() {
  const canvasRef = useRef(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let frameId;
    
    // Scale down for pixelated look and performance
    canvas.width = window.innerWidth / 4;
    canvas.height = window.innerHeight / 4;
    
    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      const idata = ctx.createImageData(w, h);
      const buffer32 = new Uint32Array(idata.data.buffer);
      for (let i = 0; i < buffer32.length; i++) {
        buffer32[i] = Math.random() < 0.5 ? 0xff000000 : 0xffffffff;
      }
      ctx.putImageData(idata, 0, 0);
      frameId = requestAnimationFrame(render);
    };
    render();
    
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <motion.canvas 
      ref={canvasRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 0.6 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.05 }}
      style={{ imageRendering: 'pixelated' }}
      className="fixed inset-0 w-full h-full z-[100] mix-blend-screen pointer-events-none"
    />
  );
}

export function CRTPower() {
  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
      className="fixed inset-0 z-[100] bg-[#05050a] pointer-events-none flex flex-col items-center justify-center m-0 p-0"
    >
      <motion.div 
        animate={{ 
          height: ['100vh', '4px', '100vh'], 
          backgroundColor: ['#ffffff', '#fff', 'rgba(85,232,160,0.1)'] 
        }}
        transition={{ duration: 0.6, times: [0, 0.5, 1], ease: "anticipate" }}
        className="w-full bg-white shadow-[0_0_30px_5px_#55e8a0]"
      />
    </motion.div>
  );
}

export function TrophyBurst() {
  return (
    <div className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center overflow-hidden">
      {/* Radial Gold Burst */}
      <motion.div
        initial={{ scale: 0, opacity: 1 }}
        animate={{ scale: 5, opacity: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="absolute w-[500px] h-[500px] rounded-full bg-[radial-gradient(circle,rgba(232,192,106,1)_0%,transparent_70%)] mix-blend-screen"
      />
      {/* Full screen white flash */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 0] }}
        transition={{ duration: 0.15, times: [0, 0.4, 1] }}
        className="absolute inset-0 bg-white mix-blend-overlay"
      />
      {/* Shimmer sweep left to right */}
      <motion.div
        initial={{ x: '-100%' }}
        animate={{ x: '100%' }}
        transition={{ duration: 0.8, ease: "easeInOut", delay: 0.2 }}
        className="absolute inset-0 w-[150%] bg-gradient-to-r from-transparent via-[#e8c06a]/30 to-transparent skew-x-[-20deg]"
      />
    </div>
  );
}

export function StarScatter({ originX, originY }) {
  const [stars, setStars] = useState([]);
  
  useEffect(() => {
    // Generate random particles bursting from the coordinate
    const newStars = Array.from({ length: 40 }).map((_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const velocity = 200 + Math.random() * 800;
      return {
        id: i,
        x: Math.cos(angle) * velocity,
        y: Math.sin(angle) * velocity,
        scale: Math.random() * 1.5 + 0.5,
        rotation: (Math.random() - 0.5) * 720
      };
    });
    setStars(newStars);
  }, []);

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none overflow-hidden">
      {stars.map((star) => (
        <motion.div
          key={star.id}
          initial={{ x: originX, y: originY, scale: 0, rotate: 0, opacity: 1 }}
          animate={{ x: originX + star.x, y: originY + star.y, scale: star.scale, rotate: star.rotation, opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="absolute w-6 h-6 text-[#e8c06a]"
        >
          {/* Simple star SVG */}
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
        </motion.div>
      ))}
    </div>
  );
}
