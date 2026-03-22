import { LayoutGrid, PlayCircle, CheckCircle2, XCircle, ListTodo, Heart } from 'lucide-react';

const NavItem = ({ icon: Icon, label, active }) => (
  <button 
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group
    ${active 
      ? 'bg-space-700/80 text-neon-blue shadow-[0_0_15px_rgba(0,240,255,0.1)]' 
      : 'text-gray-400 hover:bg-space-800/80 hover:text-white'
    }`}
  >
    <Icon className={`w-5 h-5 ${active ? 'text-neon-blue' : 'text-gray-400 group-hover:text-neon-purple transition-colors'}`} />
    <span className="font-sans font-medium">{label}</span>
  </button>
);

export function Sidebar() {
  return (
    <aside className="w-64 h-screen fixed left-0 top-0 glass-panel border-l-0 border-y-0 flex flex-col pt-8 pb-6 px-4 z-10">
      
      {/* Brand */}
      <div className="flex items-center space-x-3 px-2 mb-10">
        <div className="w-8 h-8 rounded shrink-0 bg-gradient-to-br from-neon-purple to-neon-blue flex items-center justify-center shadow-[0_0_20px_rgba(176,0,255,0.4)]">
          <span className="font-heading text-xl text-white tracking-widest leading-none mt-1">V</span>
        </div>
        <h1 className="font-heading text-3xl tracking-wide text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">
          VAULT
        </h1>
      </div>

      {/* Navigation section */}
      <div className="flex-1 flex flex-col space-y-2">
        <NavItem icon={LayoutGrid} label="Library" active={true} />
        
        <div className="pt-6 pb-2 px-3">
          <p className="text-xs uppercase tracking-wider text-space-600 font-bold">Status</p>
        </div>
        
        <NavItem icon={PlayCircle} label="Playing" />
        <NavItem icon={CheckCircle2} label="Completed" />
        <NavItem icon={XCircle} label="Dropped" />
        <NavItem icon={ListTodo} label="Backlog" />
        <NavItem icon={Heart} label="Wishlist" />
      </div>

      {/* Bottom actionable */}
      <div className="mt-auto px-2">
        <button className="w-full flex items-center justify-center space-x-2 py-3 rounded-xl bg-neon-purple/20 text-white font-medium hover:bg-neon-purple/30 transition-colors border border-neon-purple/30 hover:shadow-[0_0_15px_rgba(176,0,255,0.3)]">
          <span className="text-sm">Settings</span>
        </button>
      </div>

    </aside>
  );
}
