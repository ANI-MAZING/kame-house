"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { portfolio, type Destination } from "@/lib/portfolio";
import { developerSummary } from "@/lib/portfolio-content";
import { parseNimbusCommand } from "@/lib/nimbus-commands";
import { commandPlanet } from "@/lib/planet-events";
import FieldIcon from "./FieldIcon";

type Props = { open: boolean; onOpen: () => void; onClose: () => void; onNavigate: (key: Destination) => void; onOverview: () => void };
type Response = { kind: "summary" | "message" | "error"; text: string };

export default function NimbusConsole({ open, onOpen, onClose, onNavigate, onOverview }: Props) {
  const [input, setInput] = useState("");
  const [response, setResponse] = useState<Response | null>(null);
  const [heard, setHeard] = useState("");
  const [composing, setComposing] = useState(false);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const lastAttempt = useRef("");

  useEffect(() => {
    if (open) inputRef.current?.focus();
    else { setInput(""); setComposing(false); lastAttempt.current = ""; }
  }, [open]);

  const receive = useEffectEvent((text: string) => execute(text));
  useEffect(() => {
    if (!open || composing || !input.trim() || lastAttempt.current === input) return;
    // Flow can insert a complete utterance or several updates. Wait for it to settle.
    const timer = window.setTimeout(() => {
      lastAttempt.current = input;
      receive(input);
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [open, input, composing]);

  function execute(text: string) {
    setHeard(text.trim());
    setInput("");
    const action = parseNimbusCommand(text);
    if (action.kind === "unknown") {
      setResponse({ kind: "error", text: "Try a section name, ‘night mode’, ‘whole planet’, or ‘summary about Aniruddha’. Send one request at a time." });
      inputRef.current?.focus();
      return;
    }
    if (action.kind === "summary") {
      setResponse({ kind: "summary", text: developerSummary });
    } else if (action.kind === "visit") {
      const destination = portfolio.destinations.find(item => item.key === action.key)!;
      setResponse({ kind: "message", text: `Opening ${destination.label} at ${destination.building}. Use the landing button when you’re nearby.` });
      onNavigate(action.key);
      return;
    } else if (action.kind === "lighting") {
      commandPlanet({ type: "night", on: action.night });
      setResponse({ kind: "message", text: action.night ? "Night mode is on. Enjoy the stars." : "Day mode is on. Welcome back to the sunshine." });
    } else {
      onOverview();
      setResponse({ kind: "message", text: "Showing the whole planet. Choose a landmark for your next stop." });
    }
    inputRef.current?.focus();
  }

  function visit(key: Destination) { onNavigate(key); }

  return <div className={`nimbus-console${open ? " is-open" : ""}`}>
    <button type="button" className="nimbus-launcher" data-nimbus-launcher aria-label="Talk to Nimbus" aria-keyshortcuts="/" aria-expanded={open} aria-controls="nimbus-command-dialog" aria-haspopup="dialog" onClick={open ? onClose : onOpen}>
      <FieldIcon name="cloud" /><span>Talk to Nimbus</span><kbd aria-hidden="true">/</kbd>
    </button>
    {open && <section className="nimbus-card" id="nimbus-command-dialog" role="dialog" aria-modal="false" aria-labelledby="nimbus-command-title">
      <div className="nimbus-card-heading"><div><small>YOUR GUIDE AROUND EARTH</small><h2 id="nimbus-command-title">Talk to Nimbus</h2></div><button className="nimbus-close" onClick={onClose} aria-label="Close Nimbus">×</button></div>
      <p className="nimbus-instructions">Activate Wispr Flow and speak. Nimbus responds automatically.</p>
      <div className="nimbus-receiver">
        <label htmlFor="nimbus-command-input"><span className={`nimbus-ready-dot${focused ? " is-ready" : ""}`} aria-hidden="true" />{input.trim() ? "Receiving your words…" : focused ? "Ready for Flow" : "Resume Flow input"}</label>
        <textarea ref={inputRef} id="nimbus-command-input" aria-label="Nimbus voice text receiver" aria-describedby="nimbus-flow-hint" value={input} onChange={event => { lastAttempt.current = ""; setInput(event.target.value); }} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onCompositionStart={() => setComposing(true)} onCompositionEnd={() => setComposing(false)} maxLength={240} rows={2} autoComplete="off" autoCapitalize="sentences" spellCheck={false} placeholder="Your words will appear here" />
      </div>
      {heard && <p className="nimbus-heard">You said: <span>{heard}</span></p>}
      {response && <div className={`nimbus-response response-${response.kind}`} role="status" aria-live="polite">
        {response.kind === "summary" && <><span className="nimbus-answer-label">FROM ANIRUDDHA’S PORTFOLIO</span><h3>Aniruddha, at a glance</h3></>}
        <p>{response.text}</p>
        {response.kind === "summary" && <div className="nimbus-answer-links"><button onClick={() => visit("about")}>Open full profile <span aria-hidden="true">↗</span></button><button onClick={() => visit("projects")}>See the projects <span aria-hidden="true">↗</span></button></div>}
      </div>}
      <p className="nimbus-dictation-hint" id="nimbus-flow-hint">Use your Wispr Flow shortcut. No Enter needed. You can also type and pause. Escape closes Nimbus.</p>
    </section>}
    <span className="nimbus-announcement" aria-live="polite">{!open && response?.kind === "message" ? response.text : ""}</span>
  </div>;
}
