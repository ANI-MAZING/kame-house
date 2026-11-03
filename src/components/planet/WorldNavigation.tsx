"use client";

import { useEffect, useState } from "react";
import DragonBall from "./DragonBall";
import { portfolio, type Destination } from "@/lib/portfolio";
import { commandPlanet } from "@/lib/planet-events";

export default function WorldNavigation() {
  const [active, setActive] = useState<Destination | null>("home");
  const [night, setNight] = useState(false);

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (portfolio.destinations.some(section => section.key === hash)) setActive(hash as Destination);
    const update = (event: Event) => {
      const { type, key, night: isNight, intentKey } = (event as CustomEvent).detail || {};
      if (type === "visit" || type === "arrive" || type === "preview") setActive(key);
      if (type === "nearby" && key && (!intentKey || intentKey === key)) setActive(key);
      if (type === "leave" || type === "flight") setActive(null);
      if (type === "time") setNight(isNight);
    };
    window.addEventListener("planet", update);
    return () => window.removeEventListener("planet", update);
  }, []);

  function navigate(key: Destination) {
    commandPlanet({ type: "visit", key });
  }

  return <header className={`world-header${night ? " is-night" : ""}`}>
    <svg className="header-clouds" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 0H52Q40 13 31 6Q30 24 17 18Q11 34 0 29ZM1440 90H1396Q1399 74 1412 77Q1412 60 1425 66Q1429 49 1440 53Z" fill="#fff6df" opacity=".85" />
      <path d="M1110 0l-45 27 26-7-39 31M1164 0l-70 48 28-7-36 28" fill="none" stroke="#d5ddf2" strokeWidth="4" opacity=".32" />
    </svg>
    <button className="world-brand" onClick={() => navigate("home")} aria-label="Fly to Home at Kame House">
      <span className="turtle-emblem" aria-hidden="true">亀</span>
      <span><strong>{portfolio.name}</strong><small>Creative Developer</small></span>
    </button>
    <nav className="world-navigation" aria-label="Portfolio sections">
      {portfolio.destinations.map(section => <button key={section.key} onClick={() => navigate(section.key)}
        aria-current={active === section.key ? "location" : undefined} title={`Fly to ${section.building}`}>
        {section.label}
      </button>)}
    </nav>
    <div className="world-contact">
      <span className="header-dragon-ball"><DragonBall stars={4} /></span>
      <button onClick={() => navigate("contact")}>Talk to me</button>
    </div>
  </header>;
}
