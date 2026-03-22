export const SORT_OPTIONS = [
  { id: 'recent', label: 'Recently Added' },
  { id: 'name-asc', label: 'Name A–Z' },
  { id: 'name-desc', label: 'Name Z–A' },
  { id: 'rating', label: 'Highest Rated' },
  { id: 'hours', label: 'Most Hours' },
  { id: 'metacritic', label: 'Metacritic Score' },
  { id: 'rawg', label: 'RAWG Rating' },
];

export const VAULT_SORT_KEY = 'vaultSortOrder';

export function readSortPreference() {
  try {
    const v = localStorage.getItem(VAULT_SORT_KEY);
    if (v && SORT_OPTIONS.some((o) => o.id === v)) return v;
  } catch {
    /* ignore */
  }
  return 'recent';
}

export function writeSortPreference(id) {
  try {
    localStorage.setItem(VAULT_SORT_KEY, id);
  } catch {
    /* ignore */
  }
}

export function sortGamesList(list, sortKey) {
  const arr = [...list];
  switch (sortKey) {
    case 'recent':
      return arr.sort((a, b) => (Number(b.addedAt) || 0) - (Number(a.addedAt) || 0));
    case 'name-asc':
      return arr.sort((a, b) =>
        (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' })
      );
    case 'name-desc':
      return arr.sort((a, b) =>
        (b.name || '').localeCompare(a.name || '', undefined, { sensitivity: 'base' })
      );
    case 'rating':
      return arr.sort((a, b) => (Number(b.userRating) || 0) - (Number(a.userRating) || 0));
    case 'hours':
      return arr.sort((a, b) => (parseFloat(b.hours) || 0) - (parseFloat(a.hours) || 0));
    case 'metacritic': {
      const score = (g) => (g.metacritic != null ? Number(g.metacritic) : -1);
      return arr.sort((a, b) => score(b) - score(a));
    }
    case 'rawg':
      return arr.sort((a, b) => (Number(b.rawgRating) || 0) - (Number(a.rawgRating) || 0));
    default:
      return arr;
  }
}
