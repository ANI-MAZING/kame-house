"use client";

import dynamic from "next/dynamic";
import PlanetLoader from "./PlanetLoader";
import { portfolio } from "@/lib/portfolio";
import { commandPlanet } from "@/lib/planet-events";

// WebGL, audio, and the simulation need the browser. The loader renders immediately.
const TinyPlanet = dynamic(() => import("./TinyPlanet"), { ssr: false });

export default function PlanetExperience() {
  return (
    <main>
      <TinyPlanet
        accent={portfolio.accent}
        ink={portfolio.ink}
        loaderTitle={portfolio.name}
        loaderSubtitle={portfolio.subtitle}
        aboutLabel={portfolio.destinations[0].label}
        aboutTitle={portfolio.destinations[0].building}
        workLabel={portfolio.destinations[1].label}
        workTitle={portfolio.destinations[1].building}
        journalLabel={portfolio.destinations[2].label}
        journalTitle={portfolio.destinations[2].building}
        contactLabel={portfolio.destinations[3].label}
        contactTitle={portfolio.destinations[3].building}
      />
      <header className="portfolio-header">
        <a
          className="identity"
          href="#"
          aria-label={`${portfolio.name} — planet overview`}
          onClick={(event) => {
            event.preventDefault();
            commandPlanet({ type: "close" });
            commandPlanet({ type: "overview" });
          }}
        >
          <span>{portfolio.name}</span>
          <small>{portfolio.subtitle}</small>
        </a>
        <nav aria-label="Planet destinations">
          {portfolio.destinations.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => commandPlanet({ type: "visit", key })}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>
      <PlanetLoader
        title={portfolio.name}
        subtitle={portfolio.subtitle}
        sheet={portfolio.sheet}
        coords={portfolio.coordinates}
        accent={portfolio.accent}
        ink={portfolio.ink}
        paper={portfolio.paper}
      />
      <noscript>
        <div className="javascript-notice">
          This interactive planet needs JavaScript to render the 3D world.
        </div>
      </noscript>
    </main>
  );
}
