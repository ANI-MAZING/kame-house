"use client";

import dynamic from "next/dynamic";
import PlanetLoader from "./PlanetLoader";
import WorldNavigation from "./WorldNavigation";
import { portfolio } from "@/lib/portfolio";

const DragonBallGlobe = dynamic(() => import("./DragonBallGlobe"), { ssr: false });
const destinations = portfolio.destinations.map(({ key, label, building }) => ({ key, label, title: building }));

export default function PlanetExperience() {
  return (
    <main className="dragon-world" aria-label="Aniruddha Gharat’s Dragon Ball portfolio">
      <WorldNavigation />
      <div className="planet-stage">
        <DragonBallGlobe destinations={destinations} accent={portfolio.accent} ink={portfolio.ink}
          timeOfDay="day" loaderTitle={portfolio.name} loaderSubtitle={portfolio.subtitle} />
      </div>
      <PlanetLoader title="ANIRUDDHA GHARAT" subtitle="Creative Developer · A Dragon Ball adventure"
        sheet={portfolio.sheet} coords={portfolio.coordinates} scale="SEVEN DESTINATIONS / FREE FLIGHT"
        diameter="PLANET 07 — EARTH" loadingLabel="Scanning for Dragon Balls" readyLabel="All signals acquired"
        enterLabel="Begin the adventure" hint="Drag to rotate the radar" soundLabel="Ambient sound"
        accent={portfolio.accent} ink={portfolio.ink} paper={portfolio.paper} />
      <noscript><div className="javascript-notice">Enable JavaScript to explore this Dragon Ball world.</div></noscript>
    </main>
  );
}
