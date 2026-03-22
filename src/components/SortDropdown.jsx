import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { SORT_OPTIONS } from '../utils/gameSort';

function useNarrowScreen() {
  const [narrow, setNarrow] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 640px)').matches : false
  );
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)');
    const fn = () => setNarrow(mq.matches);
    fn();
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);
  return narrow;
}

const panelTransition = { type: 'spring', stiffness: 300, damping: 28 };

const listVariants = {
  open: {
    transition: { staggerChildren: 0.03, delayChildren: 0.02 },
  },
  closed: {
    transition: { staggerChildren: 0, staggerDirection: -1 },
  },
};

const rowVariants = {
  open: { opacity: 1, x: 0 },
  closed: { opacity: 0, x: -6 },
};

export function SortDropdown({ value, onChange }) {
  const narrow = useNarrowScreen();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const current = SORT_OPTIONS.find((o) => o.id === value) || SORT_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  if (narrow) {
    return (
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="appearance-none bg-white/[0.04] border border-white/15 text-white text-[0.72rem] tracking-wider pl-4 pr-10 py-3 rounded-full outline-none focus:border-cyan-400/35 cursor-pointer min-w-[160px]"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/35 pointer-events-none" />
      </div>
    );
  }

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 text-[0.72rem] font-bold tracking-wider uppercase px-4 py-3 rounded-full border border-white/15 bg-white/[0.04] text-white/80 hover:text-white hover:border-white/25 transition-colors min-w-[180px] justify-between"
        aria-expanded={open}
        aria-haspopup="listbox"
      >
        <span className="truncate text-left">{current.label}</span>
        <ChevronDown
          className={`w-4 h-4 text-white/40 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0 }}
            transition={panelTransition}
            style={{
              transformOrigin: 'top center',
              background: 'rgba(8,8,20,0.97)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 8,
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              boxShadow: '0 16px 48px rgba(0,0,0,0.55)',
            }}
            className="absolute right-0 top-full mt-2 z-50 min-w-full py-1 overflow-hidden"
            role="listbox"
          >
            <motion.ul
              className="py-1"
              variants={listVariants}
              initial="closed"
              animate="open"
              exit="closed"
            >
              {SORT_OPTIONS.map((o) => {
                const sel = o.id === value;
                return (
                  <motion.li key={o.id} variants={rowVariants} transition={{ duration: 0.18 }}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={sel}
                      onClick={() => {
                        onChange(o.id);
                        setOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-3 text-left text-[0.72rem] tracking-wide pl-3 pr-4 py-2.5 border-l-2 transition-colors ${
                        sel
                          ? 'bg-cyan-400/10 border-cyan-400 text-white'
                          : 'border-transparent text-white/75 hover:bg-cyan-400/10 hover:border-cyan-400'
                      }`}
                    >
                      <span>{o.label}</span>
                      {sel ? <Check className="w-4 h-4 text-cyan-400 shrink-0" strokeWidth={2.5} /> : null}
                    </button>
                  </motion.li>
                );
              })}
            </motion.ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
