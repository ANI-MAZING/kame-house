"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { commandPlanet } from "@/lib/planet-events";
import { virtualControlsQuery, type FlightKey } from "@/lib/flight-input";

const buttons: { code: FlightKey; letter: string; label: string }[] = [
  { code: "KeyW", letter: "W", label: "Fly forward" },
  { code: "KeyA", letter: "A", label: "Turn left" },
  { code: "KeyS", letter: "S", label: "Brake or reverse" },
  { code: "KeyD", letter: "D", label: "Turn right" },
];

export default function VirtualControls({ blocked }: { blocked: boolean }) {
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState<FlightKey[]>([]);
  const held = useRef(new Map<number, FlightKey>());
  const pulses = useRef(new Map<FlightKey, ReturnType<typeof setTimeout>>());

  function releaseAll() {
    held.current.clear();
    for (const timer of pulses.current.values()) clearTimeout(timer);
    pulses.current.clear();
    commandPlanet({ type: "release-flight-input" });
    setActive([]);
  }

  useEffect(() => {
    const mobile = window.matchMedia(virtualControlsQuery);
    setVisible(mobile.matches);
    const updateSize = () => { releaseAll(); setVisible(mobile.matches); };
    const status = (event: Event) => {
      const detail = (event as CustomEvent).detail || {};
      if (detail.type === "loaded") setReady(true);
      if (["visit", "preview", "arrive", "controls-reset"].includes(detail.type) || (detail.type === "mode" && detail.mode === "overview")) releaseAll();
    };
    setReady(!!(window as Window & { __planet?: { entered?: boolean } }).__planet?.entered);
    const leave = () => releaseAll();
    mobile.addEventListener("change", updateSize);
    window.addEventListener("planet", status);
    window.addEventListener("blur", leave);
    document.addEventListener("visibilitychange", leave);
    return () => {
      mobile.removeEventListener("change", updateSize);
      window.removeEventListener("planet", status);
      window.removeEventListener("blur", leave);
      document.removeEventListener("visibilitychange", leave);
      held.current.clear();
      for (const timer of pulses.current.values()) clearTimeout(timer);
      commandPlanet({ type: "release-flight-input" });
    };
  }, []);

  useEffect(() => { if (blocked || !visible) releaseAll(); }, [blocked, visible]);

  function down(event: PointerEvent<HTMLButtonElement>, code: FlightKey) {
    if (blocked || !ready || (event.pointerType === "mouse" && event.button !== 0)) return;
    event.preventDefault();
    clearTimeout(pulses.current.get(code));
    pulses.current.delete(code);
    event.currentTarget.setPointerCapture(event.pointerId);
    held.current.set(event.pointerId, code);
    setActive([...new Set(held.current.values())]);
    commandPlanet({ type: "flight-input", key: code, pressed: true });
  }
  function up(event: PointerEvent<HTMLButtonElement>) {
    const code = held.current.get(event.pointerId);
    if (!code) return;
    held.current.delete(event.pointerId);
    if (![...held.current.values()].includes(code)) commandPlanet({ type: "flight-input", key: code, pressed: false });
    setActive([...new Set(held.current.values())]);
  }
  function pulse(code: FlightKey) {
    if (blocked || !ready) return;
    clearTimeout(pulses.current.get(code));
    // Native keyboard and assistive-technology clicks also work without touch.
    commandPlanet({ type: "flight-input", key: code, pressed: true });
    setActive(current => [...new Set([...current, code])]);
    const timer = setTimeout(() => {
      pulses.current.delete(code);
      if (![...held.current.values()].includes(code)) {
        commandPlanet({ type: "flight-input", key: code, pressed: false });
        setActive(current => current.filter(key => key !== code));
      }
    }, 180);
    pulses.current.set(code, timer);
  }

  return <div className={`virtual-controls${visible && !blocked ? " is-visible" : ""}${blocked ? " is-blocked" : ""}`}>
    <button type="button" className="virtual-control-toggle" aria-label="Virtual flight controls" title="Virtual flight controls" aria-expanded={visible} aria-controls="virtual-flight-pad" disabled={!ready || blocked} onClick={() => { releaseAll(); setVisible(current => !current); document.querySelector<HTMLElement>('[role="application"]')?.focus({ preventScroll: true }); }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 7h10c3 0 4 3 4 7s-2 5-4 2l-1-1H8l-1 1c-2 3-4 2-4-2S4 7 7 7Z" /><path d="M7 10v4m-2-2h4m7-1h.01m2 2h.01" /></svg>
    </button>
    {visible && !blocked && <div className="virtual-flight-pad" id="virtual-flight-pad" role="group" aria-label="Touch flight controls">
      <span className="virtual-pad-hint">HOLD TO FLY</span>
      <div className="virtual-key-grid">{buttons.map(({ code, letter, label }) => <button key={code} type="button" className={`virtual-key key-${letter.toLowerCase()}`} aria-label={label} aria-pressed={active.includes(code)} disabled={!ready} onPointerDown={event => down(event, code)} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up} onContextMenu={event => event.preventDefault()} onClick={event => { if (event.detail === 0) pulse(code); }}><span>{letter}</span></button>)}</div>
    </div>}
  </div>;
}
