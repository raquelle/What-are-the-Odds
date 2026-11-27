/** Light haptic feedback where supported (Android Chrome); silently no-ops elsewhere (e.g. iOS Safari). */
function vibrate(pattern: number | number[]) {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(pattern);
  } catch {
    /* ignore */
  }
}

export const haptics = {
  tap: () => vibrate(10),
  lock: () => vibrate(40),
  tick: () => vibrate(15),
  match: () => vibrate([80, 60, 80, 60, 220]),
  safe: () => vibrate(60),
};
