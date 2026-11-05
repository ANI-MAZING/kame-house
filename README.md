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
- Phones and tablets: hold the bottom W/A/S/D buttons to fly, turn, or brake. Hold W and a direction together to steer while moving. The side gamepad button shows or hides the virtual controls; they appear automatically at widths up to 1024px and on touch devices, including tablets with a trackpad attached. Tablets get larger keys and the toggle has a 44px touch target.
- Touch controls hide while a section or Nimbus chat is open. Releasing or cancelling a touch, hiding the controls, or leaving the page clears held input. Keyboard and touch input can be used together. The pad respects safe areas and moves to the right in short landscape views.
- Click/tap a landmark or a navigation item: fly near that section and hover.
- When nearby, press Enter or click/tap the landing prompt to approach the pad and land. Arrival requires this explicit action; deep links still open the selected landing.
- Drag: orbit the planet, look around while flying, or orbit a landed destination.
- Scroll/pinch: zoom, including while landed.
- Escape: take off. The globe control returns to the overview.
- The small transparent vertical controls at the lower left show keyboard help, change the view, toggle day/night, and enable ambient synthesized sound.
- URL hashes support direct links and browser history: `#home`, `#about`, `#projects`, `#experience`, `#skills`, `#journal`, `#contact`.

A blue Dragon Ball header follows the supplied reference, with the turtle emblem, yellow brush-shaped active tab, seven section links, and a “Talk to me” Contact shortcut. The footer remains removed. Floating labels, hover tooltips, rings, and gold hover tint are replaced by one solid nearby landing button. The help control includes a collapsed list of 3D model sources.

## Customize

- `src/lib/portfolio.ts`: identity, colors, destination labels.
- `src/components/planet/PlanetExperience.tsx`: world, navigation, and intro loader.
- `src/components/planet/WorldNavigation.tsx`: reference-inspired header and scene navigation.
- `src/components/planet/DragonBallGlobe.tsx`: world assembly, lighting, terrain, and flight simulation.
- `src/components/planet/LandmarkModels.ts`: model normalization, material fitting, asynchronous loading, and disposal.
- `src/lib/landmarks.ts`: landmark mapping, scale, orientation, foundations, landing pads, and framing.
- `public/models/landmarks/`: optimized GLBs, optimization manifest, and creator credits.
- `src/components/planet/NimbusCloud.ts`: sculpted golden Nimbus, spiral details, and attached flowing tail.
- `src/components/planet/PlanetLoader.tsx`: bright cloud cover, real loading progress, and automatic reveal.
- `src/components/planet/DragonBall.tsx`: one-through-seven star icons.
- `src/app/globals.css`: theme and responsive layout.
- `public/models/kid-goku-nimbus.glb`: Kid Goku and Nimbus, including textures.
- `public/models/README.md`: original creator, source, and CC BY 4.0 license.

Section content comes from the supplied resume, personal introduction, event references, and the Framer portfolio CMS. Home includes the supplied reversible portrait. About keeps its separate placeholder. The full resume PDF and its phone number are not copied into public assets. Editable profile and event data lives in `src/lib/portfolio-content.ts`; the project catalog lives in `src/lib/project-catalog.ts`.

## Technical notes

Vercel Web Analytics is mounted once in the root layout using `@vercel/analytics/next`. Enable Web Analytics for the Vercel project and deploy to collect visits, page views, referrers, and device/country breakdowns. Development uses the SDK's debug mode. This integration uses ordinary page tracking; it does not send Nimbus input or custom interaction events. The globe's hash-based sections share the `/` page rather than becoming separate Next.js routes. View the dashboard at https://vercel.com/ani-mazings-projects/kame-house/analytics.

The navbar's Dragon Ball visitor badge reads the production visitor total since tracking began from Vercel's [Web Analytics API](https://vercel.com/docs/analytics/web-analytics-api), through `/api/visitors`. It uses the `visitors` metric, not page views or people currently online. Vercel resets its anonymous visitor identifiers daily, so this is Vercel's reported total rather than a count of distinct humans across all days.

To connect the badge, add `VERCEL_ANALYTICS_TOKEN` as a server-side environment variable in the Vercel project's settings and redeploy. Use a Vercel access token that can read this project's analytics. For local development, copy `.env.example` to `.env.local`, set the token, and restart the dev server. Never use a `NEXT_PUBLIC_` prefix or commit the token. The project and team default to `kame-house` and `ani-mazings-projects`; the example lists environment variables for overriding them.

The server caches successful upstream results for five minutes and exposes only `{ visitors }`. The badge refreshes every five minutes while the page is visible. Missing credentials or provider errors show a dash instead of a fabricated count; a previously loaded count is retained if a later refresh fails. The badge stacks above Contact on phones so it does not crowd the name or navigation.

- Next.js App Router with a browser-only dynamically imported WebGL scene.
- Framer imports and editor-only code are removed; component defaults work with React 19.
- Three.js 0.165.0 and its add-ons load from the installed package rather than a CDN.
- The optional `PlanetKit.tsx` asset bundle was not supplied; original procedural vegetation is used.
- The imported scene retains `@ts-nocheck`; the cloud loader and surrounding application use strict TypeScript.
- Audio resume cancellation is handled during React development remounts.
- Daylight is the initial art direction; the night toggle remains available.

## Kid Goku and Nimbus

“Son Goku and Kintoun Nimbus” by [Antouss](https://sketchfab.com/antouss), [source model](https://sketchfab.com/3d-models/son-goku-and-kintoun-nimbus-0e05229282e644ab978d7d9c09ab4ec2), is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The website also displays attribution inline under “3D model sources” in the help control. The original GLB binary is preserved; runtime transforms normalize it to the flight controller. The original unlit painted textures are retained.

The loader waits for the character and textures before entry. Soft mist uses three drifting layers of fractal density, generated once on small canvases and animated with CSS. It dissolves over 2.3 seconds, revealing the entire globe. The uncovered globe holds for 1.1 seconds, then a four-second camera move eases along the planet toward Kame House. The Home handbook opens only at the end of that move. Valid section URLs use the same sequence toward their destination. Explicit navigation, dragging, zooming, or flight can interrupt the introduction; the camera hands its pose back to the normal controls. Reduced-motion settings use a brief fade and omit the travelling zoom. There is no entry button or drafting-sheet screen. Loading progress comes from the world; slow connections get a retry action rather than an artificial completion timer.

The rider leans and bobs with flight and hovers over landing pads. Nimbus uses rounded golden lobes, warm outlines, spiral details, and a long attached tapered tail based on the supplied visual reference. The tail gently follows turns; there are no movement particles or smoke. The procedural cloud and a retry action keep the world usable if the character fails to load. Asset cleanup handles asynchronous loads that finish after a development remount or unmount.

## Imported landmarks

The source landmarks total approximately 220 MB. Their web copies total approximately 6 MB, with WebP textures and meshoptimizer geometry compression. The original Downloads files are untouched. The runtime decoder is bundled locally, and entry waits until the landmark models are loaded and rendered. Native scene backgrounds are removed to share the same sky, ocean, terrain, and lighting. Dende’s landing pad sits on the courtyard deck; the other pads follow their site surfaces or nearby terrain. Goku and Nimbus are scaled together to suit the imported architecture.

Model attribution is available inline in the help control and in `public/models/landmarks/CREDITS.md`; there is no separate Credits page. Dende’s Lookout is CC BY-NC 4.0; the other landmarks are CC BY 4.0, as recorded in their embedded metadata.

Opaque landmarks, terrain, and vegetation share a three-band cel ramp. Saturated blue skies, turquoise water, warm sunlight, and clearer shadows give the scene an anime palette. Goku and Nimbus retain their native proportions under one uniform scale, with adjusted landing height and a larger Kame House site.

Destination picking uses cached model bounds rather than triangle-by-triangle raycasts, with Earth occlusion. Focused scene controls also accept flight keys; focus loss clears held input. The landed camera supports drag and zoom. Generic boats and wind turbines are replaced with ochre, green-topped rock formations. A lightweight ink-edge pass replaces the multi-tap blur.

Interaction regression checks (Node.js 22.18+ for native TypeScript loading): `node --test tests/*.test.mjs`.

The landing prompt uses physical 3D distance to each pad, with a small exit margin to prevent flicker. Flying beneath Dende’s Lookout does not qualify as being near its deck. The prompt hides during landing, while docked, in overview, and when leaving the area. Orbital cloud shells, atmospheric wash, halo/glow sprites, vignette, and film grain have been removed; the sky, cel materials, and subtle ink edges remain.


## Section handbook

Each destination opens a floating parchment card at about 32% of the desktop viewport (350–480 px), inset 20 px from the world edges. Rounded corners, an ink border, and a soft shadow keep it separate from the globe. The card overlays the full-size canvas; opening or closing it does not resize the renderer or change the scene’s aspect ratio. On smaller screens it uses 14 px margins and its own scroll area. Select a destination, deliberately pause the pointer over its stationary 3D model, or land to open its notes. Passing nearby, flying, and releasing a drag never open a popup. Close with × or Escape; WASD flight and planet overview also dismiss it.

- Home: a square portrait card on the left with name, Creative Developer title, and work availability to its right. The supplied Goku illustration is the front; the mountain photo is the back. A small circular button inside the top-right corner flips it on click or keyboard activation, with an immediate swap for reduced motion. Three short summary bullets introduce the developer, interests, products, studio, and supplied builder milestones, followed by linked exploration quests. `homeProfile` in the content file holds the replaceable text. Next.js optimizes image delivery; the photo framing uses CSS so the original is preserved. `ProfilePortrait.tsx` owns the flip interaction.
- About: portrait placeholder, a short resume-based bio, VESIT education, interests, and Projects/Contact shortcuts.
- Projects: Orange first, followed by all eight Framer CMS projects—Folio, SendMyBill, GoGym, Lynk, QKD Xplore, SnapUI, Vorde, and Auspex Enterprises. Cards include real cover images, live links, client/year metadata where supplied, tech stacks, and expandable overview/results copy.
- Experience: Studio Manasi Doshi internship, Google Student Ambassador work, and hackathon awards.
- Skills: square icons, All/Web/Backend/Cloud/AI/Tools filters, and related technologies from the resume.
- Journal: Orange’s launch, founding Hyperlane Studio, the AQVH finals, and Google GenAI mentoring, with original artwork/event photos and expandable field notes. No event dates are invented.
- Contact: the verified email, GitHub, LinkedIn, X/Twitter, and personal website links. Social profiles were checked against the Framer Contacts List; email uses `mailto:` and external destinations open in a new tab.

`src/components/planet/SectionPanel.tsx` owns the presentation; `src/lib/portfolio-content.ts` holds replaceable copy and cards. `FieldIcon.tsx` supplies the square-icon illustrations. `src/lib/section-engagement.ts` accepts only `preview`, `visit`, and `arrive` for popup selection. Passive `nearby` events drive the landing hint only; they cannot open, replace, or reopen a popup. Hover requires a paused pointer, rechecks its target, and is suppressed during flight and drags. Regression tests cover these rules.

Project and event assets were read from the [supplied Framer project](https://framer.com/projects/Aniruddha-Portfolio--CjBI4llk2nYeCehPaSEs-8r7Rg) using the official Framer agent connection. No Framer content was edited or published. Original cover images are stored in `public/images/projects/` and event photos in `public/images/journal/`, delivered through Next.js Image optimization. Orange uses the supplied marketing image and release notes; its 100+ users figure follows the user's newer update rather than the older 50+ figure in the screenshot. Orange remains first in the Home summary and Projects; Home proceeds directly to the exploration quests without a separate product card. Nimbus recognizes the newly imported product names as Projects commands.

## Neighborhood scenery

The supplied Dragon Ball Style Home and Nave de Trunks are optimized into `public/models/scenery/` (about 400 KB combined). Eight seeded roadside home placements and one decorative Trunks ship share two loaded model resources. They do not replace the seven portfolio destinations. Geometry and textures are shared across home copies and disposed when the scene unmounts. Original Downloads files remain unchanged. Creator attribution and source licenses are listed inline in the help control and in `public/models/scenery/CREDITS.md`.

## Talk to Nimbus

Open the cloud button or press `/` outside a text field. Nimbus automatically focuses its text receiver. Activate the installed Wispr Flow app and speak; after the inserted text settles for 1.1 seconds, Nimbus executes it without Enter or a submit button. Typed text works the same way. The receiver shows the captured words and the result, waits through input composition, and cancels pending commands when closed. This is a dictation-compatible text interface; it does not record audio or require a Wispr API key. Installed Flow provides text to the focused receiver; the site does not detect the desktop app or intercept system-wide speech. Embedded microphone transcription would require a separately approved Flow API integration.

- “Give me a summary about Aniruddha” displays a short resume-backed biography with profile and project shortcuts.
- “Show projects,” “Open skills,” and other destination names open the corresponding section. Landing remains a separate scene action.
- “Night mode,” “Day mode,” and “Show the whole planet” control the scene.

Escape closes the console first. Navigation returns keyboard focus to the globe so flight controls keep working. Unrecognized, negated, and ambiguous requests show correction guidance. The deterministic parser lives in `src/lib/nimbus-commands.ts`; the editable biography lives in `src/lib/portfolio-content.ts`. Regression checks cover dictation punctuation, name variations, landmark aliases, and ambiguous commands.
