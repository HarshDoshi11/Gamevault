import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Star, X } from 'lucide-react';
import { fetchGameScreenshots, formatReleaseDate } from '../utils/rawg';
import { formatHoursDisplay } from '../utils/hoursDisplay';
import { getUserPlatformMeta } from '../utils/userPlatforms';
import { UserPlatformPills } from './UserPlatformPills';

const STATUS_STYLES = {
  playing: { label: 'Playing', color: '#22d3ee', bg: 'rgba(34,211,238,0.15)', border: 'rgba(34,211,238,0.45)' },
  completed: { label: 'Completed', color: '#a78bfa', bg: 'rgba(167,139,250,0.15)', border: 'rgba(167,139,250,0.45)' },
  dropped: { label: 'Dropped', color: '#f87171', bg: 'rgba(248,113,113,0.15)', border: 'rgba(248,113,113,0.45)' },
  backlog: { label: 'Backlog', color: '#94a3b8', bg: 'rgba(148,163,184,0.15)', border: 'rgba(148,163,184,0.45)' },
  wishlist: { label: 'Wishlist', color: '#fbbf24', bg: 'rgba(251,191,36,0.15)', border: 'rgba(251,191,36,0.45)' },
};

const EDIT_STATUS_PILLS = [
  { id: 'playing', label: 'Playing', color: '#22d3ee', border: 'rgba(34,211,238,0.5)', bg: 'rgba(34,211,238,0.12)' },
  { id: 'completed', label: 'Completed', color: '#a78bfa', border: 'rgba(167,139,250,0.5)', bg: 'rgba(167,139,250,0.12)' },
  { id: 'dropped', label: 'Dropped', color: '#f87171', border: 'rgba(248,113,113,0.5)', bg: 'rgba(248,113,113,0.12)' },
  { id: 'backlog', label: 'Backlog', color: '#94a3b8', border: 'rgba(148,163,184,0.5)', bg: 'rgba(148,163,184,0.12)' },
  { id: 'wishlist', label: 'Wishlist', color: '#fbbf24', border: 'rgba(251,191,36,0.5)', bg: 'rgba(251,191,36,0.12)' },
];

function metacriticClass(score) {
  if (score >= 75) return 'bg-emerald-500/25 text-emerald-300 border-emerald-400/40';
  if (score >= 50) return 'bg-amber-500/25 text-amber-200 border-amber-400/40';
  return 'bg-red-500/25 text-red-300 border-red-400/40';
}

function RawgStars5({ rating }) {
  const r = Math.min(5, Math.max(0, Number(rating) || 0));
  const full = Math.floor(r);
  const half = r - full >= 0.5 ? 1 : 0;
  return (
    <div className="flex items-center gap-0.5">
      {[0, 1, 2, 3, 4].map((i) => {
        const filled = i < full || (i === full && half);
        return (
          <Star
            key={i}
            className={`w-4 h-4 ${filled ? 'text-amber-400 fill-amber-400' : 'text-white/15'}`}
            strokeWidth={filled ? 0 : 1.5}
          />
        );
      })}
    </div>
  );
}

function UserStars10({ value }) {
  const v = Math.min(10, Math.max(0, Number(value) || 0));
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 10 }, (_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${i < v ? 'text-amber-400 fill-amber-400' : 'text-white/15'}`}
          strokeWidth={i < v ? 0 : 1.5}
        />
      ))}
    </div>
  );
}

function genreChipStyle(name) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h + name.charCodeAt(i) * (i + 1)) % 360;
  return {
    backgroundColor: `hsla(${h}, 55%, 35%, 0.45)`,
    borderColor: `hsla(${h}, 60%, 50%, 0.35)`,
    color: 'rgba(255,255,255,0.9)',
  };
}

function ScreenshotCarousel({ urls, shouldReduceMotion }) {
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const centerRef = useRef(null);
  const intervalRef = useRef(null);

  const n = urls.length;
  const prev = n ? (index - 1 + n) % n : 0;
  const next = n ? (index + 1) % n : 0;

  const clearAdvance = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startAdvance = useCallback(() => {
    clearAdvance();
    if (n <= 1 || shouldReduceMotion) return;
    intervalRef.current = window.setInterval(() => {
      setIndex((i) => (i + 1) % n);
    }, 4000);
  }, [n, shouldReduceMotion, clearAdvance]);

  useEffect(() => {
    setIndex(0);
    startAdvance();
    return clearAdvance;
  }, [n, urls[0], startAdvance, clearAdvance]);

  useEffect(() => {
    if (lightbox == null) return;
    const h = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setLightbox(null);
      }
    };
    window.addEventListener('keydown', h, true);
    return () => window.removeEventListener('keydown', h, true);
  }, [lightbox]);

  const go = (dir) => {
    if (n <= 0) return;
    setIndex((i) => (i + dir + n) % n);
    startAdvance();
  };

  const onCenterMove = (e) => {
    if (shouldReduceMotion || !centerRef.current) return;
    const r = centerRef.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ rx: py * -12, ry: px * 12 });
  };

  const onCenterLeave = () => setTilt({ rx: 0, ry: 0 });

  const openLight = (i) => () => setLightbox(i);

  if (n === 0) return null;

  return (
    <>
      <div
        className="relative w-full h-[280px] overflow-hidden bg-[#06060f]"
        style={{ perspective: '1200px' }}
      >
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {n === 1 && (
            <motion.button
              type="button"
              ref={centerRef}
              onMouseMove={onCenterMove}
              onMouseLeave={onCenterLeave}
              onClick={openLight(0)}
              animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              className="relative z-10 w-[min(88%,480px)] aspect-video rounded-xl overflow-hidden border border-white/15 shadow-2xl bg-[#0d0d1a]"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <img src={urls[0]} alt="" className="w-full h-full object-cover" />
            </motion.button>
          )}

          {n >= 2 && (
            <div
              className="absolute inset-0 flex items-center justify-center px-3 sm:px-6"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <motion.button
                type="button"
                onClick={openLight(prev)}
                initial={false}
                animate={{
                  scale: 0.82,
                  opacity: 0.5,
                  rotateY: 24,
                  translateZ: -80,
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                className="relative w-[30%] sm:w-[32%] max-w-[260px] shrink-0 aspect-video rounded-lg overflow-hidden border border-white/10 shadow-xl bg-[#0d0d1a] z-[1]"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <img src={urls[prev]} alt="" className="w-full h-full object-cover" />
              </motion.button>

              <motion.button
                type="button"
                ref={centerRef}
                onMouseMove={onCenterMove}
                onMouseLeave={onCenterLeave}
                onClick={openLight(index)}
                initial={false}
                animate={{
                  scale: 1,
                  opacity: 1,
                  rotateY: tilt.ry,
                  rotateX: tilt.rx,
                  translateZ: 24,
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                className="relative w-[38%] sm:w-[42%] max-w-[380px] shrink-0 -mx-[5%] sm:-mx-[7%] z-[2] aspect-video rounded-xl overflow-hidden border border-white/15 shadow-2xl bg-[#0d0d1a]"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <img src={urls[index]} alt="" className="w-full h-full object-cover pointer-events-none" />
              </motion.button>

              <motion.button
                type="button"
                onClick={openLight(next)}
                initial={false}
                animate={{
                  scale: 0.82,
                  opacity: 0.5,
                  rotateY: -24,
                  translateZ: -80,
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                className="relative w-[30%] sm:w-[32%] max-w-[260px] shrink-0 aspect-video rounded-lg overflow-hidden border border-white/10 shadow-xl bg-[#0d0d1a] z-[1]"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <img src={urls[next]} alt="" className="w-full h-full object-cover" />
              </motion.button>
            </div>
          )}
        </div>

        {n > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/50 border border-white/15 text-white flex items-center justify-center hover:bg-black/70"
              aria-label="Previous screenshot"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/50 border border-white/15 text-white flex items-center justify-center hover:bg-black/70"
              aria-label="Next screenshot"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}
      </div>

      <AnimatePresence>
        {lightbox != null && urls[lightbox] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/92 p-6"
            onClick={() => setLightbox(null)}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20"
              aria-label="Close"
            >
              <X className="w-6 h-6" />
            </button>
            <motion.img
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              src={urls[lightbox]}
              alt=""
              className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function CoverBanner({ coverUrl }) {
  return (
    <div className="relative w-full h-[280px] overflow-hidden bg-gradient-to-b from-[#1a1a2e] via-[#12101c] to-[#080814]">
      {coverUrl ? (
        <>
          <img src={coverUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, rgba(8,8,20,0.92) 100%)',
            }}
          />
        </>
      ) : null}
    </div>
  );
}

export function GameDetailModal({ game, isOpen, onClose, onExitComplete, onRemove, onSave }) {
  const apiKey = import.meta.env.VITE_RAWG_API_KEY;
  const shouldReduceMotion = useReducedMotion();
  const [screenshots, setScreenshots] = useState([]);
  const [carouselOk, setCarouselOk] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    status: '',
    hours: '',
    userRating: 0,
    notes: '',
    userPlatform: null,
  });

  useEffect(() => {
    if (!isOpen || !game) return;
    setEditing(false);
    setForm({
      status: game.status || '',
      hours: game.hours != null ? String(game.hours) : '',
      userRating: game.userRating || 0,
      notes: game.notes || '',
      userPlatform: game.userPlatform ?? null,
    });
  }, [isOpen, game?.id]);

  useEffect(() => {
    if (!isOpen || !game || editing) return;
    setForm({
      status: game.status || '',
      hours: game.hours != null ? String(game.hours) : '',
      userRating: game.userRating || 0,
      notes: game.notes || '',
      userPlatform: game.userPlatform ?? null,
    });
  }, [game, isOpen, editing]);

  useEffect(() => {
    if (!isOpen || !game?.rawgId || !apiKey) {
      setScreenshots([]);
      setCarouselOk(false);
      return;
    }

    let cancelled = false;
    setScreenshots([]);
    setCarouselOk(false);

    (async () => {
      try {
        const data = await fetchGameScreenshots(game.rawgId, apiKey);
        if (cancelled) return;
        const list = Array.isArray(data?.results)
          ? data.results.map((s) => s?.image).filter(Boolean)
          : [];
        if (list.length > 0) {
          setScreenshots(list);
          setCarouselOk(true);
        }
      } catch {
        if (!cancelled) {
          setScreenshots([]);
          setCarouselOk(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen, game?.rawgId, game?.id, apiKey]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!game) return null;

  const statusInfo = STATUS_STYLES[game.status] || {
    label: game.status || 'Unknown',
    color: '#00d4ff',
    bg: 'rgba(0,212,255,0.12)',
    border: 'rgba(0,212,255,0.4)',
  };

  const addedLabel =
    game.addedAt != null
      ? new Date(game.addedAt).toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        })
      : '—';

  const releaseLabel = game.released != null ? formatReleaseDate(game.released) : '—';

  const saveEdit = () => {
    onSave({
      ...game,
      status: form.status,
      hours: Math.max(0, parseFloat(form.hours) || 0),
      userRating: form.userRating,
      notes: form.notes.trim(),
      userPlatform: form.userPlatform ?? null,
    });
    setEditing(false);
  };

  const resetFormFromGame = () => {
    setForm({
      status: game.status || '',
      hours: game.hours != null ? String(game.hours) : '',
      userRating: game.userRating || 0,
      notes: game.notes || '',
      userPlatform: game.userPlatform ?? null,
    });
  };

  const showCarousel = carouselOk && screenshots.length > 0;
  const viewUserPlat = getUserPlatformMeta(game.userPlatform);

  return (
    <AnimatePresence onExitComplete={() => onExitComplete?.()}>
      {isOpen && (
        <motion.div
          key="detail-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[min(92vh,900px)] flex flex-col rounded-2xl border border-white/10 bg-[#0a0a14] shadow-2xl overflow-hidden"
          >
            <div className="relative shrink-0">
              {showCarousel ? (
                <ScreenshotCarousel urls={screenshots} shouldReduceMotion={shouldReduceMotion} />
              ) : (
                <CoverBanner coverUrl={game.coverUrl} />
              )}
              <button
                type="button"
                onClick={onClose}
                className="absolute top-3 right-3 z-30 w-9 h-9 rounded-full bg-black/50 border border-white/15 text-white flex items-center justify-center hover:bg-black/70"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 pb-6 pt-5 space-y-5">
              <div>
                <h2 className="font-[Syne] text-3xl md:text-4xl font-bold text-white leading-tight">{game.name}</h2>
                <span
                  className="inline-block mt-3 text-xs font-bold tracking-widest uppercase px-3 py-1.5 rounded-full border"
                  style={{
                    color: statusInfo.color,
                    backgroundColor: statusInfo.bg,
                    borderColor: statusInfo.border,
                  }}
                >
                  {statusInfo.label}
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4 min-h-[200px] relative overflow-hidden">
                  <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 mb-3">Your stats</p>
                  <AnimatePresence mode="wait" initial={false}>
                    {editing ? (
                      <motion.div
                        key="edit-stats"
                        initial={{ opacity: 0, x: 14 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -12 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="space-y-3"
                      >
                        <div>
                          <p className="text-[0.65rem] font-bold tracking-[0.15em] uppercase text-white/40 mb-2">Status</p>
                          <div className="flex flex-wrap gap-1.5">
                            {EDIT_STATUS_PILLS.map((s) => {
                              const sel = form.status === s.id;
                              return (
                                <button
                                  key={s.id}
                                  type="button"
                                  onClick={() => setForm((f) => ({ ...f, status: s.id }))}
                                  className="px-2.5 py-1.5 rounded-full text-[10px] font-bold tracking-wide uppercase border transition-all"
                                  style={
                                    sel
                                      ? {
                                          color: s.color,
                                          borderColor: s.border,
                                          backgroundColor: s.bg,
                                          boxShadow: `0 0 16px ${s.color}33`,
                                        }
                                      : {
                                          color: 'rgba(255,255,255,0.4)',
                                          borderColor: 'rgba(255,255,255,0.1)',
                                          backgroundColor: 'rgba(255,255,255,0.03)',
                                        }
                                  }
                                >
                                  {s.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                        <UserPlatformPills
                          value={form.userPlatform}
                          onChange={(id) => setForm((f) => ({ ...f, userPlatform: id }))}
                          optionalHint="(optional)"
                        />
                        <div>
                          <label className="block text-white/50 text-xs mb-1">Hours played</label>
                          <input
                            type="number"
                            min={0}
                            step="any"
                            value={form.hours}
                            onChange={(e) => setForm((f) => ({ ...f, hours: e.target.value }))}
                            className="w-full bg-[rgba(8,8,20,0.7)] border border-white/15 rounded-lg px-3 py-2 text-white text-sm"
                          />
                        </div>
                        <div>
                          <p className="text-xs text-white/45 mb-1">Your rating (1–10)</p>
                          <div className="flex flex-wrap gap-0.5">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                              <button
                                key={n}
                                type="button"
                                onClick={() => setForm((f) => ({ ...f, userRating: n }))}
                                className={`p-0.5 rounded ${form.userRating >= n ? 'text-amber-400' : 'text-white/20'}`}
                              >
                                <Star className="w-5 h-5" fill={form.userRating >= n ? 'currentColor' : 'none'} />
                              </button>
                            ))}
                          </div>
                        </div>
                        <p className="text-white/45 text-xs pt-1">Added {addedLabel}</p>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="view-stats"
                        initial={{ opacity: 0, x: -14 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 12 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="space-y-2"
                      >
                        {viewUserPlat ? (
                          <p className="text-white/85">
                            <span className="text-white/45">Platform:</span>{' '}
                            <span className="text-cyan-300/95">{viewUserPlat.label}</span>
                          </p>
                        ) : null}
                        <p className="text-white/85">
                          <span className="text-white/45">Hours played:</span>{' '}
                          {formatHoursDisplay(game.hours ?? 0)}
                        </p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-white/45">Your rating:</span>
                          <UserStars10 value={game.userRating} />
                          <span className="text-white/55 text-xs">
                            {game.userRating ? `${game.userRating}/10` : '—'}
                          </span>
                        </div>
                        <p className="text-white/55 text-xs pt-1">Added {addedLabel}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4 space-y-3">
                  <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35">RAWG data</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-white/45 text-sm">RAWG rating</span>
                    <RawgStars5 rating={game.rawgRating} />
                    <span className="text-white/75 text-sm">
                      {game.rawgRating != null ? Number(game.rawgRating).toFixed(1) : '—'}
                    </span>
                  </div>
                  {game.metacritic != null && (
                    <div className="flex items-center gap-2">
                      <span className="text-white/45 text-sm">Metacritic</span>
                      <span
                        className={`text-sm font-bold px-2.5 py-1 rounded-md border ${metacriticClass(Number(game.metacritic))}`}
                      >
                        {game.metacritic}
                      </span>
                    </div>
                  )}
                  {game.avgPlaytime != null && game.avgPlaytime > 0 && (
                    <p className="text-white/65 text-sm">~{game.avgPlaytime}h average playtime (RAWG)</p>
                  )}
                </div>
              </div>

              {game.description ? (
                <div>
                  <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 mb-2">Description</p>
                  <p className="text-sm text-white/75 leading-relaxed whitespace-pre-wrap">{game.description}</p>
                </div>
              ) : null}

              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 mb-1">Developer</p>
                  <p className="text-white/80">{game.developer || '—'}</p>
                </div>
                <div>
                  <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 mb-1">Publisher</p>
                  <p className="text-white/80">{game.publisher || '—'}</p>
                </div>
                <div>
                  <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 mb-1">
                    Release date
                  </p>
                  <p className="text-white/80">{releaseLabel}</p>
                </div>
              </div>

              {Array.isArray(game.genres) && game.genres.length > 0 && (
                <div>
                  <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 mb-2">Genres</p>
                  <div className="flex flex-wrap gap-1.5">
                    {game.genres.map((name, gi) => (
                      <span
                        key={`${name}-${gi}`}
                        className="text-xs px-2.5 py-1 rounded-md border"
                        style={genreChipStyle(name)}
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(game.platforms) && game.platforms.length > 0 && (
                <div>
                  <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 mb-2">Platforms</p>
                  <div className="flex flex-wrap gap-1.5">
                    {game.platforms.map((name, pi) => (
                      <span
                        key={`${name}-${pi}`}
                        className="text-xs px-2.5 py-1 rounded-full bg-white/[0.08] text-white/70 border border-white/10"
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {game.esrb ? (
                <div>
                  <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 mb-2">ESRB</p>
                  <span className="text-xs px-2.5 py-1 rounded-md bg-white/10 border border-white/15 text-white/85">
                    {game.esrb}
                  </span>
                </div>
              ) : null}

              <div>
                <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 mb-2">
                  Personal notes
                </p>
                <AnimatePresence mode="wait" initial={false}>
                  {editing ? (
                    <motion.div
                      key="notes-edit"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                    >
                      <textarea
                        rows={4}
                        value={form.notes}
                        onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                        className="w-full bg-[rgba(8,8,20,0.6)] border border-white/15 rounded-xl px-4 py-3 text-white text-sm resize-none"
                      />
                    </motion.div>
                  ) : (
                    <motion.blockquote
                      key="notes-view"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="border-l-4 border-[#00d4ff]/50 pl-4 py-3 pr-4 rounded-r-xl bg-[rgba(0,212,255,0.06)] text-white/80 text-sm italic leading-relaxed"
                    >
                      {game.notes?.trim() ? game.notes : 'No notes yet.'}
                    </motion.blockquote>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                {editing ? (
                  <>
                    <button
                      type="button"
                      onClick={saveEdit}
                      className="flex-1 min-w-[120px] py-3 rounded-xl font-bold text-sm tracking-wide uppercase bg-[#00d4ff]/15 border border-[#00d4ff]/40 text-[#00d4ff] hover:bg-[#00d4ff]/25"
                    >
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(false);
                        resetFormFromGame();
                      }}
                      className="flex-1 min-w-[120px] py-3 rounded-xl font-bold text-sm tracking-wide uppercase bg-white/5 border border-white/15 text-white/70 hover:bg-white/10"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        resetFormFromGame();
                        setEditing(true);
                      }}
                      className="flex-1 min-w-[140px] py-3 rounded-xl font-bold text-sm tracking-wide uppercase bg-white/10 border border-white/20 text-white hover:bg-white/15"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(game.id)}
                      className="flex-1 min-w-[140px] py-3 rounded-xl font-bold text-sm tracking-wide uppercase bg-red-500/15 border border-red-400/40 text-red-300 hover:bg-red-500/25"
                    >
                      Remove from Vault
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
