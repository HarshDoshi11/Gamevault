import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

const AchievementToast = ({ queue }) => {
  const [displayQueue, setDisplayQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (queue.length > 0) {
      setDisplayQueue((prev) => [...prev, ...queue]);
    }
  }, [queue]);

  useEffect(() => {
    if (displayQueue.length > 0 && !isVisible) {
      setIsVisible(true);
      setProgress(0);
      setCurrentIndex(0);

      // Trigger confetti
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { x: 0.85, y: 0.1 },
        colors: ['#a78bfa', '#00d4ff', '#fbbf24', '#f87171'],
        startVelocity: 35,
        gravity: 0.8,
      });

      // Start progress bar animation
      const startTime = Date.now();
      const duration = 4500; // 4.5 seconds

      const updateProgress = () => {
        const elapsed = Date.now() - startTime;
        const newProgress = Math.min(elapsed / duration, 1);
        setProgress(newProgress);

        if (newProgress < 1) {
          requestAnimationFrame(updateProgress);
        } else {
          // Auto-dismiss after 4.5s
          setDisplayQueue((prev) => {
            const newQueue = prev.slice(1);
            if (newQueue.length > 0) {
              setTimeout(() => setIsVisible(true), 500);
            }
            return newQueue;
          });
          setIsVisible(false);
          setCurrentIndex(0);
        }
      };

      requestAnimationFrame(updateProgress);
    }
  }, [displayQueue, isVisible]);

  const current = displayQueue[currentIndex];

  if (!current || !isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: 120, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 120, opacity: 0 }}
        transition={{
          type: 'spring',
          stiffness: 280,
          damping: 24,
        }}
        className="fixed top-6 right-6 z-[9999] w-[300px] p-5 rounded-xl bg-[rgba(10,10,24,0.97)] backdrop-blur-[16px] border border-white/10 shadow-[0_0_24px_rgba(0,0,0,0.5)]"
        style={{
          borderColor: `${current.color}40`,
          boxShadow: `0 0 24px ${current.color}25`,
        }}
      >
        <div className="flex items-start gap-4">
          <div
            className="w-11 h-11 rounded-full flex items-center justify-center text-2xl"
            style={{ backgroundColor: `${current.color}15` }}
          >
            {current.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div
              className="text-xs font-bold tracking-widest uppercase mb-1"
              style={{ color: current.color }}
            >
              ACHIEVEMENT UNLOCKED
            </div>
            <div className="text-base font-bold text-white mb-1 truncate">
              {current.name}
            </div>
            <div className="text-sm text-white/60 leading-tight">
              {current.desc}
            </div>
          </div>
        </div>
        <div className="mt-4 w-full h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: current.color }}
            initial={{ width: '100%' }}
            animate={{ width: `${(1 - progress) * 100}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AchievementToast;