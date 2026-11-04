import type { Destination } from "./portfolio";

export type NimbusIntent =
  | { kind: "summary" }
  | { kind: "visit"; key: Destination }
  | { kind: "lighting"; night: boolean }
  | { kind: "overview" }
  | { kind: "unknown" };

const aliases: Record<Destination, readonly string[]> = {
  home: ["home", "kame house", "base camp"],
  about: ["about", "about me", "childhood home", "gokus childhood home"],
  projects: ["projects", "project", "work", "capsule corp", "capsule corporation", "orange", "folio", "sendmybill", "send my bill", "gogym", "go gym", "lynk", "qkd xplore", "snapui", "snap ui", "vorde", "auspex", "auspex enterprises"],
  experience: ["experience", "work experience", "career", "world tournament", "martial arts tournament", "tournament"],
  skills: ["skills", "skill", "toolkit", "dendes lookout", "dende lookout", "lookout", "kamis temple"],
  journal: ["journal", "notes", "writing", "time chamber", "hyperbolic time chamber"],
  contact: ["contact", "email", "say hello", "talk to me", "spaceship", "capsule spaceship", "capsule corp spaceship"],
};

/** Handles punctuation and capitalization from typed input or Flow dictation. */
export function parseNimbusCommand(input: string): NimbusIntent {
  if (input.length > 240) return { kind: "unknown" };
  const text = input.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[’']/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  if (!text || /\b(dont|do not|never|cancel|no)\b/.test(text)) return { kind: "unknown" };

  const named = /\b(aniruddhagharat|aniruddha|anirudha|anirudh|gharat)s?\b/.test(text);
  const summary = /\b(summary|summarize|summarise|biography|bio|introduction)\b/.test(text);
  const topic = /\b(projects?|skills?|experience|journal|contact)\b/.test(text);
  const identity = /\b(who is|whos|tell me about|introduce|describe|about)\b/.test(text);
  if (summary && !topic) {
    const ownSubject = named || !/\b(about|of)\b/.test(text) || /\b(about|of) (me|you|myself|yourself|the developer)\b/.test(text);
    return { kind: ownSubject ? "summary" : "unknown" };
  }
  if (!topic && ((named && identity) || /^(who are you|introduce yourself|tell me about yourself)$/.test(text))) return { kind: "summary" };

  const matches: { key: Destination; start: number; end: number }[] = [];
  for (const [key, names] of Object.entries(aliases) as [Destination, readonly string[]][]) {
    for (const name of names) {
      for (const match of text.matchAll(new RegExp(`\\b${name}\\b`, "g"))) {
        matches.push({ key, start: match.index, end: match.index + name.length });
      }
    }
  }
  // "Childhood Home" beats "Home"; "Work Experience" beats "Work".
  const specific = matches.filter(match => !matches.some(other =>
    other.start <= match.start && other.end >= match.end && other.end - other.start > match.end - match.start));
  const sections = [...new Set(specific.map(match => match.key))];
  const night = /\b(night|dark)\b/.test(text);
  const day = /\b(day|daytime|daylight|light mode)\b/.test(text);
  const overview = /\b(overview|whole planet|planet view|globe|zoom out)\b/.test(text);
  if (sections.length > 1 || Number(sections.length > 0) + Number(night || day) + Number(overview) > 1 || (night && day)) return { kind: "unknown" };
  if (night) return { kind: "lighting", night: !/\b(off|disable)\b/.test(text) };
  if (day) return { kind: "lighting", night: /\b(off|disable)\b/.test(text) };
  if (overview) return { kind: "overview" };
  if (sections.length === 1) return { kind: "visit", key: sections[0] };
  return { kind: "unknown" };
}
