import { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Sidebar } from './components/Sidebar';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { Search, Gamepad2, Plus } from 'lucide-react';
import { AnimatedCounter } from './components/AnimatedCounter';
import { MagneticButton } from './components/MagneticButton';
import { GameCard } from './components/GameCard';
import { Modal } from './components/Modal';

export default function App() {
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 150]);
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0]);

  const [activeFilter, setActiveFilter] = useState('all');
  const [displayedFilter, setDisplayedFilter] = useState('all');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionLabel, setTransitionLabel] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [games, setGames] = useState([]); // Empty state

  const handleAddDemoGame = () => {
    setGames([{ id: Date.now(), name: `Game ${games.length + 1}`, status: activeFilter !== 'all' ? activeFilter : 'playing' }, ...games]);
    setIsModalOpen(false);
  };

  const handleFilterChange = (id, label) => {
    if (id === 'add') {
      setIsModalOpen(true);
      return;
    }
    if (id === activeFilter || isTransitioning) return;

    setActiveFilter(id);
    setTransitionLabel(label);
    setIsTransitioning(true);

    // Sequence:
    // 0ms: Old grid exits (AnimatePresence takes care of this via exit prop over 300ms)
    setTimeout(() => {
      // 300ms: Grid is gone. Switch the displayed filter data, but it waits to enter.
      setDisplayedFilter(id);
    }, 300);

    setTimeout(() => {
      // 1500ms: Transition animations end, unlock
      setIsTransitioning(false);
    }, 1500);
  };

  const displayedGames = displayedFilter === 'all' ? games : games.filter(g => g.status === displayedFilter);

  return (
    <>
      <Sidebar activeFilter={activeFilter} onFilterChange={handleFilterChange} />
      
      <Layout>
        {/* Cinematic Transition Overlay */}
        <AnimatePresence>
          {isTransitioning && (
            <motion.div 
              className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center overflow-hidden"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, delay: 1 }} // Fade out at the very end
            >
              {/* Cyan PS5 Light Sweep */}
              <motion.div
                initial={{ x: '-100%', opacity: 0 }}
                animate={{ x: '100%', opacity: [0, 1, 1, 0] }}
                transition={{ duration: 0.8, ease: "easeInOut", delay: 0.2 }}
                className="absolute w-[150%] h-[2px] bg-[#00d4ff] shadow-[0_0_30px_5px_rgba(0,212,255,0.8)] -skew-x-45"
              />
              
              {/* Giant Text Reveal */}
              <motion.h1
                initial={{ scale: 0.8, opacity: 0, filter: 'blur(20px)' }}
                animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
                exit={{ scale: 1.1, opacity: 0, filter: 'blur(10px)' }}
                transition={{ duration: 0.6, ease: "easeOut", delay: 0.5 }}
                className="absolute font-[Syne] font-extrabold text-[8vw] tracking-[0.2em] text-white uppercase mix-blend-overlay opacity-80"
              >
                {transitionLabel}
              </motion.h1>
            </motion.div>
          )}
        </AnimatePresence>

        {/* HERO SECTION centered */}
        <section className="min-h-[45vh] w-full max-w-[1000px] relative flex flex-col items-center justify-center pt-20 pb-10 px-10 text-center">
          <motion.div 
            style={{ y: heroY, opacity: heroOpacity }}
            className="relative z-10 w-full flex flex-col items-center"
          >
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex items-center gap-3 text-[0.68rem] font-bold tracking-[0.3em] uppercase text-[#e8c06a] mb-6"
            >
              <div className="w-[30px] h-[2px] bg-[#e8c06a] shadow-[0_0_10px_rgba(232,192,106,0.5)]" />
              Trophy Room
              <div className="w-[30px] h-[2px] bg-[#e8c06a] shadow-[0_0_10px_rgba(232,192,106,0.5)]" />
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="font-heading text-[clamp(4rem,10vw,8rem)] leading-[0.85] tracking-wide mb-8 drop-shadow-[0_0_30px_rgba(0,212,255,0.2)] text-white"
            >
              GAME<br/>VAULT
            </motion.h1>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex gap-12 items-center justify-center bg-white/5 backdrop-blur-md border border-white/5 py-6 px-12 rounded-2xl shadow-xl"
            >
              <div className="flex flex-col items-center">
                <span className="font-heading text-5xl text-white mb-2 font-light">
                  <AnimatedCounter value={games.length} />
                </span>
                <span className="text-[0.6rem] font-bold tracking-[0.2em] uppercase text-white/40">Total Games</span>
              </div>
              <div className="w-[1px] h-[50px] bg-gradient-to-b from-transparent via-white/20 to-transparent" />
              <div className="flex flex-col items-center">
                <span className="font-heading text-5xl text-[#00d4ff] mb-2 font-light drop-shadow-[0_0_15px_rgba(0,212,255,0.4)]">
                  <AnimatedCounter value={0} />
                </span>
                <span className="text-[0.6rem] font-bold tracking-[0.2em] uppercase text-white/40">Completed</span>
              </div>
              <div className="w-[1px] h-[50px] bg-gradient-to-b from-transparent via-white/20 to-transparent" />
              <div className="flex flex-col items-center">
                <span className="font-heading text-5xl text-[#b000ff] mb-2 font-light drop-shadow-[0_0_15px_rgba(176,0,255,0.4)]">
                  <AnimatedCounter value={0} />
                </span>
                <span className="text-[0.6rem] font-bold tracking-[0.2em] uppercase text-white/40">Hours Logged</span>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* MAIN CONTENT GRID centered */}
        <main className="w-full max-w-[1400px] px-8 py-12 flex flex-col items-center min-h-[50vh]">
          <div className="w-full flex justify-between items-center mb-10 border-b border-white/10 pb-4">
            <h2 className="font-[Syne] text-2xl font-bold tracking-[0.15em] text-white/80 uppercase">
              {displayedFilter === 'all' ? 'Collection' : displayedFilter}
            </h2>
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 group-focus-within:text-[#00d4ff] transition-colors" />
              <input 
                type="text" 
                placeholder="Search..." 
                className="bg-[rgba(8,8,20,0.6)] border border-white/10 text-white text-[0.8rem] tracking-wider pl-12 pr-6 py-3 rounded-full outline-none focus:border-[#00d4ff]/50 focus:bg-[rgba(8,8,20,0.9)] w-[240px] focus:w-[320px] transition-all duration-400 placeholder:text-white/20 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            {!isTransitioning && (
              <motion.div 
                key={displayedFilter}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20, filter: "blur(10px)", scale: 0.98 }}
                transition={{ duration: 0.4, staggerChildren: 0.1 }}
                className="w-full grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6"
              >
                {displayedGames.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="col-span-full flex flex-col items-center justify-center py-32"
                  >
                    <Gamepad2 className="w-24 h-24 text-white/10 mb-6 drop-shadow-[0_0_20px_rgba(255,255,255,0.05)]" />
                    <h3 className="font-[Syne] text-3xl font-bold text-white/30 mb-4 tracking-wider uppercase">Vault Empty</h3>
                    <p className="text-white/40 text-sm font-medium tracking-wide mb-10 max-w-md text-center">Your collection is waiting to be built. Press the Add Game button to initiate a new sequence.</p>
                    
                    <MagneticButton onClick={() => setIsModalOpen(true)}>
                      <div className="bg-[#e8c06a]/10 border border-[#e8c06a]/50 text-[#e8c06a] hover:bg-[#e8c06a] hover:text-[#05050a] font-bold text-[0.8rem] tracking-[0.2em] uppercase px-10 py-4 rounded-xl transition-all duration-300 shadow-[0_0_20px_rgba(232,192,106,0.1)] hover:shadow-[0_0_40px_rgba(232,192,106,0.4)] border-b-4 hover:translate-y-[2px] hover:border-b hover:border-t-4 hover:border-t-transparent hover:border-b-transparent">
                        INITIATE ADD
                      </div>
                    </MagneticButton>
                  </motion.div>
                ) : (
                  <>
                    {displayedGames.map((g, i) => (
                      <GameCard key={g.id} game={g} index={i} />
                    ))}
                    <motion.div
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      onClick={() => setIsModalOpen(true)}
                      className="cursor-pointer aspect-[3/4] rounded-xl flex flex-col items-center justify-center border border-white/5 bg-white/5 hover:bg-white/10 hover:border-[#00d4ff]/50 transition-all group shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]"
                    >
                      <div className="w-16 h-16 rounded-full bg-black/50 border border-white/10 flex items-center justify-center group-hover:scale-110 group-hover:border-[#00d4ff] group-hover:shadow-[0_0_20px_rgba(0,212,255,0.3)] transition-all duration-300 backdrop-blur-sm">
                        <Plus className="w-8 h-8 text-white/30 group-hover:text-[#00d4ff]" />
                      </div>
                      <span className="mt-4 text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/30 group-hover:text-[#00d4ff] transition-colors">Add Title</span>
                    </motion.div>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </Layout>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="ADD GAME">
        <div className="space-y-6">
          <p className="text-white/50 text-sm tracking-wide leading-relaxed">System ready for new entry. Enter parameters manually or utilize AI cross-reference engine.</p>
          <MagneticButton onClick={handleAddDemoGame}>
            <div className="w-full text-center bg-[#00d4ff]/10 border border-[#00d4ff]/30 text-[#00d4ff] hover:bg-[#00d4ff] hover:text-[#05050a] font-bold text-[0.8rem] tracking-[0.15em] uppercase px-8 py-4 rounded transition-all duration-300 shadow-[0_0_20px_rgba(0,212,255,0.1)] hover:shadow-[0_0_30px_rgba(0,212,255,0.4)]">
              // Execute Test Addition
            </div>
          </MagneticButton>
        </div>
      </Modal>

    </>
  );
}
