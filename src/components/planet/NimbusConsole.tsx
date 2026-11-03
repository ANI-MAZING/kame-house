"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { portfolio, type Destination } from "@/lib/portfolio";
import { developerSummary } from "@/lib/portfolio-content";
import { parseNimbusCommand } from "@/lib/nimbus-commands";
import { commandPlanet } from "@/lib/planet-events";
import FieldIcon from "./FieldIcon";

type Props = { open: boolean; onOpen: () => void; onClose: () => void; onNavigate: (key: Destination) => void; onOverview: () => void };
type Response = { kind: "summary" | "message" | "error"; text: string };
const examples = ["Show projects", "Open skills", "Night mode", "Summary about Aniruddha"];

export default function NimbusConsole({ open, onOpen, onClose, onNavigate, onOverview }: Props) {
  const [input, setInput] = useState("");
  const [response, setResponse] = useState<Response | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);

  function execute(text: string) {
    const action = parseNimbusCommand(text);
    if (action.kind === "unknown") {
      setResponse({ kind: "error", text: "Try a section name, ‘night mode’, ‘whole planet’, or ‘summary about Aniruddha’. Send one request at a time." });
      inputRef.current?.focus();
      inputRef.current?.select();
      return;
    }
    setInput("");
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

  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); execute(input); }
  function visit(key: Destination) { onNavigate(key); }

  return <div className={`nimbus-console${open ? " is-open" : ""}`}>
    <button type="button" className="nimbus-launcher" data-nimbus-launcher aria-label="Talk to Nimbus" aria-keyshortcuts="/" aria-expanded={open} aria-controls="nimbus-command-dialog" aria-haspopup="dialog" onClick={open ? onClose : onOpen}>
      <FieldIcon name="cloud" /><span>Talk to Nimbus</span><kbd aria-hidden="true">/</kbd>
    </button>
    {open && <section className="nimbus-card" id="nimbus-command-dialog" role="dialog" aria-modal="false" aria-labelledby="nimbus-command-title">
      <div className="nimbus-card-heading"><div><small>YOUR GUIDE AROUND EARTH</small><h2 id="nimbus-command-title">Talk to Nimbus</h2></div><button className="nimbus-close" onClick={onClose} aria-label="Close Nimbus">×</button></div>
      <p className="nimbus-instructions">Type a request, or use Wispr Flow to dictate into the field.</p>
      <form onSubmit={submit} className="nimbus-form">
        <label htmlFor="nimbus-command-input">Tell Nimbus what to do</label>
        <div><input ref={inputRef} id="nimbus-command-input" value={input} onChange={event => setInput(event.target.value)} maxLength={240} autoComplete="off" autoCapitalize="sentences" spellCheck={false} placeholder="Give me a summary about Aniruddha" /><button type="submit" disabled={!input.trim()}>Go <FieldIcon name="arrow" /></button></div>
      </form>
      <div className="nimbus-examples" aria-label="Example commands">{examples.map(example => <button key={example} onClick={() => execute(example)}>{example}</button>)}</div>
      {response && <div className={`nimbus-response response-${response.kind}`} role="status" aria-live="polite">
        {response.kind === "summary" && <><span className="nimbus-answer-label">FROM ANIRUDDHA’S PORTFOLIO</span><h3>Aniruddha, at a glance</h3></>}
        <p>{response.text}</p>
        {response.kind === "summary" && <div className="nimbus-answer-links"><button onClick={() => visit("about")}>Open full profile <span aria-hidden="true">↗</span></button><button onClick={() => visit("projects")}>See the projects <span aria-hidden="true">↗</span></button></div>}
      </div>}
      <p className="nimbus-dictation-hint">For dictation, focus the field and activate your Wispr Flow shortcut. Press Escape to close.</p>
    </section>}
    <span className="nimbus-announcement" aria-live="polite">{!open && response?.kind === "message" ? response.text : ""}</span>
  </div>;
}
