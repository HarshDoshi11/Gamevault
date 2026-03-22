import { useState } from 'react';
import { Layout } from './components/Layout';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Search, Gamepad2 } from 'lucide-react';
import { AnimatedCounter } from './components/AnimatedCounter';
import { MagneticButton } from './components/MagneticButton';
import { GameCard } from './components/GameCard';
import { Modal } from './components/Modal';

function App() {
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 150]);
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [games, setGames] = useState([]); // Empty state

  // Simulated add game for demo
  const [fakeCounter, setFakeCounter] = useState(0);
  const handleAddDemoGame = () => {
    setGames([...games, { id: Date.now(), name: `Game ${games.length + 1}` }]);
    setFakeCounter(prev => prev + 1);
    setIsModalOpen(false);
  };

  return (
    <Layout>
      {/* HERO SECTION */}
      <section className="min-h-[52vh] relative flex items-end pt-32 pb-10 px-10 overflow-hidden">
        {/* Parallax Hero Content */}
        <motion.div 
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 max-w-[620px]"
        >
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }} // staggered after header
            className="flex items-center gap-3 text-[0.68rem] font-semibold tracking-[0.22em] uppercase text-[#e8c06a] mb-3"
          >
            <div className="w-[22px] h-[1px] bg-[#e8c06a]" />
            Your Game Library
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="font-heading text-[clamp(3.2rem,9vw,7rem)] leading-[0.88] tracking-[0.04em] mb-4 drop-shadow-lg"
          >
            GAME<br/>VAULT
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.45 }}
            className="font-serif italic text-[1.05rem] text-white/50 leading-[1.65] max-w-[380px] mb-8"
          >
            Track every adventure, every world, every victory.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="flex gap-7 items-center"
          >
            <div className="flex flex-col">
              <span className="font-heading text-4xl text-[#e8c06a] leading-none mb-1">
                <AnimatedCounter value={games.length} />
              </span>
              <span className="text-[0.65rem] font-medium tracking-[0.17em] uppercase text-white/20">Games</span>
            </div>
            <div className="w-[1px] h-[42px] bg-white/10" />
            <div className="flex flex-col">
              <span className="font-heading text-4xl text-[#e8c06a] leading-none mb-1">
                <AnimatedCounter value={0} />
              </span>
              <span className="text-[0.65rem] font-medium tracking-[0.17em] uppercase text-white/20">Completed</span>
            </div>
            <div className="w-[1px] h-[42px] bg-white/10" />
            <div className="flex flex-col">
              <span className="font-heading text-4xl text-[#e8c06a] leading-none mb-1">
                <AnimatedCounter value={groupsLoggedHours()} />
              </span>
              <span className="text-[0.65rem] font-medium tracking-[0.17em] uppercase text-white/20">Hours Logged</span>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* MAIN CONTENT */}
      <main className="px-10 py-8 max-w-[1440px] mx-auto overflow-hidden">
        {/* Filter Bar */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.75, duration: 0.5 }}
          className="flex flex-wrap items-center gap-3 mb-10"
        >
          <FilterChip label="All" count={games.length} isActive />
          <FilterChip label="Playing" count={0} color="text-[#55e8a0]" />
          <FilterChip label="Completed" count={0} color="text-[#5599e8]" />
          <FilterChip label="Dropped" count={0} color="text-[#e85a5a]" />
          <FilterChip label="Backlog" count={0} />
          <FilterChip label="Wishlist" count={0} color="text-[#e8c06a]" />

          <div className="ml-auto relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 group-focus-within:text-[#e8c06a] transition-colors" />
            <input 
              type="text" 
              placeholder="Search your vault..." 
              className="bg-white/5 border border-white/5 text-white text-[0.82rem] pl-9 pr-4 py-2.5 rounded-full outline-none focus:border-[#e8c06a]/40 focus:bg-white/10 w-[210px] focus:w-[270px] transition-all duration-300 placeholder:text-white/20 backdrop-blur-md shadow-inner"
            />
          </div>
        </motion.div>

        {/* Section Heading slide in */}
        <motion.h2 
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
          className="font-heading text-3xl tracking-widest mb-6 opacity-80"
        >
          LIBRARY
        </motion.h2>

        {/* Grid or Empty State */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {games.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="col-span-full text-center py-24 text-white/20 flex flex-col items-center"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <Gamepad2 className="w-20 h-20 mx-auto mb-6 opacity-40 drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]" />
              </motion.div>
              <h3 className="font-serif text-3xl text-white/50 mb-3">Nothing here yet</h3>
              <p className="text-[0.9rem] mb-8 max-w-sm font-light">Add your first game to start building your vault and logging your playtime.</p>
              
              <MagneticButton onClick={() => setIsModalOpen(true)}>
                <div className="bg-[#e8c06a] hover:bg-[#f0cc7a] text-[#07070f] font-bold text-[0.75rem] tracking-[0.12em] uppercase px-8 py-3.5 rounded-full shadow-[0_0_20px_rgba(232,192,106,0.3)] hover:shadow-[0_0_30px_rgba(232,192,106,0.5)]">
                  + ADD GAME
                </div>
              </MagneticButton>
            </motion.div>
          ) : (
            <>
              {games.map((g, i) => (
                <GameCard key={g.id} game={g} index={i} />
              ))}
              {/* Plus Card for adding more */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                onClick={() => setIsModalOpen(true)}
                className="cursor-pointer glass-panel aspect-[3/4] rounded-2xl flex flex-col items-center justify-center border-dashed border-2 border-white/10 hover:border-[#e8c06a]/50 hover:bg-white/5 transition-all group"
              >
                <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center group-hover:scale-110 group-hover:border-[#e8c06a] transition-all">
                  <span className="text-2xl text-white/50 group-hover:text-[#e8c06a]">+</span>
                </div>
              </motion.div>
            </>
          )}
        </div>
      </main>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="ADD GAME">
        <p className="text-white/60 font-serif italic mb-6 text-lg">Use AI Lookup or enter manually</p>
        <MagneticButton onClick={handleAddDemoGame}>
          <div className="w-full text-center bg-[#e8c06a] text-[#07070f] font-bold text-[0.8rem] tracking-[0.12em] uppercase px-8 py-3.5 rounded">
            + Fake Add Demo Game
          </div>
        </MagneticButton>
      </Modal>

    </Layout>
  );
}

// Subcomponents
function FilterChip({ label, count, isActive, color }) {
  return (
    <motion.button 
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`relative overflow-hidden flex items-center gap-2 px-5 py-2 rounded-full border text-[0.68rem] font-medium tracking-[0.09em] uppercase transition-colors ${
        isActive 
          ? 'border-[rgba(232,192,106,0.4)] bg-[#e8c06a]/10 text-[#e8c06a]' 
          : 'border-white/5 text-white/50 hover:border-white/20 hover:text-white'
      }`}
    >
      {/* Highlight glow on hover */}
      <div className="absolute inset-0 opacity-0 hover:opacity-100 bg-white/5 transition-opacity" />
      
      {color && <span className={color}>●</span>}
      <span className="relative z-10">{label}</span>
      <span className="bg-white/10 px-2 py-0.5 rounded-full text-[0.62rem] relative z-10">{count}</span>
    </motion.button>
  );
}

function groupsLoggedHours() {
  return 0;
}

export default App;
