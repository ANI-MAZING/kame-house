"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import PlanetLoader from "./PlanetLoader";
import WorldNavigation from "./WorldNavigation";
import SectionPanel from "./SectionPanel";
import NimbusConsole from "./NimbusConsole";
import { portfolio, type Destination } from "@/lib/portfolio";
import { commandPlanet } from "@/lib/planet-events";
import { sectionFromEngagement } from "@/lib/section-engagement";

const DragonBallGlobe = dynamic(() => import("./DragonBallGlobe"), { ssr: false });
const destinations = portfolio.destinations.map(({ key, label, building }) => ({ key, label, title: building }));
const destinationKeys = portfolio.destinations.map(({ key }) => key);

export default function PlanetExperience() {
  const [section, setSection] = useState<Destination | null>(null);
  const [nimbusOpen, setNimbusOpen] = useState(false);

  useEffect(() => {
    const update = (event: Event) => {
      const detail = (event as CustomEvent).detail || {};
      setSection(current => sectionFromEngagement(current, detail, destinationKeys));
      if (detail.type === "flight") setNimbusOpen(false);
    };
    window.addEventListener("planet", update);
    return () => window.removeEventListener("planet", update);
  }, []);

  function closePanel() {
    setSection(null);
    document.querySelector<HTMLElement>('[role="application"]')?.focus({ preventScroll: true });
  }

  function closeNimbus() {
    setNimbusOpen(false);
    window.requestAnimationFrame(() => {
      const launcher = document.querySelector<HTMLElement>("[data-nimbus-launcher]");
      if (launcher?.offsetParent) launcher.focus({ preventScroll: true });
      else document.querySelector<HTMLElement>('[role="application"]')?.focus({ preventScroll: true });
    });
  }

  useEffect(() => {
    if (!section && !nimbusOpen) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (nimbusOpen) closeNimbus();
      else closePanel();
    };
    window.addEventListener("keydown", onEscape, true);
    return () => window.removeEventListener("keydown", onEscape, true);
  }, [section, nimbusOpen]);

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      const target = event.target;
      const typing = target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      if (event.key !== "/" || event.repeat || event.metaKey || event.ctrlKey || event.altKey || typing) return;
      event.preventDefault();
      setNimbusOpen(true);
    };
    window.addEventListener("keydown", shortcut, true);
    return () => window.removeEventListener("keydown", shortcut, true);
  }, []);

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
      <NimbusConsole open={nimbusOpen} onOpen={() => setNimbusOpen(true)} onClose={closeNimbus} onNavigate={key => { setNimbusOpen(false); navigate(key); }}
        onOverview={() => { setSection(null); commandPlanet({ type: "overview" }); }} />
      <PlanetLoader title="ANIRUDDHA GHARAT" subtitle="Creative Developer · A Dragon Ball adventure"
        sheet={portfolio.sheet} coords={portfolio.coordinates} scale="SEVEN DESTINATIONS / FREE FLIGHT"
        diameter="PLANET 07 — EARTH" loadingLabel="Scanning for Dragon Balls" readyLabel="All signals acquired"
        enterLabel="Begin the adventure" hint="Drag to rotate the radar" soundLabel="Ambient sound"
        accent={portfolio.accent} ink={portfolio.ink} paper={portfolio.paper} />
      <noscript><div className="javascript-notice">Enable JavaScript to explore this Dragon Ball world.</div></noscript>
    </main>
  );
}
