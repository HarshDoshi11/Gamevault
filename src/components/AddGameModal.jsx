import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Loader2,
  Search,
  Star,
} from 'lucide-react';
import {
  stripHtml,
  parseReleaseYear,
  formatReleaseDate,
  extractSteamAppId,
  platformNamesFromGame,
  genreNamesFromGame,
  searchGames,
  fetchGameDetail,
} from '../utils/rawg';
import { UserPlatformPills } from './UserPlatformPills';

const STATUS_OPTIONS = [
  { id: 'playing', label: 'Playing', color: '#22d3ee', border: 'rgba(34,211,238,0.5)', bg: 'rgba(34,211,238,0.12)' },
  { id: 'completed', label: 'Completed', color: '#a78bfa', border: 'rgba(167,139,250,0.5)', bg: 'rgba(167,139,250,0.12)' },
  { id: 'dropped', label: 'Dropped', color: '#f87171', border: 'rgba(248,113,113,0.5)', bg: 'rgba(248,113,113,0.12)' },
  { id: 'backlog', label: 'Backlog', color: '#94a3b8', border: 'rgba(148,163,184,0.5)', bg: 'rgba(148,163,184,0.12)' },
  { id: 'wishlist', label: 'Wishlist', color: '#fbbf24', border: 'rgba(251,191,36,0.5)', bg: 'rgba(251,191,36,0.12)' },
];

function RawgStars5({ rating }) {
  const r = Math.min(5, Math.max(0, Number(rating) || 0));
  const full = Math.floor(r);
  const half = r - full >= 0.5 ? 1 : 0;
  return (
    <div className="flex items-center gap-0.5 shrink-0" aria-hidden>
      {[0, 1, 2, 3, 4].map((i) => {
        const filled = i < full || (i === full && half);
        return (
          <Star
            key={i}
            className={`w-3.5 h-3.5 ${filled ? 'text-amber-400 fill-amber-400' : 'text-white/15'}`}
            strokeWidth={filled ? 0 : 1.5}
          />
        );
      })}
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

function metacriticClass(score) {
  if (score >= 75) return 'bg-emerald-500/25 text-emerald-300 border-emerald-400/40';
  if (score >= 50) return 'bg-amber-500/25 text-amber-200 border-amber-400/40';
  return 'bg-red-500/25 text-red-300 border-red-400/40';
}

function buildVaultGameFromRawg(detail, { status, hours, userRating, notes, userPlatform }) {
  const descRaw = detail.description_raw || detail.description || '';
  const description = detail.description_raw ? String(detail.description_raw).trim() : stripHtml(descRaw);
  const devs = (detail.developers || []).map((d) => d?.name).filter(Boolean).join(', ');
  const pubs = (detail.publishers || []).map((p) => p?.name).filter(Boolean).join(', ');

  return {
    id: Date.now(),
    name: detail.name,
    rawgId: detail.id,
    steamAppId: extractSteamAppId(detail.stores),
    coverUrl: detail.background_image || null,
    description,
    developer: devs,
    publisher: pubs,
    genres: genreNamesFromGame(detail),
    platforms: platformNamesFromGame(detail),
    rawgRating: detail.rating != null ? Number(detail.rating) : null,
    metacritic: detail.metacritic != null ? Number(detail.metacritic) : null,
    esrb: detail.esrb_rating?.name ?? null,
    avgPlaytime: detail.playtime != null ? Number(detail.playtime) : null,
    userRating: userRating || 0,
    hours: Math.max(0, parseFloat(hours) || 0),
    notes: (notes || '').trim(),
    status,
    userPlatform: userPlatform || null,
    addedAt: new Date().toISOString(),
  };
}

function buildVaultGameFromManual(form, { status, hours, userRating, notes, userPlatform }) {
  const genres = (form.genre || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    id: Date.now(),
    name: (form.title || '').trim() || 'Untitled',
    rawgId: null,
    steamAppId: null,
    coverUrl: (form.coverUrl || '').trim() || null,
    description: '',
    developer: (form.developer || '').trim(),
    publisher: '',
    genres,
    platforms: form.platform ? [form.platform.trim()] : [],
    rawgRating: null,
    metacritic: null,
    esrb: null,
    avgPlaytime: null,
    userRating: userRating || 0,
    hours: Math.max(0, parseFloat(hours) || 0),
    notes: (notes || '').trim(),
    status,
    userPlatform: userPlatform || null,
    addedAt: new Date().toISOString(),
  };
}

export function AddGameModal({ isOpen, onClose, onAddGame }) {
  const apiKey = import.meta.env.VITE_RAWG_API_KEY;

  const [step, setStep] = useState('search');
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const [selectedSummary, setSelectedSummary] = useState(null);
  const [detailGame, setDetailGame] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);

  const [descExpanded, setDescExpanded] = useState(false);

  const [status, setStatus] = useState('');
  const [hours, setHours] = useState('');
  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [notes, setNotes] = useState('');
  const [userPlatform, setUserPlatform] = useState(null);

  const [manualForm, setManualForm] = useState({
    title: '',
    platform: '',
    year: '',
    developer: '',
    genre: '',
    coverUrl: '',
  });

  const searchInputRef = useRef(null);
  const listRef = useRef(null);
  const requestId = useRef(0);
  const [searchRetryTick, setSearchRetryTick] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    setStep('search');
    setQuery('');
    setDebouncedQuery('');
    setResults([]);
    setSearchError(null);
    setSearchLoading(false);
    setHighlightedIndex(-1);
    setSelectedSummary(null);
    setDetailGame(null);
    setDetailLoading(false);
    setDetailError(null);
    setDescExpanded(false);
    setStatus('');
    setHours('');
    setUserRating(0);
    setHoverRating(0);
    setNotes('');
    setUserPlatform(null);
    setManualForm({
      title: '',
      platform: '',
      year: '',
      developer: '',
      genre: '',
      coverUrl: '',
    });
    setSearchRetryTick(0);
  }, [isOpen]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 350);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (step !== 'search') return;

    if (!apiKey) {
      setResults([]);
      setSearchLoading(false);
      if (debouncedQuery.length > 0) setSearchError('no_key');
      else setSearchError(null);
      setHighlightedIndex(-1);
      return;
    }

    if (debouncedQuery.length === 0) {
      setResults([]);
      setSearchLoading(false);
      setSearchError(null);
      setHighlightedIndex(-1);
      return;
    }

    const id = ++requestId.current;
    setSearchLoading(true);
    setSearchError(null);

    (async () => {
      try {
        const data = await searchGames(debouncedQuery, apiKey);
        if (requestId.current !== id) return;
        setResults(Array.isArray(data?.results) ? data.results : []);
        setHighlightedIndex(-1);
      } catch {
        if (requestId.current !== id) return;
        setResults([]);
        setSearchError('fetch');
      } finally {
        if (requestId.current === id) setSearchLoading(false);
      }
    })();
  }, [debouncedQuery, step, apiKey, searchRetryTick]);

  const loadDetail = useCallback(
    async (gameId) => {
      if (!apiKey) return;
      setDetailLoading(true);
      setDetailError(null);
      setDetailGame(null);
      try {
        const full = await fetchGameDetail(gameId, apiKey);
        setDetailGame(full);
      } catch {
        setDetailError(true);
      } finally {
        setDetailLoading(false);
      }
    },
    [apiKey]
  );

  const pickGame = (game) => {
    setSelectedSummary(game);
    setStep('confirm');
    setDescExpanded(false);
    loadDetail(game.id);
  };

  const goBackToSearch = () => {
    setStep('search');
    setSelectedSummary(null);
    setDetailGame(null);
    setDetailError(null);
    setDetailLoading(false);
    setDescExpanded(false);
  };

  const openManual = () => {
    setStep('manual');
    setSelectedSummary(null);
    setDetailGame(null);
    setDetailError(null);
    setDetailLoading(false);
  };

  const canSubmit = Boolean(status);
  const statusMeta = STATUS_OPTIONS.find((s) => s.id === status);

  const submitRawg = () => {
    if (!detailGame || !status) return;
    onAddGame(buildVaultGameFromRawg(detailGame, { status, hours, userRating, notes, userPlatform }));
    onClose();
  };

  const submitManual = () => {
    if (!status) return;
    onAddGame(buildVaultGameFromManual(manualForm, { status, hours, userRating, notes, userPlatform }));
    onClose();
  };

  const onSearchKeyDown = (e) => {
    if (step !== 'search' || results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((i) => (i < results.length - 1 ? i + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((i) => (i > 0 ? i - 1 : results.length - 1));
    } else if (e.key === 'Enter' && highlightedIndex >= 0) {
      e.preventDefault();
      pickGame(results[highlightedIndex]);
    }
  };

  useEffect(() => {
    if (highlightedIndex < 0 || !listRef.current) return;
    const row = listRef.current.querySelector(`[data-index="${highlightedIndex}"]`);
    row?.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex]);

  const descriptionText = detailGame
    ? detailGame.description_raw
      ? String(detailGame.description_raw).trim()
      : stripHtml(detailGame.description || '')
    : '';
  const descShort = descriptionText.slice(0, 220);
  const descNeedsToggle = descriptionText.length > 220;

  const slide = {
    initial: { x: 48, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: -48, opacity: 0 },
    transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
  };

  return (
    <div className="min-h-[200px]">
      <AnimatePresence mode="wait">
        {step === 'search' && (
          <motion.div
            key="search"
            {...slide}
            className="flex flex-col min-h-[min(440px,72vh)] w-full"
          >
            <div className="flex-1 flex flex-col justify-center items-center w-full">
            <div className="w-full max-w-lg mx-auto relative">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/25 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={onSearchKeyDown}
                  placeholder="Search games on RAWG…"
                  autoFocus
                  className="w-full bg-[rgba(8,8,20,0.75)] border border-white/10 text-white text-base pl-12 pr-12 py-4 rounded-xl outline-none focus:border-[#00d4ff]/40 placeholder:text-white/25"
                />
                {searchLoading && (
                  <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#00d4ff] animate-spin" />
                )}
              </div>

              {!apiKey && debouncedQuery.length > 0 && (
                <p className="mt-4 text-center text-sm text-amber-200/90">Missing VITE_RAWG_API_KEY in .env</p>
              )}

              {searchError === 'fetch' && (
                <div className="mt-4 flex flex-col items-center gap-3">
                  <p className="text-sm text-white/60 text-center">Couldn&apos;t reach RAWG — check your connection</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchError(null);
                      setSearchRetryTick((t) => t + 1);
                    }}
                    className="text-sm font-semibold text-[#00d4ff] hover:underline"
                  >
                    Retry
                  </button>
                </div>
              )}

              {debouncedQuery.length > 0 && apiKey && !searchLoading && !searchError && results.length === 0 && (
                <div
                  className="absolute left-0 right-0 top-full mt-2 z-20 rounded-xl overflow-hidden border border-[rgba(255,255,255,0.08)] max-h-[380px] overflow-y-auto shadow-xl"
                  style={{ background: 'rgba(8,8,20,0.97)' }}
                >
                  <div className="flex flex-col items-center justify-center py-10 px-4 text-white/45 text-sm gap-2">
                    <Search className="w-8 h-8 opacity-40" />
                    No games found
                  </div>
                </div>
              )}

              {results.length > 0 && (
                <div
                  ref={listRef}
                  className="absolute left-0 right-0 top-full mt-2 z-20 rounded-xl overflow-hidden border border-[rgba(255,255,255,0.08)] max-h-[380px] overflow-y-auto shadow-xl"
                  style={{ background: 'rgba(8,8,20,0.97)' }}
                  role="listbox"
                >
                  {results.map((g, idx) => {
                    const plats = (g.platforms || [])
                      .slice(0, 3)
                      .map((p) => p?.platform?.name)
                      .filter(Boolean);
                    const year = parseReleaseYear(g.released);
                    const active = idx === highlightedIndex;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        data-index={idx}
                        role="option"
                        aria-selected={active}
                        onMouseEnter={() => setHighlightedIndex(idx)}
                        onClick={() => pickGame(g)}
                        className={`w-full flex gap-3 p-3 text-left border-b border-white/[0.06] last:border-0 transition-colors ${
                          active ? 'bg-white/[0.07]' : 'hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-[6px] overflow-hidden shrink-0 bg-white/5">
                          {g.background_image ? (
                            <img
                              src={g.background_image}
                              alt=""
                              className="w-full h-full object-cover"
                              width={48}
                              height={48}
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-[#1a1a2e] to-[#0d0d1a]" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline gap-2 flex-wrap">
                            <span className="font-bold text-white truncate">{g.name}</span>
                            {year ? <span className="text-xs text-white/35 shrink-0">{year}</span> : null}
                          </div>
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {plats.map((p) => (
                              <span
                                key={p}
                                className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.08] text-white/55 border border-white/[0.06]"
                              >
                                {p}
                              </span>
                            ))}
                          </div>
                        </div>
                        <RawgStars5 rating={g.rating} />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            </div>

            <button
              type="button"
              onClick={openManual}
              className="mt-6 mb-1 text-sm text-[#00d4ff]/80 hover:text-[#00d4ff] transition-colors self-center"
            >
              Add manually instead →
            </button>
          </motion.div>
        )}

        {step === 'confirm' && (
          <motion.div key="confirm" {...slide} className="space-y-0">
            <div className="-mx-6 -mt-2 mb-0 overflow-hidden rounded-t-xl">
              <div className="relative h-[220px] w-full">
                {selectedSummary?.background_image ? (
                  <>
                    <img
                      src={selectedSummary.background_image}
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background: 'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(8,8,20,1) 100%)',
                      }}
                    />
                  </>
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-b from-[#1a1a2e] via-[#12101c] to-[#080814]" />
                )}
                <button
                  type="button"
                  onClick={goBackToSearch}
                  className="absolute top-3 left-3 z-10 w-9 h-9 rounded-full bg-black/40 border border-white/10 flex items-center justify-center text-white hover:bg-black/60 transition-colors"
                  aria-label="Back to search"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="absolute bottom-0 left-0 right-0 p-4 z-10">
                  <h2 className="font-[Syne] text-[2rem] font-bold text-white leading-tight drop-shadow-lg">
                    {selectedSummary?.name || '…'}
                  </h2>
                </div>
              </div>
            </div>

            <div className="max-h-[60vh] overflow-y-auto pr-1 -mr-1 space-y-4 pb-4">
              {detailLoading && (
                <div className="space-y-3 pt-4 animate-pulse">
                  <div className="h-4 bg-white/10 rounded w-3/4" />
                  <div className="h-4 bg-white/10 rounded w-full" />
                  <div className="h-4 bg-white/10 rounded w-5/6" />
                  <div className="h-4 bg-white/10 rounded w-2/3" />
                </div>
              )}

              {detailError && !detailLoading && (
                <div className="pt-4 space-y-4">
                  <p className="text-sm text-white/55">Couldn&apos;t load game details.</p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => selectedSummary && loadDetail(selectedSummary.id)}
                      className="text-sm font-semibold px-4 py-2 rounded-lg bg-white/10 border border-white/15 hover:bg-white/15"
                    >
                      Try again
                    </button>
                    <button type="button" onClick={openManual} className="text-sm text-[#00d4ff] hover:underline">
                      Add manually instead
                    </button>
                  </div>
                </div>
              )}

              {detailGame && !detailLoading && !detailError && (
                <>
                  <div className="pt-2">
                    <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 mb-2">Description</p>
                    <p className="text-sm text-white/70 leading-relaxed">
                      {descExpanded || !descNeedsToggle ? descriptionText : `${descShort}…`}
                    </p>
                    {descNeedsToggle && (
                      <button
                        type="button"
                        onClick={() => setDescExpanded((e) => !e)}
                        className="mt-2 text-xs font-semibold text-[#00d4ff] hover:underline"
                      >
                        {descExpanded ? 'Show less' : 'Read more'}
                      </button>
                    )}
                  </div>

                  <div>
                    <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 mb-1">Developer</p>
                    <p className="text-sm text-white/80">
                      {(detailGame.developers || []).map((d) => d?.name).filter(Boolean).join(', ') || '—'}
                    </p>
                  </div>

                  <div>
                    <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 mb-1">Publisher</p>
                    <p className="text-sm text-white/80">
                      {(detailGame.publishers || []).map((p) => p?.name).filter(Boolean).join(', ') || '—'}
                    </p>
                  </div>

                  <div>
                    <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 mb-1">Release Date</p>
                    <p className="text-sm text-white/80">{formatReleaseDate(detailGame.released)}</p>
                  </div>

                  <div>
                    <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 mb-2">Genres</p>
                    <div className="flex flex-wrap gap-1.5">
                      {genreNamesFromGame(detailGame).map((name) => (
                        <span
                          key={name}
                          className="text-xs px-2.5 py-1 rounded-md border"
                          style={genreChipStyle(name)}
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 mb-2">Platforms</p>
                    <div className="flex flex-wrap gap-1.5">
                      {platformNamesFromGame(detailGame).map((name) => (
                        <span
                          key={name}
                          className="text-xs px-2.5 py-1 rounded-full bg-white/[0.08] text-white/70 border border-white/10"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35">RAWG Rating</span>
                    <RawgStars5 rating={detailGame.rating} />
                    <span className="text-sm text-white/80">
                      {detailGame.rating != null ? Number(detailGame.rating).toFixed(1) : '—'}
                    </span>
                    {detailGame.ratings_count != null ? (
                      <span className="text-xs text-white/40">({detailGame.ratings_count} ratings)</span>
                    ) : null}
                  </div>

                  {detailGame.metacritic != null && (
                    <div className="flex items-center gap-2">
                      <span className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35">
                        Metacritic
                      </span>
                      <span
                        className={`text-sm font-bold px-2.5 py-1 rounded-md border ${metacriticClass(Number(detailGame.metacritic))}`}
                      >
                        {detailGame.metacritic}
                      </span>
                    </div>
                  )}

                  {detailGame.playtime > 0 && (
                    <p className="text-sm text-white/60">~{detailGame.playtime}h average playtime</p>
                  )}

                  {detailGame.esrb_rating?.name && (
                    <div>
                      <span className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 mr-2">ESRB</span>
                      <span className="text-xs px-2 py-1 rounded-md bg-white/10 border border-white/15 text-white/80">
                        {detailGame.esrb_rating.name}
                      </span>
                    </div>
                  )}
                </>
              )}
            

            <div className="border-t border-white/[0.08] pt-5 space-y-4 mt-2">
              <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35">Status</p>
              <div className="flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((s) => {
                  const sel = status === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setStatus(s.id)}
                      className="px-3 py-2 rounded-full text-xs font-bold tracking-wide uppercase border transition-all"
                      style={
                        sel
                          ? {
                              color: s.color,
                              borderColor: s.border,
                              backgroundColor: s.bg,
                              boxShadow: `0 0 20px ${s.color}33`,
                            }
                          : {
                              color: 'rgba(255,255,255,0.45)',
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

              <UserPlatformPills
                value={userPlatform}
                onChange={setUserPlatform}
                optionalHint="(optional)"
              />

              <div>
                <label className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 block mb-2">
                  Hours Played
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  placeholder="Hours played so far"
                  className="w-full bg-[rgba(8,8,20,0.6)] border border-white/10 text-white px-4 py-3 rounded-lg outline-none focus:border-[#00d4ff]/50 placeholder:text-white/25"
                />
              </div>

              <div>
                <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 mb-2">Your Rating</p>
                <div className="flex items-center gap-3">
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
                      const activeR = hoverRating || userRating;
                      const on = n <= activeR;
                      return (
                        <button
                          key={n}
                          type="button"
                          onMouseEnter={() => setHoverRating(n)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setUserRating(n)}
                          className="p-0.5 rounded focus:outline-none focus-visible:ring-1 focus-visible:ring-[#00d4ff]"
                          aria-label={`Rate ${n} of 10`}
                        >
                          <Star
                            className={`w-5 h-5 transition-colors ${on ? 'text-amber-400 fill-amber-400' : 'text-white/20'}`}
                            strokeWidth={on ? 0 : 1.5}
                          />
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-sm text-white/60 tabular-nums min-w-[2.5rem]">{userRating || '—'}/10</span>
                </div>
              </div>

              <div>
                <label className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 block mb-2">
                  Personal Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Your thoughts, memories, feelings about this game..."
                  className="w-full bg-[rgba(8,8,20,0.6)] border border-white/10 text-white px-4 py-3 rounded-lg outline-none focus:border-[#00d4ff]/50 placeholder:text-white/25 resize-none"
                />
              </div>

              <button
                type="button"
                disabled={!canSubmit || !detailGame || detailLoading || detailError}
                onClick={submitRawg}
                className="w-full py-4 rounded-xl font-bold text-[0.8rem] tracking-[0.15em] uppercase transition-all disabled:opacity-35 disabled:cursor-not-allowed disabled:shadow-none"
                style={
                  canSubmit && detailGame && !detailLoading && !detailError && statusMeta
                    ? {
                        color: statusMeta.color,
                        borderWidth: 1,
                        borderStyle: 'solid',
                        borderColor: statusMeta.border,
                        backgroundColor: statusMeta.bg,
                        boxShadow: `0 0 28px ${statusMeta.color}40`,
                      }
                    : {
                        color: 'rgba(255,255,255,0.35)',
                        borderWidth: 1,
                        borderStyle: 'solid',
                        borderColor: 'rgba(255,255,255,0.08)',
                        backgroundColor: 'rgba(255,255,255,0.04)',
                      }
                }
              >
                Add to Vault
              </button>
            </div>
            </div>
          </motion.div>
        )}

        {step === 'manual' && (
          <motion.div key="manual" {...slide} className="space-y-4">
            <button
              type="button"
              onClick={() => {
                setStep('search');
                setDetailGame(null);
                setDetailError(null);
              }}
              className="flex items-center gap-2 text-sm text-[#00d4ff]/90 hover:underline mb-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to RAWG search
            </button>

            {[
              ['title', 'Title', 'text'],
              ['platform', 'Platform', 'text'],
              ['year', 'Year', 'text'],
              ['developer', 'Developer', 'text'],
              ['genre', 'Genre', 'text'],
              ['coverUrl', 'Cover URL', 'text'],
            ].map(([key, label, type]) => (
              <div key={key}>
                <label className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 block mb-1.5">
                  {label}
                </label>
                <input
                  type={type}
                  value={manualForm[key]}
                  onChange={(e) => setManualForm((f) => ({ ...f, [key]: e.target.value }))}
                  className="w-full bg-[rgba(8,8,20,0.6)] border border-white/10 text-white px-4 py-2.5 rounded-lg outline-none focus:border-[#00d4ff]/50 placeholder:text-white/25"
                />
              </div>
            ))}

            <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 pt-2">Status</p>
            <div className="flex flex-wrap gap-2">
              {STATUS_OPTIONS.map((s) => {
                const sel = status === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStatus(s.id)}
                    className="px-3 py-2 rounded-full text-xs font-bold tracking-wide uppercase border transition-all"
                    style={
                      sel
                        ? {
                            color: s.color,
                            borderColor: s.border,
                            backgroundColor: s.bg,
                            boxShadow: `0 0 20px ${s.color}33`,
                          }
                        : {
                            color: 'rgba(255,255,255,0.45)',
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

            <UserPlatformPills
              value={userPlatform}
              onChange={setUserPlatform}
              optionalHint="(optional)"
            />

            <div>
              <label className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 block mb-2">Hours</label>
              <input
                type="number"
                min={0}
                step="any"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="w-full bg-[rgba(8,8,20,0.6)] border border-white/10 text-white px-4 py-2.5 rounded-lg outline-none focus:border-[#00d4ff]/50"
              />
            </div>

            <div>
              <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 mb-2">Rating</p>
              <div className="flex items-center gap-3">
                <div className="flex gap-0.5 flex-wrap">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
                    const activeR = hoverRating || userRating;
                    const on = n <= activeR;
                    return (
                      <button
                        key={n}
                        type="button"
                        onMouseEnter={() => setHoverRating(n)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setUserRating(n)}
                        className="p-0.5 rounded"
                      >
                        <Star
                          className={`w-5 h-5 ${on ? 'text-amber-400 fill-amber-400' : 'text-white/20'}`}
                          strokeWidth={on ? 0 : 1.5}
                        />
                      </button>
                    );
                  })}
                </div>
                <span className="text-sm text-white/60">{userRating || '—'}/10</span>
              </div>
            </div>

            <div>
              <label className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35 block mb-2">Notes</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-[rgba(8,8,20,0.6)] border border-white/10 text-white px-4 py-2.5 rounded-lg outline-none focus:border-[#00d4ff]/50 resize-none"
              />
            </div>

            <button
              type="button"
              disabled={!canSubmit}
              onClick={submitManual}
              className="w-full py-4 rounded-xl font-bold text-[0.8rem] tracking-[0.15em] uppercase transition-all disabled:opacity-35 disabled:cursor-not-allowed"
              style={
                canSubmit && statusMeta
                  ? {
                      color: statusMeta.color,
                      borderWidth: 1,
                      borderStyle: 'solid',
                      borderColor: statusMeta.border,
                      backgroundColor: statusMeta.bg,
                      boxShadow: `0 0 28px ${statusMeta.color}40`,
                    }
                  : {
                      color: 'rgba(255,255,255,0.35)',
                      borderWidth: 1,
                      borderStyle: 'solid',
                      borderColor: 'rgba(255,255,255,0.08)',
                      backgroundColor: 'rgba(255,255,255,0.04)',
                    }
              }
            >
              Add to Vault
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
