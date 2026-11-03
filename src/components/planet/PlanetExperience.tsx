"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import PlanetLoader from "./PlanetLoader";
import DragonBall from "./DragonBall";
import { portfolio, type Destination } from "@/lib/portfolio";
import { commandPlanet } from "@/lib/planet-events";
import { landmarkCredits } from "@/lib/landmarks";

const DragonBallGlobe = dynamic(() => import("./DragonBallGlobe"), { ssr: false });
const destinations = portfolio.destinations.map(({ key, label, building }) => ({ key, label, title: building }));

export default function PlanetExperience() {
  const [active, setActive] = useState<Destination | null>(null);
  const [traveling, setTraveling] = useState(false);
  const [visited, setVisited] = useState<Destination[]>([]);

  useEffect(() => {
    const onPlanet = (event: Event) => {
      const { type, key } = (event as CustomEvent<{ type: string; key: Destination }>).detail;
      if (type === "visit" || type === "arrive") {
        setActive(key);
        setTraveling(type === "visit");
      }
      if (type === "arrive") setVisited((previous) => previous.includes(key) ? previous : [...previous, key]);
      if (type === "leave") { setActive(null); setTraveling(false); }
    };
    window.addEventListener("planet", onPlanet);
    return () => window.removeEventListener("planet", onPlanet);
  }, []);

  const destination = portfolio.destinations.find(({ key }) => key === active);
  function overview() {
    commandPlanet({ type: "close" });
    commandPlanet({ type: "overview" });
    setActive(null);
    setTraveling(false);
  }

  return (
    <main className="dragon-world">
      <div className="planet-stage">
        <DragonBallGlobe destinations={destinations} accent={portfolio.accent} ink={portfolio.ink}
          timeOfDay="day" loaderTitle={portfolio.name} loaderSubtitle={portfolio.subtitle} />
      </div>
      <header className="world-header">
        <button className="identity" type="button" onClick={overview} aria-label="Aniruddha Gharat — planet overview">
          <span className="brand-ball"><DragonBall /></span>
          <span className="identity-copy"><span className="eyebrow">A CREATIVE DEVELOPER’S WORLD</span><strong>ANIRUDDHA GHARAT<span className="name-dot">.</span></strong></span>
        </button>
        <div className="world-title"><span>EARTH PORTFOLIO / VOL. 01</span><p>A little world.<br /><b>A big adventure.</b></p></div>
      </header>
      <nav className="destination-nav" aria-label="Dragon Ball destinations">
        {portfolio.destinations.map(({ key, label, building }, i) => (
          <button key={key} type="button" aria-pressed={active === key} className={visited.includes(key) ? "is-visited" : ""}
            onClick={() => commandPlanet({ type: "visit", key })}>
            <span className="nav-ball"><DragonBall stars={i + 1} /></span>
            <span className="destination-copy"><strong>{label}</strong><small>{building}</small></span>
            <span className="visited-dot" aria-label={visited.includes(key) ? "Visited" : "Unvisited"} />
          </button>
        ))}
      </nav>
      <aside className="scouter" aria-live="polite" aria-atomic="true">
        <span className="scouter-icon" aria-hidden="true"><i /><i /><i /><b /></span>
        <span><small>{traveling ? "AUTOPILOT ENGAGED" : destination ? "LANDING COMPLETE" : "DRAGON RADAR / ONLINE"}</small>
          <strong>{destination?.building ?? "Seven places. Your adventure."}</strong></span>
        {destination ? <button type="button" onClick={overview} aria-label="Leave destination and return to planet overview">↗</button>
          : <span className="signal-count">{visited.length}<span>/07</span></span>}
      </aside>
      <footer className="world-footer">
        <span><i /> PLANET EARTH <span className="footer-divider">/</span> NIMBUS FLIGHT SYSTEM</span>
        <details className="model-credits">
          <summary>MODEL CREDITS ↗</summary>
          <div className="model-credit-panel">
            <h2>The artists behind this world</h2>
            <p>Models adapted for this miniature world.</p>
            <ul>
              <li><a href="https://sketchfab.com/3d-models/son-goku-and-kintoun-nimbus-0e05229282e644ab978d7d9c09ab4ec2" target="_blank" rel="noreferrer">Kid Goku &amp; Nimbus</a><span>Antouss · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></span></li>
              {landmarkCredits.map((credit) => <li key={credit.id}><a href={credit.source} target="_blank" rel="noreferrer">{credit.title}</a><span>{credit.author} · <a href={credit.licenseUrl} target="_blank" rel="noreferrer">{credit.license}</a></span></li>)}
            </ul>
          </div>
        </details>
        <span className="desktop-hint">WASD TO FLY <span className="footer-divider">·</span> DRAG TO ORBIT <span className="footer-divider">·</span> SCROLL TO ZOOM</span>
        <span className="touch-hint">TAP A LANDMARK TO EXPLORE</span>
      </footer>
      <PlanetLoader title="ANIRUDDHA GHARAT" subtitle="Creative Developer · A Dragon Ball adventure"
        sheet={portfolio.sheet} coords={portfolio.coordinates} scale="SEVEN DESTINATIONS / FREE FLIGHT"
        diameter="PLANET 07 — EARTH" loadingLabel="Scanning for Dragon Balls" readyLabel="All signals acquired"
        enterLabel="Begin the adventure" hint="Drag to rotate the radar" soundLabel="Ambient sound"
        accent={portfolio.accent} ink={portfolio.ink} paper={portfolio.paper} />
      <noscript><div className="javascript-notice">Enable JavaScript to explore this Dragon Ball world.</div></noscript>
    </main>
  );
}
