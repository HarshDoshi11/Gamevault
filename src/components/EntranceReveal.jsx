import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Cinematic entrance reveal that plays once when the vault first loads.
 * Shows a dramatic "ENTERING THE VAULT" sequence with glitch effects.
 */
export function EntranceReveal({ onComplete }) {
  const [phase, setPhase] = useState(0); // 0=logo, 1=glitch, 2=wipe, 3=done

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 600);   // Start glitch
    const t2 = setTimeout(() => setPhase(2), 1800);  // Start wipe
    const t3 = setTimeout(() => setPhase(3), 2800);  // Done
    const t4 = setTimeout(() => onComplete?.(), 3200); // Fully remove
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {phase < 3 && (
        <motion.div
          key="entrance-reveal"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: '#05050a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            fontFamily: "'Syne', sans-serif",
          }}
        >
          {/* Scanline overlay */}
          <div style={{
            position: 'absolute', inset: 0,
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='2' height='4'%3E%3Crect x='0' y='2' width='2' height='2' fill='rgba(0,0,0,0.15)'/%3E%3C/svg%3E")`,
            opacity: 0.06,
            pointerEvents: 'none',
            zIndex: 2,
          }} />

          {/* Radial glow */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: phase >= 1 ? 0.4 : 0.15, scale: phase >= 1 ? 1.5 : 0.8 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              width: '80vw',
              height: '80vw',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(0,212,255,0.15) 0%, rgba(139,92,246,0.08) 40%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />

          {/* Top wipe */}
          <motion.div
            initial={{ y: 0 }}
            animate={{ y: phase >= 2 ? '-100%' : 0 }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '50%',
              background: '#05050a',
              zIndex: 10,
              borderBottom: '1px solid rgba(0,212,255,0.2)',
            }}
          />
          {/* Bottom wipe */}
          <motion.div
            initial={{ y: 0 }}
            animate={{ y: phase >= 2 ? '100%' : 0 }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '50%',
              background: '#05050a',
              zIndex: 10,
              borderTop: '1px solid rgba(139,92,246,0.2)',
            }}
          />

          {/* Center content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{
              opacity: phase >= 2 ? 0 : 1,
              scale: phase >= 1 ? 1.05 : 1,
              y: phase >= 2 ? -30 : 0,
            }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            style={{
              textAlign: 'center',
              zIndex: 20,
              position: 'relative',
            }}
          >
            {/* Horizontal line */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              style={{
                width: 120,
                height: 1,
                background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.6), transparent)',
                margin: '0 auto 16px',
              }}
            />

            {/* GAME VAULT text */}
            <motion.h1
              initial={{ opacity: 0, y: 10, letterSpacing: '0.5em' }}
              animate={{
                opacity: phase >= 1 ? [1, 0.7, 1, 0.85, 1] : 1,
                y: 0,
                letterSpacing: '0.25em',
              }}
              transition={{ duration: 0.6 }}
              style={{
                fontFamily: "'Syne', sans-serif",
                fontWeight: 800,
                fontSize: 'clamp(2rem, 6vw, 4rem)',
                color: '#fff',
                lineHeight: 0.9,
                margin: 0,
                textShadow: phase >= 1
                  ? '0 0 40px rgba(0,212,255,0.3), 0 0 80px rgba(139,92,246,0.15)'
                  : 'none',
              }}
            >
              GAME
              <br />
              <span style={{ color: '#00d4ff' }}>VAULT</span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: phase >= 1 ? 1 : 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              style={{
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.35em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.35)',
                marginTop: 16,
              }}
            >
              Entering the vault…
            </motion.p>

            {/* Bottom line */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: phase >= 1 ? 1 : 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              style={{
                width: 80,
                height: 1,
                background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.5), transparent)',
                margin: '14px auto 0',
              }}
            />
          </motion.div>

          {/* Glitch flicker overlay */}
          {phase === 1 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.08, 0, 0.04, 0, 0.06, 0] }}
              transition={{ duration: 0.8, times: [0, 0.1, 0.2, 0.4, 0.5, 0.7, 1] }}
              style={{
                position: 'absolute',
                inset: 0,
                background: '#00d4ff',
                zIndex: 15,
                pointerEvents: 'none',
                mixBlendMode: 'overlay',
              }}
            />
          )}

          {/* Inline keyframes for glitch text */}
          <style>{`
            @keyframes entrance-glitch {
              0%, 100% { transform: translate(0); }
              20% { transform: translate(-2px, 1px); }
              40% { transform: translate(2px, -1px); }
              60% { transform: translate(-1px, -1px); }
              80% { transform: translate(1px, 1px); }
            }
          `}</style>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
