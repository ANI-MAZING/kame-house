# Kame House

A Next.js portfolio built from the supplied Landfall `TinyPlanet` and `PlanetLoader` components. The original scene, loading animation, ship controls, buildings, day/night lighting, and synthesized sound are preserved.

## Run locally

Requires Node.js 20.9 or later.

```sh
npm install
npm run dev
```

Open http://127.0.0.1:3000. To use another port: `npm run dev -- --port 3001`.

```sh
npm run typecheck
npm run build
npm start
```

## Explore

- Enter the planet through the wireframe loader.
- Fly with WASD or arrow keys; hold Shift to go faster.
- Click or tap a building, its label, or the top navigation to fly there and land.
- Drag to look around; scroll or pinch to zoom.
- Press Escape to take off; use the globe control or the name to return to the overview.
- Toggle day/night and ambient sound with the bottom controls.
- `#about`, `#work`, `#journal`, and `#contact` support direct links and browser navigation.

## Customize

Edit `src/lib/portfolio.ts` for the name, subtitle, accent, and destination labels. The original Ren Okada demo identity is retained until you supply your own content.

| File | Purpose |
| --- | --- |
| `src/app/page.tsx` | Home route |
| `src/app/layout.tsx` | Document metadata and viewport |
| `src/app/globals.css` | Fullscreen layout and navigation |
| `src/components/planet/PlanetExperience.tsx` | Browser-only world, navigation, and loader |
| `src/components/planet/TinyPlanet.tsx` | Original Three.js scene and simulation |
| `src/components/planet/PlanetLoader.tsx` | Original canvas wireframe loader |
| `src/components/planet/PlanetKit.tsx` | Optional vegetation asset data |
| `src/lib/planet-events.ts` | Typed command helper |

The scene dispatches `planet` events such as `visit`, `arrive`, and `leave`. Portfolio content panels can listen for `arrive` and use its `detail.key` to show the corresponding section. They were not present in the supplied source and are not fabricated here.

## Migration notes

- Uses the Next.js App Router, TypeScript, and React 19.
- Framer editor controls and imports were removed. Defaults are applied inside the components for React 19 compatibility.
- Three.js 0.165.0 and its matching add-ons are installed locally rather than fetched from a CDN.
- The WebGL scene loads on the client with `next/dynamic`; the loader can render immediately.
- The supplied scene and loader retain their original `@ts-nocheck` while the surrounding application uses strict TypeScript.
- `PlanetKit.tsx` was not supplied. `KIT = null` activates the scene's original procedural vegetation. Replace it with the original asset bundle if available.
- Fonts use local system fallbacks, so builds do not require a font service.

This is the explorable single-planet portfolio shown in the preview. It does not add multiple orbiting planets or authored portfolio content.
