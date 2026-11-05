"use client";

import { useEffect, useState } from "react";
import DragonBall from "./DragonBall";

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const exact = new Intl.NumberFormat("en");

export default function VisitorBadge() {
  const [visitors, setVisitors] = useState<number | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let mounted = true;
    let pending: AbortController | null = null;
    async function update() {
      if (document.hidden || pending) return;
      const controller = new AbortController();
      pending = controller;
      const timeout = setTimeout(() => controller.abort(), 8000);
      try {
        const response = await fetch("/api/visitors", { signal: controller.signal });
        if (!response.ok) throw new Error("Unavailable");
        const result = await response.json();
        if (!Number.isSafeInteger(result.visitors) || result.visitors < 0) throw new Error("Invalid count");
        if (mounted) { setVisitors(result.visitors); setUnavailable(false); }
      } catch {
        if (mounted) setUnavailable(true);
      } finally {
        clearTimeout(timeout);
        pending = null;
      }
    }
    void update();
    const timer = setInterval(update, 300_000);
    const resume = () => { if (!document.hidden) void update(); };
    document.addEventListener("visibilitychange", resume);
    return () => {
      mounted = false;
      clearInterval(timer);
      pending?.abort();
      document.removeEventListener("visibilitychange", resume);
    };
  }, []);

  const label = visitors === null
    ? unavailable ? "Visitor count temporarily unavailable" : "Loading visitor count"
    : `${exact.format(visitors)} visitors since tracking began${unavailable ? " · last available count" : ""}`;

  return <span className="visitor-badge" role="status" aria-label={label} title={`${label} · Vercel Analytics`}>
    <span className="visitor-badge-icon" aria-hidden="true"><DragonBall stars={4} /></span>
    <strong aria-hidden="true">{visitors === null ? "—" : compact.format(visitors)}</strong>
    <span aria-hidden="true">visitors</span>
  </span>;
}
