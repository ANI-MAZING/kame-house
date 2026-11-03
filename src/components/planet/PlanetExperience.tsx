"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import PlanetLoader from "./PlanetLoader";
import WorldNavigation from "./WorldNavigation";
import SectionPanel from "./SectionPanel";
import { portfolio, type Destination } from "@/lib/portfolio";
import { commandPlanet } from "@/lib/planet-events";

const DragonBallGlobe = dynamic(() => import("./DragonBallGlobe"), { ssr: false });
const destinations = portfolio.destinations.map(({ key, label, building }) => ({ key, label, title: building }));

export default function PlanetExperience() {
  const [section, setSection] = useState<Destination | null>(null);

  useEffect(() => {
    const update = (event: Event) => {
      const detail = (event as CustomEvent).detail || {};
      const valid = portfolio.destinations.some(item => item.key === detail.key);
      if (["visit", "arrive", "preview"].includes(detail.type) && valid) setSection(detail.key);
      if (detail.type === "nearby" && valid && (!detail.intentKey || detail.intentKey === detail.key)) setSection(detail.key);
      if (detail.type === "flight" || (detail.type === "mode" && detail.mode === "overview")) setSection(null);
      if (detail.type === "leave") setSection(current => current === detail.key ? null : current);
    };
    window.addEventListener("planet", update);
    return () => window.removeEventListener("planet", update);
  }, []);

  function closePanel() {
    setSection(null);
    document.querySelector<HTMLElement>('[role="application"]')?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!section) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      closePanel();
    };
    window.addEventListener("keydown", onEscape, true);
    return () => window.removeEventListener("keydown", onEscape, true);
  }, [section]);

  function navigate(key: Destination) {
    setSection(key);
    commandPlanet({ type: "visit", key });
  }

  return (
    <main className={`dragon-world${section ? " has-panel" : ""}`} aria-label="Aniruddha Gharat’s Dragon Ball portfolio">
      <WorldNavigation />
      <div className="planet-stage">
        <DragonBallGlobe destinations={destinations} accent={portfolio.accent} ink={portfolio.ink}
          timeOfDay="day" loaderTitle={portfolio.name} loaderSubtitle={portfolio.subtitle} />
      </div>
      {section && <SectionPanel key={section} section={section} onClose={closePanel} onNavigate={navigate} />}
      <PlanetLoader title="ANIRUDDHA GHARAT" subtitle="Creative Developer · A Dragon Ball adventure"
        sheet={portfolio.sheet} coords={portfolio.coordinates} scale="SEVEN DESTINATIONS / FREE FLIGHT"
        diameter="PLANET 07 — EARTH" loadingLabel="Scanning for Dragon Balls" readyLabel="All signals acquired"
        enterLabel="Begin the adventure" hint="Drag to rotate the radar" soundLabel="Ambient sound"
        accent={portfolio.accent} ink={portfolio.ink} paper={portfolio.paper} />
      <noscript><div className="javascript-notice">Enable JavaScript to explore this Dragon Ball world.</div></noscript>
    </main>
  );
}
