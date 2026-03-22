import { useState } from 'react';
import { motion } from 'framer-motion';

export function Header() {
  const [activeTab, setActiveTab] = useState('all');
  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'playing', label: 'Playing' },
    { id: 'completed', label: 'Completed' },
    { id: 'dropped', label: 'Dropped' },
    { id: 'backlog', label: 'Backlog' },
    { id: 'wishlist', label: 'Wishlist' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-[62px] px-8 flex items-center justify-between bg-gradient-to-b from-space-900/95 to-transparent backdrop-blur-md border-b border-white/5">
      <div className="font-heading text-3xl tracking-[0.22em] text-white">
        VAULT<span className="text-[#e8c06a]">.</span>
      </div>
      
      <nav className="hidden md:flex gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-1.5 rounded text-[0.72rem] font-medium tracking-wide uppercase transition-all duration-200 relative ${
              activeTab === tab.id
                ? 'text-[#e8c06a]'
                : 'text-white/50 hover:text-white hover:bg-white/5'
            }`}
          >
            {activeTab === tab.id && (
              <motion.div
                layoutId="nav-pill"
                className="absolute inset-0 rounded bg-[#e8c06a]/10 border border-[#e8c06a]/30"
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        ))}
      </nav>

      <button className="bg-[#e8c06a] hover:bg-[#f0cc7a] text-[#07070f] font-bold text-[0.75rem] tracking-[0.12em] uppercase px-5 py-2 rounded transition-transform hover:-translate-y-[1px]">
        + ADD GAME
      </button>
    </header>
  );
}
