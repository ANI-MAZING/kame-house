export const MIST_REVEAL_MS = 2300;

/** Show the uncovered globe for a beat before travelling to the destination. */
export function entryCameraProgress(seconds: number, reducedMotion = false) {
  const hold = reducedMotion ? .95 : MIST_REVEAL_MS / 1000 + 1.1;
  if (seconds < hold) return 0;
  if (reducedMotion) return 1;
  const t = Math.min(1, Math.max(0, (seconds - hold) / 4));
  return t * t * t * (t * (t * 6 - 15) + 10);
}
