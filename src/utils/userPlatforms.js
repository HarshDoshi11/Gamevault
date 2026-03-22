/** User-selected play platform (optional); stored as `userPlatform` id on each game. */
export const USER_PLATFORM_OPTIONS = [
  { id: 'pc', label: 'PC', abbr: 'PC' },
  { id: 'ps5', label: 'PlayStation 5', abbr: 'PS5' },
  { id: 'ps4', label: 'PlayStation 4', abbr: 'PS4' },
  { id: 'xsx', label: 'Xbox Series X', abbr: 'XSX' },
  { id: 'xb1', label: 'Xbox One', abbr: 'XB1' },
  { id: 'nsw', label: 'Nintendo Switch', abbr: 'NSW' },
  { id: 'mob', label: 'Mobile', abbr: 'MOB' },
  { id: 'other', label: 'Other', abbr: 'OTH' },
];

export function getUserPlatformMeta(id) {
  if (!id) return null;
  return USER_PLATFORM_OPTIONS.find((p) => p.id === id) || null;
}
