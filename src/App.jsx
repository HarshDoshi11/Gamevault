import { useState, useEffect, useMemo, useCallback } from 'react';
import { Layout } from './components/Layout';
import { Sidebar } from './components/Sidebar';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { Search, Gamepad2, Plus, ListChecks } from 'lucide-react';
import { AnimatedCounter } from './components/AnimatedCounter';
import { AnimatedHoursTotal } from './components/AnimatedHoursTotal';
import { SortDropdown } from './components/SortDropdown';
import { MagneticButton } from './components/MagneticButton';
import { GameCard } from './components/GameCard';
import { Modal } from './components/Modal';
import { AddGameModal } from './components/AddGameModal';
import { GameDetailModal } from './components/GameDetailModal';
import { ProfilePage } from './components/ProfilePage';
import { EntranceReveal } from './components/EntranceReveal';
import { TVStatic, CRTPower, TrophyBurst, StarScatter } from './components/Transitions';
import { readSortPreference, writeSortPreference, sortGamesList } from './utils/gameSort';
import { sumGameHours } from './utils/hoursDisplay';
import { useAchievements } from './hooks/useAchievements';
import { useGames } from './hooks/useGames';
import AchievementToast from './components/AchievementToast';
import { AuthModal } from './components/AuthModal';
import { supabase } from './lib/supabase';
import Lanyard from './components/Lanyard';
import Shuffle from './components/Shuffle';

const BULK_STATUS_OPTIONS = [
  { id: 'playing', label: 'Playing', color: '#22d3ee' },
  { id: 'completed', label: 'Completed', color: '#a78bfa' },
  { id: 'dropped', label: 'Dropped', color: '#f87171' },
  { id: 'backlog', label: 'Backlog', color: '#94a3b8' },
  { id: 'wishlist', label: 'Wishlist', color: '#fbbf24' },
];

export default function App() {
  /* ── Auth state ── */
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, s) => setSession(s)
    );

    return () => subscription.unsubscribe();
  }, []);

  const user = session?.user ?? null;

  /* ── If not authenticated ── */
  if (authLoading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#05050a]">
        <div className="text-white/30 text-sm tracking-widest uppercase animate-pulse">Loading…</div>
      </div>
    );
  }

  if (!user) {
    return <AuthModal />;
  }

  return <VaultApp user={user} />;
}

/* ── Main App (only rendered when authenticated) ── */
function VaultApp({ user }) {
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 150]);
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0]);
  const shouldReduceMotion = useReducedMotion();

  const [entranceDone, setEntranceDone] = useState(false);
  const onEntranceComplete = useCallback(() => setEntranceDone(true), []);

  const [activeFilter, setActiveFilter] = useState('all');
  const [displayedFilter, setDisplayedFilter] = useState('all');
  const [transitionType, setTransitionType] = useState('all');
  const [clickPos, setClickPos] = useState({ x: 0, y: 0 });
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hoveredCardId, setHoveredCardId] = useState(null);
  const [detailGame, setDetailGame] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [showLanyard, setShowLanyard] = useState(false);

  /* ── Games from Supabase ── */
  const {
    games,
    addGame,
    updateGame,
    deleteGame,
    bulkUpdateStatus,
    bulkDelete,
    hasLocalData,
    importFromLocalStorage,
    dismissImportBanner,
  } = useGames(user);

  const newAchievements = useAchievements(games, user);
  const [profileOpen, setProfileOpen] = useState(false);
  const [gridSearch, setGridSearch] = useState('');
  const [sortKey, setSortKey] = useState(() => readSortPreference());
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [bulkStatusOpen, setBulkStatusOpen] = useState(false);

  useEffect(() => {
    writeSortPreference(sortKey);
  }, [sortKey]);

  useEffect(() => {
    if (!selectMode) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setSelectMode(false);
        setSelectedIds(new Set());
        setBulkStatusOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectMode]);

  const totalHoursLogged = useMemo(() => sumGameHours(games), [games]);

  const completedCount = useMemo(
    () => games.filter((g) => g.status === 'completed').length,
    [games]
  );

  const filteredAndSorted = useMemo(() => {
    let list =
      displayedFilter === 'all' ? [...games] : games.filter((g) => g.status === displayedFilter);
    const q = gridSearch.trim().toLowerCase();
    if (q) list = list.filter((g) => (g.name || '').toLowerCase().includes(q));
    return sortGamesList(list, sortKey);
  }, [games, displayedFilter, gridSearch, sortKey]);

  const handleFilterChange = (id, label, pos = { x: 0, y: 0 }) => {
    setProfileOpen(false);
    if (id === 'add') {
      setIsModalOpen(true);
      return;
    }
    if (id === activeFilter || isTransitioning) return;

    setActiveFilter(id);
    setTransitionType(id);
    setClickPos(pos);
    setIsTransitioning(true);

    if (shouldReduceMotion) {
      setDisplayedFilter(id);
      setIsTransitioning(false);
      return;
    }

    let switchDelay = 400;
    let totalDelay = 1200;

    if (id === 'all') {
      switchDelay = 600;
      totalDelay = 1400;
    } else if (id === 'playing') {
      switchDelay = 300;
      totalDelay = 1000;
    } else if (id === 'completed') {
      switchDelay = 400;
      totalDelay = 1200;
    } else if (id === 'dropped') {
      switchDelay = 400;
      totalDelay = 800;
    } else if (id === 'backlog') {
      switchDelay = 600;
      totalDelay = 1400;
    } else if (id === 'wishlist') {
      switchDelay = 400;
      totalDelay = 1200;
    }

    setTimeout(() => {
      setDisplayedFilter(id);
    }, switchDelay);

    setTimeout(() => {
      setIsTransitioning(false);
    }, totalDelay);
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  const exitSelectMode = () => {
    setSelectMode(false);
    setSelectedIds(new Set());
    setBulkStatusOpen(false);
  };

  const applyBulkStatus = async (status) => {
    await bulkUpdateStatus(selectedIds, status);
    setSelectedIds(new Set());
    setBulkStatusOpen(false);
  };

  const removeBulk = async () => {
    await bulkDelete(selectedIds);
    exitSelectMode();
  };

  const selectedCount = selectedIds.size;

  const libraryContent = (
    <>
      <AnimatePresence>
        {isTransitioning && !shouldReduceMotion && (
          <>
            {transitionType === 'playing' && <CRTPower key="crt" />}
            {transitionType === 'dropped' && <TVStatic key="static" />}
            {transitionType === 'completed' && <TrophyBurst key="trophy" />}
            {transitionType === 'wishlist' && (
              <StarScatter key="stars" originX={clickPos.x} originY={clickPos.y} />
            )}
          </>
        )}
      </AnimatePresence>

      {/* localStorage import banner */}
      {hasLocalData && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-[1000px] mx-auto mb-6 px-6 py-4 rounded-xl border border-cyan-400/30 bg-cyan-500/10 flex flex-wrap items-center justify-between gap-4"
        >
          <p className="text-sm text-white/80">
            You have games saved locally. Import them to your account?
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={importFromLocalStorage}
              className="text-xs font-bold tracking-widest uppercase px-4 py-2 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/30"
            >
              Import
            </button>
            <button
              type="button"
              onClick={dismissImportBanner}
              className="text-xs text-white/45 hover:text-white"
            >
              Dismiss
            </button>
          </div>
        </motion.div>
      )}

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

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
            className="text-[clamp(2.5rem,8vw,5rem)] leading-[1.1] tracking-[0.15em] mb-8 drop-shadow-[0_0_30px_rgba(167,139,250,0.25)] text-white uppercase"
            style={{ fontFamily: "'Press Start 2P', cursive" }}
          >
            <Shuffle
              text="GAME"
              tag="h1"
              shuffleDirection="right"
              duration={0.35}
              animationMode="evenodd"
              shuffleTimes={1}
              ease="power3.out"
              stagger={0.03}
              threshold={0.1}
              triggerOnce={true}
              triggerOnHover
              respectReducedMotion={true}
              loop={false}
              loopDelay={0}
              textAlign="center"
            />
            <Shuffle
              text="VAULT"
              tag="h1"
              shuffleDirection="right"
              duration={0.35}
              animationMode="evenodd"
              shuffleTimes={1}
              ease="power3.out"
              stagger={0.03}
              threshold={0.1}
              triggerOnce={true}
              triggerOnHover
              respectReducedMotion={true}
              loop={false}
              loopDelay={0}
              textAlign="center"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex gap-12 items-center justify-center bg-white/5 backdrop-blur-md border border-white/5 py-6 px-12 rounded-2xl shadow-xl hover:shadow-[0_0_30px_rgba(139,92,246,0.12)] transition-all"
          >
            <div className="flex flex-col items-center">
              <span className="font-heading text-5xl text-white mb-2 font-light">
                <AnimatedCounter value={games.length} />
              </span>
              <span className="text-[0.6rem] font-bold tracking-[0.2em] uppercase text-white/40">
                Total Games
              </span>
            </div>
            <div className="w-px h-[50px] bg-gradient-to-b from-transparent via-white/20 to-transparent" />
            <div className="flex flex-col items-center">
              <span className="font-heading text-5xl text-[#00d4ff] mb-2 font-light drop-shadow-[0_0_15px_rgba(0,212,255,0.4)]">
                <AnimatedCounter value={completedCount} />
              </span>
              <span className="text-[0.6rem] font-bold tracking-[0.2em] uppercase text-white/40">
                Completed
              </span>
            </div>
            <div className="w-px h-[50px] bg-gradient-to-b from-transparent via-white/20 to-transparent" />
            <div className="flex flex-col items-center">
              <span className="font-heading text-5xl text-[#c4b5fd] mb-2 font-light drop-shadow-[0_0_15px_rgba(196,181,253,0.35)] tabular-nums">
                <AnimatedHoursTotal value={totalHoursLogged} />
              </span>
              <span className="text-[0.6rem] font-bold tracking-[0.2em] uppercase text-white/40">
                Hours Logged
              </span>
            </div>
          </motion.div>
        </motion.div>

      </section>

      <main className="w-full max-w-[1400px] px-8 py-12 flex flex-col items-center min-h-[50vh] relative z-20">
        <div className="w-full flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center mb-10 border-b border-white/10 pb-4">
          <h2 className="font-[Syne] text-2xl font-bold tracking-[0.15em] text-white/80 uppercase">
            {displayedFilter === 'all' ? 'Collection' : displayedFilter}
          </h2>
          <div className="flex flex-wrap items-center gap-3 justify-end">
            <button
              type="button"
              onClick={() => {
                if (selectMode) exitSelectMode();
                else setSelectMode(true);
              }}
              className={`flex items-center gap-2 text-[0.7rem] font-bold tracking-widest uppercase px-4 py-2.5 rounded-full border transition-colors ${
                selectMode
                  ? 'border-violet-400/50 bg-violet-500/15 text-violet-200'
                  : 'border-white/15 bg-white/[0.04] text-white/55 hover:text-white hover:border-white/25'
              }`}
            >
              <ListChecks className="w-4 h-4" />
              {selectMode ? 'Done' : 'Select'}
            </button>
            <SortDropdown value={sortKey} onChange={setSortKey} />
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 group-focus-within:text-violet-400 transition-colors" />
              <input
                type="text"
                placeholder="Search..."
                value={gridSearch}
                onChange={(e) => setGridSearch(e.target.value)}
                className="bg-[rgba(8,8,20,0.6)] border border-white/10 text-white text-[0.8rem] tracking-wider pl-12 pr-6 py-3 rounded-full outline-none focus:border-violet-400/40 focus:bg-[rgba(8,8,20,0.9)] w-[200px] sm:w-[240px] sm:focus:w-[280px] transition-all duration-300 placeholder:text-white/20 shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)]"
              />
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {(!isTransitioning || shouldReduceMotion || ['all', 'backlog'].includes(transitionType)) && (
            <motion.div
              key={`${displayedFilter}-${sortKey}-${gridSearch}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="w-full grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6"
            >
              {filteredAndSorted.length === 0 ? (
                <motion.div className="col-span-full flex flex-col items-center justify-center py-32">
                  {games.length === 0 ? (
                    <>
                      <Gamepad2 className="w-24 h-24 text-white/10 mb-6 drop-shadow-[0_0_20px_rgba(255,255,255,0.05)]" />
                      <h3 className="font-[Syne] text-3xl font-bold text-white/30 mb-4 tracking-wider uppercase">
                        Vault Empty
                      </h3>
                      <p className="text-white/40 text-sm font-medium tracking-wide mb-10 max-w-md text-center">
                        Your collection is waiting to be built. Press the Add Game button to initiate a new sequence.
                      </p>
                      <MagneticButton onClick={() => setIsModalOpen(true)}>
                        <div className="bg-[#e8c06a]/10 border border-[#e8c06a]/50 text-[#e8c06a] hover:bg-[#e8c06a] hover:text-[#05050a] font-bold text-[0.8rem] tracking-[0.2em] uppercase px-10 py-4 rounded-xl transition-all duration-300 shadow-[0_0_20px_rgba(232,192,106,0.1)] hover:shadow-[0_0_40px_rgba(232,192,106,0.4)] border-b-4 hover:translate-y-[2px] hover:border-b hover:border-t-4 hover:border-t-transparent hover:border-b-transparent">
                          INITIATE ADD
                        </div>
                      </MagneticButton>
                    </>
                  ) : (
                    <>
                      <Search className="w-16 h-16 text-white/15 mb-4" />
                      <h3 className="font-[Syne] text-xl font-bold text-white/35 mb-2 tracking-wide uppercase">
                        No matches
                      </h3>
                      <p className="text-white/40 text-sm text-center max-w-sm">
                        Try another search, sort, or filter.
                      </p>
                    </>
                  )}
                </motion.div>
              ) : (
                <>
                  {filteredAndSorted.map((g, i) => (
                    <GameCard
                      key={g.id}
                      game={g}
                      index={i}
                      transitionType={transitionType}
                      hoveredCardId={hoveredCardId}
                      setHoveredCardId={setHoveredCardId}
                      selectMode={selectMode}
                      selected={selectedIds.has(g.id)}
                      onToggleSelect={toggleSelect}
                      onSelectGame={(game) => {
                        setDetailGame(game);
                        setDetailOpen(true);
                      }}
                    />
                  ))}
                  <motion.div
                    layout
                    initial={{
                      opacity: 0,
                      y: shouldReduceMotion ? 0 : -150,
                      scale: shouldReduceMotion ? 1 : 1.1,
                    }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      type: 'spring',
                      stiffness: 400,
                      damping: 28,
                      delay: filteredAndSorted.length * 0.04,
                    }}
                    onClick={() => setIsModalOpen(true)}
                    className="cursor-pointer aspect-[3/4] rounded-xl flex flex-col items-center justify-center border border-white/5 bg-white/5 hover:bg-white/10 hover:border-violet-400/40 transition-all group shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]"
                  >
                    <div className="w-16 h-16 rounded-full bg-black/50 border border-white/10 flex items-center justify-center group-hover:scale-110 group-hover:border-violet-400 group-hover:shadow-[0_0_20px_rgba(139,92,246,0.25)] transition-all duration-300 backdrop-blur-sm">
                      <Plus className="w-8 h-8 text-white/30 group-hover:text-violet-300" />
                    </div>
                    <span className="mt-4 text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/30 group-hover:text-violet-300 transition-colors">
                      Add Title
                    </span>
                  </motion.div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </>
  );

  return (
    <>
      {!entranceDone && <EntranceReveal onComplete={onEntranceComplete} />}

      <Sidebar
        activeFilter={profileOpen ? '' : activeFilter}
        onFilterChange={handleFilterChange}
        onOpenProfile={() => setProfileOpen(true)}
        profileActive={profileOpen}
      />

      <Layout>
        <AnimatePresence mode="wait">
          {profileOpen ? (
            <ProfilePage key="profile" games={games} user={user} onBack={() => setProfileOpen(false)} />
          ) : (
            <motion.div
              key="library"
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="w-full flex flex-col items-center"
            >
              {libraryContent}
            </motion.div>
          )}
        </AnimatePresence>
      </Layout>

      <AnimatePresence>
        {selectMode && selectedCount > 0 && (
          <motion.div
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 120, opacity: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            className="fixed bottom-0 left-[56px] right-0 z-[55] flex justify-center px-4 pb-6 pointer-events-none"
          >
            <div className="pointer-events-auto flex flex-wrap items-center gap-4 rounded-2xl border border-white/12 bg-[rgba(10,8,18,0.95)] backdrop-blur-xl px-6 py-4 shadow-[0_-8px_40px_rgba(0,0,0,0.5)] max-w-[min(96vw,720px)]">
              <span className="text-sm text-white/80 font-medium">
                {selectedCount} game{selectedCount !== 1 ? 's' : ''} selected
              </span>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setBulkStatusOpen((v) => !v)}
                  className="text-xs font-bold tracking-widest uppercase px-4 py-2 rounded-lg bg-violet-500/20 border border-violet-400/35 text-violet-200 hover:bg-violet-500/30"
                >
                  Change Status
                </button>
                <AnimatePresence>
                  {bulkStatusOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className="absolute bottom-full left-0 mb-2 p-2 rounded-xl border border-white/12 bg-[#12101c] shadow-xl flex flex-col gap-1 min-w-[160px]"
                    >
                      {BULK_STATUS_OPTIONS.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => applyBulkStatus(s.id)}
                          className="text-left text-xs font-semibold uppercase tracking-wide px-3 py-2 rounded-lg hover:bg-white/10"
                          style={{ color: s.color }}
                        >
                          {s.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <button
                type="button"
                onClick={removeBulk}
                className="text-xs font-bold tracking-widest uppercase px-4 py-2 rounded-lg bg-red-500/15 border border-red-400/35 text-red-300 hover:bg-red-500/25"
              >
                Remove Selected
              </button>
              <button
                type="button"
                onClick={exitSelectMode}
                className="text-xs text-white/45 hover:text-white ml-auto"
              >
                Done
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        hideHeader
        maxWidthClassName="max-w-xl"
      >
        <AddGameModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onAddGame={async (game) => {
            await addGame(game);
          }}
        />
      </Modal>

      {detailGame != null && (
        <GameDetailModal
          game={detailGame}
          isOpen={detailOpen}
          onClose={() => setDetailOpen(false)}
          onExitComplete={() => setDetailGame(null)}
          onRemove={async (id) => {
            await deleteGame(id);
            setDetailOpen(false);
          }}
          onSave={async (updated) => {
            await updateGame(updated.id, updated);
            setDetailGame(updated);
          }}
        />
      )}
      <AchievementToast queue={newAchievements} />

      {/* Lanyard fidget toy toggle button */}
      <button
        type="button"
        onClick={() => setShowLanyard(v => !v)}
        className="fixed bottom-6 right-6 z-[60] w-12 h-12 rounded-full bg-[rgba(10,10,30,0.9)] border border-cyan-400/30 text-cyan-400 flex items-center justify-center hover:bg-cyan-500/20 hover:border-cyan-400/60 hover:shadow-[0_0_20px_rgba(0,212,255,0.2)] transition-all duration-300"
        title="Toggle Fidget Card"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M12 3v18" />
        </svg>
      </button>

      {/* Lanyard fidget toy overlay */}
      <AnimatePresence>
        {showLanyard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[55]"
            style={{ pointerEvents: 'auto' }}
          >
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setShowLanyard(false)}
            />
            <div className="relative w-full h-full" style={{ pointerEvents: 'auto' }}>
              <Lanyard position={[0, 0, 24]} gravity={[0, -40, 0]} />
            </div>
            <button
              type="button"
              onClick={() => setShowLanyard(false)}
              className="absolute top-6 right-6 z-10 w-10 h-10 rounded-full bg-white/10 border border-white/20 text-white/70 flex items-center justify-center hover:bg-white/20 transition-colors"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
