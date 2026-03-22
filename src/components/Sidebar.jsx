import { motion, useReducedMotion } from 'framer-motion';
import { LayoutGrid, Play, CheckCircle2, XCircle, Clock, Star, Plus } from 'lucide-react';

export function Sidebar({ activeFilter, onFilterChange }) {
  const shouldReduceMotion = useReducedMotion();

  const tabs = [
    { id: 'all', label: 'All', icon: LayoutGrid, color: '#00d4ff' },
    { id: 'playing', label: 'Playing', icon: Play, color: '#55e8a0' },
    { id: 'completed', label: 'Completed', icon: CheckCircle2, color: '#5599e8' },
    { id: 'dropped', label: 'Dropped', icon: XCircle, color: '#e85a5a' },
    { id: 'backlog', label: 'Backlog', icon: Clock, color: '#f0f0f8' },
    { id: 'wishlist', label: 'Wishlist', icon: Star, color: '#e8c06a' },
  ];

  return (
    <motion.aside
      initial={{ width: 56 }}
      whileHover={{ width: 220 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      className="fixed left-0 top-0 bottom-0 z-50 flex flex-col items-start bg-[rgba(8,8,20,0.92)] backdrop-blur-[20px] border-r border-[#00d4ff]/10 overflow-hidden group hover:shadow-[5px_0_30px_rgba(0,212,255,0.05)]"
    >
      <div className="absolute left-0 top-0 bottom-0 w-[1px] bg-gradient-to-b from-transparent via-[#00d4ff]/30 to-transparent" />

      <div className="h-[80px] w-full flex items-center px-[18px] shrink-0 border-b border-white/5">
        <span className="font-heading text-2xl tracking-[0.22em] text-white whitespace-nowrap">
          <span className="group-hover:hidden">V<span className="text-[#e8c06a]">.</span></span>
          <span className="hidden group-hover:inline">VAULT<span className="text-[#e8c06a]">.</span></span>
        </span>
      </div>

      <nav className="flex-1 w-full flex flex-col gap-1 py-6 px-2">
        {tabs.map((tab) => {
          const isActive = activeFilter === tab.id;
          const Icon = tab.icon;
          
          return (
            <button
              key={tab.id}
              onClick={() => onFilterChange(tab.id, tab.label)}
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
                animate={
                  !isActive ? { opacity: 0 } 
                  : shouldReduceMotion ? { opacity: 1 } 
                  : { opacity: [1, 0.3, 1, 0.5, 1] }
                }
                transition={{ duration: isActive ? 0.5 : 0.2 }}
                className={`ml-4 text-[0.7rem] font-bold tracking-widest uppercase whitespace-nowrap group-hover:opacity-100 ${isActive ? 'text-white' : 'text-white/40 group-hover/btn:text-white'}`}
                style={{ color: isActive ? tab.color : undefined }}
              >
                {tab.label}
              </motion.span>
            </button>
          );
        })}
      </nav>

      <div className="w-full px-2 py-4 border-t border-white/5 shrink-0">
        <button 
          onClick={() => onFilterChange('add', 'ADD GAME')}
          className="relative w-full h-[40px] flex items-center px-[10px] rounded hover:bg-[#e8c06a]/10 transition-colors group/btn"
        >
          <div className="shrink-0 flex items-center justify-center w-[20px] text-[#e8c06a] opacity-80 group-hover/btn:opacity-100 transition-colors">
            <Plus size={20} strokeWidth={2.5} />
          </div>
          <span className="ml-4 text-[0.7rem] font-bold tracking-[0.15em] uppercase whitespace-nowrap text-[#e8c06a] opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            ADD GAME
          </span>
        </button>
      </div>
    </motion.aside>
  );
}
