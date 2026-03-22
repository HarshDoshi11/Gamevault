/** Sum hours from game objects preserving decimals. */
export function sumGameHours(games) {
  return games.reduce((s, g) => s + (parseFloat(g.hours) || 0), 0);
}

/**
 * One decimal, strip trailing ".0" (8.7 → "8.7", 10 → "10").
 */
export function formatHoursDisplay(value) {
  const v = parseFloat(value);
  if (Number.isNaN(v)) return '0';
  const s = v.toFixed(1);
  if (s.endsWith('.0')) return String(Math.trunc(v));
  return s;
}
