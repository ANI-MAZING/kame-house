"use client";

import { useEffect, useState } from "react";
import { commandPlanet } from "@/lib/planet-events";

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
      }, reduced ? 350 : 1700);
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
    {["left", "right"].map(side => <div className={`cloud-bank cloud-bank-${side}`} key={side} aria-hidden="true">
      <svg viewBox="0 0 800 1000" preserveAspectRatio="none">
        <g fill="#fdfefe">
          <path d="M0 0H440V1000H0Z" />
          <ellipse cx="420" cy="-10" rx="255" ry="160" /><ellipse cx="470" cy="165" rx="215" ry="165" />
          <ellipse cx="430" cy="360" rx="250" ry="180" /><ellipse cx="495" cy="560" rx="235" ry="170" />
          <ellipse cx="425" cy="770" rx="240" ry="180" /><ellipse cx="475" cy="970" rx="270" ry="170" />
        </g>
        <g fill="none" stroke="#dfedf5" strokeWidth="3" strokeLinecap="round" opacity=".7">
          <path d="M170 70C210 10 320 20 345 90M70 280C100 220 220 220 240 290M310 430C360 365 460 380 475 450M100 600C145 545 240 570 255 625M290 835C340 770 440 800 450 860M80 935C125 885 205 900 220 945" />
        </g>
        <g fill="#edf6fb" opacity=".7"><ellipse cx="100" cy="110" rx="110" ry="25" /><ellipse cx="295" cy="700" rx="125" ry="24" /></g>
      </svg>
    </div>)}
    <div className="cloud-intro-copy">
      <span className="cloud-intro-kicker">ANIRUDDHA GHARAT’S WORLD</span>
      <span className="cloud-intro-sun" aria-hidden="true">✦</span>
      <h1>A little world.<br /><em>A grand adventure.</em></h1>
      <p>Somewhere beyond the clouds, a story awaits.</p>
      <div className="cloud-intro-progress" role="progressbar" aria-label="Loading the world" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><span style={{ width: `${percent}%` }} /></div>
      <span className="cloud-intro-status">{phase === "revealing" ? "Welcome to Kame House" : `Gathering a little sunshine · ${percent}%`}</span>
      {slow && phase === "loading" && <div className="cloud-intro-retry"><p>The world is taking a little longer to arrive.</p><button onClick={() => window.location.reload()}>Try again</button></div>}
    </div>
    <span className="cloud-intro-caption">SEVEN PLACES. ONE ADVENTURE.</span>
  </div>;
}
