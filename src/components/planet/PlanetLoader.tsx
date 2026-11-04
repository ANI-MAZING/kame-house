"use client";

import { useEffect, useState } from "react";
import { commandPlanet } from "@/lib/planet-events";
import { MIST_REVEAL_MS } from "@/lib/entry-sequence";
import MistCover from "./MistCover";

type WorldStatus = { ready?: boolean; progress?: number; entered?: boolean };

/** Cloud cover stays in place until the world has rendered its assets. */
export default function PlanetLoader() {
  const [phase, setPhase] = useState<"loading" | "revealing" | "gone">("loading");
  const [progress, setProgress] = useState(0);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const world = (window as Window & { __planet?: WorldStatus }).__planet;
    let ready = !!world?.ready;
    let minimumElapsed = false;
    let revealing = false;
    let finish: ReturnType<typeof setTimeout> | undefined;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reveal = () => {
      if (!ready || !minimumElapsed || revealing) return;
      revealing = true;
      setProgress(1);
      setPhase("revealing");
      commandPlanet({ type: "enter", sound: false });
      finish = setTimeout(() => {
        setPhase("gone");
        document.querySelector<HTMLElement>('[role="application"]')?.focus({ preventScroll: true });
      }, reduced ? 350 : MIST_REVEAL_MS);
    };
    setProgress(world?.progress || 0);
    const update = (event: Event) => {
      const detail = (event as CustomEvent).detail || {};
      if (detail.type === "progress" && typeof detail.p === "number")
        setProgress(current => Math.max(current, Math.min(1, detail.p)));
      if (detail.type === "ready") { ready = true; reveal(); }
    };
    window.addEventListener("planet", update);
    const minimum = setTimeout(() => { minimumElapsed = true; reveal(); }, 1200);
    const stalled = setTimeout(() => setSlow(true), 20000);
    return () => {
      window.removeEventListener("planet", update);
      clearTimeout(minimum);
      clearTimeout(stalled);
      clearTimeout(finish);
    };
  }, []);

  if (phase === "gone") return null;
  const percent = Math.round(progress * 100);
  return <div className={`cloud-intro is-${phase}`} data-planet-loader aria-label="Preparing Aniruddha’s world" aria-busy={phase === "loading"}>
    <div className="cloud-intro-sky" />
    <MistCover />
    <div className="cloud-intro-copy">
      <span className="cloud-intro-kicker">ANIRUDDHA GHARAT’S WORLD</span>
      <span className="cloud-intro-sun" aria-hidden="true">✦</span>
      <h1>A little world.<br /><em>A grand adventure.</em></h1>
      <p>Somewhere beyond the clouds, a story awaits.</p>
      <div className="cloud-intro-progress" role="progressbar" aria-label="Loading the world" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><span style={{ width: `${percent}%` }} /></div>
      <span className="cloud-intro-status">{phase === "revealing" ? "Your world awaits" : `Gathering a little sunshine · ${percent}%`}</span>
      {slow && phase === "loading" && <div className="cloud-intro-retry"><p>The world is taking a little longer to arrive.</p><button onClick={() => window.location.reload()}>Try again</button></div>}
    </div>
    <span className="cloud-intro-caption">SEVEN PLACES. ONE ADVENTURE.</span>
  </div>;
}
