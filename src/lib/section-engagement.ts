type SectionEvent = { type?: string; key?: string | null; mode?: string };

/** Passing a landmark is passive; only an explicit visit, hover, or landing opens notes. */
export function sectionFromEngagement<T extends string>(current: T | null, event: SectionEvent, keys: readonly T[]): T | null {
  const key = keys.find(candidate => candidate === event.key);
  if (["visit", "preview", "arrive"].includes(event.type || "") && key) return key;
  if (event.type === "flight" || (event.type === "mode" && event.mode === "overview")) return null;
  if (event.type === "leave" && key === current) return null;
  return current;
}
