import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, X, Loader2, BarChart3, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { ACHIEVEMENTS } from '../hooks/useAchievements';

/* ── Compare Stats Bar ── */
function StatBar({ label, myVal, friendVal, color = '#00d4ff' }) {
  const max = Math.max(myVal, friendVal, 1);
  return (
    <div className="mb-3">
      <div className="flex justify-between text-[10px] font-bold tracking-wider uppercase text-white/40 mb-1">
        <span>{label}</span>
        <span className="text-white/60">{myVal} vs {friendVal}</span>
      </div>
      <div className="flex gap-1 h-2">
        <div className="flex-1 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(myVal / max) * 100}%` }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="h-full rounded-full"
            style={{ background: color }}
          />
        </div>
        <div className="flex-1 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(friendVal / max) * 100}%` }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="h-full rounded-full bg-violet-500/70"
          />
        </div>
      </div>
      <div className="flex justify-between text-[9px] text-white/25 mt-0.5">
        <span>You</span>
        <span>Friend</span>
      </div>
    </div>
  );
}

export function FriendsPanel({ user }) {
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchUsername, setSearchUsername] = useState('');
  const [addLoading, setAddLoading] = useState(false);
  const [addMsg, setAddMsg] = useState({ text: '', ok: false });
  const [compareId, setCompareId] = useState(null); // friend id to compare with
  const [myStats, setMyStats] = useState(null);
  const [activeTab, setActiveTab] = useState('friends'); // 'friends' | 'activity'
  const [recentActivity, setRecentActivity] = useState([]);

  const loadFriends = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    const { data: friendships } = await supabase
      .from('friendships')
      .select('friend_id')
      .eq('user_id', user.id);

    if (!friendships || friendships.length === 0) {
      setFriends([]);
      setLoading(false);
      return;
    }

    const friendIds = friendships.map((f) => f.friend_id);

    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, username, avatar_url')
      .in('id', friendIds);

    if (!profiles) {
      setFriends([]);
      setLoading(false);
      return;
    }

    const friendsWithStats = await Promise.all(
      profiles.map(async (p) => {
        const { data: games } = await supabase
          .from('games')
          .select('name, cover_url, status, hours, added_at')
          .eq('user_id', p.id);

        const { data: achievements } = await supabase
          .from('achievements')
          .select('achievement_id')
          .eq('user_id', p.id);

        const gamesArr = games || [];
        const totalGames = gamesArr.length;
        const completed = gamesArr.filter((g) => g.status === 'completed').length;
        const playing = gamesArr.filter((g) => g.status === 'playing').length;
        const hours = gamesArr.reduce((s, g) => s + (parseFloat(g.hours) || 0), 0);
        const topCovers = gamesArr
          .filter((g) => g.cover_url)
          .slice(0, 3)
          .map((g) => g.cover_url);

        // Recently completed
        const recentCompleted = gamesArr
          .filter((g) => g.status === 'completed')
          .sort((a, b) => new Date(b.added_at || 0) - new Date(a.added_at || 0))
          .slice(0, 3);

        const achievementIds = (achievements || []).map((a) => a.achievement_id);
        const achievementBadges = ACHIEVEMENTS.filter((a) =>
          achievementIds.includes(a.id)
        ).map((a) => ({ icon: a.icon, name: a.name }));

        return {
          ...p,
          totalGames,
          completed,
          playing,
          hours: Math.round(hours),
          topCovers,
          achievementBadges,
          recentCompleted,
          achievementCount: achievementIds.length,
        };
      })
    );

    setFriends(friendsWithStats);
    setLoading(false);

    // Build activity feed
    const activity = friendsWithStats.flatMap((f) =>
      (f.recentCompleted || []).map((g) => ({
        friendName: f.username,
        friendAvatar: f.avatar_url,
        gameName: g.name,
        coverUrl: g.cover_url,
        addedAt: g.added_at,
        type: 'completed',
      }))
    ).sort((a, b) => new Date(b.addedAt || 0) - new Date(a.addedAt || 0));
    setRecentActivity(activity);
  }, [user]);

  // Load my stats for comparison
  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: games } = await supabase
        .from('games')
        .select('status, hours')
        .eq('user_id', user.id);

      const arr = games || [];
      setMyStats({
        totalGames: arr.length,
        completed: arr.filter((g) => g.status === 'completed').length,
        playing: arr.filter((g) => g.status === 'playing').length,
        hours: Math.round(arr.reduce((s, g) => s + (parseFloat(g.hours) || 0), 0)),
      });
    })();
  }, [user]);

  useEffect(() => {
    loadFriends();
  }, [loadFriends]);

  // Real-time subscription
  useEffect(() => {
    if (!user || friends.length === 0) return;
    const friendIds = friends.map((f) => f.id);
    const channel = supabase
      .channel('friends-games')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'games',
        filter: `user_id=in.(${friendIds.join(',')})`,
      }, () => loadFriends())
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, [user, friends.length, loadFriends]);

  const handleAddFriend = async () => {
    if (!searchUsername.trim()) return;
    setAddLoading(true);
    setAddMsg({ text: '', ok: false });

    const { data: found, error: searchErr } = await supabase
      .from('profiles')
      .select('id, username, avatar_url')
      .eq('username', searchUsername.trim())
      .single();

    if (searchErr || !found) {
      setAddLoading(false);
      setAddMsg({ text: 'No user found with that username', ok: false });
      return;
    }
    if (found.id === user.id) {
      setAddLoading(false);
      setAddMsg({ text: "You can't add yourself", ok: false });
      return;
    }

    const { data: existing } = await supabase
      .from('friendships')
      .select('id')
      .eq('user_id', user.id)
      .eq('friend_id', found.id);

    if (existing && existing.length > 0) {
      setAddLoading(false);
      setAddMsg({ text: `${found.username} is already your friend`, ok: false });
      return;
    }

    const { error: insertErr } = await supabase
      .from('friendships')
      .insert({ user_id: user.id, friend_id: found.id });

    setAddLoading(false);
    if (insertErr) {
      setAddMsg({ text: insertErr.message, ok: false });
      return;
    }
    setAddMsg({ text: `Added ${found.username}!`, ok: true });
    setSearchUsername('');
    loadFriends();
  };

  const removeFriend = async (friendId) => {
    await supabase
      .from('friendships')
      .delete()
      .eq('user_id', user.id)
      .eq('friend_id', friendId);
    setFriends((prev) => prev.filter((f) => f.id !== friendId));
    if (compareId === friendId) setCompareId(null);
  };

  const compareFriend = friends.find((f) => f.id === compareId);

  function timeAgo(ts) {
    if (!ts) return '';
    const diff = Date.now() - new Date(ts).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  }

  return (
    <div>
      {/* Tab switcher */}
      <div className="flex gap-1 mb-5 bg-white/[0.03] rounded-lg p-1 border border-white/5">
        {[
          { id: 'friends', label: 'Friends', icon: UserPlus },
          { id: 'activity', label: 'Activity', icon: Clock },
          { id: 'compare', label: 'Compare', icon: BarChart3 },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-[10px] font-bold tracking-wider uppercase transition-all ${
              activeTab === tab.id
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/20'
                : 'text-white/35 hover:text-white/60'
            }`}
          >
            <tab.icon size={13} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── FRIENDS TAB ── */}
      {activeTab === 'friends' && (
        <>
          {/* Add friend */}
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              placeholder="Add friend by username..."
              value={searchUsername}
              onChange={(e) => setSearchUsername(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddFriend()}
              className="flex-1 bg-[rgba(8,8,20,0.6)] border border-white/10 text-white text-sm px-4 py-2.5 rounded-xl outline-none focus:border-cyan-400/40 placeholder:text-white/25"
            />
            <button
              type="button"
              onClick={handleAddFriend}
              disabled={addLoading}
              className="px-4 py-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-bold tracking-wider uppercase hover:bg-cyan-500/25 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {addLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
              Add
            </button>
          </div>

          <AnimatePresence>
            {addMsg.text && (
              <motion.p
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`text-xs mb-4 ${addMsg.ok ? 'text-emerald-400' : 'text-red-400/80'}`}
              >
                {addMsg.text}
              </motion.p>
            )}
          </AnimatePresence>

          {/* Friends list */}
          {loading ? (
            <div className="text-white/30 text-sm animate-pulse py-8 text-center">Loading friends…</div>
          ) : friends.length === 0 ? (
            <div className="text-white/35 text-sm py-8 text-center">No friends added yet.</div>
          ) : (
            <div className="space-y-3">
              {friends.map((f) => (
                <motion.div
                  key={f.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="rounded-xl bg-white/[0.04] border border-white/10 p-4"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-gradient-to-br from-violet-900/40 to-slate-900/60 border border-white/15 flex items-center justify-center shrink-0">
                      {f.avatar_url ? (
                        <img src={f.avatar_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-white/60 font-[Syne] text-sm font-bold">
                          {(f.username || 'G').slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-bold text-sm">{f.username}</p>
                      <p className="text-white/40 text-xs">
                        {f.totalGames} games · {f.completed} completed · {f.hours}h
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => { setCompareId(f.id); setActiveTab('compare'); }}
                        className="text-cyan-400/50 hover:text-cyan-300 transition-colors p-1"
                        title="Compare stats"
                      >
                        <BarChart3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFriend(f.id)}
                        className="text-white/25 hover:text-red-400 transition-colors p-1"
                        title="Remove friend"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Top covers */}
                  {f.topCovers.length > 0 && (
                    <div className="flex gap-1.5 mb-2">
                      {f.topCovers.map((url, i) => (
                        <div key={i} className="w-10 h-10 rounded overflow-hidden bg-white/10 shrink-0">
                          <img src={url} alt="" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Badges */}
                  {f.achievementBadges.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {f.achievementBadges.map((b) => (
                        <span key={b.name} className="text-[20px] leading-none" title={b.name}>
                          {b.icon}
                        </span>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ── ACTIVITY TAB ── */}
      {activeTab === 'activity' && (
        <div>
          <h4 className="text-xs font-bold tracking-widest uppercase text-white/40 mb-4">Recent Activity</h4>
          {recentActivity.length === 0 ? (
            <div className="text-white/30 text-sm py-8 text-center">No recent activity from friends.</div>
          ) : (
            <div className="space-y-2">
              {recentActivity.map((a, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5"
                >
                  {/* Friend avatar */}
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-violet-900/30 border border-white/10 flex items-center justify-center shrink-0">
                    {a.friendAvatar ? (
                      <img src={a.friendAvatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-white/50 text-[10px] font-bold">
                        {(a.friendName || 'G').slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>

                  {/* Game cover */}
                  {a.coverUrl && (
                    <div className="w-8 h-8 rounded overflow-hidden bg-white/10 shrink-0">
                      <img src={a.coverUrl} alt="" className="w-full h-full object-cover" />
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <p className="text-white/80 text-xs">
                      <span className="font-bold text-white">{a.friendName}</span>
                      {' completed '}
                      <span className="text-violet-300 font-semibold">{a.gameName}</span>
                    </p>
                  </div>

                  <span className="text-white/25 text-[10px] shrink-0">{timeAgo(a.addedAt)}</span>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── COMPARE TAB ── */}
      {activeTab === 'compare' && (
        <div>
          {!compareFriend ? (
            <div className="text-center py-8">
              <p className="text-white/40 text-sm mb-4">Select a friend to compare stats with</p>
              <div className="flex flex-wrap justify-center gap-2">
                {friends.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setCompareId(f.id)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-white/60 text-xs hover:bg-white/[0.08] hover:text-white transition-all"
                  >
                    <div className="w-6 h-6 rounded-full overflow-hidden bg-violet-900/30 flex items-center justify-center">
                      {f.avatar_url ? (
                        <img src={f.avatar_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-[8px] font-bold text-white/50">
                          {(f.username || 'G').slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>
                    {f.username}
                  </button>
                ))}
              </div>
              {friends.length === 0 && (
                <p className="text-white/25 text-xs mt-4">Add friends first to compare stats.</p>
              )}
            </div>
          ) : myStats && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="text-center">
                  <div className="text-xs font-bold text-cyan-300 tracking-wider uppercase">You</div>
                </div>
                <div className="text-[10px] font-bold text-white/20 tracking-widest uppercase">VS</div>
                <div className="text-center">
                  <div className="text-xs font-bold text-violet-300 tracking-wider uppercase">{compareFriend.username}</div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/8">
                <StatBar label="Total Games" myVal={myStats.totalGames} friendVal={compareFriend.totalGames} />
                <StatBar label="Completed" myVal={myStats.completed} friendVal={compareFriend.completed} color="#a78bfa" />
                <StatBar label="Hours Played" myVal={myStats.hours} friendVal={compareFriend.hours} color="#22d3ee" />
                <StatBar label="Currently Playing" myVal={myStats.playing} friendVal={compareFriend.playing} color="#55e8a0" />
                <StatBar label="Achievements" myVal={0} friendVal={compareFriend.achievementCount || 0} color="#fbbf24" />
              </div>

              <button
                type="button"
                onClick={() => setCompareId(null)}
                className="mt-4 text-xs text-white/30 hover:text-white/60 transition-colors"
              >
                ← Compare with another friend
              </button>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
