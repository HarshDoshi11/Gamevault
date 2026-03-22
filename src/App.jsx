import { Layout } from './components/Layout';
import { motion } from 'framer-motion';
import { Search, Gamepad2 } from 'lucide-react';

function App() {
  return (
    <Layout>
      {/* HERO SECTION */}
      <section className="min-h-[52vh] relative flex items-end pt-32 pb-10 px-10 overflow-hidden">
        {/* Hero Background Elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0d0515] via-[#07070f] to-[#080d1a] -z-20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_70%,rgba(232,192,106,0.09)_0%,transparent_55%),radial-gradient(ellipse_at_85%_15%,rgba(85,153,232,0.06)_0%,transparent_45%)] -z-10" />

        <div className="relative z-10 max-w-[620px]">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3 text-[0.68rem] font-semibold tracking-[0.22em] uppercase text-[#e8c06a] mb-3"
          >
            <div className="w-[22px] h-[1px] bg-[#e8c06a]" />
            Your Game Library
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-heading text-[clamp(3.2rem,9vw,7rem)] leading-[0.88] tracking-[0.04em] mb-4 drop-shadow-lg"
          >
            GAME<br/>VAULT
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="font-serif italic text-[1.05rem] text-white/50 leading-[1.65] max-w-[380px] mb-8"
          >
            Track every adventure, every world, every victory.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="flex gap-7 items-center"
          >
            <div className="flex flex-col">
              <span className="font-heading text-3xl text-[#e8c06a] leading-none mb-1">0</span>
              <span className="text-[0.65rem] font-medium tracking-[0.17em] uppercase text-white/20">Games</span>
            </div>
            <div className="w-[1px] h-[42px] bg-white/10" />
            <div className="flex flex-col">
              <span className="font-heading text-3xl text-[#e8c06a] leading-none mb-1">0</span>
              <span className="text-[0.65rem] font-medium tracking-[0.17em] uppercase text-white/20">Completed</span>
            </div>
            <div className="w-[1px] h-[42px] bg-white/10" />
            <div className="flex flex-col">
              <span className="font-heading text-3xl text-[#e8c06a] leading-none mb-1">0</span>
              <span className="text-[0.65rem] font-medium tracking-[0.17em] uppercase text-white/20">Hours Logged</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <main className="px-10 py-8 max-w-[1440px] mx-auto">
        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          <button className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-[rgba(232,192,106,0.4)] bg-[#e8c06a]/10 text-[#e8c06a] text-[0.68rem] font-medium tracking-[0.09em] uppercase transition-all">
            All <span className="bg-white/10 px-1.5 py-0.5 rounded-full text-[0.62rem]">0</span>
          </button>
          <button className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/5 text-white/50 hover:text-white hover:border-white/15 text-[0.68rem] font-medium tracking-[0.09em] uppercase transition-all">
            <span className="text-[#55e8a0]">●</span> Playing <span className="bg-white/10 px-1.5 py-0.5 rounded-full text-[0.62rem]">0</span>
          </button>
          <button className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/5 text-white/50 hover:text-white hover:border-white/15 text-[0.68rem] font-medium tracking-[0.09em] uppercase transition-all">
            <span className="text-[#5599e8]">●</span> Completed <span className="bg-white/10 px-1.5 py-0.5 rounded-full text-[0.62rem]">0</span>
          </button>

          <div className="ml-auto relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 group-focus-within:text-[#e8c06a] transition-colors" />
            <input 
              type="text" 
              placeholder="Search your vault..." 
              className="bg-white/5 border border-white/5 text-white text-[0.82rem] pl-9 pr-4 py-2 rounded outline-none focus:border-[#e8c06a]/40 focus:bg-white/10 w-[210px] focus:w-[270px] transition-all duration-300 placeholder:text-white/20"
            />
          </div>
        </div>

        {/* Empty State with subtle hover animation */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="col-span-full text-center py-20 text-white/20 flex flex-col items-center"
        >
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Gamepad2 className="w-16 h-16 mx-auto mb-4 opacity-50" />
          </motion.div>
          <h3 className="font-serif text-2xl text-white/50 mb-2">Nothing here yet</h3>
          <p className="text-sm mb-6">Add your first game to start building your vault.</p>
          <button className="bg-[#e8c06a] hover:bg-[#f0cc7a] text-[#07070f] font-bold text-[0.75rem] tracking-[0.12em] uppercase px-5 py-2.5 rounded transition-transform hover:-translate-y-[1px]">
            + ADD GAME
          </button>
        </motion.div>
      </main>
    </Layout>
  );
}

export default App;
