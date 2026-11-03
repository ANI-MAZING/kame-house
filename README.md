# Kame House — Earth Portfolio

A Dragon Ball inspired 3D portfolio built with Next.js, React, and Three.js. Fly Kid Goku on Nimbus around a small procedural Earth, visit seven landmarks, and switch between daylight and night.

This version lives on `feat/dragon-ball-portfolio`. The original planet portfolio remains on `main`.

## Run

Node.js 20.9 or later is required.

```sh
npm install
npm run dev -- --port 3001
```

Open http://127.0.0.1:3001. Without a port override, `npm run dev` uses port 3000.

```sh
npm run typecheck
npm run build
npm start -- --port 3001
```

## The world

| Section | Landmark |
| --- | --- |
| Home | Kami’s Lookout — raised garden platform and temple |
| About | Kame House — pink house, red roof, palms, and a beach island |
| Projects | Capsule Corp — white dome, blue windows, and a yellow tower |
| Experience | Red Ribbon Lab — industrial building, RR sign, and antenna |
| Skills | Korin Tower — tall column and elevated landing deck |
| Journal | Mountain Village — small blue-roofed houses among the rocks |
| Contact | World Tournament — tiled arena and traditional entrance gate |

The supplied `DragonBall_Portfolio_Globe.tsx` is the base for `src/components/planet/DragonBallGlobe.tsx`. The architecture, signs, and Dragon Ball icons use procedural geometry. Kid Goku and Nimbus use the supplied 416 KB GLB with embedded textures, loaded locally through GLTFLoader. The authored model replaces the procedural capsule. No external model service is required.

## Controls

- WASD or arrow keys: fly Nimbus. Shift: faster.
- Click/tap a landmark, its label, or a destination button: fly there and land.
- Click the same destination again during flight: land immediately.
- Drag: orbit the planet or look around while flying.
- Scroll/pinch: zoom.
- Escape: take off. The name or the scouter’s arrow returns to the overview.
- The bottom controls show keyboard help, change the view, toggle day/night, and enable ambient synthesized sound.
- URL hashes support direct links and browser history: `#home`, `#about`, `#projects`, `#experience`, `#skills`, `#journal`, `#contact`.

The radar counts the unique landmarks visited during the current page session. It reports autopilot and landing status from the actual scene events.

## Customize

- `src/lib/portfolio.ts`: identity, colors, destination labels.
- `src/components/planet/PlanetExperience.tsx`: page layout, navigation, radar status.
- `src/components/planet/DragonBallGlobe.tsx`: models, lighting, terrain, flight simulation.
- `src/components/planet/NimbusCloud.ts`: sculpted golden Nimbus, spiral details, and attached flowing tail.
- `src/components/planet/PlanetLoader.tsx`: wireframe intro and loading progress.
- `src/components/planet/DragonBall.tsx`: one-through-seven star icons.
- `src/app/globals.css`: theme and responsive layout.
- `public/models/kid-goku-nimbus.glb`: Kid Goku and Nimbus, including textures.
- `public/models/README.md`: original creator, source, and CC BY 4.0 license.

The name and creative-developer label come from the supplied file. Personal project details, work history, skills, journal entries, and contact information have not been invented. Content panels can listen to the scene’s `planet` events (`arrive` and `leave`) and use `detail.key` to select a section.

## Technical notes

- Next.js App Router with a browser-only dynamically imported WebGL scene.
- Framer imports and editor-only code are removed; component defaults work with React 19.
- Three.js 0.165.0 and its add-ons load from the installed package rather than a CDN.
- The optional `PlanetKit.tsx` asset bundle was not supplied; original procedural vegetation is used.
- The imported scene and loader retain `@ts-nocheck`; the surrounding application uses strict TypeScript.
- Audio resume cancellation is handled during React development remounts.
- Daylight is the initial art direction; the night toggle remains available.

## Kid Goku and Nimbus

“Son Goku and Kintoun Nimbus” by [Antouss](https://sketchfab.com/antouss), [source model](https://sketchfab.com/3d-models/son-goku-and-kintoun-nimbus-0e05229282e644ab978d7d9c09ab4ec2), is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The website also displays attribution in the footer. The original GLB binary is preserved; runtime transforms normalize it to the flight controller. The original unlit painted textures are retained.

The loader waits for the character and textures before entry. The rider leans and bobs with flight and hovers over landing pads. Nimbus uses rounded golden lobes, warm outlines, spiral details, and a long attached tapered tail based on the supplied visual reference. The tail gently follows turns; there are no movement particles or smoke. The procedural cloud and a retry action keep the world usable if the character fails to load. Asset cleanup handles asynchronous loads that finish after a development remount or unmount.
