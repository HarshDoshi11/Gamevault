import { useEffect, useState, useRef } from 'react';
import { animate, motion, useInView } from 'framer-motion';
import { formatHoursDisplay } from '../utils/hoursDisplay';

export function AnimatedHoursTotal({ value, className }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const [display, setDisplay] = useState(() => formatHoursDisplay(0));
  const fromRef = useRef(0);

  useEffect(() => {
    if (!isInView) return;
    const duration = fromRef.current === 0 && value > 0 ? 1.8 : 0.45;
    const controls = animate(fromRef.current, value, {
      duration,
      ease: 'easeOut',
      onUpdate: (latest) => setDisplay(formatHoursDisplay(latest)),
      onComplete: () => {
        fromRef.current = value;
        setDisplay(formatHoursDisplay(value));
      },
    });
    return () => controls.stop();
  }, [value, isInView]);

  return (
    <motion.span ref={ref} className={className}>
      {display}
    </motion.span>
  );
}
