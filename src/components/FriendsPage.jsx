import { motion } from 'framer-motion';
import { ArrowLeft, Users } from 'lucide-react';
import { FriendsPanel } from './FriendsPanel';

export function FriendsPage({ user, onBack }) {
  return (
    <motion.div
      initial={{ x: '100%', opacity: 0.6 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0.6 }}
      transition={{ type: 'spring', damping: 28, stiffness: 260 }}
      className="w-full min-h-screen flex flex-col items-center pb-24 px-6 md:px-10 pt-6"
    >
      <div className="w-full max-w-4xl">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-white/55 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to library
        </button>

        {/* Header */}
        <div className="flex items-center gap-4 mb-10">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-violet-500/20 border border-cyan-400/25 flex items-center justify-center shadow-[0_0_20px_rgba(0,212,255,0.1)]">
            <Users className="w-7 h-7 text-cyan-300" />
          </div>
          <div>
            <h1 className="font-[Syne] text-3xl md:text-4xl font-bold text-white tracking-wide">
              Friends
            </h1>
            <p className="text-white/35 text-xs mt-1 tracking-wide">
              Manage friends, compare stats, and see activity
            </p>
          </div>
        </div>

        {/* Friends Panel content */}
        <FriendsPanel user={user} />
      </div>
    </motion.div>
  );
}
