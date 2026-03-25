import { useMemo, useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Lock, Star, Camera, Loader2 } from 'lucide-react';
import { loadProfile, updateProfileUsername, uploadAvatar, getInitials } from '../utils/profileStorage';
import { sumGameHours, formatHoursDisplay } from '../utils/hoursDisplay';
import { ACHIEVEMENTS } from '../hooks/useAchievements';
import { supabase } from '../lib/supabase';
import { FriendsPanel } from './FriendsPanel';

const STATUS_STYLES = {
  playing: { label: 'Playing', color: '#22d3ee' },
  completed: { label: 'Completed', color: '#a78bfa' },
  dropped: { label: 'Dropped', color: '#f87171' },
  backlog: { label: 'Backlog', color: '#94a3b8' },
  wishlist: { label: 'Wishlist', color: '#fbbf24' },
};

function daysAgo(ts) {
  if (ts == null) return '—';
  const d = Math.floor((Date.now() - new Date(ts).getTime()) / 86400000);
  if (d <= 0) return 'today';
  if (d === 1) return '1 day ago';
  return `${d} days ago`;
}

function CompletionRing({ pct }) {
  const p = Math.min(100, Math.max(0, pct));
  const c = 2 * Math.PI * 36;
  const dash = (p / 100) * c;
  return (
    <div className="relative w-20 h-20 shrink-0">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r="36" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
        <circle
          cx="40"
          cy="40"
          r="36"
          fill="none"
          stroke="url(#vaultGrad)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
        />
        <defs>
          <linearGradient id="vaultGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white/90">
        {Math.round(p)}%
      </span>
    </div>
  );
}

export function ProfilePage({ games, user, onBack }) {
  const [profile, setProfile] = useState({ username: 'Gamer', avatar_url: null });
  const [profileLoading, setProfileLoading] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [avatarUploading, setAvatarUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Load profile from Supabase
  useEffect(() => {
    if (!user) return;
    (async () => {
      setProfileLoading(true);
      const p = await loadProfile(user.id);
      setProfile(p);
      setNameDraft(p.username || 'Gamer');
      setProfileLoading(false);
    })();
  }, [user]);

  // Load unlocked achievements from Supabase
  const [unlockedAchievements, setUnlockedAchievements] = useState([]);
  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from('achievements')
        .select('achievement_id')
        .eq('user_id', user.id);
      setUnlockedAchievements((data || []).map((r) => r.achievement_id));
    })();
  }, [user]);

  const stats = useMemo(() => {
    const total = games.length;
    const totalHours = sumGameHours(games);
    const completed = games.filter((g) => g.status === 'completed').length;
    const completionPct = total > 0 ? (completed / total) * 100 : 0;
    const rated = games.filter((g) => (Number(g.userRating) || 0) > 0);
    const avgRating =
      rated.length > 0
        ? rated.reduce((s, g) => s + (Number(g.userRating) || 0), 0) / rated.length
        : 0;
    const genreCounts = {};
    games.forEach((g) => {
      (g.genres || []).forEach((genre) => {
        genreCounts[genre] = (genreCounts[genre] || 0) + 1;
      });
    });
    let favGenre = '—';
    let maxG = 0;
    Object.entries(genreCounts).forEach(([k, v]) => {
      if (v > maxG) {
        maxG = v;
        favGenre = k;
      }
    });
    const platCounts = {};
    games.forEach((g) => {
      (g.platforms || []).forEach((p) => {
        platCounts[p] = (platCounts[p] || 0) + 1;
      });
    });
    let favPlat = '—';
    let maxP = 0;
    Object.entries(platCounts).forEach(([k, v]) => {
      if (v > maxP) {
        maxP = v;
        favPlat = k;
      }
    });
    const longest = games.reduce(
      (best, g) => {
        const h = parseFloat(g.hours) || 0;
        if (!best || h > best.hours) return { name: g.name, hours: h, coverUrl: g.coverUrl };
        return best;
      },
      null
    );
    const memberSince =
      games.length > 0
        ? Math.min(
            ...games
              .map((g) => {
                const ts = g.addedAt;
                if (!ts) return Infinity;
                const d = typeof ts === 'string' ? new Date(ts).getTime() : Number(ts);
                return isNaN(d) ? Infinity : d;
              })
              .filter((x) => x !== Infinity)
          )
        : null;
    const dropped = games.filter((g) => g.status === 'dropped').length;
    const wishlist = games.filter((g) => g.status === 'wishlist').length;
    const uniqueGenres = Object.keys(genreCounts).length;
    const ratedCount = rated.length;

    return {
      total,
      totalHours,
      completed,
      completionPct,
      avgRating,
      favGenre,
      favPlat,
      longest,
      memberSince,
      dropped,
      wishlist,
      uniqueGenres,
      ratedCount,
    };
  }, [games]);

  const milestones = useMemo(
    () => ACHIEVEMENTS.map((ach) => ({
      id: ach.id,
      label: ach.name,
      desc: ach.desc,
      ok: unlockedAchievements.includes(ach.id),
      color: ach.color,
      icon: ach.icon,
    })),
    [unlockedAchievements]
  );

  const topRated = useMemo(
    () =>
      [...games]
        .filter((g) => (Number(g.userRating) || 0) > 0)
        .sort((a, b) => (Number(b.userRating) || 0) - (Number(a.userRating) || 0))
        .slice(0, 5),
    [games]
  );

  const mostPlayed = useMemo(
    () =>
      [...games]
        .filter((g) => (parseFloat(g.hours) || 0) > 0)
        .sort((a, b) => (parseFloat(b.hours) || 0) - (parseFloat(a.hours) || 0))
        .slice(0, 5),
    [games]
  );

  const recent = useMemo(
    () =>
      [...games]
        .sort((a, b) => {
          const tA = a.addedAt ? new Date(a.addedAt).getTime() : 0;
          const tB = b.addedAt ? new Date(b.addedAt).getTime() : 0;
          return tB - tA;
        })
        .slice(0, 10),
    [games]
  );

  const saveName = async () => {
    const newName = nameDraft.trim() || 'Gamer';
    await updateProfileUsername(user.id, newName);
    setProfile((p) => ({ ...p, username: newName }));
    setEditingName(false);
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    const { url } = await uploadAvatar(user.id, file);
    if (url) {
      setProfile((p) => ({ ...p, avatar_url: url + '?t=' + Date.now() }));
    }
    setAvatarUploading(false);
  };

  const displayInitials = getInitials(profile.username);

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

        <div className="flex flex-col sm:flex-row sm:items-end gap-6 mb-10">
          {/* Avatar with upload */}
          <div className="relative w-24 h-24 shrink-0 group">
            <div className="w-24 h-24 rounded-full border-2 border-white/15 bg-gradient-to-br from-violet-900/40 to-slate-900/60 flex items-center justify-center overflow-hidden">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="font-[Syne] text-xl font-bold text-white/90">{displayInitials}</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={avatarUploading}
              className="absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
            >
              {avatarUploading ? (
                <Loader2 className="w-6 h-6 text-white animate-spin" />
              ) : (
                <Camera className="w-6 h-6 text-white" />
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>

          <div className="flex-1 min-w-0">
            {editingName ? (
              <div className="flex flex-wrap gap-2 items-center mb-2">
                <input
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white font-[Syne] text-2xl font-bold max-w-full"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={saveName}
                  className="text-xs uppercase font-bold text-[#22d3ee] px-2"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNameDraft(profile.username);
                    setEditingName(false);
                  }}
                  className="text-xs text-white/45"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <h1
                className="font-[Syne] text-3xl md:text-4xl font-bold text-white cursor-pointer hover:text-violet-200/90"
                onClick={() => {
                  setNameDraft(profile.username);
                  setEditingName(true);
                }}
              >
                {profileLoading ? '…' : profile.username}
              </h1>
            )}
            <p className="text-white/35 text-xs mt-3 tracking-wide">
              Member since{' '}
              {stats.memberSince != null && stats.memberSince !== Infinity
                ? new Date(stats.memberSince).toLocaleDateString('en-US', {
                    month: 'long',
                    year: 'numeric',
                  })
                : '—'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
          {[
            ['Total Games', stats.total],
            ['Total Hours', formatHoursDisplay(stats.totalHours)],
            ['Completed', stats.completed],
            ['Avg Rating', stats.avgRating > 0 ? stats.avgRating.toFixed(1) : '—'],
          ].map(([label, val]) => (
            <div
              key={label}
              className="rounded-xl bg-white/[0.04] border border-white/10 p-4 text-center md:text-left"
            >
              <p className="text-[0.6rem] font-bold tracking-[0.2em] uppercase text-white/35 mb-1">{label}</p>
              <p className="font-heading text-2xl text-white">{val}</p>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-4 mb-10">
          <div className="rounded-xl bg-white/[0.04] border border-white/10 p-5 flex items-center gap-4">
            <CompletionRing pct={stats.completionPct} />
            <div>
              <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35">Completion rate</p>
              <p className="text-sm text-white/60 mt-1">
                {stats.completed} of {stats.total} games cleared
              </p>
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.04] border border-white/10 p-5 space-y-3">
            <p className="text-[0.65rem] font-bold tracking-[0.2em] uppercase text-white/35">Collection focus</p>
            <p className="text-sm text-white/80">
              <span className="text-white/45">Favourite genre:</span> {stats.favGenre}
            </p>
            <p className="text-sm text-white/80">
              <span className="text-white/45">Most played platform:</span> {stats.favPlat}
            </p>
            <p className="text-sm text-white/80">
              <span className="text-white/45">Longest session:</span>{' '}
              {stats.longest
                ? `${stats.longest.name} (${formatHoursDisplay(stats.longest.hours)}h)`
                : '—'}
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-10">
          <div>
            <h3 className="font-[Syne] text-lg font-bold text-white/90 mb-4 tracking-wide">My Top Rated</h3>
            <ul className="space-y-3">
              {topRated.length === 0 ? (
                <li className="text-white/40 text-sm">No ratings yet.</li>
              ) : (
                topRated.map((g, i) => (
                  <li key={g.id} className="flex items-center gap-3">
                    <span className="text-white/30 font-heading text-xl w-6">{i + 1}</span>
                    <div className="w-10 h-14 rounded overflow-hidden bg-white/10 shrink-0">
                      {g.coverUrl ? (
                        <img src={g.coverUrl} alt="" className="w-full h-full object-cover" />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-white text-sm font-medium truncate">{g.name}</p>
                      <div className="flex items-center gap-0.5 mt-0.5">
                        {Array.from({ length: 10 }, (_, si) => (
                          <Star
                            key={si}
                            className={`w-3 h-3 ${si < (g.userRating || 0) ? 'text-amber-400 fill-amber-400' : 'text-white/15'}`}
                          />
                        ))}
                      </div>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
          <div>
            <h3 className="font-[Syne] text-lg font-bold text-white/90 mb-4 tracking-wide">Most Played</h3>
            <ul className="space-y-3">
              {mostPlayed.length === 0 ? (
                <li className="text-white/40 text-sm">No hours logged yet.</li>
              ) : (
                mostPlayed.map((g, i) => (
                  <li key={g.id} className="flex items-center gap-3">
                    <span className="text-white/30 font-heading text-xl w-6">{i + 1}</span>
                    <div className="w-10 h-14 rounded overflow-hidden bg-white/10 shrink-0">
                      {g.coverUrl ? (
                        <img src={g.coverUrl} alt="" className="w-full h-full object-cover" />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-white text-sm font-medium truncate">{g.name}</p>
                      <p className="text-xs text-[#22d3ee] mt-0.5 tabular-nums">
                        {formatHoursDisplay(g.hours ?? 0)}h
                      </p>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>

        <div className="mb-10">
          <h3 className="font-[Syne] text-lg font-bold text-white/90 mb-4 tracking-wide">Gaming Milestones</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {milestones.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl border p-3 text-center ${
                  m.ok
                    ? 'border-violet-400/35 bg-violet-500/10 shadow-[0_0_20px_rgba(139,92,246,0.15)] animate-pulse'
                    : 'border-white/10 bg-white/[0.02] opacity-50'
                }`}
              >
                <div className="flex justify-center mb-2">
                  {m.ok ? (
                    <span className="text-lg">{m.icon}</span>
                  ) : (
                    <Lock className="w-5 h-5 text-white/30" />
                  )}
                </div>
                <p className={`text-xs font-bold ${m.ok ? 'text-violet-200' : 'text-white/40'}`}>{m.label}</p>
                <p className="text-[10px] text-white/35 mt-1 leading-tight">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-10">
          <h3 className="font-[Syne] text-lg font-bold text-white/90 mb-4 tracking-wide">Recent Activity</h3>
          <ul className="space-y-2">
            {recent.map((g) => {
              const st = STATUS_STYLES[g.status] || { label: g.status, color: '#fff' };
              return (
                <li
                  key={g.id}
                  className="flex items-center gap-3 rounded-lg bg-white/[0.03] border border-white/08 px-3 py-2"
                >
                  <div className="w-9 h-12 rounded overflow-hidden bg-white/10 shrink-0">
                    {g.coverUrl ? <img src={g.coverUrl} alt="" className="w-full h-full object-cover" /> : null}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{g.name}</p>
                    <p className="text-[10px] text-white/40">{daysAgo(g.addedAt)}</p>
                  </div>
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider shrink-0 px-2 py-0.5 rounded-full border border-white/15"
                    style={{ color: st.color }}
                  >
                    {st.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Friends Panel */}
        <div className="mb-10">
          <FriendsPanel user={user} />
        </div>
      </div>
    </motion.div>
  );
}
