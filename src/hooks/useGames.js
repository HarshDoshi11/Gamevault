import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

/* ── camelCase ↔ snake_case field maps ── */
const toSnake = {
  coverUrl: 'cover_url',
  rawgId: 'rawg_id',
  steamAppId: 'steam_app_id',
  userRating: 'user_rating',
  userPlatform: 'user_platform',
  rawgRating: 'rawg_rating',
  avgPlaytime: 'avg_playtime',
  addedAt: 'added_at',
};

const toCamel = Object.fromEntries(
  Object.entries(toSnake).map(([c, s]) => [s, c])
);

function rowToCamel(row) {
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    if (k === 'user_id') continue;
    out[toCamel[k] || k] = v;
  }
  return out;
}

function gamesToSnakeRow(game, userId) {
  const row = { user_id: userId };
  for (const [k, v] of Object.entries(game)) {
    if (k === 'id') {
      // Don't send the client-side id – let Supabase generate UUID
      continue;
    }
    const snakeKey = toSnake[k] || k;
    // Convert numeric timestamps to ISO strings for Supabase timestamptz columns
    if (snakeKey === 'added_at' && typeof v === 'number') {
      row[snakeKey] = new Date(v).toISOString();
    } else {
      row[snakeKey] = v;
    }
  }
  return row;
}

const OLD_VAULT_KEY = 'vaultGames';

export function useGames(user) {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasLocalData, setHasLocalData] = useState(false);
  const [importBannerDismissed, setImportBannerDismissed] = useState(false);

  /* ── load games on mount ── */
  const loadGames = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('games')
      .select('*')
      .eq('user_id', user.id)
      .order('added_at', { ascending: false });

    if (!error && data) {
      setGames(data.map(rowToCamel));
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    loadGames();
  }, [loadGames]);

  /* ── check localStorage for migration ── */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(OLD_VAULT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setHasLocalData(true);
        }
      }
    } catch {
      /* ignore */
    }
  }, []);

  /* ── CRUD ── */
  const addGame = useCallback(
    async (game) => {
      if (!user) return;
      const row = gamesToSnakeRow(game, user.id);
      const { data, error } = await supabase
        .from('games')
        .insert(row)
        .select()
        .single();
      if (error) {
        console.error('[useGames] addGame error:', error);
      } else if (data) {
        setGames((prev) => [rowToCamel(data), ...prev]);
      }
      return { data, error };
    },
    [user]
  );

  const updateGame = useCallback(
    async (id, changes) => {
      if (!user) return;
      // convert camelCase changes to snake_case
      const snakeChanges = {};
      for (const [k, v] of Object.entries(changes)) {
        snakeChanges[toSnake[k] || k] = v;
      }
      const { data, error } = await supabase
        .from('games')
        .update(snakeChanges)
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single();
      if (!error && data) {
        const updated = rowToCamel(data);
        setGames((prev) => prev.map((g) => (g.id === id ? updated : g)));
      }
      return { data, error };
    },
    [user]
  );

  const deleteGame = useCallback(
    async (id) => {
      if (!user) return;
      const { error } = await supabase
        .from('games')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);
      if (!error) {
        setGames((prev) => prev.filter((g) => g.id !== id));
      }
      return { error };
    },
    [user]
  );

  /* ── bulk status / remove ── */
  const bulkUpdateStatus = useCallback(
    async (ids, status) => {
      if (!user || ids.size === 0) return;
      const idsArr = [...ids];
      const { error } = await supabase
        .from('games')
        .update({ status })
        .in('id', idsArr)
        .eq('user_id', user.id);
      if (!error) {
        setGames((prev) =>
          prev.map((g) => (ids.has(g.id) ? { ...g, status } : g))
        );
      }
    },
    [user]
  );

  const bulkDelete = useCallback(
    async (ids) => {
      if (!user || ids.size === 0) return;
      const idsArr = [...ids];
      const { error } = await supabase
        .from('games')
        .delete()
        .in('id', idsArr)
        .eq('user_id', user.id);
      if (!error) {
        setGames((prev) => prev.filter((g) => !ids.has(g.id)));
      }
    },
    [user]
  );

  /* ── localStorage → Supabase migration ── */
  const importFromLocalStorage = useCallback(async () => {
    if (!user) return { success: false, error: 'Not logged in' };
    try {
      const raw = localStorage.getItem(OLD_VAULT_KEY);
      if (!raw) return { success: false, error: 'No local data found' };
      const local = JSON.parse(raw);
      if (!Array.isArray(local) || local.length === 0) return { success: false, error: 'No games to import' };

      const rows = local.map((g) => gamesToSnakeRow(g, user.id));
      const { data, error } = await supabase
        .from('games')
        .insert(rows)
        .select();

      if (error) {
        console.error('[useGames] Import error:', error);
        return { success: false, error: error.message || 'Failed to import games' };
      }

      if (data) {
        setGames((prev) => [...data.map(rowToCamel), ...prev]);
        localStorage.removeItem(OLD_VAULT_KEY);
        setHasLocalData(false);
        return { success: true, count: data.length };
      }

      return { success: false, error: 'Unknown error' };
    } catch (err) {
      console.error('[useGames] Import exception:', err);
      return { success: false, error: err?.message || 'Import failed' };
    }
  }, [user]);

  const dismissImportBanner = useCallback(() => {
    setImportBannerDismissed(true);
  }, []);

  return {
    games,
    setGames,
    loading,
    addGame,
    updateGame,
    deleteGame,
    bulkUpdateStatus,
    bulkDelete,
    hasLocalData: hasLocalData && !importBannerDismissed,
    importFromLocalStorage,
    dismissImportBanner,
  };
}
