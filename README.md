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
| Home | Kame House — native beach island and palms |
| About | Goku’s Childhood Home — tiled-roof home and bamboo garden |
| Projects | Capsule Corp — imported campus and domed headquarters |
| Experience | World Martial Arts Tournament — arena, stands, and entrance |
| Skills | Dende’s Lookout — elevated temple, narrow stem, and courtyard landing |
| Journal | Hyperbolic Time Chamber — ornate chamber and plaza |
| Contact | Capsule Corp Spaceship — landed vessel and boarding ramp |

The supplied `DragonBall_Portfolio_Globe.tsx` is the base for `src/components/planet/DragonBallGlobe.tsx`. All seven landmarks use optimized copies of the supplied GLBs, with fitted foundations, terrain contact, landing pads, and per-site camera framing. The Dragon Ball icons and Nimbus cloud use procedural geometry. Kid Goku and Nimbus use the supplied 416 KB GLB with embedded textures, loaded locally through GLTFLoader. The authored model replaces the procedural capsule. No external model service is required.

## Controls

- WASD or arrow keys: fly Nimbus, taking over immediately from landing or autopilot. Shift: faster.
- Click/tap a landmark or a navigation item: fly near that section and hover.
- When nearby, press Enter or click/tap the landing prompt to approach the pad and land. Arrival requires this explicit action; deep links still open the selected landing.
- Drag: orbit the planet, look around while flying, or orbit a landed destination.
- Scroll/pinch: zoom, including while landed.
- Escape: take off. The globe control returns to the overview.
- The small transparent vertical controls at the lower left show keyboard help, change the view, toggle day/night, and enable ambient synthesized sound.
- URL hashes support direct links and browser history: `#home`, `#about`, `#projects`, `#experience`, `#skills`, `#journal`, `#contact`.

A blue Dragon Ball header follows the supplied reference, with the turtle emblem, yellow brush-shaped active tab, seven section links, and a “Talk to me” Contact shortcut. The footer remains removed. Floating labels, hover tooltips, rings, and gold hover tint are replaced by one solid nearby landing button. The help control links to model credits.

## Customize

- `src/lib/portfolio.ts`: identity, colors, destination labels.
- `src/components/planet/PlanetExperience.tsx`: world, navigation, and intro loader.
- `src/components/planet/WorldNavigation.tsx`: reference-inspired header and scene navigation.
- `src/components/planet/DragonBallGlobe.tsx`: world assembly, lighting, terrain, and flight simulation.
- `src/components/planet/LandmarkModels.ts`: model normalization, material fitting, asynchronous loading, and disposal.
- `src/lib/landmarks.ts`: landmark mapping, scale, orientation, foundations, landing pads, and framing.
- `public/models/landmarks/`: optimized GLBs, optimization manifest, and creator credits.
- `src/components/planet/NimbusCloud.ts`: sculpted golden Nimbus, spiral details, and attached flowing tail.
- `src/components/planet/PlanetLoader.tsx`: wireframe intro and loading progress.
- `src/components/planet/DragonBall.tsx`: one-through-seven star icons.
- `src/app/globals.css`: theme and responsive layout.
- `public/models/kid-goku-nimbus.glb`: Kid Goku and Nimbus, including textures.
- `public/models/README.md`: original creator, source, and CC BY 4.0 license.

The name and creative-developer label come from the supplied file. Section panels use clearly marked sample projects, experience entries, journal notes, and contact links. Replace them in `src/lib/portfolio-content.ts`; the About portrait is a placeholder. No real project outcomes, employers, dates, or personal contact details are claimed. Project and social preview links intentionally point to example.com.

## Technical notes

- Next.js App Router with a browser-only dynamically imported WebGL scene.
- Framer imports and editor-only code are removed; component defaults work with React 19.
- Three.js 0.165.0 and its add-ons load from the installed package rather than a CDN.
- The optional `PlanetKit.tsx` asset bundle was not supplied; original procedural vegetation is used.
- The imported scene and loader retain `@ts-nocheck`; the surrounding application uses strict TypeScript.
- Audio resume cancellation is handled during React development remounts.
- Daylight is the initial art direction; the night toggle remains available.

## Kid Goku and Nimbus

“Son Goku and Kintoun Nimbus” by [Antouss](https://sketchfab.com/antouss), [source model](https://sketchfab.com/3d-models/son-goku-and-kintoun-nimbus-0e05229282e644ab978d7d9c09ab4ec2), is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The website also displays attribution on `/credits`, linked from the help control. The original GLB binary is preserved; runtime transforms normalize it to the flight controller. The original unlit painted textures are retained.

The loader waits for the character and textures before entry. The rider leans and bobs with flight and hovers over landing pads. Nimbus uses rounded golden lobes, warm outlines, spiral details, and a long attached tapered tail based on the supplied visual reference. The tail gently follows turns; there are no movement particles or smoke. The procedural cloud and a retry action keep the world usable if the character fails to load. Asset cleanup handles asynchronous loads that finish after a development remount or unmount.

## Imported landmarks

The source landmarks total approximately 220 MB. Their web copies total approximately 6 MB, with WebP textures and meshoptimizer geometry compression. The original Downloads files are untouched. The runtime decoder is bundled locally, and entry waits until the landmark models are loaded and rendered. Native scene backgrounds are removed to share the same sky, ocean, terrain, and lighting. Dende’s landing pad sits on the courtyard deck; the other pads follow their site surfaces or nearby terrain. Goku and Nimbus are scaled together to suit the imported architecture.

Model credits are available at `/credits` through the help control and in `public/models/landmarks/CREDITS.md`. Dende’s Lookout is CC BY-NC 4.0; the other landmarks are CC BY 4.0, as recorded in their embedded metadata.

Opaque landmarks, terrain, and vegetation share a three-band cel ramp. Saturated blue skies, turquoise water, warm sunlight, and clearer shadows give the scene an anime palette. Goku and Nimbus retain their native proportions under one uniform scale, with adjusted landing height and a larger Kame House site.

Destination picking uses cached model bounds rather than triangle-by-triangle raycasts, with Earth occlusion. Focused scene controls also accept flight keys; focus loss clears held input. The landed camera supports drag and zoom. Generic boats and wind turbines are replaced with ochre, green-topped rock formations. A lightweight ink-edge pass replaces the multi-tap blur.

Interaction regression checks (Node.js 22.18+ for native TypeScript loading): `node --test tests/landmark-interaction.test.mjs`.

The landing prompt uses physical 3D distance to each pad, with a small exit margin to prevent flicker. Flying beneath Dende’s Lookout does not qualify as being near its deck. The prompt hides during landing, while docked, in overview, and when leaving the area. Orbital cloud shells, atmospheric wash, halo/glow sprites, vignette, and film grain have been removed; the sky, cel materials, and subtle ink edges remain.


## Section handbook

Each of the seven destinations opens a parchment-style right panel at 34% of the desktop viewport (360–520 px). The scene fits beside it. On smaller screens the panel becomes a readable drawer with its own scroll area. Select a destination, pause over its 3D model, approach it in free flight, or land to open its notes. Close with × or Escape; WASD flight and planet overview also dismiss the panel.

- Home: welcome illustration and linked exploration quests.
- About: portrait placeholder, one short description, interests, and Projects/Contact shortcuts.
- Projects: three sample project cards with technology tags and clearly marked placeholder links.
- Experience: three editable timeline templates, without invented employers or dates.
- Skills: square icons, All/Web/Cloud/AI filters, and a selected-ability description.
- Journal: three expandable sample notes.
- Contact: placeholder email and social links.

`src/components/planet/SectionPanel.tsx` owns the presentation; `src/lib/portfolio-content.ts` holds replaceable copy and cards. `FieldIcon.tsx` supplies the square-icon illustrations. The scene emits `preview` and `nearby` events as well as `visit`/`arrive`, and intent-aware selection prevents passing landmarks from replacing the requested destination.

## Neighborhood scenery

The supplied Dragon Ball Style Home and Nave de Trunks are optimized into `public/models/scenery/` (about 400 KB combined). Eight seeded roadside home placements and one decorative Trunks ship share two loaded model resources. They do not replace the seven portfolio destinations. Geometry and textures are shared across home copies and disposed when the scene unmounts. Original Downloads files remain unchanged. Creator credits and source licenses are listed on `/credits` and in `public/models/scenery/CREDITS.md`.
