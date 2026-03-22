const BASE = 'https://api.rawg.io/api';

export function stripHtml(html) {
  if (!html || typeof html !== 'string') return '';
  const tmp = typeof document !== 'undefined' ? document.createElement('div') : null;
  if (tmp) {
    tmp.innerHTML = html;
    return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
  }
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function parseReleaseYear(released) {
  if (!released || typeof released !== 'string') return '';
  const y = released.slice(0, 4);
  return /^\d{4}$/.test(y) ? y : '';
}

export function formatReleaseDate(released) {
  if (!released) return '—';
  const d = new Date(released);
  if (Number.isNaN(d.getTime())) return released;
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export function extractSteamAppId(stores) {
  if (!Array.isArray(stores)) return null;
  const steam = stores.find((s) => s?.store?.slug === 'steam');
  if (!steam?.url || typeof steam.url !== 'string') return null;
  const m = steam.url.match(/\/app\/(\d+)/i);
  return m ? Number(m[1]) : null;
}

export function platformNamesFromGame(game) {
  if (!game?.platforms?.length) return [];
  return game.platforms
    .map((p) => p?.platform?.name)
    .filter(Boolean);
}

export function genreNamesFromGame(game) {
  if (!game?.genres?.length) return [];
  return game.genres.map((g) => g?.name).filter(Boolean);
}

export async function searchGames(query, apiKey) {
  const params = new URLSearchParams({
    search: query,
    page_size: '8',
    key: apiKey,
  });
  const res = await fetch(`${BASE}/games?${params}`);
  if (!res.ok) throw new Error(`RAWG search failed: ${res.status}`);
  return res.json();
}

export async function fetchGameDetail(id, apiKey) {
  const params = new URLSearchParams({ key: apiKey });
  const res = await fetch(`${BASE}/games/${id}?${params}`);
  if (!res.ok) throw new Error(`RAWG detail failed: ${res.status}`);
  return res.json();
}

/** Returns `{ results: [{ image }, ...] }` from RAWG. Caller should try/catch. */
export async function fetchGameScreenshots(rawgId, apiKey) {
  const params = new URLSearchParams({ key: apiKey });
  const res = await fetch(`${BASE}/games/${rawgId}/screenshots?${params}`);
  if (!res.ok) throw new Error(`RAWG screenshots failed: ${res.status}`);
  return res.json();
}
