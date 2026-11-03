// @ts-nocheck
"use client"

/* Landfall — Tiny Planet: an interactive 3D world (three.js) for a Framer portfolio.
   Fly the little ship with W A S D, or click a building to land on its pad.
   Events: window "planet" {type,key}; commands: window "planet:command" {type:"visit",key} | {type:"close"} */
import { useEffect, useRef, useState } from "react"
import { KIT } from "./PlanetKit.tsx"

const ADDONS = [
    "postprocessing/EffectComposer",
    "postprocessing/RenderPass",
    "postprocessing/UnrealBloomPass",
    "postprocessing/ShaderPass",
    "postprocessing/OutputPass",
    "geometries/RoundedBoxGeometry",
    "utils/BufferGeometryUtils",
]
let THREE = null
let DEPS = null
let THREE_P = null
let KIT_P = null
// low-poly vegetation (Kenney Nature Kit, CC0), gzipped + base64 in PlanetKit.tsx
const loadKit = () =>
    (KIT_P =
        KIT_P ||
        (typeof DecompressionStream === "undefined" || !KIT
            ? Promise.resolve(null)
            : new Response(
                  new Blob([Uint8Array.from(atob(KIT), (c) => c.charCodeAt(0))])
                      .stream()
                      .pipeThrough(new DecompressionStream("gzip"))
              )
                  .arrayBuffer()
                  .catch(() => null)))
// Three.js and add-ons are bundled locally from the same installed package.
// loading progress for the page's loader (window "planet" {type:"progress", p})
const progress = (p) => {
    if (typeof window === "undefined") return
    const g = ((window as any).__planet = (window as any).__planet || {})
    g.progress = Math.max(g.progress || 0, p)
    window.dispatchEvent(
        new CustomEvent("planet", {
            detail: { type: "progress", key: null, p },
        })
    )
}
let modsDone = 0
const tick = (m) => {
    modsDone++
    progress(0.1 + (modsDone / (ADDONS.length + 1)) * 0.5)
    return m
}
const loadThree = () =>
    (THREE_P =
        THREE_P ||
        Promise.all([
            import("three").then(tick),
            import("three/examples/jsm/postprocessing/EffectComposer.js").then(tick).catch(() => ({})),
            import("three/examples/jsm/postprocessing/RenderPass.js").then(tick).catch(() => ({})),
            import("three/examples/jsm/postprocessing/UnrealBloomPass.js").then(tick).catch(() => ({})),
            import("three/examples/jsm/postprocessing/ShaderPass.js").then(tick).catch(() => ({})),
            import("three/examples/jsm/postprocessing/OutputPass.js").then(tick).catch(() => ({})),
            import("three/examples/jsm/geometries/RoundedBoxGeometry.js").then(tick).catch(() => ({})),
            import("three/examples/jsm/utils/BufferGeometryUtils.js").then(tick).catch(() => ({})),
        ]).then(([t, ec, rp, ub, sh, op, rb, bu]) => {
            THREE = t
            DEPS = {
                EffectComposer: ec.EffectComposer,
                RenderPass: rp.RenderPass,
                UnrealBloomPass: ub.UnrealBloomPass,
                ShaderPass: sh.ShaderPass,
                OutputPass: op.OutputPass,
                RoundedBoxGeometry: rb.RoundedBoxGeometry,
                mergeGeometries: bu.mergeGeometries,
            }
        }))
// start fetching three.js as soon as this module is evaluated (during hydration), not after mount
if (typeof window !== "undefined") {
    try {
        loadThree()
    } catch (e) {}
}

function boot() {
    const DEPS_DEFAULT = null

    /* Tiny Planet — a small world you fly a little ship around.
   createTinyPlanet(container, options, deps) -> { destroy, command, info }
   Events:   window "planet" {type: loaded|start|visit|arrive|leave|time|sound|quality, key}
   Commands: window "planet:command" {type:"visit",key} | {type:"close"} | {type:"night",on} | {type:"sound",on} | {type:"enter",sound}
   Gate: with options.gate (or "auto" + a [data-planet-loader] element on the page) the built-in loader is skipped;
   the world warms up behind the page's loader, emits "progress" {p} and "ready", then waits for "enter". */

    const EVT = "planet"
    const DEFAULTS = {
        places: [
            {
                key: "about",
                title: "House",
                label: "Studio",
                kind: "studio",
                lat: 0.36,
                lon: -0.5,
            },
            {
                key: "work",
                title: "Pavilion",
                label: "Projects",
                kind: "pavilion",
                lat: 0.05,
                lon: 0.75,
            },
            {
                key: "journal",
                title: "Archive",
                label: "Journal",
                kind: "archive",
                lat: -0.42,
                lon: 1.95,
            },
            {
                key: "contact",
                title: "Observatory",
                label: "Contact",
                kind: "observatory",
                lat: 0.55,
                lon: 2.95,
            },
        ],
        images: [],
        accent: "#17806D",
        ink: "#141619",
        plate: "rgba(255,255,255,0.86)",
        timeOfDay: "auto",
        controls: true,
        labels: true,
        sound: true,
        interactive: true,
        hint: true,
        quality: "auto",
        font: "500 14px 'Inter', system-ui, sans-serif",
        loaderTitle: "",
        loaderSubtitle: "",
        loaderMark: true,
    }
    const R = 30 // planet radius
    const HOVER = 2.3 // ship height above ground

    const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
    const lerp = (a, b, t) => a + (b - a) * t
    const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt))
    const easeIO = (t) =>
        t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
    // critically damped spring (Game Programming Gems 4 SmoothDamp): eases in and out, never jumps when the target switches
    function sdK(st, dt) {
        const w = 2 / Math.max(st, 1e-3),
            x = w * dt
        return [w, 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x)]
    }
    function sdNum(s, key, target, st, dt) {
        const [w, e] = sdK(st, dt),
            ch = s[key] - target,
            vk = key + "V",
            tmp = ((s[vk] || 0) + w * ch) * dt
        s[vk] = ((s[vk] || 0) - w * tmp) * e
        s[key] = target + (ch + tmp) * e
    }
    const smooth = (a, b, x) => {
        const t = clamp((x - a) / (b - a), 0, 1)
        return t * t * (3 - 2 * t)
    }
    function rng(seed) {
        let s = seed >>> 0
        return () => {
            s = (s + 0x6d2b79f5) >>> 0
            let t = s
            t = Math.imul(t ^ (t >>> 15), t | 1)
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296
        }
    }
    function makeNoise(seed) {
        const r = rng(seed),
            P = new Uint8Array(512),
            V = new Float32Array(256)
        for (let i = 0; i < 256; i++) {
            P[i] = i
            V[i] = r() * 2 - 1
        }
        for (let i = 255; i > 0; i--) {
            const j = Math.floor(r() * (i + 1))
            const t = P[i]
            P[i] = P[j]
            P[j] = t
        }
        for (let i = 0; i < 256; i++) P[i + 256] = P[i]
        const h = (x, y, z) => V[P[P[P[x & 255] + (y & 255)] + (z & 255)]]
        const s = (t) => t * t * (3 - 2 * t)
        const n = (x, y, z) => {
            const xi = Math.floor(x),
                yi = Math.floor(y),
                zi = Math.floor(z),
                xf = x - xi,
                yf = y - yi,
                zf = z - zi,
                u = s(xf),
                v = s(yf),
                w = s(zf)
            const a = lerp(
                lerp(h(xi, yi, zi), h(xi + 1, yi, zi), u),
                lerp(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u),
                v
            )
            const b = lerp(
                lerp(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u),
                lerp(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u),
                v
            )
            return lerp(a, b, w)
        }
        return (x, y, z, oct = 4) => {
            let a = 0.5,
                f = 1,
                sum = 0
            for (let i = 0; i < oct; i++) {
                sum += a * n(x * f, y * f, z * f)
                f *= 2.03
                a *= 0.5
            }
            return sum
        }
    }
    const C = (h) => new THREE.Color(h)
    const PAL = {
        day: {
            top: C("#9fb4e3"),
            mid: C("#f4dccd"),
            bottom: C("#fbf1e8"),
            halo: C("#ffe2cf"),
            sun: C("#fff0db"),
            sunI: 3.1,
            hemiSky: C("#fff5ec"),
            hemiGround: C("#b7aacb"),
            hemiI: 1.05,
            stars: 0.12,
            bloom: 0.22,
        },
        night: {
            top: C("#050916"),
            mid: C("#111a38"),
            bottom: C("#1e2950"),
            halo: C("#4d68d6"),
            sun: C("#b4c3ff"),
            sunI: 0.85,
            hemiSky: C("#5b6dc2"),
            hemiGround: C("#161b38"),
            hemiI: 0.62,
            stars: 1,
            bloom: 0.42,
        },
    }

    function createTinyPlanet(container, opts = {}, deps = DEPS_DEFAULT) {
        const D = deps || {}
        const o = Object.assign({}, DEFAULTS, opts)
        o.places = (
            opts.places && opts.places.length ? opts.places : DEFAULTS.places
        ).map((p, i) => ({
            ...DEFAULTS.places[i],
            ...Object.fromEntries(
                Object.entries(p).filter(([, v]) => v != null)
            ),
        }))
        const win = container.ownerDocument.defaultView || window
        const doc = container.ownerDocument
        const reduced =
            win.matchMedia &&
            win.matchMedia("(prefers-reduced-motion: reduce)").matches
        const coarse =
            win.matchMedia && win.matchMedia("(pointer: coarse)").matches
        const state = {
            night:
                o.timeOfDay === "night" ||
                (o.timeOfDay === "auto" &&
                    (() => {
                        const h = new Date().getHours()
                        return h >= 19 || h < 6
                    })())
                    ? 1
                    : 0,
            nightT: 0,
            docked: null,
            started: false,
            destroyed: false,
            mode: "overview",
        }
        state.nightT = state.night
        const emit = (type, key, extra) => {
            const g = (win.__planet = win.__planet || {})
            g.active = true
            if (type === "arrive") g.docked = key
            if (type === "leave") g.docked = null
            if (type === "start") g.started = true
            if (type === "progress")
                g.progress = Math.max(g.progress || 0, extra.p)
            win.dispatchEvent(
                new CustomEvent(EVT, {
                    detail: Object.assign(
                        { type, key: key || null },
                        extra || {}
                    ),
                })
            )
        }

        // ---------- renderer
        const root = doc.createElement("div")
        root.style.cssText =
            "position:absolute;inset:0;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;outline:none"
        root.tabIndex = 0
        root.setAttribute("role", "application")
        root.setAttribute(
            "aria-label",
            "Interactive model of a small planet. Use the menu to open a section, or steer the little ship with W A S D."
        )
        container.appendChild(root)
        const hiQ = o.quality === "high" || (o.quality === "auto" && !coarse)
        const renderer = new THREE.WebGLRenderer({
            antialias: !hiQ,
            powerPreference: "high-performance",
        })
        let dpr = Math.min(win.devicePixelRatio || 1, hiQ ? 1.5 : 1.35)
        renderer.setPixelRatio(dpr)
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1
        renderer.shadowMap.enabled = true
        renderer.shadowMap.type = THREE.PCFSoftShadowMap
        renderer.domElement.style.cssText =
            "position:absolute;inset:0;width:100%;height:100%;display:block"
        root.appendChild(renderer.domElement)
        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 3000)
        const uTime = { value: 0 }

        // ---------- sky: gradient dome, twinkling stars, a soft halo behind the planet
        const skyU = {
            uTop: { value: PAL.day.top.clone() },
            uMid: { value: PAL.day.mid.clone() },
            uBot: { value: PAL.day.bottom.clone() },
        }
        const sky = new THREE.Mesh(
            new THREE.SphereGeometry(1400, 32, 16),
            new THREE.ShaderMaterial({
                side: THREE.BackSide,
                depthWrite: false,
                fog: false,
                uniforms: skyU,
                vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
                fragmentShader: `uniform vec3 uTop,uMid,uBot; varying vec3 vD;
          float h(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
          void main(){ float y=vD.y; vec3 c = y>0. ? mix(uMid,uTop,smoothstep(0.,.8,y)) : mix(uMid,uBot,smoothstep(0.,-.7,y));
            c+=(h(floor(vD*180.))-.5)*.01; gl_FragColor=vec4(c,1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
            })
        )
        scene.add(sky)
        const starGeo = new THREE.BufferGeometry()
        {
            const sr = rng(5),
                pos = [],
                sz = []
            for (let i = 0; i < 2200; i++) {
                const u = sr() * 2 - 1,
                    a = sr() * Math.PI * 2,
                    s = Math.sqrt(1 - u * u)
                pos.push(Math.cos(a) * s * 900, u * 900, Math.sin(a) * s * 900)
                sz.push(0.6 + Math.pow(sr(), 6) * 3)
            }
            starGeo.setAttribute(
                "position",
                new THREE.Float32BufferAttribute(pos, 3)
            )
            starGeo.setAttribute(
                "size",
                new THREE.Float32BufferAttribute(sz, 1)
            )
        }
        const starMat = new THREE.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            fog: false,
            uniforms: { uO: { value: 0.1 }, uTime },
            vertexShader: `attribute float size; varying float vS; uniform float uTime; void main(){ vS=size; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=size*(1.6+0.4*sin(uTime*1.3+position.x)); gl_Position=projectionMatrix*mv; }`,
            fragmentShader: `uniform float uO; varying float vS; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.0,d)*uO; gl_FragColor=vec4(vec3(1.,.97,.92)*(1.+vS*.2),a); }`,
        })
        const stars = new THREE.Points(starGeo, starMat)
        scene.add(stars)
        const haloTex = (() => {
            const cv = doc.createElement("canvas")
            cv.width = cv.height = 256
            const x = cv.getContext("2d")
            const gr = x.createRadialGradient(128, 128, 60, 128, 128, 128)
            gr.addColorStop(0, "rgba(255,255,255,0.85)")
            gr.addColorStop(0.35, "rgba(255,255,255,0.35)")
            gr.addColorStop(1, "rgba(255,255,255,0)")
            x.fillStyle = gr
            x.fillRect(0, 0, 256, 256)
            const t = new THREE.CanvasTexture(cv)
            t.colorSpace = THREE.SRGBColorSpace
            return t
        })()
        const halo = new THREE.Sprite(
            new THREE.SpriteMaterial({
                map: haloTex,
                color: PAL.day.halo.clone(),
                transparent: true,
                depthWrite: false,
                opacity: 0.75,
            })
        )
        halo.scale.setScalar(R * 3.4)
        halo.renderOrder = -1
        scene.add(halo)

        // ---------- lights
        const hemi = new THREE.HemisphereLight(
            PAL.day.hemiSky.clone(),
            PAL.day.hemiGround.clone(),
            PAL.day.hemiI
        )
        scene.add(hemi)
        const sun = new THREE.DirectionalLight(
            PAL.day.sun.clone(),
            PAL.day.sunI
        )
        sun.castShadow = true
        sun.shadow.mapSize.set(hiQ ? 2048 : 1024, hiQ ? 2048 : 1024)
        sun.shadow.bias = -0.0004
        sun.shadow.normalBias = 0.03
        sun.shadow.radius = 3
        scene.add(sun)
        scene.add(sun.target)
        const rim = new THREE.DirectionalLight(C("#c9d8ff"), 0.5)
        scene.add(rim)
        rim.target = sun.target // cool back light for silhouettes

        // ---------- materials
        const M = (c, r = 0.8, extra = {}) =>
            new THREE.MeshStandardMaterial(
                Object.assign(
                    { color: C(c), roughness: r, metalness: 0 },
                    extra
                )
            )
        const mats = {
            white: M("#f5f2ec", 0.6),
            plaster: M("#ece4d6", 0.75),
            concrete: M("#cbc6bd", 0.85),
            timber: M("#b98a62", 0.7),
            timberDark: M("#7d573c", 0.75),
            roof: M("#3b4048", 0.6),
            terracotta: M("#c97a5b", 0.8),
            copper: M("#5fa392", 0.38, { metalness: 0.35 }),
            stone: M("#d6cec0", 0.9),
            path: M("#e6dccb", 0.95),
            metal: M("#4f5660", 0.4, { metalness: 0.55 }),
            hedge: M("#5f8a5a", 0.9),
            pool: new THREE.MeshStandardMaterial({
                color: C("#7cc9c6"),
                roughness: 0.1,
                metalness: 0.1,
                emissive: C("#2b6f73"),
                emissiveIntensity: 0.15,
            }),
            glass: new THREE.MeshStandardMaterial({
                color: C("#33424f"),
                emissive: C("#ffcf8f"),
                emissiveIntensity: 0.0,
                roughness: 0.12,
                metalness: 0.4,
            }),
            lamp: new THREE.MeshStandardMaterial({
                color: C("#fff2cf"),
                emissive: C("#ffbd6b"),
                emissiveIntensity: 0.2,
                roughness: 0.5,
            }),
            beacon: new THREE.MeshStandardMaterial({
                color: C(o.accent),
                emissive: C(o.accent),
                emissiveIntensity: 2,
                roughness: 0.4,
            }),
            accent: M(o.accent, 0.55),
            padLight: new THREE.MeshStandardMaterial({
                color: C("#e8fff7"),
                emissive: C(o.accent),
                emissiveIntensity: 0.6,
                roughness: 0.4,
            }),
            sail: M("#fbf8f2", 0.9, { side: THREE.DoubleSide }),
        }
        const RB = (w, h, d, r = 0.12, seg = 2) =>
            D.RoundedBoxGeometry
                ? new D.RoundedBoxGeometry(
                      w,
                      h,
                      d,
                      seg,
                      Math.max(
                          0.001,
                          Math.min(
                              r,
                              w / 2 - 0.001,
                              h / 2 - 0.001,
                              d / 2 - 0.001
                          )
                      )
                  )
                : new THREE.BoxGeometry(w, h, d)

        // ---------- planet terrain
        const noise = makeNoise(11),
            noise2 = makeNoise(29)
        const places = o.places.map((p) =>
            Object.assign({}, p, {
                dir: new THREE.Vector3(
                    Math.cos(p.lat) * Math.sin(p.lon),
                    Math.sin(p.lat),
                    Math.cos(p.lat) * Math.cos(p.lon)
                ).normalize(),
            })
        )
        const SEA = 0.0,
            AMP = 4.6,
            PLATEAU = 0.2
        const elev = (v) => {
            let e =
                noise(v.x * 1.45 + 3.1, v.y * 1.45 + 7.7, v.z * 1.45 + 1.3, 5) *
                    1.35 +
                0.12
            const rdg =
                1 - Math.abs(noise2(v.x * 2.2, v.y * 2.2, v.z * 2.2, 3) * 2) // ridges for a few mountains
            e += Math.max(0, e - 0.25) * rdg * rdg * 1.1
            for (const p of places) {
                const a = v.angleTo(p.dir)
                if (a < 0.5) {
                    const t = smooth(0.24, 0.5, a)
                    e = lerp(PLATEAU, Math.max(e, PLATEAU * 0.7), t)
                }
            }
            return e
        }
        const radiusAt = (v) => {
            const e = elev(v)
            return R + (e > SEA ? (e - SEA) * AMP + 0.3 : (e - SEA) * 2.4)
        }
        const groundAt = (v) => Math.max(radiusAt(v), R + 0.12)
        const planet = new THREE.Group()
        scene.add(planet)
        let landMesh = null
        {
            const g = new THREE.IcosahedronGeometry(R, hiQ ? 30 : 20)
            const pos = g.getAttribute("position"),
                v = new THREE.Vector3()
            for (let i = 0; i < pos.count; i++) {
                v.fromBufferAttribute(pos, i).normalize()
                v.multiplyScalar(radiusAt(v))
                pos.setXYZ(i, v.x, v.y, v.z)
            }
            g.computeVertexNormals()
            const col = new Float32Array(pos.count * 3),
                cr = rng(3)
            const pal = {
                seabed: C("#cfc29e"),
                foam: C("#f1f3ea"),
                sand: C("#ead9b4"),
                grassA: C("#a8c47e"),
                grassB: C("#8fb46e"),
                field1: C("#cdd28b"),
                field2: C("#b3c97a"),
                forest: C("#5e8d5e"),
                rock: C("#ab9f95"),
                rock2: C("#8f8580"),
                snow: C("#f7f4ef"),
            }
            const a = new THREE.Vector3(),
                b = new THREE.Vector3(),
                c = new THREE.Vector3(),
                m = new THREE.Vector3(),
                nrm = new THREE.Vector3(),
                tmp = new THREE.Color()
            for (let i = 0; i < pos.count; i += 3) {
                a.fromBufferAttribute(pos, i)
                b.fromBufferAttribute(pos, i + 1)
                c.fromBufferAttribute(pos, i + 2)
                m.copy(a).add(b).add(c).divideScalar(3)
                const h = m.length() - R
                m.normalize()
                nrm.crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize()
                const slope = 1 - Math.abs(nrm.dot(m))
                const patch = noise2(m.x * 6, m.y * 6, m.z * 6, 2)
                if (h < -0.15)
                    tmp.copy(pal.seabed).multiplyScalar(0.92 + h * 0.03)
                else if (h < 0.42)
                    tmp.copy(pal.foam).lerp(pal.sand, smooth(0.05, 0.42, h))
                else if (h < 0.75) tmp.copy(pal.sand)
                else if (h < 2.9) {
                    tmp.copy(pal.grassA).lerp(
                        pal.grassB,
                        smooth(-0.2, 0.3, patch)
                    )
                    const field = noise(m.x * 3.1 + 9, m.y * 3.1, m.z * 3.1, 2)
                    if (field > 0.18 && h < 2.2)
                        tmp.copy(
                            Math.sin((m.x * 0.8 + m.z * 0.6) * 140) > 0
                                ? pal.field1
                                : pal.field2
                        )
                } else if (h < 3.9)
                    tmp.copy(pal.forest).lerp(pal.grassB, cr() * 0.25)
                else if (h < 5.4) tmp.copy(pal.rock).lerp(pal.rock2, slope)
                else tmp.copy(pal.snow)
                tmp.multiplyScalar(0.96 + cr() * 0.05 - slope * 0.08)
                for (let k = 0; k < 3; k++) {
                    col[(i + k) * 3] = tmp.r
                    col[(i + k) * 3 + 1] = tmp.g
                    col[(i + k) * 3 + 2] = tmp.b
                }
            }
            g.setAttribute("color", new THREE.BufferAttribute(col, 3))
            landMesh = new THREE.Mesh(
                g,
                new THREE.MeshStandardMaterial({
                    vertexColors: true,
                    flatShading: true,
                    roughness: 0.92,
                })
            )
            landMesh.castShadow = true
            landMesh.receiveShadow = true
            planet.add(landMesh)
        }
        // water: gentle swell, two-tone ripples
        const seaU = {
            uDeep: { value: C("#2f8e96") },
            uShallow: { value: C("#6fc7c0") },
        }
        const seaMat = new THREE.MeshStandardMaterial({
            color: C("#5ab3b0"),
            roughness: 0.22,
            metalness: 0.05,
            transparent: true,
            opacity: 0.94,
        })
        seaMat.onBeforeCompile = (sh) => {
            sh.uniforms.uTime = uTime
            sh.uniforms.uDeep = seaU.uDeep
            sh.uniforms.uShallow = seaU.uShallow
            sh.vertexShader = sh.vertexShader
                .replace(
                    "#include <common>",
                    "#include <common>\nuniform float uTime; varying vec3 vWp;"
                )
                .replace(
                    "#include <begin_vertex>",
                    `#include <begin_vertex>
          vec3 dn=normalize(position); float sw=sin(dot(position,vec3(.9,.4,.2))*1.3+uTime*1.1)*.05+sin(dot(position,vec3(-.3,.8,.5))*1.9-uTime*.8)*.035; transformed+=dn*sw; vWp=position;`
                )
            sh.fragmentShader = sh.fragmentShader
                .replace(
                    "#include <common>",
                    "#include <common>\nuniform float uTime; uniform vec3 uDeep,uShallow; varying vec3 vWp;"
                )
                .replace(
                    "#include <color_fragment>",
                    `#include <color_fragment>
          float r1=sin(vWp.x*2.1+uTime*1.3)*sin(vWp.z*1.7-uTime*.9)*sin(vWp.y*1.9+uTime*.7);
          diffuseColor.rgb=mix(uDeep,uShallow,.55+.25*r1);`
                )
        }
        const sea = new THREE.Mesh(
            new THREE.IcosahedronGeometry(R + 0.12, hiQ ? 14 : 10),
            seaMat
        )
        sea.receiveShadow = true
        planet.add(sea)

        // ---------- small helpers
        const up = new THREE.Vector3(0, 1, 0)
        const mesh = (geo, mat, x = 0, y = 0, z = 0, cast = true) => {
            const m = new THREE.Mesh(geo, mat)
            m.position.set(x, y, z)
            m.castShadow = cast
            m.receiveShadow = true
            return m
        }
        const box = (w, h, d, mat, x, y, z, r = 0.08) =>
            mesh(RB(w, h, d, r), mat, x, y, z)
        const cyl = (rt, rb, h, mat, x, y, z, seg = 16) =>
            mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z)
        const anchor = (dir, lift = 0, spin = 0, parent = planet) => {
            const g = new THREE.Group()
            g.position.copy(dir).multiplyScalar(groundAt(dir) + lift - 0.04)
            g.quaternion.setFromUnitVectors(up, dir)
            g.rotateY(spin)
            parent.add(g)
            return g
        }
        const glowTex = (() => {
            const cv = doc.createElement("canvas")
            cv.width = cv.height = 64
            const x = cv.getContext("2d")
            const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32)
            gr.addColorStop(0, "rgba(255,255,255,1)")
            gr.addColorStop(0.3, "rgba(255,255,255,.45)")
            gr.addColorStop(1, "rgba(255,255,255,0)")
            x.fillStyle = gr
            x.fillRect(0, 0, 64, 64)
            return new THREE.CanvasTexture(cv)
        })()
        const glows = []
        const glow = (parent, x, y, z, s, color, always = false) => {
            const sp = new THREE.Sprite(
                new THREE.SpriteMaterial({
                    map: glowTex,
                    color: C(color),
                    transparent: true,
                    depthWrite: false,
                    blending: THREE.AdditiveBlending,
                    opacity: 0,
                })
            )
            sp.position.set(x, y, z)
            sp.scale.setScalar(s)
            sp.userData.always = always
            parent.add(sp)
            glows.push(sp)
            return sp
        }

        // instanced vegetation with a gentle wind sway
        const vcMat = new THREE.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.85,
            flatShading: true,
        })
        vcMat.onBeforeCompile = (sh) => {
            sh.uniforms.uTime = uTime
            sh.vertexShader = sh.vertexShader
                .replace(
                    "#include <common>",
                    "#include <common>\nuniform float uTime;"
                )
                .replace(
                    "#include <begin_vertex>",
                    `#include <begin_vertex>
        #ifdef USE_INSTANCING
          float ph = instanceMatrix[3].x*.7 + instanceMatrix[3].z*.4;
          transformed.x += sin(uTime*1.4 + ph) * .06 * max(position.y - .6, 0.);
          transformed.z += cos(uTime*1.1 + ph) * .04 * max(position.y - .6, 0.);
        #endif`
                )
        }
        function coloured(geo, color) {
            const g = geo.index ? geo.toNonIndexed() : geo
            const c = new Float32Array(g.getAttribute("position").count * 3)
            const col = C(color)
            for (let i = 0; i < c.length; i += 3) {
                c[i] = col.r
                c[i + 1] = col.g
                c[i + 2] = col.b
            }
            g.setAttribute("color", new THREE.BufferAttribute(c, 3))
            g.deleteAttribute("uv")
            return g
        }
        const tg = (geo, x, y, z, sx = 1, sy = 1, sz = 1) => {
            geo.scale(sx, sy, sz)
            geo.translate(x, y, z)
            return geo
        }
        const merge = (list) =>
            D.mergeGeometries ? D.mergeGeometries(list) : list[0]
        const treeGeos = [
            merge([
                coloured(
                    tg(
                        new THREE.CylinderGeometry(0.12, 0.16, 0.9, 6),
                        0,
                        0.45,
                        0
                    ),
                    "#7a5643"
                ),
                coloured(
                    tg(new THREE.ConeGeometry(0.8, 1.5, 7), 0, 1.45, 0),
                    "#45775a"
                ),
                coloured(
                    tg(new THREE.ConeGeometry(0.6, 1.2, 7), 0, 2.15, 0),
                    "#4f8662"
                ),
            ]),
            merge([
                coloured(
                    tg(
                        new THREE.CylinderGeometry(0.1, 0.14, 1.0, 6),
                        0,
                        0.5,
                        0
                    ),
                    "#7a5643"
                ),
                coloured(
                    tg(
                        new THREE.IcosahedronGeometry(0.9, 1),
                        0,
                        1.6,
                        0,
                        1,
                        0.85,
                        1
                    ),
                    "#88ad5f"
                ),
                coloured(
                    tg(new THREE.IcosahedronGeometry(0.55, 1), 0.45, 2.05, 0.1),
                    "#9cbd6b"
                ),
            ]),
            merge([
                coloured(
                    tg(
                        new THREE.CylinderGeometry(0.08, 0.1, 0.5, 6),
                        0,
                        0.25,
                        0
                    ),
                    "#6c4a38"
                ),
                coloured(
                    tg(
                        new THREE.IcosahedronGeometry(0.42, 1),
                        0,
                        1.5,
                        0,
                        1,
                        3.2,
                        1
                    ),
                    "#3f6b4d"
                ),
            ]),
        ]

        // ---------- architecture kits (local frame: +Y up, +Z = front facade, landing pad in front)
        const kits = {
            studio(g) {
                // white house with a timber volume cantilevered over the garden, and a pool
                g.add(box(10, 0.25, 8.5, mats.stone, 0, 0.12, 0, 0.1))
                g.add(box(5.2, 2.3, 3.8, mats.white, -0.8, 1.4, -0.6, 0.06))
                g.add(box(3.6, 1.6, 0.06, mats.glass, -0.8, 1.35, 1.3, 0.01))
                for (let i = 0; i < 4; i++)
                    g.add(
                        box(
                            0.07,
                            1.65,
                            0.1,
                            mats.white,
                            -2.6 + i * 1.2,
                            1.35,
                            1.32,
                            0.02
                        )
                    )
                g.add(box(5.8, 1.8, 2.9, mats.timber, 1.1, 3.5, -0.9, 0.06))
                for (let i = 0; i < 18; i++)
                    g.add(
                        box(
                            0.08,
                            1.7,
                            0.08,
                            mats.timberDark,
                            -1.7 + i * 0.32,
                            3.5,
                            0.58,
                            0.02
                        )
                    )
                g.add(box(4.6, 1.0, 0.06, mats.glass, 1.6, 3.55, 0.6, 0.01))
                g.add(box(6.1, 0.18, 3.2, mats.roof, 1.1, 4.5, -0.9, 0.05))
                g.add(cyl(0.08, 0.08, 2.3, mats.white, 3.6, 1.4, 0.3, 8))
                g.add(box(2.6, 0.12, 1.4, mats.stone, 2.7, 0.3, 2.2, 0.04))
                g.add(box(2.3, 0.06, 1.15, mats.pool, 2.7, 0.36, 2.2, 0.02))
                for (const [x, z] of [
                    [-4.4, -3.4],
                    [4.4, -3.6],
                    [-4.3, 2.7],
                ])
                    g.add(box(0.9, 0.7, 2.8, mats.hedge, x, 0.6, z, 0.25))
                glow(g, -0.8, 1.4, 1.8, 5, "#ffd39a")
                glow(g, 1.6, 3.55, 1.1, 5, "#ffd39a")
                return { h: 4.6, pad: [-3.2, 7.0] }
            },
            pavilion(g) {
                // long thin roof plane on slender columns, glass back wall, three framed works
                g.add(box(11, 0.4, 7.4, mats.stone, 0, 0.2, 0, 0.1))
                for (let x = -4.8; x <= 4.81; x += 1.6)
                    for (const z of [-3.2, 3.2])
                        g.add(cyl(0.07, 0.07, 3.3, mats.white, x, 2.05, z, 10))
                g.add(box(11.6, 0.22, 8.2, mats.white, 0, 3.8, 0, 0.05))
                g.add(box(11.7, 0.05, 8.3, mats.copper, 0, 3.94, 0, 0.02))
                g.add(box(10, 3.1, 0.05, mats.glass, 0, 2.0, -3.15, 0.01))
                const frames = []
                for (let i = 0; i < 3; i++) {
                    const f = new THREE.Group()
                    f.position.set(-3 + i * 3, 0.4, -2.6)
                    g.add(f)
                    f.add(
                        box(2.2, 2.6, 0.12, mats.timberDark, 0, 1.55, 0, 0.02)
                    )
                    const art = new THREE.Mesh(
                        new THREE.PlaneGeometry(1.95, 2.35),
                        new THREE.MeshStandardMaterial({
                            color: C(["#d9c9b6", "#a7b7c8", "#c9a9a0"][i]),
                            roughness: 0.75,
                        })
                    )
                    art.position.set(0, 1.55, 0.07)
                    f.add(art)
                    frames.push(art)
                }
                g.userData.frames = frames
                g.add(box(3.4, 0.45, 1, mats.concrete, 0, 0.62, 0.6, 0.1))
                g.add(box(8.4, 0.3, 2.6, mats.stone, 0, 0.25, 4.9, 0.08))
                g.add(box(8, 0.08, 2.2, mats.pool, 0, 0.42, 4.9, 0.02))
                glow(g, 0, 3, 0, 9, "#ffe1b5")
                return { h: 4, pad: [-6.6, 6.6] }
            },
            archive(g) {
                // stepped terracotta archive with vertical fins and a roof garden
                g.add(box(9, 0.25, 9, mats.stone, 0, 0.12, 0, 0.1))
                const tiers = [
                    [6, 2],
                    [4.6, 1.9],
                    [3.2, 1.8],
                ]
                let y = 0.25
                tiers.forEach(([w, h], k) => {
                    g.add(
                        box(
                            w,
                            h,
                            w,
                            k === 1 ? mats.terracotta : mats.plaster,
                            0,
                            y + h / 2,
                            0,
                            0.06
                        )
                    )
                    const n = Math.round(w / 0.45)
                    for (let i = 0; i < n; i++) {
                        const x = -w / 2 + 0.22 + i * ((w - 0.44) / (n - 1))
                        g.add(
                            box(
                                0.07,
                                h * 0.8,
                                0.22,
                                k === 1 ? mats.plaster : mats.terracotta,
                                x,
                                y + h / 2,
                                w / 2 + 0.06,
                                0.02
                            )
                        )
                    }
                    g.add(
                        box(
                            w * 0.92,
                            h * 0.5,
                            0.04,
                            mats.glass,
                            0,
                            y + h * 0.52,
                            w / 2 + 0.01,
                            0.01
                        )
                    )
                    y += h
                })
                g.add(box(3.4, 0.12, 3.4, mats.roof, 0, y + 0.06, 0, 0.04))
                for (const [x, z] of [
                    [-1, -1],
                    [1, 0.8],
                    [0.9, -1.1],
                ])
                    g.add(box(0.6, 0.6, 0.6, mats.hedge, x, y + 0.42, z, 0.25))
                glow(g, 0, 2.2, 3.2, 7, "#ffd395")
                return { h: y + 1, pad: [-5.6, 6.4] }
            },
            observatory(g) {
                // drum with a slowly turning copper dome, telescope slit, radio dish and beacon
                g.add(cyl(4.4, 4.6, 0.35, mats.stone, 0, 0.17, 0, 32))
                g.add(cyl(2.7, 2.7, 2.6, mats.plaster, 0, 1.6, 0, 32))
                g.add(cyl(2.72, 2.72, 0.4, mats.glass, 0, 2.1, 0, 32))
                const dome = new THREE.Group()
                dome.position.y = 2.9
                g.add(dome)
                g.userData.dome = dome
                dome.add(
                    mesh(
                        new THREE.SphereGeometry(
                            2.8,
                            32,
                            16,
                            0,
                            Math.PI * 2,
                            0,
                            Math.PI / 2
                        ),
                        mats.copper
                    )
                )
                const slit = mesh(RB(0.7, 2.6, 3, 0.1), mats.roof, 0, 1.2, 1.1)
                slit.rotation.x = -0.6
                dome.add(slit)
                const scope = mesh(
                    new THREE.CylinderGeometry(0.28, 0.34, 2.8, 16),
                    mats.metal,
                    0,
                    1.6,
                    1.3
                )
                scope.rotation.x = 0.9
                dome.add(scope)
                g.add(box(2.4, 1.5, 1.8, mats.white, 3.9, 0.95, -1.4, 0.06))
                g.add(box(2.6, 0.12, 2, mats.roof, 3.9, 1.76, -1.4, 0.04))
                const dish = new THREE.Group()
                dish.position.set(-3.6, 0.3, -2.2)
                g.add(dish)
                dish.add(cyl(0.08, 0.1, 1.6, mats.metal, 0, 0.8, 0, 8))
                const dm = new THREE.MeshStandardMaterial({
                    color: C("#f5f2ec"),
                    roughness: 0.6,
                    side: THREE.DoubleSide,
                })
                const d = mesh(
                    new THREE.SphereGeometry(
                        0.9,
                        20,
                        8,
                        0,
                        Math.PI * 2,
                        0,
                        0.9
                    ),
                    dm,
                    0,
                    1.7,
                    0
                )
                d.rotation.x = -0.7
                dish.add(d)
                g.add(cyl(0.05, 0.05, 0.9, mats.metal, 0, 5.4, 0, 6))
                const lamp = mesh(
                    new THREE.SphereGeometry(0.28, 16, 8),
                    mats.beacon,
                    0,
                    5.85,
                    0,
                    false
                )
                g.add(lamp)
                g.userData.lamp = lamp
                g.userData.lampGlow = glow(g, 0, 5.85, 0, 5, o.accent, true)
                return { h: 6, pad: [-5.2, 6.4] }
            },
        }
        const placeGroups = []
        places.forEach((p, i) => {
            const g = anchor(p.dir, 0, i * 1.1 + 0.35)
            const k = kits[p.kind](g)
            p.height = k.h
            g.userData.place = p
            p.group = g
            placeGroups.push(g)
            const pad = new THREE.Group()
            pad.position.set(k.pad[0], 0, k.pad[1])
            g.add(pad)
            pad.add(cyl(1.9, 2.0, 0.22, mats.concrete, 0, 0.11, 0, 32))
            const ring = mesh(
                new THREE.TorusGeometry(1.45, 0.07, 6, 40),
                mats.accent,
                0,
                0.24,
                0,
                false
            )
            ring.rotation.x = Math.PI / 2
            pad.add(ring)
            for (let j = 0; j < 6; j++) {
                const a = (j / 6) * Math.PI * 2
                pad.add(
                    mesh(
                        new THREE.SphereGeometry(0.09, 8, 6),
                        mats.padLight,
                        Math.cos(a) * 1.75,
                        0.26,
                        Math.sin(a) * 1.75,
                        false
                    )
                )
            }
            glow(pad, 0, 0.4, 0, 3.4, o.accent)
            g.updateMatrixWorld(true)
            p.padWorld = pad.getWorldPosition(new THREE.Vector3())
            p.padDir = p.padWorld.clone().normalize()
            p.padFwd = new THREE.Vector3(1, 0, 0)
                .applyQuaternion(g.quaternion)
                .normalize() // land parallel to the facade, nose to the building's side
            p.top = p.dir
                .clone()
                .multiplyScalar(groundAt(p.dir) + p.height + 1.8)
        })

        // ---------- roads between the buildings (ribbons that follow the ground; over water they become causeways)
        const roadMat = new THREE.MeshStandardMaterial({
            color: C("#e7dcc8"),
            roughness: 0.95,
            polygonOffset: true,
            polygonOffsetFactor: -2,
        })
        ;[
            [0, 1],
            [1, 2],
            [2, 3],
            [3, 0],
        ].forEach(([ia, ib]) => {
            const A = places[ia].padDir,
                B = places[ib].padDir,
                n = 160,
                pos = [],
                idx = [],
                omega = A.angleTo(B),
                s = Math.sin(omega)
            const at = (t) =>
                A.clone()
                    .multiplyScalar(Math.sin((1 - t) * omega) / s)
                    .add(B.clone().multiplyScalar(Math.sin(t * omega) / s))
                    .normalize()
            for (let i = 0; i <= n; i++) {
                const t = i / n,
                    p = at(t),
                    tan = at(Math.min(1, t + 0.002))
                        .sub(at(Math.max(0, t - 0.002)))
                        .normalize(),
                    side = new THREE.Vector3().crossVectors(p, tan).normalize()
                p.addScaledVector(
                    side,
                    Math.sin(t * Math.PI * 3 + ia) *
                        0.035 *
                        Math.sin(t * Math.PI)
                ).normalize()
                const c = p
                    .clone()
                    .multiplyScalar(Math.max(radiusAt(p), R + 0.35) + 0.07)
                pos.push(
                    ...c.clone().addScaledVector(side, 0.45).toArray(),
                    ...c.clone().addScaledVector(side, -0.45).toArray()
                )
                if (i < n) {
                    const k = i * 2
                    idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2)
                }
            }
            const geo = new THREE.BufferGeometry()
            geo.setAttribute(
                "position",
                new THREE.Float32BufferAttribute(pos, 3)
            )
            geo.setIndex(idx)
            geo.computeVertexNormals()
            const m = new THREE.Mesh(geo, roadMat)
            m.receiveShadow = true
            planet.add(m)
        })

        // ---------- trees and rocks (procedural first; replaced by the model kit when it arrives)
        const treeSpots = [[], [], []],
            procVeg = []
        {
            const dr = rng(77),
                v = new THREE.Vector3(),
                target = hiQ ? 520 : 300,
                rockSpots = []
            let placed = 0,
                tries = 0
            while (placed < target && tries < 12000) {
                tries++
                const u = dr() * 2 - 1,
                    a = dr() * Math.PI * 2,
                    s = Math.sqrt(1 - u * u)
                v.set(Math.cos(a) * s, u, Math.sin(a) * s)
                const h = radiusAt(v) - R
                if (h < 0.85 || h > 4.6) continue
                if (places.some((p) => v.angleTo(p.dir) < 0.33)) continue
                if (
                    noise(v.x * 2.4 + 5, v.y * 2.4, v.z * 2.4, 2) < -0.05 &&
                    dr() < 0.75
                )
                    continue
                if (dr() < 0.12)
                    rockSpots.push([v.clone(), 0.4 + dr() * 0.7, dr() * 6.28])
                else {
                    const kind =
                        h > 3.2
                            ? dr() < 0.7
                                ? 0
                                : 2
                            : dr() < 0.45
                              ? 1
                              : dr() < 0.6
                                ? 2
                                : 0
                    treeSpots[kind].push([
                        v.clone(),
                        0.55 + dr() * 0.65,
                        dr() * 6.28,
                        0.85 + dr() * 0.3,
                    ])
                    placed++
                }
            }
            const dm = new THREE.Object3D(),
                q = new THREE.Quaternion(),
                tint = new THREE.Color()
            treeGeos.forEach((geo, k) => {
                const list = treeSpots[k]
                if (!list.length) return
                const im = new THREE.InstancedMesh(geo, vcMat, list.length)
                im.castShadow = true
                im.receiveShadow = true
                procVeg.push(im)
                list.forEach(([d, sc, rot, br], i) => {
                    q.setFromUnitVectors(up, d)
                    dm.position.copy(d).multiplyScalar(radiusAt(d) - 0.05)
                    dm.quaternion.copy(q)
                    dm.rotateY(rot)
                    dm.scale.setScalar(sc)
                    dm.updateMatrix()
                    im.setMatrixAt(i, dm.matrix)
                    im.setColorAt(i, tint.setScalar(br))
                })
                planet.add(im)
            })
            const rocks = new THREE.InstancedMesh(
                new THREE.DodecahedronGeometry(1, 0),
                new THREE.MeshStandardMaterial({
                    color: C("#a8a097"),
                    roughness: 0.95,
                    flatShading: true,
                }),
                Math.max(1, rockSpots.length)
            )
            rocks.castShadow = true
            rocks.receiveShadow = true
            rockSpots.forEach(([d, sc, rot], i) => {
                q.setFromUnitVectors(up, d)
                dm.position.copy(d).multiplyScalar(radiusAt(d))
                dm.quaternion.copy(q)
                dm.rotateY(rot)
                dm.scale.set(sc, sc * 0.7, sc * 0.9)
                dm.updateMatrix()
                rocks.setMatrixAt(i, dm.matrix)
            })
            rocks.count = rockSpots.length
            planet.add(rocks)
            procVeg.push(rocks)
        }

        // ---------- wind turbines on the hills, sail boats on the sea
        const turbines = []
        {
            const tr = rng(9),
                v = new THREE.Vector3()
            let n = 0,
                tries = 0
            while (n < 3 && tries < 4000) {
                tries++
                const u = tr() * 2 - 1,
                    a = tr() * Math.PI * 2,
                    s = Math.sqrt(1 - u * u)
                v.set(Math.cos(a) * s, u, Math.sin(a) * s)
                const h = radiusAt(v) - R
                if (
                    h < 2.0 ||
                    h > 3.8 ||
                    places.some((p) => v.angleTo(p.dir) < 0.5) ||
                    turbines.some((t) => t.dir.angleTo(v) < 0.4)
                )
                    continue
                const g = anchor(v.clone(), 0, tr() * 6.28)
                g.add(cyl(0.1, 0.16, 5.2, mats.white, 0, 2.6, 0, 10))
                const hub = new THREE.Group()
                hub.position.set(0, 5.2, 0.2)
                g.add(hub)
                hub.add(mesh(new THREE.SphereGeometry(0.2, 12, 8), mats.white))
                for (let j = 0; j < 3; j++) {
                    const piv = new THREE.Group()
                    piv.rotation.z = (j / 3) * Math.PI * 2
                    piv.add(
                        mesh(RB(0.22, 2.4, 0.06, 0.05), mats.white, 0, 1.2, 0)
                    )
                    hub.add(piv)
                }
                turbines.push({ dir: v.clone(), hub, sp: 1.2 + tr() * 0.6 })
                n++
            }
        }
        const boats = []
        {
            const br = rng(31),
                v = new THREE.Vector3()
            let n = 0,
                tries = 0
            const hullGeo = merge([
                coloured(tg(RB(0.7, 0.3, 2, 0.12), 0, 0.15, 0), "#efe7da"),
                coloured(
                    tg(
                        new THREE.CylinderGeometry(0.03, 0.03, 1.8, 5),
                        0,
                        1.1,
                        0.1
                    ),
                    "#6b5a4a"
                ),
            ])
            const hullMat = new THREE.MeshStandardMaterial({
                vertexColors: true,
                roughness: 0.7,
            })
            const sailGeo = new THREE.BufferGeometry()
            sailGeo.setAttribute(
                "position",
                new THREE.Float32BufferAttribute(
                    [0, 0.35, 0.15, 0, 1.95, 0.12, 0, 0.35, -0.85],
                    3
                )
            )
            sailGeo.computeVertexNormals()
            while (n < 4 && tries < 5000) {
                tries++
                const u = (br() * 2 - 1) * 0.8,
                    a = br() * Math.PI * 2,
                    s = Math.sqrt(1 - u * u)
                v.set(Math.cos(a) * s, u, Math.sin(a) * s)
                if (
                    radiusAt(v) > R - 0.6 ||
                    boats.some((b) => b.u.angleTo(v) < 0.4)
                )
                    continue
                const g = new THREE.Group()
                const m1 = new THREE.Mesh(hullGeo, hullMat)
                m1.castShadow = true
                g.add(m1)
                const sl = new THREE.Mesh(sailGeo, mats.sail)
                sl.castShadow = true
                g.add(sl)
                g.scale.setScalar(0.9)
                planet.add(g)
                let h = new THREE.Vector3().crossVectors(v, up)
                if (h.lengthSq() < 0.01) h.set(1, 0, 0)
                h.normalize()
                boats.push({ g, u: v.clone(), h, sp: 0.018 + br() * 0.012 })
                n++
            }
        }

        // ---------- model kit (CC0 Kenney Nature Kit, baked to one small binary): richer trees, bushes, flowers, rocks, lilies
        const kitMat = vcMat.clone()
        kitMat.flatShading = false
        kitMat.onBeforeCompile = vcMat.onBeforeCompile
        const kitStill = new THREE.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.9,
        })
        function parseKit(buf) {
            const hl = new DataView(buf).getUint32(0, true),
                head = JSON.parse(
                    new TextDecoder().decode(new Uint8Array(buf, 4, hl))
                ),
                base = 4 + hl,
                out = {}
            for (const [k, h] of Object.entries(head)) {
                const f = new Float32Array(buf, base + h.f, h.v * 6),
                    g = new THREE.BufferGeometry()
                g.setAttribute(
                    "position",
                    new THREE.BufferAttribute(f.slice(0, h.v * 3), 3)
                )
                g.setAttribute(
                    "normal",
                    new THREE.BufferAttribute(f.slice(h.v * 3), 3)
                )
                const cb = new Uint8Array(buf, base + h.c, h.v * 3),
                    cf = new Float32Array(h.v * 3) // sRGB bytes -> linear
                for (let i = 0; i < cf.length; i++) {
                    const c = cb[i] / 255
                    cf[i] =
                        c <= 0.04045
                            ? c / 12.92
                            : Math.pow((c + 0.055) / 1.055, 2.4)
                }
                g.setAttribute("color", new THREE.BufferAttribute(cf, 3))
                g.setIndex(
                    new THREE.BufferAttribute(
                        h.i32
                            ? new Uint32Array(buf, base + h.x, h.i).slice()
                            : new Uint16Array(buf, base + h.x, h.i).slice(),
                        1
                    )
                )
                g.computeBoundingSphere()
                out[k] = g
            }
            return out
        }
        function applyKit(K) {
            if (state.destroyed) return
            const dm = new THREE.Object3D(),
                q = new THREE.Quaternion(),
                tint = new THREE.Color(),
                kr = rng(123)
            const groups = new Map() // model -> [[dir, scale, rot, tint]]
            const add = (m, d, sc, rot, br = 1) => {
                if (!K[m]) return
                if (!groups.has(m)) groups.set(m, [])
                groups.get(m).push([d, sc, rot, br])
            }
            const pines = [
                    "tree_pineRoundC",
                    "tree_pineRoundE",
                    "tree_pineTallA_detailed",
                    "tree_cone",
                ],
                broad = [
                    "tree_oak",
                    "tree_detailed",
                    "tree_default",
                    "tree_fat",
                ]
            treeSpots.forEach((list, k) =>
                list.forEach(([d, sc, rot, br]) =>
                    add(
                        (k === 1 ? broad : pines)[Math.floor(kr() * 4)],
                        d,
                        sc * 2.3,
                        rot,
                        br
                    )
                )
            )
            // undergrowth: bushes, flowers, grass, mushrooms, stumps, logs and rocks
            const v = new THREE.Vector3()
            let n = 0,
                tries = 0
            const under = [
                ["plant_bushDetailed", 2.2],
                ["plant_bushLarge", 2.0],
                ["plant_bush", 2.4],
                ["flower_redA", 2.6],
                ["flower_yellowB", 2.6],
                ["flower_purpleA", 2.6],
                ["grass_large", 2.4],
                ["mushroom_redGroup", 2.2],
                ["stump_roundDetailed", 2.2],
                ["log", 2.0],
                ["rock_largeA", 1.6],
                ["rock_largeC", 1.6],
                ["rock_smallA", 2.4],
            ]
            while (n < (hiQ ? 900 : 420) && tries < 20000) {
                tries++
                const u = kr() * 2 - 1,
                    a = kr() * Math.PI * 2,
                    sq = Math.sqrt(1 - u * u)
                v.set(Math.cos(a) * sq, u, Math.sin(a) * sq)
                const h = radiusAt(v) - R
                if (h < 0.8 || h > 4.4) continue
                const near = places.some((p) => v.angleTo(p.dir) < 0.25)
                if (near && kr() < 0.7) continue
                const pick =
                    under[Math.floor(Math.pow(kr(), 1.3) * under.length)]
                add(
                    pick[0],
                    v.clone(),
                    pick[1] * (0.7 + kr() * 0.6),
                    kr() * 6.28,
                    0.9 + kr() * 0.2
                )
                n++
            }
            // lilies in the shallows, two canoes at the shore
            n = 0
            tries = 0
            while (n < (hiQ ? 60 : 30) && tries < 15000) {
                tries++
                const u = kr() * 2 - 1,
                    a = kr() * Math.PI * 2,
                    sq = Math.sqrt(1 - u * u)
                v.set(Math.cos(a) * sq, u, Math.sin(a) * sq)
                const r = radiusAt(v)
                if (r > R - 0.05 || r < R - 0.7) continue
                add("lily_large", v.clone(), 1.6 + kr() * 0.8, kr() * 6.28)
                n++
            }
            planet.remove(...procVeg)
            procVeg.forEach(
                (m) => m.geometry && m.geometry.dispose && m.geometry.dispose()
            )
            const still = new Set([
                "rock_largeA",
                "rock_largeC",
                "rock_smallA",
                "stump_roundDetailed",
                "log",
                "lily_large",
            ])
            groups.forEach((list, m) => {
                const im = new THREE.InstancedMesh(
                    K[m],
                    still.has(m) ? kitStill : kitMat,
                    list.length
                )
                im.castShadow = m !== "lily_large"
                im.receiveShadow = true
                list.forEach(([d, sc, rot, br], i) => {
                    q.setFromUnitVectors(up, d)
                    const water = m === "lily_large"
                    dm.position
                        .copy(d)
                        .multiplyScalar(water ? R + 0.16 : radiusAt(d) - 0.04)
                    dm.quaternion.copy(q)
                    dm.rotateY(rot)
                    dm.scale.setScalar(sc)
                    dm.updateMatrix()
                    im.setMatrixAt(i, dm.matrix)
                    im.setColorAt(i, tint.setScalar(br))
                })
                planet.add(im)
            })
            kitDone = true
            emit("kit")
        }
        // the kit arrives either as data (a Promise<ArrayBuffer> from the wrapper) or from a URL
        const kitSrc = o.kitData
            ? Promise.resolve(o.kitData)
            : o.kitUrl
              ? fetch(o.kitUrl).then((r) =>
                    r.ok ? r.arrayBuffer() : Promise.reject(r.status)
                )
              : null
        if (kitSrc)
            kitSrc
                .then((b) => {
                    if (b) applyKit(parseKit(b))
                    else kitDone = true
                })
                .catch(() => {
                    kitDone = true
                })

        // ---------- merge static geometry per building (one draw call per material)
        const invM = new THREE.Matrix4(),
            relM = new THREE.Matrix4()
        function mergeGroup(g, keep) {
            g.updateMatrixWorld(true)
            invM.copy(g.matrixWorld).invert()
            const buckets = new Map()
            g.traverse((m) => {
                if (
                    !m.isMesh ||
                    keep.has(m) ||
                    !m.material ||
                    m.material.transparent
                )
                    return
                let p = m.parent
                while (p && p !== g) {
                    if (keep.has(p)) return
                    p = p.parent
                }
                const k = m.material.uuid + (m.castShadow ? "c" : "n")
                if (!buckets.has(k))
                    buckets.set(k, {
                        mat: m.material,
                        cast: m.castShadow,
                        list: [],
                    })
                buckets.get(k).list.push(m)
            })
            buckets.forEach((b) => {
                if (b.list.length < 2 || !D.mergeGeometries) return
                const geos = b.list.map((m) => {
                    relM.multiplyMatrices(invM, m.matrixWorld)
                    const gg = m.geometry.index
                        ? m.geometry.toNonIndexed()
                        : m.geometry.clone()
                    gg.applyMatrix4(relM)
                    Object.keys(gg.attributes).forEach((a) => {
                        if (a !== "position" && a !== "normal")
                            gg.deleteAttribute(a)
                    })
                    return gg
                })
                const geo = D.mergeGeometries(geos)
                if (!geo) return
                geo.computeBoundingSphere()
                const merged = new THREE.Mesh(geo, b.mat)
                merged.castShadow = b.cast
                merged.receiveShadow = true
                b.list.forEach((m) => m.parent && m.parent.remove(m))
                g.add(merged)
            })
        }
        places.forEach((p) => {
            const u = p.group.userData
            mergeGroup(
                p.group,
                new Set([...(u.frames || []), u.lamp, u.dome].filter(Boolean))
            )
        })

        // gallery artwork
        {
            const pav = places.find((p) => p.kind === "pavilion"),
                tl = new THREE.TextureLoader()
            tl.setCrossOrigin("anonymous")
            if (pav && o.images && o.images.length)
                (pav.group.userData.frames || []).forEach((f, i) => {
                    let url = o.images[i % o.images.length]
                    if (!url) return
                    if (
                        /framerusercontent\.com/.test(url) &&
                        !/scale-down-to/.test(url)
                    )
                        url +=
                            (url.includes("?") ? "&" : "?") +
                            "scale-down-to=512"
                    tl.load(url, (t) => {
                        t.colorSpace = THREE.SRGBColorSpace
                        t.anisotropy = 4
                        f.material = new THREE.MeshStandardMaterial({
                            map: t,
                            roughness: 0.6,
                        })
                    })
                })
        }

        // ---------- clouds: soft rounded puffs drifting on two shells
        const puffMat = new THREE.MeshStandardMaterial({
            color: C("#ffffff"),
            emissive: C("#d8cfe8"),
            emissiveIntensity: 0.35,
            roughness: 1,
            transparent: true,
            opacity: 1,
        })
        const cloudShells = []
        for (let shell = 0; shell < 2; shell++) {
            const grp = new THREE.Group()
            grp.rotation.set(shell ? 0.5 : -0.2, 0, shell ? 0.3 : -0.4)
            planet.add(grp)
            const cr = rng(40 + shell),
                n = hiQ ? 11 : 8,
                puffs = []
            for (let c = 0; c < n; c++) {
                const u = (cr() * 2 - 1) * 0.75,
                    a = cr() * Math.PI * 2,
                    s = Math.sqrt(1 - u * u),
                    d = new THREE.Vector3(Math.cos(a) * s, u, Math.sin(a) * s)
                const rr = R + 11 + cr() * 2.5 + shell * 2.5,
                    k = 4 + Math.floor(cr() * 4)
                for (let j = 0; j < k; j++)
                    puffs.push({
                        d,
                        rr,
                        off: new THREE.Vector3(
                            (cr() - 0.5) * 3.6,
                            (cr() - 0.3) * 0.7,
                            (cr() - 0.5) * 2.2
                        ),
                        s: 0.8 + cr() * 1.1,
                    })
            }
            const inst = new THREE.InstancedMesh(
                new THREE.IcosahedronGeometry(1, 3),
                puffMat,
                puffs.length
            )
            const dm = new THREE.Object3D(),
                q = new THREE.Quaternion()
            puffs.forEach((p, i) => {
                q.setFromUnitVectors(up, p.d)
                dm.position
                    .copy(p.d)
                    .multiplyScalar(p.rr)
                    .add(p.off.clone().applyQuaternion(q))
                dm.quaternion.copy(q)
                dm.scale.set(p.s * 1.25, p.s * 0.72, p.s)
                dm.updateMatrix()
                inst.setMatrixAt(i, dm.matrix)
            })
            inst.castShadow = true
            inst.frustumCulled = false
            grp.add(inst)
            cloudShells.push({
                grp,
                sp: (shell ? -1 : 1) * (0.01 + shell * 0.006),
            })
        }
        const moonPivot = new THREE.Group()
        moonPivot.rotation.z = 0.35
        scene.add(moonPivot)
        const moon = mesh(
            new THREE.IcosahedronGeometry(5.5, 3),
            new THREE.MeshStandardMaterial({
                color: C("#ece7df"),
                roughness: 1,
                flatShading: true,
                emissive: C("#4a4f68"),
                emissiveIntensity: 0.3,
            }),
            118,
            22,
            -40,
            false
        )
        moonPivot.add(moon)
        const birdGeo = new THREE.BufferGeometry()
        birdGeo.setAttribute(
            "position",
            new THREE.Float32BufferAttribute(
                [
                    0, 0, 0.3, -0.9, 0.1, -0.1, 0, 0, -0.2, 0, 0, 0.3, 0, 0,
                    -0.2, 0.9, 0.1, -0.1,
                ],
                3
            )
        )
        birdGeo.computeVertexNormals()
        const birdMat = new THREE.MeshStandardMaterial({
            color: C("#3c4152"),
            side: THREE.DoubleSide,
            roughness: 1,
        })
        const birdPivot = new THREE.Group()
        birdPivot.rotation.set(0.6, 0, -0.3)
        planet.add(birdPivot)
        const birds = []
        for (let i = 0; i < 7; i++) {
            const m = new THREE.Mesh(birdGeo, birdMat)
            m.scale.setScalar(0.45)
            m.position.set(
                Math.sin(i * 0.5) * 1.6,
                R + 8 + (i % 3) * 0.6,
                Math.cos(i * 0.7) * 1.4 + i * 0.6
            )
            birdPivot.add(m)
            birds.push(m)
        }

        // ---------- the ship: a small hover-glider with two glowing engines
        const ship = new THREE.Group()
        scene.add(ship)
        const shipBody = new THREE.Group()
        ship.add(shipBody)
        const hullMat = new THREE.MeshPhysicalMaterial({
            color: C("#f6f3ee"),
            roughness: 0.28,
            metalness: 0.05,
            clearcoat: 0.8,
            clearcoatRoughness: 0.2,
        })
        const canopyMat = new THREE.MeshPhysicalMaterial({
            color: C("#18232c"),
            roughness: 0.05,
            metalness: 0.3,
            clearcoat: 1,
            emissive: C("#3b7f8a"),
            emissiveIntensity: 0.12,
        })
        const thrMat = new THREE.MeshStandardMaterial({
            color: C("#dffaf2"),
            emissive: C(o.accent),
            emissiveIntensity: 2.4,
            roughness: 0.3,
        })
        let legs = null
        const navLights = []
        {
            // fuselage
            const hull = mesh(new THREE.SphereGeometry(1, 36, 22), hullMat)
            hull.scale.set(0.78, 0.42, 2.15)
            shipBody.add(hull)
            const belly = mesh(
                new THREE.SphereGeometry(
                    1,
                    36,
                    12,
                    0,
                    Math.PI * 2,
                    Math.PI / 2,
                    Math.PI / 2
                ),
                mats.accent
            )
            belly.scale.set(0.74, 0.3, 2.05)
            belly.position.y = -0.05
            shipBody.add(belly)
            const canopy = mesh(
                new THREE.SphereGeometry(
                    1,
                    30,
                    16,
                    0,
                    Math.PI * 2,
                    0,
                    Math.PI / 2
                ),
                canopyMat
            )
            canopy.scale.set(0.46, 0.34, 1.0)
            canopy.position.set(0, 0.22, 0.55)
            shipBody.add(canopy)
            // swept delta wings (two-tone: white with accent tips)
            const wingShape = new THREE.Shape()
            wingShape.moveTo(0, 0.55)
            wingShape.lineTo(1.95, -0.95)
            wingShape.lineTo(1.95, -1.3)
            wingShape.lineTo(0, -1.25)
            wingShape.lineTo(0, 0.55)
            const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
                depth: 0.07,
                bevelEnabled: true,
                bevelThickness: 0.025,
                bevelSize: 0.025,
                bevelSegments: 2,
            })
            wingGeo.rotateX(Math.PI / 2)
            wingGeo.translate(0, 0.0, 0)
            const tipShape = new THREE.Shape()
            tipShape.moveTo(1.45, -0.55)
            tipShape.lineTo(1.97, -0.93)
            tipShape.lineTo(1.97, -1.32)
            tipShape.lineTo(1.45, -1.29)
            tipShape.lineTo(1.45, -0.55)
            const tipGeo = new THREE.ExtrudeGeometry(tipShape, {
                depth: 0.085,
                bevelEnabled: false,
            })
            tipGeo.rotateX(Math.PI / 2)
            tipGeo.translate(0, 0.008, 0)
            for (const s of [-1, 1]) {
                const w = new THREE.Group()
                w.scale.x = s
                w.position.set(s * 0.45, -0.06, -0.2)
                w.rotation.z = s * -0.08
                shipBody.add(w)
                w.add(mesh(wingGeo, hullMat))
                w.add(mesh(tipGeo, mats.accent))
                const nl = mesh(
                    new THREE.SphereGeometry(0.06, 10, 8),
                    new THREE.MeshStandardMaterial({
                        color: C(s < 0 ? "#ff6b5e" : "#7dffb0"),
                        emissive: C(s < 0 ? "#ff3b2e" : "#2bff8a"),
                        emissiveIntensity: 2.5,
                    }),
                    1.97,
                    0.0,
                    -1.1,
                    false
                )
                w.add(nl)
                navLights.push(nl)
                // engine pod under the wing root
                const pod = new THREE.Group()
                pod.position.set(s * 0.82, -0.18, -0.85)
                shipBody.add(pod)
                const body = mesh(
                    new THREE.CylinderGeometry(0.24, 0.2, 1.35, 22),
                    hullMat
                )
                body.rotation.x = Math.PI / 2
                pod.add(body)
                const cap = mesh(
                    new THREE.SphereGeometry(
                        0.24,
                        20,
                        12,
                        0,
                        Math.PI * 2,
                        0,
                        Math.PI / 2
                    ),
                    hullMat
                )
                cap.rotation.x = Math.PI / 2
                cap.position.z = 0.67
                pod.add(cap)
                pod.add(
                    mesh(
                        new THREE.TorusGeometry(0.21, 0.05, 10, 24),
                        mats.metal,
                        0,
                        0,
                        -0.69
                    )
                )
                const thr = mesh(
                    new THREE.CircleGeometry(0.18, 20),
                    thrMat,
                    0,
                    0,
                    -0.7,
                    false
                )
                thr.rotation.y = Math.PI
                pod.add(thr)
                glow(pod, 0, 0, -0.95, 1.5, o.accent, true)
                // twin tail fins
                const fin = mesh(
                    RB(0.05, 0.5, 0.55, 0.025),
                    mats.accent,
                    s * 0.3,
                    0.32,
                    -1.78
                )
                fin.rotation.set(-0.45, 0, s * -0.4)
                shipBody.add(fin)
            }
            const beacon = mesh(
                new THREE.SphereGeometry(0.06, 10, 8),
                new THREE.MeshStandardMaterial({
                    color: C("#ffffff"),
                    emissive: C("#ffffff"),
                    emissiveIntensity: 3,
                }),
                0,
                0.45,
                -0.5,
                false
            )
            shipBody.add(beacon)
            navLights.push(beacon)
            legs = new THREE.Group()
            shipBody.add(legs)
            for (const [x, z] of [
                [-0.55, 0.9],
                [0.55, 0.9],
                [0, -1.15],
            ]) {
                legs.add(
                    mesh(
                        new THREE.CylinderGeometry(0.035, 0.035, 0.7, 6),
                        mats.metal,
                        x,
                        -0.55,
                        z
                    )
                )
                legs.add(
                    mesh(
                        new THREE.CylinderGeometry(0.11, 0.11, 0.05, 10),
                        mats.metal,
                        x,
                        -0.9,
                        z
                    )
                )
            }
            legs.scale.y = 0.01
            glow(shipBody, 0, -0.12, 2.15, 1.1, "#fff1c9", false)
            shipBody.scale.setScalar(0.92)
            ship.traverse((m) => {
                if (m.isMesh) m.castShadow = true
            })
        }
        const trail = []
        for (let i = 0; i < 14; i++) {
            const s = new THREE.Sprite(
                new THREE.SpriteMaterial({
                    map: glowTex,
                    color: C("#bff3e4"),
                    transparent: true,
                    depthWrite: false,
                    blending: THREE.AdditiveBlending,
                    opacity: 0,
                })
            )
            s.scale.setScalar(0.6)
            s.visible = false
            scene.add(s)
            trail.push({ s, life: 0 })
        }
        let trailI = 0,
            trailAcc = 0

        // ship state on the sphere: u = up (unit position), h = heading tangent
        const tangentTo = (u, t) =>
            t
                .clone()
                .sub(u.clone().multiplyScalar(u.dot(t)))
                .normalize()
        const sp = {
            u: places[0].padDir.clone().applyAxisAngle(up, 0.45).normalize(),
            h: new THREE.Vector3(0, 0, 1),
            speed: 0,
            turn: 0,
            w: 0,
            alt: R + 6,
            roll: 0,
            pitch: 0,
            legs: 0,
            landed: false,
        }
        sp.h = tangentTo(sp.u, new THREE.Vector3(0, 0, 1))
        if (!isFinite(sp.h.x)) sp.h.set(1, 0, 0)
        sp.alt = groundAt(sp.u) + HOVER
        let pilot = { mode: "wander" } // wander | hover | manual | takeoff | goto | land | landed
        const keys = new Set()

        // ---------- DOM UI
        const ui = doc.createElement("div")
        ui.style.cssText =
            "position:absolute;inset:0;pointer-events:none;font:" +
            o.font +
            ";color:" +
            o.ink
        root.appendChild(ui)
        const css = doc.createElement("style")
        css.textContent = `.tp-pill{position:absolute;left:0;top:0;border:0;font:inherit;color:inherit;padding:7px 14px 7px 8px;border-radius:999px;background:${o.plate};backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 6px 24px rgba(20,22,25,.12);white-space:nowrap;pointer-events:auto;cursor:pointer;display:flex;gap:8px;align-items:center;letter-spacing:-.01em;transition:opacity .4s}
.tp-pill i{display:grid;place-items:center;width:20px;height:20px;border-radius:99px;background:${o.accent};color:#fff;font:600 10px/1 'Inter',system-ui;font-style:normal}
.tp-pill b{font-weight:500;opacity:.55}
.tp-pill:focus-visible,.tp-btn:focus-visible{outline:2px solid ${o.accent};outline-offset:2px}
.tp-ctrl{position:absolute;left:24px;bottom:24px;display:flex;gap:8px;pointer-events:auto;transition:opacity .35s}
.tp-btn{width:42px;height:42px;border-radius:12px;border:0;background:${o.plate};backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 6px 24px rgba(20,22,25,.12);display:grid;place-items:center;cursor:pointer;color:${o.ink}}
.tp-btn svg{width:18px;height:18px}
.tp-help{position:absolute;left:24px;bottom:76px;padding:12px 14px;border-radius:12px;background:${o.plate};backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 6px 24px rgba(20,22,25,.12);display:grid;grid-template-columns:auto auto;gap:6px 14px;font-size:13px;pointer-events:none;opacity:0;transform:translateY(6px);transition:opacity .3s,transform .3s}
.tp-help.on{opacity:1;transform:none;pointer-events:auto}.tp-help kbd{font:600 11px/1.3 'Inter',system-ui;background:rgba(20,22,25,.07);border-radius:6px;padding:2px 6px;justify-self:start}
.tp-tip{position:absolute;left:50%;bottom:${coarse ? 84 : 24}px;transform:translateX(-50%);padding:10px 16px;border-radius:999px;background:${o.plate};backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 6px 24px rgba(20,22,25,.12);white-space:nowrap;font-size:14px;transition:opacity .5s;pointer-events:none}
.tp-load{position:absolute;inset:0;display:grid;place-items:center;background:#EEEBE4;transition:opacity .9s;pointer-events:auto;z-index:5}
.tp-load-in{display:flex;flex-direction:column;align-items:center;gap:14px;transition:opacity .6s,transform .8s cubic-bezier(.22,1,.36,1)}
.tp-load-in svg{width:46px;height:46px;margin-bottom:4px;animation:tpspin 6s linear infinite}@keyframes tpspin{to{transform:rotate(360deg)}}
.tp-load-t{font:400 34px/1 'Instrument Serif','Times New Roman',serif;letter-spacing:-.01em;color:${o.ink}}
.tp-load-s{font:500 14px/1.3 'Inter',system-ui,sans-serif;color:rgba(20,22,25,.58)}
.tp-load-b{position:relative;width:180px;height:2px;margin-top:12px;background:rgba(20,22,25,.1);border-radius:2px;overflow:hidden}
.tp-load-b i{position:absolute;left:0;top:0;bottom:0;width:0;background:${o.accent};transition:width .35s}`
        ui.appendChild(css)
        const labelEls = places.map((p, i) => {
            const el = doc.createElement("button")
            el.type = "button"
            el.className = "tp-pill"
            el.innerHTML = `<i>${String(i + 1).padStart(2, "0")}</i>${p.label}<b>${p.title}</b>`
            el.setAttribute("aria-label", "Fly to " + p.label)
            el.addEventListener("pointerdown", (e) => e.stopPropagation())
            el.addEventListener("click", (e) => {
                e.stopPropagation()
                visit(p.key)
            })
            if (o.labels) ui.appendChild(el)
            return el
        })
        const icons = {
            keys: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M7 10h.01M11 10h.01M15 10h.01M8 14h8"/></svg>',
            moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
            sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
            on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
            off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
            globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
        }
        let timeBtn = null,
            soundBtn = null,
            ctrlEl = null,
            helpEl = null,
            viewBtn = null
        if (o.controls) {
            ctrlEl = doc.createElement("div")
            ctrlEl.className = "tp-ctrl"
            ui.appendChild(ctrlEl)
            const mk = (svg, label, fn) => {
                const b = doc.createElement("button")
                b.className = "tp-btn"
                b.innerHTML = svg
                b.setAttribute("aria-label", label)
                b.title = label
                b.addEventListener("pointerdown", (e) => e.stopPropagation())
                b.addEventListener("click", (e) => {
                    e.stopPropagation()
                    fn()
                })
                ctrlEl.appendChild(b)
                return b
            }
            if (!coarse)
                mk(icons.keys, "How to fly", () =>
                    helpEl.classList.toggle("on")
                )
            viewBtn = mk(icons.globe, "See the whole planet", () => {
                if (state.docked) close()
                setMode(state.mode === "overview" ? "chase" : "overview")
            })
            timeBtn = mk(
                state.night ? icons.sun : icons.moon,
                state.night ? "Switch to day" : "Switch to night",
                () => setNight(!state.night)
            )
            if (o.sound)
                soundBtn = mk(icons.off, "Play sound", () => setSound(!soundOn))
            helpEl = doc.createElement("div")
            helpEl.className = "tp-help"
            helpEl.innerHTML = [
                ["W A S D", "Fly the ship"],
                ["Shift", "Faster"],
                ["Click", "Fly to a spot or a building"],
                ["Drag", "Look around"],
                ["Scroll", "Zoom out to the planet"],
                ["Esc", "Take off again"],
            ]
                .map(([k, v]) => `<kbd>${k}</kbd><span>${v}</span>`)
                .join("")
            ui.appendChild(helpEl)
        }
        let tip = null
        if (o.interactive && o.hint) {
            tip = doc.createElement("div")
            tip.className = "tp-tip"
            tip.textContent = coarse
                ? "Tap a building to fly there"
                : "Click a building to fly there · or steer with W A S D"
            ui.appendChild(tip)
        }
        const loader = doc.createElement("div")
        loader.className = "tp-load"
        const esc = (t) =>
            String(t || "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
        const mark = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="33" r="16" fill="none" stroke="${o.ink}" stroke-width="3.6"/><ellipse cx="32" cy="33" rx="28.5" ry="8.6" fill="none" stroke="${o.accent}" stroke-width="3.6" transform="rotate(-18 32 33)"/><circle cx="32" cy="33" r="5.6" fill="${o.accent}"/></svg>`
        loader.innerHTML = `<div class="tp-load-in" role="progressbar" aria-label="Loading" aria-valuemin="0" aria-valuemax="100">${o.loaderMark === false ? "" : mark}${o.loaderTitle ? `<div class="tp-load-t">${esc(o.loaderTitle)}</div>` : ""}${o.loaderSubtitle ? `<div class="tp-load-s">${esc(o.loaderSubtitle)}</div>` : ""}<div class="tp-load-b"><i></i></div></div>`
        const gate =
            o.interactive &&
            (o.gate === true ||
                (o.gate === "auto" &&
                    !!doc.querySelector("[data-planet-loader]")))
        {
            const g0 = (win.__planet = win.__planet || {})
            g0.ready = false
            g0.progress = Math.max(g0.progress || 0, 0.7)
        }
        let entered = !gate || !!win.__planet.entered,
            readySent = false,
            kitDone = !o.kitUrl && !o.kitData
        if (o.interactive && !gate) ui.appendChild(loader)
        const loadBar = loader.querySelector(".tp-load-b i"),
            loadIn = loader.querySelector(".tp-load-in")

        // ---------- sound
        let audio = null,
            soundOn = false
        function makeAudio() {
            const AC = win.AudioContext || win.webkitAudioContext
            if (!AC) return null
            const ctx = new AC(),
                master = ctx.createGain()
            master.gain.value = 0
            master.connect(ctx.destination)
            const len = ctx.sampleRate * 4,
                buf = ctx.createBuffer(1, len, ctx.sampleRate),
                d = buf.getChannelData(0)
            let last = 0
            for (let i = 0; i < len; i++) {
                const w = Math.random() * 2 - 1
                last = (last + 0.02 * w) / 1.02
                d[i] = last * 3
            }
            const src = ctx.createBufferSource()
            src.buffer = buf
            src.loop = true
            const wf = ctx.createBiquadFilter()
            wf.type = "lowpass"
            wf.frequency.value = 500
            const wg = ctx.createGain()
            wg.gain.value = 0.22
            src.connect(wf).connect(wg).connect(master)
            src.start()
            const pad = ctx.createGain()
            pad.gain.value = 0.04
            const pf = ctx.createBiquadFilter()
            pf.type = "lowpass"
            pf.frequency.value = 1100
            pad.connect(pf).connect(master)
            ;[220, 277.18, 329.63, 440].forEach((f, i) => {
                const os = ctx.createOscillator()
                os.type = i % 2 ? "triangle" : "sine"
                os.frequency.value = f
                os.detune.value = (i - 1.5) * 5
                os.connect(pad)
                os.start()
            })
            const eng = ctx.createOscillator()
            eng.type = "sawtooth"
            eng.frequency.value = 70
            const ef = ctx.createBiquadFilter()
            ef.type = "lowpass"
            ef.frequency.value = 260
            const eg = ctx.createGain()
            eg.gain.value = 0
            eng.connect(ef).connect(eg).connect(master)
            eng.start()
            return { ctx, master, eg, eng, next: ctx.currentTime + 4 }
        }
        function chime() {
            if (!audio) return
            const { ctx, master } = audio,
                t = ctx.currentTime,
                notes = [659.25, 739.99, 880, 987.77, 1108.73]
            for (let k = 0; k < 2; k++) {
                const os = ctx.createOscillator(),
                    g = ctx.createGain()
                os.type = "sine"
                os.frequency.value =
                    notes[Math.floor(Math.random() * notes.length)]
                g.gain.setValueAtTime(0, t + k * 0.22)
                g.gain.linearRampToValueAtTime(0.045, t + k * 0.22 + 0.01)
                g.gain.exponentialRampToValueAtTime(0.0001, t + k * 0.22 + 2.6)
                os.connect(g).connect(master)
                os.start(t + k * 0.22)
                os.stop(t + k * 0.22 + 2.7)
            }
        }
        function resumeAudio() {
            if (!audio || state.destroyed || audio.ctx.state !== "suspended")
                return
            // Autoplay may wait for a gesture, and a React remount can close
            // the context while resume is pending. Retry on the next gesture.
            void audio.ctx.resume().catch(() => {})
        }
        function setSound(on) {
            soundOn = !!on
            if (soundOn && !audio) audio = makeAudio()
            if (audio) {
                if (soundOn) resumeAudio()
                audio.master.gain.setTargetAtTime(
                    soundOn ? 0.8 : 0,
                    audio.ctx.currentTime,
                    0.4
                )
            }
            try {
                win.localStorage.setItem("planet-sound", soundOn ? "1" : "0")
            } catch (e) {}
            if (soundBtn) {
                soundBtn.innerHTML = soundOn ? icons.on : icons.off
                soundBtn.setAttribute(
                    "aria-label",
                    soundOn ? "Mute sound" : "Play sound"
                )
                soundBtn.title = soundBtn.getAttribute("aria-label")
            }
            emit("sound", null, { on: soundOn })
        }
        function setNight(n) {
            state.night = n ? 1 : 0
            if (timeBtn) {
                timeBtn.innerHTML = n ? icons.sun : icons.moon
                timeBtn.setAttribute(
                    "aria-label",
                    n ? "Switch to day" : "Switch to night"
                )
                timeBtn.title = timeBtn.getAttribute("aria-label")
            }
            emit("time", null, { night: !!n })
        }

        // ---------- navigation
        function setMode(m) {
            state.mode = m
            if (viewBtn)
                viewBtn.setAttribute(
                    "aria-label",
                    m === "overview"
                        ? "Follow the ship"
                        : "See the whole planet"
                )
        }
        function start() {
            if (!state.started) {
                state.started = true
                emit("start")
                if (tip) tip.style.opacity = "0"
                if (state.mode === "overview") setMode("chase")
            }
        }
        function visit(key) {
            const p = places.find((x) => x.key === key)
            if (!p) return
            start()
            if (
                pilot.key === key &&
                (pilot.mode === "goto" || pilot.mode === "land")
            ) {
                quickLand(p)
                return
            } // second click: land now
            if (state.docked === key) return
            if (state.docked && state.docked !== key) {
                const prev = state.docked
                state.docked = null
                emit("leave", prev)
            }
            setMode("chase")
            pilot = sp.landed
                ? {
                      mode: "takeoff",
                      next: "goto",
                      target: p.padDir.clone(),
                      key,
                      t: 0,
                  }
                : { mode: "goto", target: p.padDir.clone(), key, t: 0 }
            emit("visit", key)
        }
        function quickLand(p) {
            sp.u.copy(p.padDir)
            sp.h = tangentTo(sp.u, p.padFwd)
            pilot = {
                mode: "land",
                key: p.key,
                t: 0.85,
                target: p.padDir.clone(),
            }
        }
        function close() {
            const key = state.docked
            if (!key) return
            state.docked = null
            // take off and glide a little away from the building, then hover there
            const p = places.find((x) => x.key === key),
                ax = new THREE.Vector3()
                    .crossVectors(p.dir, p.padDir)
                    .normalize()
            const away = p.padDir.clone().applyAxisAngle(ax, 0.14).normalize()
            pilot = {
                mode: "takeoff",
                next: "goto",
                target: away,
                key: null,
                t: 0,
            }
            cam.zoomT = 1.35
            cam.yawT = 0.35 // step back to see the building and the ship together
            emit("leave", key)
        }
        function flyTo(dir) {
            start()
            if (state.docked) close()
            pilot = sp.landed
                ? {
                      mode: "takeoff",
                      next: "goto",
                      target: dir.clone(),
                      key: null,
                      t: 0,
                  }
                : { mode: "goto", target: dir.clone(), key: null, t: 0 }
        }

        // ---------- input
        const ray = new THREE.Raycaster(),
            ndc = new THREE.Vector2(),
            pointers = new Map()
        let dragged = 0,
            pinch0 = 0,
            zoom0 = 0
        const cam = {
            yaw: 0,
            yawT: 0,
            pitch: 0,
            pitchT: 0,
            zoom: 1,
            zoomT: 1,
            ovAz: 0.4,
            ovEl: 0.3,
            ovDist: 110,
            fitDist: 110,
            vx: 0,
            vy: 0,
            intro: 1,
        }
        const onDown = (e) => {
            if (!o.interactive) return
            root.focus({ preventScroll: true })
            pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
            dragged = 0
            if (pointers.size === 2) {
                const [a, b] = [...pointers.values()]
                pinch0 = Math.hypot(a.x - b.x, a.y - b.y)
                zoom0 = cam.zoomT
            }
            root.setPointerCapture && root.setPointerCapture(e.pointerId)
            if (soundOn) resumeAudio()
        }
        const onMove = (e) => {
            const p = pointers.get(e.pointerId)
            if (!p) return
            const dx = e.clientX - p.x,
                dy = e.clientY - p.y
            p.x = e.clientX
            p.y = e.clientY
            dragged += Math.abs(dx) + Math.abs(dy)
            if (pointers.size === 2) {
                const [a, b] = [...pointers.values()]
                const d = Math.hypot(a.x - b.x, a.y - b.y)
                cam.zoomT = clamp(zoom0 * (pinch0 / (d || 1)), 0.7, 1.8)
                if (cam.zoomT > 1.7 && !state.docked) setMode("overview")
                return
            }
            if (dragged > 5) {
                if (state.mode === "overview") {
                    cam.ovAz -= dx * 0.005
                    cam.ovEl = clamp(cam.ovEl + dy * 0.004, -1.2, 1.2)
                } else if (!state.docked) {
                    cam.yawT -= dx * 0.006
                    cam.pitchT = clamp(cam.pitchT + dy * 0.004, -0.35, 0.6)
                }
            }
        }
        const onUp = (e) => {
            const p = pointers.get(e.pointerId)
            pointers.delete(e.pointerId)
            if (!p || dragged > 8 || pointers.size > 0) return
            const r = renderer.domElement.getBoundingClientRect()
            ndc.set(
                ((e.clientX - r.left) / r.width) * 2 - 1,
                -((e.clientY - r.top) / r.height) * 2 + 1
            )
            ray.setFromCamera(ndc, camera)
            const hits = ray.intersectObjects(placeGroups, true)
            if (hits.length) {
                let n = hits[0].object
                while (n && !n.userData.place) n = n.parent
                if (n) {
                    visit(n.userData.place.key)
                    return
                }
            }
            if (state.docked) return
            const th = ray.intersectObject(landMesh, false)
            if (th.length) flyTo(th[0].point.clone().normalize())
        }
        const onWheel = (e) => {
            if (!o.interactive) return
            e.preventDefault()
            start()
            if (state.mode === "overview") {
                if (e.deltaY < 0) {
                    cam.ovDist = clamp(
                        cam.ovDist * 0.92,
                        cam.fitDist * 0.75,
                        cam.fitDist * 1.5
                    )
                    if (cam.ovDist < cam.fitDist * 0.8) {
                        setMode("chase")
                        cam.zoomT = 1.3
                    }
                } else
                    cam.ovDist = clamp(
                        cam.ovDist * 1.08,
                        cam.fitDist * 0.75,
                        cam.fitDist * 1.5
                    )
                return
            }
            if (state.docked) return
            cam.zoomT = clamp(
                cam.zoomT * (1 + Math.sign(e.deltaY) * 0.08),
                0.7,
                1.8
            )
            if (cam.zoomT >= 1.75 && e.deltaY > 0) {
                setMode("overview")
                cam.ovDist = cam.fitDist
            }
        }
        const typing = (t) =>
            !!t &&
            (t.isContentEditable ||
                /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ""))
        const onKey = (e) => {
            if (
                !o.interactive ||
                !entered ||
                e.metaKey ||
                e.ctrlKey ||
                e.altKey ||
                typing(e.target)
            )
                return
            if (e.code === "Escape") {
                if (state.docked) close()
                helpEl && helpEl.classList.remove("on")
                return
            }
            const t = e.target,
                free =
                    !t ||
                    t === root ||
                    t === doc.body ||
                    t === doc.documentElement
            if (!free) return
            if (
                [
                    "KeyW",
                    "KeyA",
                    "KeyS",
                    "KeyD",
                    "ArrowUp",
                    "ArrowDown",
                    "ArrowLeft",
                    "ArrowRight",
                    "ShiftLeft",
                    "ShiftRight",
                ].includes(e.code)
            ) {
                if (state.docked && t !== root) return // reading a panel: arrows scroll the page
                keys.add(e.code)
                start()
                e.preventDefault()
                if (!e.code.startsWith("Shift")) {
                    if (state.docked) close()
                    else if (pilot.mode !== "takeoff")
                        pilot = { mode: "manual" }
                    setMode("chase")
                }
            }
        }
        const onKeyUp = (e) => keys.delete(e.code)
        root.addEventListener("pointerdown", onDown)
        root.addEventListener("pointermove", onMove)
        root.addEventListener("pointerup", onUp)
        root.addEventListener("pointercancel", (e) =>
            pointers.delete(e.pointerId)
        )
        root.addEventListener("wheel", onWheel, { passive: false })
        win.addEventListener("keydown", onKey)
        win.addEventListener("keyup", onKeyUp)
        const onCmd = (e) => {
            const d = e.detail || {}
            if (d.type === "visit") visit(d.key)
            else if (d.type === "close") close()
            else if (d.type === "night") setNight(d.on)
            else if (d.type === "sound") setSound(d.on)
            else if (d.type === "overview") setMode("overview")
            else if (d.type === "enter") enter(d.sound)
        }
        win.addEventListener(EVT + ":command", onCmd)

        // ---------- post-processing (bloom + tilt-shift + grade), with a plain fallback
        let W = 1,
            Hh = 1,
            composer = null,
            tiltH = null
        const TiltShader = () => ({
            uniforms: {
                tDiffuse: { value: null },
                uAmt: { value: 0 },
                uFocus: { value: 0.5 },
                uRange: { value: 0.2 },
                uDelta: { value: new THREE.Vector2() },
            },
            vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
            fragmentShader: `uniform sampler2D tDiffuse; uniform float uAmt,uFocus,uRange; uniform vec2 uDelta; varying vec2 vUv;
          void main(){ float b=smoothstep(uRange,uRange+.32,abs(vUv.y-uFocus))*uAmt; vec4 s=vec4(0.); float w=0.;
            for(int i=-4;i<=4;i++){ float k=float(i); float g=exp(-k*k/8.); s+=texture2D(tDiffuse,vUv+uDelta*k*b)*g; w+=g; }
            gl_FragColor=s/w; }`,
        })
        if (hiQ && o.post !== false && D.EffectComposer) {
            try {
                // one render target (light MSAA) + one combined finishing pass: tilt-shift, vignette, grade, grain
                const rt = new THREE.WebGLRenderTarget(4, 4, {
                    type: THREE.HalfFloatType,
                    samples: o.msaa ?? 2,
                })
                composer = new D.EffectComposer(renderer, rt)
                composer.addPass(new D.RenderPass(scene, camera))
                tiltH = new D.ShaderPass({
                    uniforms: {
                        tDiffuse: { value: null },
                        uAmt: { value: 0 },
                        uFocus: { value: 0.5 },
                        uRange: { value: 0.2 },
                        uPx: { value: new THREE.Vector2(1 / 1440, 1 / 900) },
                        uVig: { value: 0.3 },
                        uTime,
                    },
                    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
                    fragmentShader: `uniform sampler2D tDiffuse; uniform float uAmt,uFocus,uRange,uVig,uTime; uniform vec2 uPx; varying vec2 vUv;
                  float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
                  void main(){
                    float b=smoothstep(uRange,uRange+.34,abs(vUv.y-uFocus))*uAmt*3.2;
                    vec4 c=texture2D(tDiffuse,vUv);
                    if(b>.05){ // 12-tap golden-angle disc, rotated per pixel to hide the pattern
                      float a0=h(vUv*731.)*6.2831; vec4 s=c; float w=1.;
                      for(int i=1;i<=12;i++){ float fi=float(i); float r=sqrt(fi/12.); float a=a0+fi*2.39996; vec2 o=vec2(cos(a),sin(a))*r*b*uPx*2.4; s+=texture2D(tDiffuse,vUv+o); w+=1.; }
                      c=s/w; }
                    vec2 d=vUv-.5; c.rgb*=1.-dot(d,d)*uVig*2.2;
                    c.rgb=mix(c.rgb,c.rgb*vec3(1.03,1.,.97),.6);
                    c.rgb+=(h(vUv*vec2(1920.,1080.)+fract(uTime))-.5)*.008;
                    gl_FragColor=c; }`,
                })
                composer.addPass(tiltH)
                composer.addPass(new D.OutputPass())
            } catch (err) {
                composer = null
            }
        }
        const resize = () => {
            const r = container.getBoundingClientRect()
            W = Math.max(1, r.width)
            Hh = Math.max(1, r.height)
            renderer.setSize(W, Hh, false)
            camera.aspect = W / Hh
            camera.fov = camera.aspect < 1 ? 50 : 38
            camera.updateProjectionMatrix()
            const vHalf = (camera.fov * Math.PI) / 360,
                hHalf = Math.atan(Math.tan(vHalf) * camera.aspect)
            const prevFit = cam.fitDist
            cam.fitDist = (R * 1.2) / Math.sin(Math.min(vHalf, hHalf))
            if (Math.abs(cam.ovDist - prevFit) < 1) cam.ovDist = cam.fitDist
            if (composer) {
                composer.setPixelRatio(dpr)
                composer.setSize(W, Hh)
                if (tiltH) tiltH.uniforms.uPx.value.set(1 / W, 1 / Hh)
            }
        }
        resize()
        cam.ovDist = cam.fitDist
        const ro = new ResizeObserver(resize)
        ro.observe(container)
        let visible = true
        const io = new IntersectionObserver((en) => {
            visible = en[0].isIntersecting
        })
        io.observe(container)

        // ---------- palette
        const tmpC = new THREE.Color()
        function applyPalette(t) {
            const a = PAL.day,
                b = PAL.night,
                mix = (k) => tmpC.copy(a[k]).lerp(b[k], t)
            skyU.uTop.value.copy(mix("top"))
            skyU.uMid.value.copy(mix("mid"))
            skyU.uBot.value.copy(mix("bottom"))
            halo.material.color.copy(mix("halo"))
            halo.material.opacity = lerp(0.7, 0.55, t)
            hemi.color.copy(mix("hemiSky"))
            hemi.groundColor.copy(mix("hemiGround"))
            hemi.intensity = lerp(a.hemiI, b.hemiI, t)
            sun.color.copy(mix("sun"))
            sun.intensity = lerp(a.sunI, b.sunI, t)
            rim.intensity = lerp(0.45, 0.9, t)
            seaU.uDeep.value.copy(tmpC.copy(C("#2f8e96")).lerp(C("#173a5c"), t))
            seaU.uShallow.value.copy(
                tmpC.copy(C("#6fc7c0")).lerp(C("#2c5f80"), t)
            )
            starMat.uniforms.uO.value = lerp(a.stars, b.stars, t)
            mats.glass.emissiveIntensity = lerp(0.0, 1.05, t)
            mats.lamp.emissiveIntensity = lerp(0.2, 2.2, t)
            mats.padLight.emissiveIntensity = lerp(0.6, 2.2, t)
            mats.pool.emissiveIntensity = lerp(0.15, 1.2, t)
            canopyMat.emissiveIntensity = lerp(0.12, 0.6, t)
            puffMat.color.copy(tmpC.copy(C("#ffffff")).lerp(C("#6a7096"), t))
            puffMat.emissive.copy(tmpC.copy(C("#d8cfe8")).lerp(C("#1a1f38"), t))
            glows.forEach((s) => {
                const op = s.userData.always ? 0.55 + t * 0.4 : t * 0.85
                s.material.opacity = op
                s.visible = op > 0.01
            })
        }

        // ---------- ship simulation
        const tmpV = new THREE.Vector3(),
            tmpV2 = new THREE.Vector3(),
            basis = new THREE.Matrix4()
        function moveOnSphere(ang) {
            const axis = tmpV.crossVectors(sp.u, sp.h).normalize()
            sp.u.applyAxisAngle(axis, ang).normalize()
            sp.h.applyAxisAngle(axis, ang)
            sp.h = tangentTo(sp.u, sp.h)
        }
        function steerTowards(dir, rate, dt) {
            const wantH = tangentTo(sp.u, dir)
            if (!isFinite(wantH.x)) return 0
            const cross = tmpV2.crossVectors(sp.h, wantH).dot(sp.u),
                dot = clamp(sp.h.dot(wantH), -1, 1)
            const turn = clamp(Math.atan2(cross, dot) * 2.4, -rate, rate)
            sdNum(sp, "w", turn, 0.45, dt) // ease into and out of the bank
            sp.h.applyAxisAngle(sp.u, sp.w * dt)
            sp.h = tangentTo(sp.u, sp.h)
            return sp.w
        }
        function updateShip(dt) {
            let turn = 0,
                targetAlt = groundAt(sp.u) + HOVER,
                wantSpeed = 0
            const boost = keys.has("ShiftLeft") || keys.has("ShiftRight")
            if (pilot.mode === "manual") {
                const f =
                    (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) -
                    (keys.has("KeyS") || keys.has("ArrowDown") ? 0.5 : 0)
                const s =
                    (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0) -
                    (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0)
                wantSpeed = f * (boost ? 0.42 : 0.26)
                sdNum(sp, "w", s * 1.6, 0.18, dt)
                turn = sp.w
                sp.h.applyAxisAngle(sp.u, turn * dt)
                sp.h = tangentTo(sp.u, sp.h)
                if (!keys.size && Math.abs(sp.speed) < 0.01)
                    pilot = { mode: "hover" }
            } else if (pilot.mode === "wander") {
                wantSpeed = 0.07
                sdNum(sp, "w", 0.12, 0.6, dt)
                turn = sp.w
                sp.h.applyAxisAngle(sp.u, turn * dt)
                sp.h = tangentTo(sp.u, sp.h)
            } else if (pilot.mode === "takeoff") {
                pilot.t += dt
                sp.legs = damp(sp.legs, 0, 5, dt)
                targetAlt += 0.8
                if (pilot.t > (reduced ? 0.05 : 0.9)) {
                    sp.landed = false
                    pilot =
                        pilot.next === "goto"
                            ? {
                                  mode: "goto",
                                  target: pilot.target,
                                  key: pilot.key,
                                  t: 0,
                              }
                            : { mode: "hover" }
                }
            } else if (pilot.mode === "goto") {
                const ang = sp.u.angleTo(pilot.target)
                turn = steerTowards(pilot.target, 1.5, dt)
                const facing = clamp(
                    sp.h.dot(tangentTo(sp.u, pilot.target)),
                    0,
                    1
                )
                wantSpeed =
                    (reduced ? 1.2 : clamp(ang * 1.2, 0.05, 0.36)) *
                    (0.25 + 0.75 * facing)
                targetAlt += Math.min(5, ang * 5) * smooth(0.02, 0.25, ang) // fly higher over long hops
                if (ang < 0.035)
                    pilot = pilot.key
                        ? {
                              mode: "land",
                              key: pilot.key,
                              t: 0,
                              target: pilot.target,
                          }
                        : { mode: "hover" }
            } else if (pilot.mode === "land") {
                const p = places.find((x) => x.key === pilot.key)
                pilot.t = Math.min(1, pilot.t + dt / (reduced ? 0.2 : 1.6))
                const e = easeIO(pilot.t),
                    ang = sp.u.angleTo(p.padDir)
                // keep gliding in (speed carries over from the approach and fades out), then settle and turn to face the building
                if (ang > 0.012) {
                    turn = steerTowards(p.padDir, 1.2, dt)
                    wantSpeed =
                        Math.min(0.05, ang * 1.4) *
                        (0.4 +
                            0.6 *
                                clamp(
                                    sp.h.dot(tangentTo(sp.u, p.padDir)),
                                    0,
                                    1
                                ))
                } else {
                    sp.u.lerp(p.padDir, 1 - Math.exp(-5 * dt)).normalize()
                    turn = steerTowards(
                        tmpV2.copy(sp.u).multiplyScalar(0.001).add(p.padFwd),
                        1.0,
                        dt
                    )
                }
                targetAlt = lerp(
                    groundAt(sp.u) + HOVER,
                    p.padWorld.length() + 0.95,
                    e
                )
                sp.legs = damp(sp.legs, 1, 4, dt)
                if (pilot.t >= 1 && sp.u.angleTo(p.padDir) < 0.01) {
                    pilot = { mode: "landed", key: p.key }
                    sp.landed = true
                    if (!state.docked) {
                        state.docked = p.key
                        emit("arrive", p.key)
                        chime()
                    }
                }
            } else if (pilot.mode === "landed") {
                const p = places.find((x) => x.key === pilot.key)
                targetAlt = p.padWorld.length() + 0.95
                sp.legs = damp(sp.legs, 1, 4, dt)
            }
            // never fly through a building: climb over it unless we're landing on its pad
            if (pilot.mode !== "land" && pilot.mode !== "landed")
                for (const p of places) {
                    const a = sp.u.angleTo(p.dir)
                    if (a < 0.3)
                        targetAlt = Math.max(
                            targetAlt,
                            groundAt(p.dir) +
                                p.height +
                                2.2 * smooth(0.3, 0.12, a) +
                                0.4
                        )
                }
            // speed and height ride on springs: they keep their momentum when the pilot mode changes, so nothing jolts
            sdNum(sp, "speed", wantSpeed, pilot.mode === "goto" ? 0.6 : 0.4, dt)
            if (Math.abs(sp.speed) > 1e-5)
                moveOnSphere((sp.speed * dt * 30) / sp.alt)
            sp.turn = damp(sp.turn, turn, 4, dt)
            sdNum(
                sp,
                "alt",
                targetAlt,
                pilot.mode === "landed"
                    ? 0.25
                    : pilot.mode === "land"
                      ? 0.45
                      : 0.55,
                dt
            )
            const bob =
                sp.landed || reduced ? 0 : Math.sin(uTime.value * 1.6) * 0.12
            ship.position.copy(sp.u).multiplyScalar(sp.alt + bob)
            basis.makeBasis(
                tmpV.crossVectors(sp.u, sp.h).normalize(),
                sp.u,
                sp.h
            )
            ship.quaternion.setFromRotationMatrix(basis)
            sp.roll = damp(
                sp.roll,
                -sp.turn * 0.32 * clamp(Math.abs(sp.speed) * 6, 0.2, 1),
                3,
                dt
            )
            sp.pitch = damp(
                sp.pitch,
                -clamp(sp.speed * 0.6, -0.12, 0.18),
                3,
                dt
            )
            shipBody.rotation.set(sp.pitch, 0, sp.roll)
            legs.scale.y = Math.max(0.01, sp.legs)
            thrMat.emissiveIntensity =
                1.6 + Math.abs(sp.speed) * 9 - (sp.landed ? 1 : 0)
            trailAcc += dt * Math.abs(sp.speed) * 60
            while (trailAcc > 1 && !sp.landed) {
                trailAcc -= 1
                const tr = trail[trailI++ % trail.length]
                tr.life = 1
                tr.s.visible = true
                shipBody.localToWorld(
                    tr.s.position.set((trailI % 2 ? 1 : -1) * 0.82, -0.18, -1.7)
                )
            }
            trail.forEach((t) => {
                if (!t.s.visible) return
                t.life = Math.max(0, t.life - dt * 1.4)
                t.s.material.opacity = t.life * 0.55
                t.s.scale.setScalar(0.3 + (1 - t.life) * 0.9)
                t.s.visible = t.life > 0.01
            })
            if (audio) {
                audio.eg.gain.setTargetAtTime(
                    soundOn ? clamp(Math.abs(sp.speed) * 0.5, 0, 0.12) : 0,
                    audio.ctx.currentTime,
                    0.3
                )
                audio.eng.frequency.setTargetAtTime(
                    60 + Math.abs(sp.speed) * 140,
                    audio.ctx.currentTime,
                    0.3
                )
            }
        }

        // ---------- camera
        // docked shot: in front of the facade, ~60° off vertical, the ship on its pad in the foreground
        const viewOf = (p) => {
            const n = p.dir,
                b = n.clone().multiplyScalar(groundAt(n))
            const fwd = new THREE.Vector3(0, 0, 1)
                .applyQuaternion(p.group.quaternion)
                .normalize()
            const side = new THREE.Vector3().crossVectors(n, fwd).normalize()
            const t = 1.1,
                w = n
                    .clone()
                    .multiplyScalar(Math.cos(t))
                    .addScaledVector(fwd, Math.sin(t) * 0.92)
                    .addScaledVector(side, Math.sin(t) * 0.38)
                    .normalize()
            const look = b
                .clone()
                .addScaledVector(n, p.height * 0.35)
                .addScaledVector(fwd, 2.4)
            const dist = (23 + p.height * 1.6) * (W < 810 ? 1.5 : 1)
            return {
                pos: look.clone().addScaledVector(w, dist),
                look,
                up: n.clone(),
            }
        }
        const camPos = new THREE.Vector3(0, 30, 160),
            camLook = new THREE.Vector3(),
            camUp = new THREE.Vector3(0, 1, 0)
        const want = {
            pos: new THREE.Vector3(),
            look: new THREE.Vector3(),
            up: new THREE.Vector3(),
        }
        const axisV = new THREE.Vector3()
        // springs: camera direction around the planet + radius, look point, up vector, chase heading
        const spr = {
            dir: new THREE.Vector3(),
            dirW: new THREE.Vector3(),
            r: 0,
            look: new THREE.Vector3(),
            lookV: new THREE.Vector3(),
            up: new THREE.Vector3(),
            upW: new THREE.Vector3(),
            hd: new THREE.Vector3(0, 0, 1),
            hdW: new THREE.Vector3(),
            init: false,
            kind: "",
            tr: 0,
        }
        const rv = new THREE.Vector3(),
            rv2 = new THREE.Vector3()
        // rotate unit vector v toward unit vector t with a critically damped spring on the rotation (w = angular velocity vector)
        function sdRot(v, w, t, st, dt) {
            const a = v.angleTo(t)
            rv.crossVectors(v, t)
            if (rv.lengthSq() < 1e-12) rv.set(0, 0, 0)
            else rv.normalize().multiplyScalar(a) // error as rotation vector
            const [k, e] = sdK(st, dt)
            rv2.copy(w).addScaledVector(rv, -k).multiplyScalar(dt) // temp = (w + k*change)*dt with change = -err
            w.addScaledVector(rv2, -k).multiplyScalar(e)
            // new change = (change + temp)*e  ->  rotation applied = newChange - change
            const nc = rv2.sub(rv).multiplyScalar(e),
                step = nc.add(rv),
                sa = step.length()
            if (sa > 1e-7) v.applyAxisAngle(step.divideScalar(sa), sa)
            v.normalize()
        }
        function sdVec(v, vel, t, st, dt) {
            const [k, e] = sdK(st, dt)
            rv.copy(v).sub(t) // change
            rv2.copy(vel).addScaledVector(rv, k).multiplyScalar(dt) // temp
            vel.addScaledVector(rv2, -k).multiplyScalar(e)
            v.copy(t).add(rv.add(rv2).multiplyScalar(e))
        }
        const sunS = {
            init: false,
            v: new THREE.Vector3(),
            w: new THREE.Vector3(),
            ext: 28,
            extV: 0,
            x: new THREE.Vector3(),
            y: new THREE.Vector3(),
            up: new THREE.Vector3(0, 1, 0),
            f: new THREE.Vector3(),
        }
        function updateCamera(dt) {
            cam.yaw = damp(cam.yaw, cam.yawT, 4, dt)
            cam.pitch = damp(cam.pitch, cam.pitchT, 4, dt)
            cam.zoom = damp(cam.zoom, cam.zoomT, 4, dt)
            if (!pointers.size && Math.abs(sp.speed) > 0.05)
                cam.yawT = damp(cam.yawT, 0, 0.8, dt)
            const docked = !!state.docked
            if (!spr.init) {
                spr.init = true
                spr.dir.copy(camPos).normalize()
                spr.r = camPos.length()
                spr.look.copy(camLook)
                spr.up.copy(camUp).normalize()
                spr.hd.copy(sp.h)
            }
            // the camera's idea of the ship heading lags the real one, so turns read as a slow arc, not a whip
            // on a trip the camera faces the destination (the ship banks round in front of it); otherwise it trails the ship's heading
            const trip =
                (pilot.mode === "goto" || pilot.mode === "takeoff") &&
                pilot.target &&
                sp.u.angleTo(pilot.target) > 0.06
            const hdT = trip ? tangentTo(sp.u, pilot.target) : sp.h
            if (trip !== spr.trip) {
                spr.trip = trip
                spr.hdSt = 1.6
            } // retarget gently
            spr.hdSt = Math.max(0.6, (spr.hdSt || 0.6) - dt * 0.5)
            if (isFinite(hdT.x)) sdVec(spr.hd, spr.hdW, hdT, spr.hdSt, dt)
            spr.hd.copy(tangentTo(sp.u, spr.hd))
            let st = 0.5 // smooth time (s)
            const kind =
                docked || pilot.mode === "land"
                    ? "dock"
                    : state.mode === "overview"
                      ? "ov"
                      : "chase"
            if (kind !== spr.kind) {
                if (spr.kind) {
                    spr.tr = 1
                    spr.trAmt = spr.kind === "ov" || kind === "ov" ? 2.1 : 1.3
                }
                spr.kind = kind
            }
            spr.tr = Math.max(0, spr.tr - dt / 2.8)
            if (kind === "dock") {
                const v = viewOf(
                    places.find((x) => x.key === (state.docked || pilot.key))
                )
                want.pos.copy(v.pos)
                want.look.copy(v.look)
                want.up.copy(v.up)
                st = 1.0
            } else if (state.mode === "overview") {
                if (!pointers.size && !reduced) cam.ovAz -= dt * 0.03
                const ce = Math.cos(cam.ovEl)
                want.pos
                    .set(
                        Math.sin(cam.ovAz) * ce,
                        Math.sin(cam.ovEl),
                        Math.cos(cam.ovAz) * ce
                    )
                    .multiplyScalar(cam.ovDist * cam.intro)
                want.look.set(0, 0, 0)
                want.up.set(0, 1, 0)
                st = 0.8
            } else {
                // chase: behind and above the ship, horizon curving away
                const back = tmpV.copy(spr.hd).applyAxisAngle(sp.u, cam.yaw)
                const d = 14 * cam.zoom,
                    hgt = (6 + cam.pitch * 7) * cam.zoom
                want.pos
                    .copy(ship.position)
                    .addScaledVector(back, -d)
                    .addScaledVector(sp.u, hgt)
                want.look
                    .copy(ship.position)
                    .addScaledVector(back, 6)
                    .addScaledVector(sp.u, 0.6)
                want.up.copy(sp.u)
                st = 0.42
            }
            // big moves between views get extra time, easing in and out; then the spring tightens again
            const tr = spr.tr * spr.tr * (3 - 2 * spr.tr)
            // move around the planet on a sphere so the camera never cuts through it
            const r1 = want.pos.length(),
                d1 = tmpV2.copy(want.pos).divideScalar(r1 || 1)
            // the further the camera has to travel, the slower it goes — long moves stay calm all the way
            const far = Math.min(
                2.4,
                spr.dir.angleTo(d1) * 2.4 + Math.abs(spr.r - r1) / 35
            )
            st += Math.max(tr * (spr.trAmt || 1.3), far)
            sdRot(spr.dir, spr.dirW, d1, st, dt)
            sdNum(spr, "r", r1, st * 1.1, dt)
            camPos.copy(spr.dir).multiplyScalar(Math.max(spr.r, R + 3))
            sdVec(spr.look, spr.lookV, want.look, st * 0.85, dt)
            camLook.copy(spr.look)
            sdRot(spr.up, spr.upW, want.up.normalize(), st * 1.2, dt)
            camUp.copy(spr.up)
            camera.position.copy(camPos)
            camera.up.copy(camUp)
            camera.lookAt(camLook)
            const wantX = docked && W >= 810 ? Math.min(220, W * 0.17) : 0,
                wantY = docked && W < 810 ? Hh * 0.27 : 0
            sdNum(cam, "vx", wantX, 0.7, dt)
            sdNum(cam, "vy", wantY, 0.7, dt)
            if (Math.abs(cam.vx) > 0.5 || Math.abs(cam.vy) > 0.5)
                camera.setViewOffset(W, Hh, cam.vx, cam.vy, W, Hh)
            else if (camera.view) camera.clearViewOffset()
            sky.position.copy(camera.position)
            // key light from over the viewer's shoulder; shadows focused where we look
            const ov = state.mode === "overview" && !docked
            const focus = ov ? axisV.set(0, 0, 0) : camLook
            const cdir = tmpV.copy(camera.position).sub(camLook).normalize()
            const sdir = tmpV2
                .copy(cdir)
                .applyAxisAngle(camUp, 0.85)
                .addScaledVector(camUp, 0.9)
                .normalize()
            // the light drifts slowly after the camera (never frame-locked to it), so shadows don't swim
            if (!sunS.init) {
                sunS.init = true
                sunS.v.copy(sdir)
                sunS.ext = ov ? R * 1.35 : 28
            }
            sdRot(sunS.v, sunS.w, sdir, 1.4, dt)
            sdNum(sunS, "ext", ov ? R * 1.35 : 28, 0.9, dt)
            const ext = sunS.ext,
                sc = sun.shadow.camera
            if (Math.abs(sc.right - ext) > 1e-3) {
                sc.left = -ext
                sc.right = ext
                sc.top = ext
                sc.bottom = -ext
                sc.near = 20
                sc.far = 260
                sc.updateProjectionMatrix()
            }
            // snap the shadow frustum to whole shadow-map texels: edges stay put instead of shimmering as we move
            const lz = sunS.v,
                lx = sunS.x.crossVectors(sunS.up, lz)
            if (lx.lengthSq() < 1e-6) lx.set(1, 0, 0)
            lx.normalize()
            const ly = sunS.y.crossVectors(lz, lx),
                texel = (2 * ext) / sun.shadow.mapSize.x
            const fx = focus.dot(lx),
                fy = focus.dot(ly)
            const snapped = sunS.f
                .copy(focus)
                .addScaledVector(lx, Math.round(fx / texel) * texel - fx)
                .addScaledVector(ly, Math.round(fy / texel) * texel - fy)
            sun.position.copy(snapped).addScaledVector(lz, 120)
            sun.target.position.copy(snapped)
            rim.position
                .copy(focus)
                .addScaledVector(cdir, -100)
                .addScaledVector(camUp, 40)
            if (tiltH) {
                const amt = ov ? 0 : docked ? 1 : 0.6
                tiltH.uniforms.uAmt.value = damp(
                    tiltH.uniforms.uAmt.value,
                    amt,
                    2,
                    dt
                )
                tiltH.uniforms.uFocus.value = docked && W < 810 ? 0.72 : 0.47
            }
        }
        const proj = new THREE.Vector3(),
            camDir = new THREE.Vector3()
        function updateLabels() {
            camDir.copy(camera.position).normalize()
            places.forEach((p, i) => {
                const el = labelEls[i]
                const facing = p.dir.dot(camDir)
                proj.copy(p.top).project(camera)
                if (!el._hw || el._hw < 20)
                    el._hw = (el.offsetWidth || 120) / 2 + 8
                const rx = ((proj.x + 1) / 2) * W,
                    ry = ((1 - proj.y) / 2) * Hh,
                    off = proj.z > 1 || rx < 0 || rx > W || ry < 0 || ry > Hh
                const x = clamp(rx, el._hw, W - el._hw),
                    y = clamp(ry, 60, Hh - 20)
                const show =
                    facing > 0.12 &&
                    state.docked !== p.key &&
                    !off &&
                    !(pilot.mode === "land" && pilot.key === p.key)
                const op = show ? clamp((facing - 0.12) / 0.25, 0, 1) : 0
                if (Math.abs((el._op ?? -1) - op) > 0.02) {
                    el._op = op
                    el.style.opacity = String(op)
                    el.style.pointerEvents = op > 0.3 ? "auto" : "none"
                    el.tabIndex = op > 0.3 ? 0 : -1
                }
                el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`
            })
        }

        // ---------- loop
        let readyFrames = 0
        function enter(sound) {
            if (entered) return
            entered = true
            loaded = 1
            cam.intro = 1
            emit("loaded")
            try {
                win.sessionStorage.setItem("planet-seen", "1")
            } catch (e) {}
            if (sound && o.sound) setSound(true)
            if (pendingDock) {
                const k = pendingDock
                pendingDock = null
                emit("arrive", k)
            }
        }
        let last = performance.now(),
            loaded = 0,
            raf = 0,
            lastPal = -1,
            frames = 0,
            ftAcc = 0,
            tier = 2,
            idleFor = 0,
            skipOdd = false
        let seen = false,
            pendingDock = null
        try {
            seen = win.sessionStorage.getItem("planet-seen") === "1"
        } catch (e) {}
        // frame pacing: an even 60 fps looks smoother than a rate that wobbles between 60 and 120
        const pace = { n: 0, half: false, deltas: [], prev: 0 }
        function frame(now) {
            raf = win.requestAnimationFrame(frame)
            const vd = now - (pace.prev || now)
            pace.prev = now
            if (vd > 0 && vd < 100) {
                pace.deltas.push(vd)
                if (pace.deltas.length > 120) pace.deltas.shift()
            }
            pace.n++
            if (pace.half && pace.n & 1) return
            const dt = clamp((now - last) / 1000, 0, 0.05)
            last = now
            if (!visible || doc.hidden) return
            uTime.value += dt
            state.nightT = damp(state.nightT, state.night, 2, dt)
            if (Math.abs(state.nightT - lastPal) > 1e-4) {
                applyPalette(state.nightT)
                lastPal = state.nightT
            }
            updateShip(dt)
            updateCamera(dt)
            if (win.__tpRec) {
                proj.copy(ship.position).project(camera)
                const sd = tmpV
                    .copy(sun.position)
                    .sub(sun.target.position)
                    .normalize()
                win.__tpRec.push([
                    now,
                    camPos.x,
                    camPos.y,
                    camPos.z,
                    (proj.x * W) / 2,
                    (proj.y * Hh) / 2,
                    sd.x,
                    sd.y,
                    sd.z,
                    camLook.x,
                    camLook.y,
                    camLook.z,
                    dt,
                    sp.alt,
                    groundAt(sp.u),
                    sp.pitch,
                    sp.roll,
                    pilot.mode,
                    state.mode + (state.docked ? "/D" : ""),
                ])
            }
            cloudShells.forEach((c) => (c.grp.rotation.y += c.sp * dt))
            const cloudT =
                state.mode === "overview" ? 1 : state.docked ? 0 : 0.85
            puffMat.opacity = damp(puffMat.opacity, cloudT, 2.2, dt)
            const cv = puffMat.opacity > 0.02
            cloudShells.forEach((c) => (c.grp.visible = cv))
            puffMat.depthWrite = puffMat.opacity > 0.95
            moonPivot.rotation.y += dt * 0.01
            birdPivot.rotation.y += dt * 0.08
            birds.forEach(
                (b, i) =>
                    (b.scale.y =
                        0.3 + Math.abs(Math.sin(uTime.value * 8 + i)) * 0.4)
            )
            turbines.forEach((t) => (t.hub.rotation.z += dt * t.sp))
            boats.forEach((b) => {
                const axis = tmpV.crossVectors(b.u, b.h).normalize(),
                    nu = b.u.clone().applyAxisAngle(axis, b.sp * dt)
                if (radiusAt(nu) > R - 0.35)
                    b.h.applyAxisAngle(b.u, Math.PI * 0.6)
                else {
                    b.u.copy(nu)
                    b.h.applyAxisAngle(axis, b.sp * dt)
                }
                b.h = tangentTo(b.u, b.h)
                b.g.position
                    .copy(b.u)
                    .multiplyScalar(
                        R +
                            0.12 +
                            Math.sin(uTime.value * 1.5 + b.sp * 100) * 0.04
                    )
                basis.makeBasis(
                    tmpV2.crossVectors(b.u, b.h).normalize(),
                    b.u,
                    b.h
                )
                b.g.quaternion.setFromRotationMatrix(basis)
            })
            navLights.forEach((l, i) => {
                l.material.emissiveIntensity =
                    Math.sin(uTime.value * 3.2 + i * 1.7) > 0.6 ? 4 : 0.6
            })
            places.forEach((p) => {
                const u = p.group.userData
                if (u.dome && !reduced) u.dome.rotation.y += dt * 0.08
                if (u.lamp)
                    u.lamp.material.emissiveIntensity =
                        1 + (0.5 + 0.5 * Math.sin(uTime.value * 2.6)) * 2.5
            })
            updateLabels()
            if (ctrlEl) {
                const hide = !!state.docked && W < 810
                if (ctrlEl._h !== hide) {
                    ctrlEl._h = hide
                    ctrlEl.style.opacity = hide ? "0" : "1"
                    ctrlEl.style.pointerEvents = hide ? "none" : "auto"
                }
            }
            if (audio && soundOn && audio.ctx.currentTime > audio.next) {
                chime()
                audio.next = audio.ctx.currentTime + 9 + Math.random() * 9
            }
            if (composer) composer.render(dt)
            else renderer.render(scene, camera)
            if (gate && !readySent) {
                readyFrames++
                if (readyFrames === 2) emit("progress", null, { p: 0.8 })
                if (readyFrames >= 8 && (kitDone || uTime.value > 4)) {
                    readySent = true
                    win.__planet.ready = true
                    emit("progress", null, { p: 1 })
                    emit("ready")
                }
            }
            if (gate && !entered) {
                /* waiting behind the loader */
            } else if (loaded < 1) {
                loaded = Math.min(1, loaded + dt * (seen ? 4 : 1.1))
                loadBar.style.width = Math.round(loaded * 100) + "%"
                loadIn.setAttribute(
                    "aria-valuenow",
                    String(Math.round(loaded * 100))
                )
                if (loaded >= 1) {
                    loadIn.style.opacity = "0"
                    loadIn.style.transform = "translateY(-8px)"
                    setTimeout(() => {
                        loader.style.opacity = "0"
                        loader.style.pointerEvents = "none"
                    }, 250)
                    setTimeout(() => loader.remove(), 1300)
                    emit("loaded")
                    try {
                        win.sessionStorage.setItem("planet-seen", "1")
                    } catch (e) {}
                    if (pendingDock) {
                        const k = pendingDock
                        pendingDock = null
                        emit("arrive", k)
                    }
                }
            }
            if (loaded >= 1 && uTime.value > 4) {
                frames++
                ftAcc += dt
            } // measure only after warm-up (shader compile, texture uploads)
            if (frames === 150) {
                const avg = ftAcc / frames
                // vsync interval = typical raw rAF gap; "missed" = frames that took clearly longer than that
                const ds = pace.deltas.slice().sort((a, b) => a - b),
                    vs = ds.length ? ds[Math.floor(ds.length * 0.25)] : 16.7
                const miss = ds.length
                    ? ds.filter((d) => d > vs * 1.6).length / ds.length
                    : 0
                if (!pace.half && vs < 12 && miss > 0.08) {
                    pace.half = true
                    emit("quality", null, { tier, dpr, pacing: "60" })
                } else if (miss > 0.15 && (pace.half || vs >= 12) && tier > 0) {
                    tier--
                    if (tier === 1 && composer) {
                        composer = null
                        tiltH = null
                    } else {
                        composer = null
                        dpr = Math.max(0.85, dpr * 0.8)
                        renderer.setPixelRatio(dpr)
                        resize()
                    }
                    emit("quality", null, { tier, dpr })
                } else if (avg > 1 / 30 && tier > 0) {
                    tier--
                    if (tier === 1 && composer) {
                        composer = null
                        tiltH = null
                    } else {
                        composer = null
                        dpr = Math.max(0.85, dpr * 0.8)
                        renderer.setPixelRatio(dpr)
                        resize()
                    }
                    emit("quality", null, { tier, dpr })
                }
                frames = 0
                ftAcc = 0
                pace.deltas.length = 0
            }
        }

        // ---------- start: overview looking at the ship (or straight onto a pad when the URL has #key)
        {
            const d = sp.u.clone()
            cam.ovAz = Math.atan2(d.x, d.z) - 0.35
            cam.ovEl = clamp(Math.asin(d.y) * 0.8, -0.6, 0.8)
            const ce = Math.cos(cam.ovEl)
            camPos
                .set(
                    Math.sin(cam.ovAz) * ce,
                    Math.sin(cam.ovEl),
                    Math.cos(cam.ovAz) * ce
                )
                .multiplyScalar(cam.ovDist * (reduced || seen ? 1 : 1.45))
            if (gate && !reduced && !seen) cam.intro = 1.45
        }
        const keyFromHash = () => {
            const h = (win.location.hash || "").replace("#", "")
            return places.some((p) => p.key === h) ? h : null
        }
        const h0 = o.interactive && keyFromHash()
        if (h0) {
            const p = places.find((x) => x.key === h0)
            quickLand(p)
            pilot = { mode: "landed", key: h0 }
            sp.landed = true
            sp.legs = 1
            sp.alt = p.padWorld.length() + 0.95
            state.docked = h0
            state.started = true
            setMode("chase")
            const v = viewOf(p)
            camPos.copy(v.pos)
            camLook.copy(v.look)
            camUp.copy(v.up)
            const g = (win.__planet = win.__planet || {})
            g.active = true
            g.started = true
            g.docked = h0
            emit("start")
            if (tip) tip.style.opacity = "0"
            pendingDock = h0
        }
        const onHash = (e) => {
            const d = e.detail || {}
            if (!o.interactive) return
            try {
                if (d.type === "arrive" && win.location.hash !== "#" + d.key)
                    win.history.pushState(win.history.state, "", "#" + d.key)
                if (d.type === "leave")
                    setTimeout(() => {
                        if (!state.docked && win.location.hash)
                            win.history.replaceState(
                                win.history.state,
                                "",
                                win.location.pathname + win.location.search
                            )
                    }, 0)
            } catch (err) {}
        }
        win.addEventListener(EVT, onHash)
        const onPop = () => {
            const k = keyFromHash()
            if (k) visit(k)
            else if (state.docked) close()
        }
        win.addEventListener("popstate", onPop)

        applyPalette(state.nightT)
        raf = win.requestAnimationFrame(frame)
        try {
            if (win.localStorage.getItem("planet-sound") === "1" && o.sound)
                setSound(true)
        } catch (e) {}

        return {
            command: (d) => onCmd({ detail: d }),
            info: () => ({
                hdDot: +spr.hd.dot(sp.h).toFixed(2),
                speed: +sp.speed.toFixed(3),
                pm: pilot.mode,
                cam: camera.position.toArray().map((v) => +v.toFixed(1)),
                look: camLook.toArray().map((v) => +v.toFixed(1)),
                fov: camera.fov,
                ov: cam.ovDist,
                fit: cam.fitDist,
                calls: renderer.info.render.calls,
                triangles: renderer.info.render.triangles,
                dpr,
                tier,
                post: !!composer,
                mode: state.mode,
                pilot: pilot.mode,
            }),
            destroy() {
                state.destroyed = true
                if (win.__planet) {
                    win.__planet.ready = false
                    win.__planet.progress = 0
                    win.__planet.entered = false
                }
                win.cancelAnimationFrame(raf)
                ro.disconnect()
                io.disconnect()
                win.removeEventListener("keydown", onKey)
                win.removeEventListener("keyup", onKeyUp)
                win.removeEventListener(EVT + ":command", onCmd)
                win.removeEventListener(EVT, onHash)
                win.removeEventListener("popstate", onPop)
                if (audio && audio.ctx.state !== "closed")
                    void audio.ctx.close().catch(() => {})
                scene.traverse((m) => {
                    if (m.geometry) m.geometry.dispose()
                    if (m.material)
                        (Array.isArray(m.material)
                            ? m.material
                            : [m.material]
                        ).forEach((x) => {
                            x.map && x.map.dispose()
                            x.dispose()
                        })
                })
                if (composer && composer.dispose) composer.dispose()
                renderer.dispose()
                root.remove()
                const g = win.__planet
                if (g) {
                    g.active = false
                    g.docked = null
                }
            },
        }
    }

    return createTinyPlanet
}

export default function TinyPlanet(inputProps) {
    const props = { ...TINY_PLANET_DEFAULTS, ...inputProps }
    const ref = useRef(null)
    const [err, setErr] = useState(null)
    const [ready, setReady] = useState(false)
    const images = [props.image1, props.image2, props.image3]
        .map((i) => (i && (i.src || i)) || null)
        .filter(Boolean)
    const places = [
        { key: "about", label: props.aboutLabel, title: props.aboutTitle },
        { key: "work", label: props.workLabel, title: props.workTitle },
        {
            key: "journal",
            label: props.journalLabel,
            title: props.journalTitle,
        },
        {
            key: "contact",
            label: props.contactLabel,
            title: props.contactTitle,
        },
    ]
    const sig = JSON.stringify([
        images,
        places,
        props.accent,
        props.ink,
        props.timeOfDay,
        props.controls,
        props.labels,
        props.sound,
        props.loaderTitle,
        props.loaderSubtitle,
        props.loaderMark,
    ])
    useEffect(() => {
        let eng = null,
            dead = false
        ;(async () => {
            try {
                if (!THREE) await loadThree()
                if (dead || !ref.current) return
                progress(0.66)
                const create = boot.call(null)
                eng = create(
                    ref.current,
                    {
                        places,
                        images,
                        accent: props.accent,
                        ink: props.ink,
                        timeOfDay: props.timeOfDay,
                        controls: props.controls,
                        labels: props.labels,
                        sound: props.sound,
                        interactive: true,
                        hint: true,
                        font: "500 14px 'General Sans', 'Inter', system-ui, sans-serif",
                        loaderTitle: props.loaderTitle,
                        loaderSubtitle: props.loaderSubtitle,
                        loaderMark: props.loaderMark,
                        quality: "auto",
                        kitData: loadKit(),
                        gate: "auto",
                    },
                    DEPS
                )
                progress(0.72)
                setReady(true)
            } catch (e) {
                setErr(String((e && e.message) || e))
            }
        })()
        return () => {
            dead = true
            eng && eng.destroy()
        }
    }, [sig])
    return (
        <div
            ref={ref}
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                overflow: "hidden",
                background: "#EEEBE4",
                ...props.style,
            }}
        >
            {!ready && props.loaderTitle ? (
                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        inset: 0,
                        display: "grid",
                        placeItems: "center",
                        zIndex: 6,
                        pointerEvents: "none",
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: 14,
                        }}
                    >
                        {props.loaderMark !== false ? (
                            <svg
                                viewBox="0 0 64 64"
                                style={{
                                    width: 46,
                                    height: 46,
                                    marginBottom: 4,
                                }}
                            >
                                <circle
                                    cx="32"
                                    cy="34"
                                    r="17"
                                    fill="none"
                                    stroke={props.ink}
                                    strokeWidth="4"
                                />
                                <ellipse
                                    cx="32"
                                    cy="34"
                                    rx="29"
                                    ry="9"
                                    fill="none"
                                    stroke={props.accent}
                                    strokeWidth="4"
                                    transform="rotate(-18 32 34)"
                                />
                                <circle
                                    cx="32"
                                    cy="34"
                                    r="6"
                                    fill={props.accent}
                                />
                            </svg>
                        ) : null}
                        <div
                            style={{
                                font: "400 34px/1 'Instrument Serif', 'Times New Roman', serif",
                                color: props.ink,
                            }}
                        >
                            {props.loaderTitle}
                        </div>
                        {props.loaderSubtitle ? (
                            <div
                                style={{
                                    font: "500 14px/1.3 'General Sans', Inter, system-ui, sans-serif",
                                    color: "rgba(20,22,25,.58)",
                                }}
                            >
                                {props.loaderSubtitle}
                            </div>
                        ) : null}
                        <div
                            style={{
                                width: 180,
                                height: 2,
                                marginTop: 12,
                                background: "rgba(20,22,25,.1)",
                                borderRadius: 2,
                            }}
                        />
                    </div>
                </div>
            ) : null}
            {err ? (
                <div
                    style={{
                        position: "absolute",
                        left: 16,
                        bottom: 16,
                        font: "12px system-ui",
                        color: "#141619",
                    }}
                >
                    3D failed to load: {err}
                </div>
            ) : null}
        </div>
    )
}

const TINY_PLANET_DEFAULTS = {
    accent: "#17806D",
    ink: "#141619",
    timeOfDay: "auto",
    controls: true,
    labels: true,
    sound: true,
    loaderTitle: "Ren Okada",
    loaderSubtitle: "Architect · Lisbon",
    loaderMark: true,
    aboutLabel: "Studio",
    aboutTitle: "House",
    workLabel: "Projects",
    workTitle: "Pavilion",
    journalLabel: "Journal",
    journalTitle: "Archive",
    contactLabel: "Contact",
    contactTitle: "Observatory",
}
