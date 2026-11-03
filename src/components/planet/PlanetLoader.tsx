// @ts-nocheck
"use client"

/* Landfall — Planet Loader: an interactive drafting-sheet loader for the Tiny Planet home page.
   Place it as the top layer of the page. It covers everything from the very first paint,
   shows real loading progress of the 3D world, lets visitors spin the wireframe model,
   and opens like an iris onto the planet when they enter.
   Talks to TinyPlanet through window events: listens to "planet" {progress|ready}, sends "planet:command" {enter}. */
import { useEffect, useLayoutEffect, useRef, useState } from "react"

const EVT = "planet"
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const mix = (c, pct) => `color-mix(in srgb, ${c} ${pct}%, transparent)`
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const ARROW = (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
        <path
            d="M5 11L11 5M6 5h5v5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
)

export default function PlanetLoader(inputProps) {
    const props = { ...PLANET_LOADER_DEFAULTS, ...inputProps }
    const {
        title,
        subtitle,
        sheet,
        coords,
        scale,
        diameter,
        enterLabel,
        loadingLabel,
        readyLabel,
        hint,
        soundLabel,
        showSound,
        ink,
        accent,
        paper,
    } = props
    const rootRef = useRef(null),
        cvRef = useRef(null),
        btnRef = useRef(null),
        pctRef = useRef(null),
        ctaRef = useRef(null)
    const [phase, setPhase] = useState("loading") // loading | ready | leaving | gone
    const [sound, setSound] = useState(false)
    const S = useRef({
        target: 0.04,
        shown: 0,
        quick: false,
        phase: "loading",
        sound: false,
        leaveT: 0,
        spin: 0,
        spinV: 0.18,
        tilt: 0,
        tiltT: 0,
        drag: null,
        moved: 0,
    }).current
    S.phase = phase
    S.sound = sound

    // returning visitors (this session) and deep links skip the button
    useIso(() => {
        try {
            S.quick =
                sessionStorage.getItem("planet-seen") === "1" ||
                /^#(home|about|projects|experience|skills|journal|contact)$/.test(location.hash)
        } catch (e) {}
        try {
            setSound(localStorage.getItem("planet-sound") === "1")
        } catch (e) {}
        const g = window.__planet
        if (g && g.ready) S.target = 1
        else if (g && g.progress) S.target = Math.max(S.target, g.progress)
        const html = document.documentElement,
            prev = html.style.overflow
        html.style.overflow = "hidden"
        return () => {
            html.style.overflow = prev
        }
    }, [])

    useEffect(() => {
        const on = (e) => {
            const d = e.detail || {}
            if (d.type === "progress" && typeof d.p === "number")
                S.target = Math.max(S.target, d.p)
            if (d.type === "ready") S.target = 1
        }
        window.addEventListener(EVT, on)
        const fail = setTimeout(() => (S.target = 1), 20000) // never trap visitors if the 3D world can't load
        return () => {
            window.removeEventListener(EVT, on)
            clearTimeout(fail)
        }
    }, [])

    const enter = () => {
        if (S.phase !== "ready") return
        try {
            localStorage.setItem("planet-sound", S.sound ? "1" : "0")
        } catch (e) {}
        const g = (window.__planet = window.__planet || {})
        g.entered = true
        window.dispatchEvent(
            new CustomEvent(EVT + ":command", {
                detail: { type: "enter", sound: S.sound },
            })
        )
        S.leaveT = 0
        setPhase("leaving")
    }
    useEffect(() => {
        if (phase === "ready") {
            if (S.quick) {
                const t = setTimeout(enter, 120)
                return () => clearTimeout(t)
            }
        }
        if (phase === "gone") document.documentElement.style.overflow = ""
    }, [phase])
    useEffect(() => {
        const k = (e) => {
            if (
                (e.key === "Enter" || e.key === " ") &&
                S.phase === "ready" &&
                document.activeElement &&
                document.activeElement.tagName !== "BUTTON"
            ) {
                e.preventDefault()
                enter()
            }
        }
        window.addEventListener("keydown", k)
        return () => window.removeEventListener("keydown", k)
    }, [])

    // drawing loop: wireframe globe, compass-drawn outline (= progress), orbit with the little ship, dimension line
    useEffect(() => {
        const cv = cvRef.current,
            root = rootRef.current
        if (!cv || !root) return
        const ctx = cv.getContext("2d")
        const reduced =
            window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
        let W = 0,
            H = 0,
            dpr = 1,
            raf = 0,
            last = performance.now(),
            dead = false
        const resize = () => {
            dpr = Math.min(2, window.devicePixelRatio || 1)
            W = root.clientWidth
            H = root.clientHeight
            cv.width = Math.round(W * dpr)
            cv.height = Math.round(H * dpr)
            cv.style.width = W + "px"
            cv.style.height = H + "px"
        }
        resize()
        const ro = new ResizeObserver(resize)
        ro.observe(root)
        // pointer: hover tilts the model, drag spins it (with inertia)
        const down = (e) => {
            if (
                S.phase === "leaving" ||
                (e.target.closest && e.target.closest("button"))
            )
                return
            S.drag = {
                x: e.clientX,
                y: e.clientY,
                s: S.spin,
                t: performance.now(),
            }
            S.moved = 0
            root.setPointerCapture && root.setPointerCapture(e.pointerId)
        }
        const move = (e) => {
            const r = root.getBoundingClientRect()
            S.tiltT = clamp(
                ((e.clientY - r.top) / r.height - 0.5) * 0.7,
                -0.35,
                0.35
            )
            if (S.drag) {
                const dx = e.clientX - S.drag.x
                S.moved = Math.max(
                    S.moved,
                    Math.abs(dx) + Math.abs(e.clientY - S.drag.y)
                )
                const ns = S.drag.s + dx * 0.008,
                    now = performance.now(),
                    dt = Math.max(1, now - S.drag.t)
                S.spinV = clamp(((ns - S.spin) / dt) * 1000, -6, 6)
                S.spin = ns
                S.drag.t = now
            }
        }
        const up = (e) => {
            const was = S.drag
            S.drag = null
            if (was && S.moved < 6 && S.phase === "ready") {
                // a tap on the model enters too
                const r = root.getBoundingClientRect(),
                    R = globeR(),
                    dx = e.clientX - r.left - W / 2,
                    dy = e.clientY - r.top - H / 2
                if (dx * dx + dy * dy < R * R * 1.3) enter()
            }
        }
        root.addEventListener("pointerdown", down)
        window.addEventListener("pointermove", move)
        window.addEventListener("pointerup", up)
        window.addEventListener("pointercancel", up)

        const globeR = () =>
            clamp(Math.min(W, H) * (W < 700 ? 0.27 : 0.22), 90, 240)
        const AX = 0.41 // axial tilt
        const project = (x, y, z, rot, tilt, out) => {
            // spin around Y, then tilt around X (axial tilt + pointer tilt)
            const c = Math.cos(rot),
                s = Math.sin(rot)
            let X = x * c + z * s,
                Z = -x * s + z * c,
                Y = y
            const ct = Math.cos(tilt),
                st = Math.sin(tilt)
            const Y2 = Y * ct - Z * st,
                Z2 = Y * st + Z * ct
            // axial tilt in screen plane
            const ca = Math.cos(AX),
                sa = Math.sin(AX)
            out[0] = X * ca - Y2 * sa
            out[1] = X * sa + Y2 * ca
            out[2] = Z2
            return out
        }
        const P = [0, 0, 0]
        // lines on the model: latitudes, meridians, then the four places
        const lines = []
        for (let la = -60; la <= 60; la += 30)
            lines.push({ kind: "lat", v: (la * Math.PI) / 180 })
        for (let lo = 0; lo < 180; lo += 30)
            lines.push({ kind: "lon", v: (lo * Math.PI) / 180 })
        const places = [
            [0.5, 0.35],
            [2.1, -0.15],
            [3.6, 0.5],
            [5.0, -0.4],
            [1.3, -0.55],
            [4.2, 0.1],
            [5.8, 0.6],
        ]
        const N = 72
        function strokeLine(pts, reveal, R, cx, cy, a) {
            // front half solid, back half faint; revealed progressively
            const n = Math.floor(pts.length * reveal)
            if (n < 2) return
            for (let pass = 0; pass < 2; pass++) {
                ctx.beginPath()
                let pen = false
                for (let i = 0; i < n; i++) {
                    const p = pts[i],
                        front = p[2] >= 0
                    if (front === (pass === 1)) {
                        const x = cx + p[0] * R,
                            y = cy - p[1] * R
                        if (!pen) {
                            ctx.moveTo(x, y)
                            pen = true
                        } else ctx.lineTo(x, y)
                    } else pen = false
                }
                ctx.globalAlpha = a * (pass === 1 ? 0.5 : 0.12)
                ctx.stroke()
            }
            ctx.globalAlpha = 1
        }
        function frame(now) {
            if (dead) return
            raf = requestAnimationFrame(frame)
            const dt = Math.min(0.05, (now - last) / 1000)
            last = now
            // progress: ease toward the real target, creeping slowly so it never looks stuck
            const cap = S.target >= 1 ? 1 : Math.min(0.97, S.target + 0.12)
            S.target = Math.min(cap, S.target + dt * 0.012)
            S.shown +=
                (S.target - S.shown) * (1 - Math.exp(-dt * (S.quick ? 9 : 3.2)))
            if (S.target >= 1 && S.shown > 0.995) S.shown = 1
            if (pctRef.current)
                pctRef.current.textContent = String(Math.round(S.shown * 100))
            if (S.shown === 1 && S.phase === "loading") {
                S.phase = "ready"
                setPhase("ready")
            }
            if (!S.drag) {
                S.spinV +=
                    ((reduced ? 0 : 0.22) - S.spinV) * (1 - Math.exp(-dt * 1.2))
                S.spin += S.spinV * dt
            }
            S.tilt += (S.tiltT - S.tilt) * (1 - Math.exp(-dt * 3))

            let R = globeR(),
                cx = W / 2,
                cy = H / 2,
                fade = 1
            if (S.phase === "leaving") {
                S.leaveT = Math.min(1, S.leaveT + dt / (reduced ? 0.45 : 1.25))
                const e = ease(S.leaveT),
                    diag = Math.hypot(W, H) / 2 + 40
                const hole = reduced ? 0 : R + (diag - R) * e
                const m = `radial-gradient(circle at 50% 50%, transparent ${hole.toFixed(1)}px, #000 ${(hole + 1.5).toFixed(1)}px)`
                root.style.webkitMaskImage = m
                root.style.maskImage = m
                if (reduced) root.style.opacity = String(1 - e)
                fade = 1 - clamp(S.leaveT * 2.2, 0, 1)
                R *= 1 + e * 0.18
                if (S.leaveT >= 1) {
                    setPhase("gone")
                    dead = true
                    return
                }
            }
            if (ctaRef.current && S.phase !== "leaving")
                ctaRef.current.style.top = Math.round(cy + R + 62) + "px"
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            ctx.clearRect(0, 0, W, H)
            ctx.lineCap = "round"
            ctx.lineJoin = "round"
            const p = S.shown
            // centre lines (dash-dot), like a drawing's axis
            ctx.strokeStyle = ink
            ctx.lineWidth = 1
            ctx.setLineDash([14, 4, 2, 4])
            ctx.globalAlpha = 0.18 * fade
            ctx.beginPath()
            ctx.moveTo(cx - R - 46, cy)
            ctx.lineTo(cx + R + 46, cy)
            ctx.moveTo(cx, cy - R - 46)
            ctx.lineTo(cx, cy + R + 22)
            ctx.stroke()
            ctx.setLineDash([])
            ctx.globalAlpha = 1
            // wireframe: each line drawn in turn as loading progresses
            ctx.lineWidth = 1
            ctx.strokeStyle = ink
            lines.forEach((L, i) => {
                const start = 0.08 + (i / lines.length) * 0.62,
                    rev = clamp((p - start) / 0.22, 0, 1)
                if (rev <= 0) return
                const pts = []
                for (let k = 0; k <= N; k++) {
                    const a = (k / N) * Math.PI * 2
                    if (L.kind === "lat") {
                        const r = Math.cos(L.v)
                        project(
                            Math.cos(a) * r,
                            Math.sin(L.v),
                            Math.sin(a) * r,
                            S.spin,
                            S.tilt,
                            P
                        )
                    } else
                        project(
                            Math.cos(a) * Math.cos(L.v),
                            Math.sin(a),
                            Math.cos(a) * Math.sin(L.v),
                            S.spin,
                            S.tilt,
                            P
                        )
                    pts.push([P[0], P[1], P[2]])
                }
                strokeLine(pts, rev, R, cx, cy, fade)
            })
            // outline drawn by a compass — this ring IS the progress bar
            const a0 = -Math.PI / 2,
                a1 = a0 + Math.PI * 2 * p
            ctx.globalAlpha = 0.14 * fade
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.arc(cx, cy, R, 0, Math.PI * 2)
            ctx.stroke()
            ctx.globalAlpha = fade
            ctx.lineWidth = 1.6
            ctx.beginPath()
            ctx.arc(cx, cy, R, a0, a1)
            ctx.stroke()
            if (p < 1 && S.phase === "loading") {
                // compass: pivot at the centre, a leg to the pen
                const px = cx + Math.cos(a1) * R,
                    py = cy + Math.sin(a1) * R
                ctx.globalAlpha = 0.35
                ctx.lineWidth = 1
                ctx.beginPath()
                ctx.moveTo(cx, cy)
                ctx.lineTo(px, py)
                ctx.stroke()
                ctx.globalAlpha = 1
                ctx.fillStyle = ink
                ctx.beginPath()
                ctx.arc(cx, cy, 2.2, 0, Math.PI * 2)
                ctx.fill()
                ctx.fillStyle = accent
                ctx.beginPath()
                ctx.arc(px, py, 3.2, 0, Math.PI * 2)
                ctx.fill()
            }
            // the four places, numbered, on the front of the model
            ctx.font = "500 10px 'General Sans', Inter, system-ui, sans-serif"
            ctx.textAlign = "left"
            ctx.textBaseline = "middle"
            places.forEach(([lo, la], i) => {
                const show = clamp((p - 0.48 - i * 0.055) / 0.15, 0, 1)
                if (show <= 0) return
                project(
                    Math.cos(lo) * Math.cos(la),
                    Math.sin(la),
                    Math.sin(lo) * Math.cos(la),
                    S.spin,
                    S.tilt,
                    P
                )
                if (P[2] < 0.05) return
                const x = cx + P[0] * R,
                    y = cy - P[1] * R,
                    al = show * clamp(P[2] * 3, 0, 1) * fade
                ctx.globalAlpha = al
                ctx.fillStyle = accent
                ctx.beginPath()
                ctx.arc(x, y, 3.4, 0, Math.PI * 2)
                ctx.fill()
                ctx.strokeStyle = accent
                ctx.lineWidth = 1
                ctx.beginPath()
                ctx.arc(x, y, 7, 0, Math.PI * 2)
                ctx.stroke()
                ctx.fillStyle = ink
                ctx.fillText("0" + (i + 1), x + 11, y)
            })
            ctx.globalAlpha = 1
            // orbit + ship (hidden while it passes behind the model)
            const ot = (now / 1000) * (reduced ? 0 : 0.5),
                orx = R * 1.42,
                ory = R * 0.36,
                rot = -0.32
            const oa = clamp((p - 0.2) / 0.3, 0, 1) * fade
            if (oa > 0) {
                ctx.save()
                ctx.translate(cx, cy)
                ctx.rotate(rot)
                ctx.strokeStyle = accent
                ctx.lineWidth = 1.2
                ctx.globalAlpha = oa * 0.85
                ctx.beginPath()
                ctx.ellipse(
                    0,
                    0,
                    orx,
                    ory,
                    0,
                    Math.PI * 0.02,
                    Math.PI * 0.98,
                    false
                )
                ctx.stroke() // front arc
                ctx.globalAlpha = oa * 0.22
                ctx.setLineDash([3, 5])
                ctx.beginPath()
                ctx.ellipse(0, 0, orx, ory, 0, Math.PI, Math.PI * 2, false)
                ctx.stroke()
                ctx.setLineDash([])
                const sa = ot % (Math.PI * 2),
                    sx = Math.cos(sa) * orx,
                    sy = Math.sin(sa) * ory
                const behind = Math.sin(sa) < 0 && Math.hypot(sx, sy) < R
                if (!behind) {
                    for (let k = 1; k <= 10; k++) {
                        const b = sa - k * 0.035
                        ctx.globalAlpha = oa * (0.5 - k * 0.045)
                        ctx.fillStyle = accent
                        ctx.beginPath()
                        ctx.arc(
                            Math.cos(b) * orx,
                            Math.sin(b) * ory,
                            2.4 - k * 0.15,
                            0,
                            Math.PI * 2
                        )
                        ctx.fill()
                    }
                    ctx.globalAlpha = oa
                    ctx.fillStyle = accent
                    ctx.beginPath()
                    ctx.arc(sx, sy, 4, 0, Math.PI * 2)
                    ctx.fill()
                    ctx.fillStyle = paper
                    ctx.beginPath()
                    ctx.arc(sx, sy, 1.5, 0, Math.PI * 2)
                    ctx.fill()
                }
                ctx.restore()
                ctx.globalAlpha = 1
            }
            // dimension line under the model
            const da = clamp((p - 0.3) / 0.3, 0, 1) * fade
            if (da > 0 && diameter) {
                const y = cy + R + 34,
                    w = R * da
                ctx.strokeStyle = ink
                ctx.lineWidth = 1
                ctx.globalAlpha = 0.55 * da
                ctx.beginPath()
                ctx.moveTo(cx - w, y)
                ctx.lineTo(cx + w, y)
                ctx.moveTo(cx - R, y - 9)
                ctx.lineTo(cx - R, y + 9)
                ctx.moveTo(cx + R, y - 9)
                ctx.lineTo(cx + R, y + 9) // extension lines
                ctx.moveTo(cx - R - 4, y + 4)
                ctx.lineTo(cx - R + 4, y - 4)
                ctx.moveTo(cx + R - 4, y + 4)
                ctx.lineTo(cx + R + 4, y - 4) // ticks
                ctx.stroke()
                ctx.font =
                    "500 11px 'General Sans', Inter, system-ui, sans-serif"
                ctx.textAlign = "center"
                const tw = ctx.measureText(diameter).width + 14
                ctx.globalAlpha = da
                ctx.fillStyle = paper
                ctx.fillRect(cx - tw / 2, y - 8, tw, 16)
                ctx.fillStyle = ink
                ctx.fillText(diameter, cx, y + 0.5)
                ctx.globalAlpha = 1
            }
        }
        raf = requestAnimationFrame(frame)
        return () => {
            dead = true
            cancelAnimationFrame(raf)
            ro.disconnect()
            root.removeEventListener("pointerdown", down)
            window.removeEventListener("pointermove", move)
            window.removeEventListener("pointerup", up)
            window.removeEventListener("pointercancel", up)
        }
    }, [ink, accent, paper, diameter])

    if (phase === "gone") return null

    const ready = phase === "ready",
        leaving = phase === "leaving"
    const small = {
        font: "500 12px/1.35 'General Sans', Inter, system-ui, sans-serif",
        letterSpacing: "0.01em",
        color: ink,
    }
    const muted = { ...small, opacity: 0.56 }
    const ui = {
        transition:
            "opacity .45s cubic-bezier(.22,1,.36,1), transform .6s cubic-bezier(.22,1,.36,1)",
        opacity: leaving ? 0 : 1,
    }
    const grid = `linear-gradient(${mix(ink, 5)} 1px, transparent 1px), linear-gradient(90deg, ${mix(ink, 5)} 1px, transparent 1px), linear-gradient(${mix(ink, 3)} 1px, transparent 1px), linear-gradient(90deg, ${mix(ink, 3)} 1px, transparent 1px)`
    const corner = (pos) => (
        <div
            aria-hidden="true"
            style={{
                position: "absolute",
                width: 14,
                height: 14,
                ...pos,
                borderColor: ink,
                opacity: 0.4,
            }}
        />
    )
    return (
        <div
            ref={rootRef}
            data-planet-loader=""
            role="dialog"
            aria-modal="true"
            aria-label={title ? `${title} — loading` : "Loading"}
            style={{
                position: "fixed",
                inset: 0,
                zIndex: 2147483000,
                background: paper,
                backgroundImage: grid,
                backgroundSize:
                    "160px 160px, 160px 160px, 32px 32px, 32px 32px",
                backgroundPosition: "center center",
                touchAction: "none",
                userSelect: "none",
                WebkitUserSelect: "none",
                cursor: S.drag ? "grabbing" : ready ? "pointer" : "grab",
                pointerEvents: leaving ? "none" : "auto",
            }}
        >
            <canvas
                ref={cvRef}
                aria-hidden="true"
                style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                }}
            />
            {corner({
                left: 16,
                top: 16,
                borderLeft: "1px solid",
                borderTop: "1px solid",
            })}
            {corner({
                right: 16,
                top: 16,
                borderRight: "1px solid",
                borderTop: "1px solid",
            })}
            {corner({
                left: 16,
                bottom: 16,
                borderLeft: "1px solid",
                borderBottom: "1px solid",
            })}
            {corner({
                right: 16,
                bottom: 16,
                borderRight: "1px solid",
                borderBottom: "1px solid",
            })}
            <div
                className="pl-title"
                style={{ position: "absolute", left: 32, top: 30, ...ui }}
            >
                <div
                    style={{
                        font: "400 30px/1 'Instrument Serif', 'Times New Roman', serif",
                        color: ink,
                        letterSpacing: "-0.01em",
                    }}
                >
                    {title}
                </div>
                {subtitle ? (
                    <div style={{ ...muted, marginTop: 8 }}>{subtitle}</div>
                ) : null}
            </div>
            <div
                className="pl-hide-sm"
                style={{
                    position: "absolute",
                    right: 32,
                    top: 32,
                    textAlign: "right",
                    ...ui,
                }}
            >
                <div style={small}>{sheet}</div>
                {scale ? (
                    <div style={{ ...muted, marginTop: 6 }}>{scale}</div>
                ) : null}
                {coords ? (
                    <div style={{ ...muted, marginTop: 2 }}>{coords}</div>
                ) : null}
            </div>
            <div
                className="pl-count"
                style={{ position: "absolute", left: 32, bottom: 26, ...ui }}
                aria-live="polite"
            >
                <div style={muted}>{ready ? readyLabel : loadingLabel}</div>
                <div
                    style={{
                        font: "400 56px/1 'Instrument Serif', 'Times New Roman', serif",
                        color: ink,
                        fontVariantNumeric: "tabular-nums",
                        marginTop: 4,
                        minWidth: "2.2em",
                    }}
                >
                    <span ref={pctRef}>0</span>
                    <span
                        style={{ fontSize: 26, marginLeft: 2, color: accent }}
                    >
                        %
                    </span>
                </div>
            </div>
            <div
                ref={ctaRef}
                className="pl-cta"
                style={{
                    position: "absolute",
                    left: "50%",
                    top: "calc(50% + 160px)",
                    transform: `translateX(-50%) translateY(${ready ? 0 : 10}px)`,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 12,
                    ...ui,
                    opacity: leaving ? 0 : 1,
                }}
            >
                {ready && !S.quick ? (
                    <>
                        <button
                            ref={btnRef}
                            type="button"
                            onClick={enter}
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 10,
                                padding: "13px 18px 13px 20px",
                                borderRadius: 999,
                                border: "none",
                                background: ink,
                                color: paper,
                                font: "500 15px/1 'General Sans', Inter, system-ui, sans-serif",
                                cursor: "pointer",
                                boxShadow: "0 10px 30px rgba(20,22,25,.18)",
                                animation:
                                    "plIn .7s cubic-bezier(.22,1,.36,1) both",
                            }}
                        >
                            {enterLabel}
                            <span
                                style={{
                                    display: "grid",
                                    placeItems: "center",
                                    width: 24,
                                    height: 24,
                                    borderRadius: 999,
                                    background: accent,
                                    color: "#fff",
                                }}
                            >
                                {ARROW}
                            </span>
                        </button>
                        {showSound ? (
                            <button
                                type="button"
                                aria-pressed={sound}
                                onClick={() => setSound(!sound)}
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 8,
                                    padding: "6px 10px",
                                    borderRadius: 999,
                                    border: `1px solid ${mix(ink, 16)}`,
                                    background: "transparent",
                                    color: ink,
                                    font: "500 12px/1 'General Sans', Inter, system-ui, sans-serif",
                                    cursor: "pointer",
                                    animation:
                                        "plIn .7s .08s cubic-bezier(.22,1,.36,1) both",
                                }}
                            >
                                <span
                                    aria-hidden="true"
                                    style={{
                                        width: 26,
                                        height: 14,
                                        borderRadius: 99,
                                        background: sound
                                            ? accent
                                            : mix(ink, 16),
                                        position: "relative",
                                        transition: "background .25s",
                                    }}
                                >
                                    <span
                                        style={{
                                            position: "absolute",
                                            top: 2,
                                            left: sound ? 14 : 2,
                                            width: 10,
                                            height: 10,
                                            borderRadius: 99,
                                            background: "#fff",
                                            transition:
                                                "left .25s cubic-bezier(.22,1,.36,1)",
                                        }}
                                    />
                                </span>
                                {soundLabel}
                            </button>
                        ) : null}
                    </>
                ) : (
                    <div
                        style={{
                            ...muted,
                            animation:
                                "plIn .7s .4s cubic-bezier(.22,1,.36,1) both",
                        }}
                    >
                        {hint}
                    </div>
                )}
            </div>
            <style>{`@keyframes plIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media (max-width:640px){[data-planet-loader] .pl-hide-sm{display:none}[data-planet-loader] .pl-title{left:20px!important;top:22px!important}[data-planet-loader] .pl-count{left:20px!important;bottom:18px!important}}
[data-planet-loader] button:focus-visible{outline:2px solid ${accent};outline-offset:3px}`}</style>
        </div>
    )
}

const PLANET_LOADER_DEFAULTS = {
    title: "Ren Okada",
    subtitle: "Architect · Lisbon",
    sheet: "Sheet 01 — A tiny planet",
    scale: "Scale 1 : 200 000",
    coords: "38.7223° N   9.1393° W",
    diameter: "Ø 60 m",
    loadingLabel: "Drafting the model",
    readyLabel: "Model ready",
    hint: "Drag to turn the model",
    enterLabel: "Enter the planet",
    soundLabel: "With sound",
    showSound: true,
    ink: "#141619",
    accent: "#17806D",
    paper: "#EEEBE4",
}
