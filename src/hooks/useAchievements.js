import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const ACHIEVEMENTS = [
  { id: 'first_blood', icon: '🎮', name: 'First Blood', desc: 'Added your first game', color: '#00d4ff', check: (g) => g.length >= 1 },
  { id: 'completionist', icon: '✅', name: 'Completionist', desc: 'Completed 5 games', color: '#a78bfa', check: (g) => g.filter(x => x.status === 'completed').length >= 5 },
  { id: 'time_sink', icon: '⏱️', name: 'Time Sink', desc: 'Logged 100+ total hours', color: '#fbbf24', check: (g) => g.reduce((s, x) => s + (parseFloat(x.hours) || 0), 0) >= 100 },
  { id: 'critic', icon: '⭐', name: 'Critic', desc: 'Rated 10 or more games', color: '#fbbf24', check: (g) => g.filter(x => x.userRating > 0).length >= 10 },
  { id: 'collector', icon: '🗄️', name: 'Collector', desc: '25 games in your vault', color: '#00d4ff', check: (g) => g.length >= 25 },
  { id: 'dropout', icon: '💀', name: 'Dropout', desc: 'Dropped 5 games', color: '#f87171', check: (g) => g.filter(x => x.status === 'dropped').length >= 5 },
  { id: 'wishful', icon: '🌠', name: 'Wishful Thinking', desc: '10 games on your wishlist', color: '#fbbf24', check: (g) => g.filter(x => x.status === 'wishlist').length >= 10 },
  { id: 'genre_hopper', icon: '🎲', name: 'Genre Hopper', desc: 'Games across 5 genres', color: '#a78bfa', check: (g) => new Set(g.flatMap(x => x.genres || [])).size >= 5 },
  { id: 'binge', icon: '🔥', name: 'On a Binge', desc: 'Added 5 games in one session', color: '#f87171', check: (g) => g.length >= 5 },
  { id: 'veteran', icon: '🏆', name: 'Veteran', desc: '10 completed games', color: '#fbbf24', check: (g) => g.filter(x => x.status === 'completed').length >= 10 },
];

export function useAchievements(games, user) {
  const [queue, setQueue] = useState([]);

  useEffect(() => {
    if (!user) return;

    (async () => {
      // Fetch already unlocked from Supabase
      const { data: existing } = await supabase
        .from('achievements')
        .select('achievement_id')
        .eq('user_id', user.id);

      const unlocked = (existing || []).map((r) => r.achievement_id);

      const newlyUnlocked = ACHIEVEMENTS.filter(
        (ach) => ach.check(games) && !unlocked.includes(ach.id)
      );

      if (newlyUnlocked.length > 0) {
        // Insert newly unlocked
        const rows = newlyUnlocked.map((ach) => ({
          user_id: user.id,
          achievement_id: ach.id,
          unlocked_at: new Date().toISOString(),
        }));

        await supabase.from('achievements').insert(rows);
        setQueue((prev) => [...prev, ...newlyUnlocked]);
      }
    })();
  }, [games, user]);

  return queue;
}

export { ACHIEVEMENTS };