import { motion, useReducedMotion } from 'framer-motion';
import { LayoutGrid, Play, CheckCircle2, XCircle, Clock, Star, Plus, User, Users, LogOut } from 'lucide-react';
import { supabase } from '../lib/supabase';

export function Sidebar({ activeFilter, onFilterChange, onOpenProfile, profileActive, onOpenFriends, friendsActive }) {
  const shouldReduceMotion = useReducedMotion();

  const tabs = [
    { id: 'all', label: 'All', icon: LayoutGrid, color: '#00d4ff' },
    { id: 'playing', label: 'Playing', icon: Play, color: '#55e8a0' },
    { id: 'completed', label: 'Completed', icon: CheckCircle2, color: '#5599e8' },
    { id: 'dropped', label: 'Dropped', icon: XCircle, color: '#e85a5a' },
    { id: 'backlog', label: 'Backlog', icon: Clock, color: '#f0f0f8' },
    { id: 'wishlist', label: 'Wishlist', icon: Star, color: '#e8c06a' },
  ];

  const sidebarVariants = {
    open: {
      width: 220,
      transition: { type: "spring", stiffness: 300, damping: 25, staggerChildren: 0.03 }
    },
    closed: {
      width: 56,
      transition: { type: "spring", stiffness: 300, damping: 25, staggerChildren: 0.01, staggerDirection: -1 }
    }
  };

  const labelVariants = {
    open: { opacity: 1, x: 0, transition: { duration: 0.2 } },
    closed: { opacity: 0, x: -10, transition: { duration: 0.1 } }
  };

  const handleSidebarClick = (e, tab) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onFilterChange(tab.id, tab.label, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  };

  return (
    <motion.aside
      initial="closed"
      animate="closed"
      whileHover="open"
      variants={shouldReduceMotion ? {} : sidebarVariants}
      className="fixed left-0 top-0 bottom-0 z-50 flex flex-col items-start bg-[rgba(8,8,20,0.92)] backdrop-blur-[20px] border-r border-[#00d4ff]/10 overflow-hidden group shadow-[5px_0_30px_rgba(0,212,255,0.05)]"
    >
      <div className="absolute left-0 top-0 bottom-0 w-[1px] bg-gradient-to-b from-transparent via-[#00d4ff]/30 to-transparent" />

      <div className="h-[80px] w-full flex items-center px-[18px] shrink-0 border-b border-white/5">
        <span className="font-heading text-2xl tracking-[0.22em] text-white whitespace-nowrap">
          <motion.span variants={{ open: { display: 'none' }, closed: { display: 'inline' } }} >V<span className="text-[#e8c06a]">.</span></motion.span>
          <motion.span variants={{ open: { display: 'inline' }, closed: { display: 'none' } }} >VAULT<span className="text-[#e8c06a]">.</span></motion.span>
        </span>
      </div>

      <nav className="flex-1 w-full flex flex-col gap-1 py-6 px-2">
        {tabs.map((tab) => {
          const isActive = activeFilter === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={(e) => handleSidebarClick(e, tab)}
              className="relative w-full h-[40px] flex items-center px-[10px] rounded hover:bg-white/5 transition-colors group/btn"
            >
              {isActive && (
                <motion.div
                  layoutId="active-indicator"
                  className="absolute left-0 top-[10%] bottom-[10%] w-[3px] rounded-r-full shadow-[0_0_10px_currentColor]"
                  style={{ backgroundColor: tab.color, color: tab.color }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}

              <motion.div
                animate={isActive && !shouldReduceMotion ? { rotate: [0, -8, 8, -4, 4, 0] } : { rotate: 0 }}
                transition={{ duration: 0.3 }}
                className={`shrink-0 flex items-center justify-center w-[20px] transition-colors ${isActive ? 'opacity-100' : 'opacity-40 group-hover/btn:opacity-100'}`}
                style={{ color: isActive ? tab.color : 'white' }}
              >
                <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
              </motion.div>

              <motion.span
                variants={shouldReduceMotion ? {} : labelVariants}
                animate={!shouldReduceMotion && isActive ? { opacity: [1, 0.3, 1, 0.5, 1] } : undefined}
                transition={{ duration: isActive ? 0.5 : 0.2 }}
                className={`ml-4 text-[0.7rem] font-bold tracking-widest uppercase whitespace-nowrap origin-left ${isActive ? 'text-white' : 'text-white/40 group-hover/btn:text-white'}`}
                style={{ color: isActive ? tab.color : undefined }}
              >
                {tab.label}
              </motion.span>
            </button>
          );
        })}
      </nav>

      {/* Profile & Friends */}
      <div className="w-full px-2 py-2 shrink-0 border-t border-white/5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenProfile?.();
          }}
          className={`relative w-full h-[40px] flex items-center px-[10px] rounded hover:bg-violet-500/10 transition-colors group/btn ${profileActive ? 'bg-violet-500/10' : ''}`}
        >
          {profileActive && (
            <div className="absolute left-0 top-[10%] bottom-[10%] w-[3px] rounded-r-full shadow-[0_0_10px_rgba(167,139,250,0.6)] bg-violet-400" />
          )}
          <div className={`shrink-0 flex items-center justify-center w-[20px] transition-colors ${profileActive ? 'text-violet-300' : 'opacity-50 group-hover/btn:opacity-100 text-white'}`}>
            <User size={18} strokeWidth={profileActive ? 2.5 : 2} />
          </div>
          <motion.span
            variants={shouldReduceMotion ? {} : labelVariants}
            className={`ml-4 text-[0.7rem] font-bold tracking-widest uppercase whitespace-nowrap ${profileActive ? 'text-violet-300' : 'text-white/40 group-hover/btn:text-white'}`}
          >
            Profile
          </motion.span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenFriends?.();
          }}
          className={`relative w-full h-[40px] flex items-center px-[10px] rounded hover:bg-cyan-500/10 transition-colors group/btn ${friendsActive ? 'bg-cyan-500/10' : ''}`}
        >
          {friendsActive && (
            <div className="absolute left-0 top-[10%] bottom-[10%] w-[3px] rounded-r-full shadow-[0_0_10px_rgba(0,212,255,0.6)] bg-cyan-400" />
          )}
          <div className={`shrink-0 flex items-center justify-center w-[20px] transition-colors ${friendsActive ? 'text-cyan-300' : 'opacity-50 group-hover/btn:opacity-100 text-white'}`}>
            <Users size={18} strokeWidth={friendsActive ? 2.5 : 2} />
          </div>
          <motion.span
            variants={shouldReduceMotion ? {} : labelVariants}
            className={`ml-4 text-[0.7rem] font-bold tracking-widest uppercase whitespace-nowrap ${friendsActive ? 'text-cyan-300' : 'text-white/40 group-hover/btn:text-white'}`}
          >
            Friends
          </motion.span>
        </button>
      </div>

      {/* Add Game */}
      <div className="w-full px-2 py-2 border-t border-white/5 shrink-0">
        <button
          onClick={(e) => handleSidebarClick(e, { id: 'add', label: 'ADD GAME' })}
          className="relative w-full h-[40px] flex items-center px-[10px] rounded hover:bg-[#e8c06a]/10 transition-colors group/btn"
        >
          <div className="shrink-0 flex items-center justify-center w-[20px] text-[#e8c06a] opacity-80 group-hover/btn:opacity-100 transition-colors">
            <Plus size={20} strokeWidth={2.5} />
          </div>
          <motion.span
            variants={shouldReduceMotion ? {} : labelVariants}
            className="ml-4 text-[0.7rem] font-bold tracking-[0.15em] uppercase whitespace-nowrap text-[#e8c06a]"
          >
            ADD GAME
          </motion.span>
        </button>
      </div>

      {/* Sign Out */}
      <div className="w-full px-2 pb-4 shrink-0">
        <button
          type="button"
          onClick={async () => { await supabase.auth.signOut(); }}
          className="relative w-full h-[36px] flex items-center px-[10px] rounded hover:bg-red-500/10 transition-colors group/btn"
        >
          <div className="shrink-0 flex items-center justify-center w-[20px] text-red-400/50 group-hover/btn:text-red-400 transition-colors">
            <LogOut size={16} strokeWidth={2} />
          </div>
          <motion.span
            variants={shouldReduceMotion ? {} : labelVariants}
            className="ml-4 text-[0.65rem] font-bold tracking-[0.15em] uppercase whitespace-nowrap text-red-400/50 group-hover/btn:text-red-400"
          >
            Sign Out
          </motion.span>
        </button>
      </div>
    </motion.aside>
  );
}
