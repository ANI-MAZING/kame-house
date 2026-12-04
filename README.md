# Kame House

A Dragon Ball inspired interactive portfolio built with Next.js, React, TypeScript, and Three.js. Fly Kid Goku on Nimbus around a miniature planet and visit seven landmarks to explore projects, skills, experience, and journal entries.

[Live portfolio](https://portfolio.aniruddhagharat.me)

The application code is available under the MIT license. Bundled media has separate licenses, including noncommercial restrictions on two models. Read the licensing section before reusing or distributing assets.

## Features

- A 3D globe with seven imported landmarks, cel-style materials, and day/night lighting.
- Nimbus flight with keyboard controls and a virtual W/A/S/D pad for phones and tablets.
- A mist reveal, globe overview, and camera journey to the initial destination.
- Floating section panels, project cards, skill filters, journal entries, and a reversible portrait.
- A dictation-compatible Nimbus console for navigation and simple commands.
- Optional Vercel Web Analytics and a navbar visitor count fetched through a server endpoint.

## Getting started

Use Node.js 22.18 or later and npm. The regression checks use Node's native TypeScript support.

```sh
git clone https://github.com/ANI-MAZING/kame-house.git
cd kame-house
npm ci
npm run dev -- --port 3001
```

Open [the local portfolio](http://127.0.0.1:3001). The world runs without credentials. The visitor badge displays a dash until analytics credentials are configured.

To build and run a production version locally, use these commands.

```sh
npm run build
npm start -- --port 3001
```

## Environment variables

For the optional visitor badge, create a local configuration file.

```sh
cp .env.example .env.local
```

Fill in your own values and restart the development server. Keep `.env.local` private. The tracked `.env.example` contains empty placeholders.

| Variable | Purpose |
| --- | --- |
| `VERCEL_ANALYTICS_TOKEN` | Server-side Vercel access token authorized to read your project's analytics. |
| `VERCEL_ANALYTICS_PROJECT_ID` | Your project ID or name. On Vercel, the route also accepts the platform's `VERCEL_PROJECT_ID`. |
| `VERCEL_ANALYTICS_TEAM_ID` | Team ID for a team-owned project. Takes precedence over the slug. |
| `VERCEL_ANALYTICS_TEAM_SLUG` | Team slug when using a slug instead of a team ID. Leave both team fields empty for a personal project. |

For Vercel deployments, enable Web Analytics for your own project, add these values in the project's Environment Variables settings for Production, and deploy again after changing them. Keep the token server-side and use its exact variable name without a `NEXT_PUBLIC_` prefix.

The `/api/visitors` endpoint returns only the visitor total. Successful upstream results are cached for five minutes. The badge shows the full count and refreshes while the page is visible. Vercel resets its anonymous visitor identifiers daily, so the total follows Vercel's visitor-counting model.

The root layout includes `@vercel/analytics/next` for ordinary page tracking. Hash-based sections share the `/` page. Nimbus text and voice commands are not sent as custom analytics events.

- [Vercel Web Analytics setup](https://vercel.com/docs/analytics/quickstart)
- [Vercel Web Analytics API](https://vercel.com/docs/analytics/web-analytics-api)

## Controls

| Input | Action |
| --- | --- |
| W/A/S/D or arrow keys | Fly and steer Nimbus. |
| Shift | Fly faster. |
| Bottom touch pad | Hold W and a direction together to move and turn. |
| Side gamepad button | Show or hide virtual controls. |
| Click/tap a landmark or navigation item | Travel to that destination. |
| Nearby landing button or Enter | Land at the selected section. |
| Drag | Look around or orbit. |
| Scroll/pinch | Zoom. |
| Escape | Close an open panel or take off. |
| `/` | Open Talk to Nimbus. |

Virtual controls appear automatically on touch devices and screens up to 1024px wide. Close the initial Home panel to begin flying. Controls release when a touch ends, a popup opens, or the page loses focus.

## Destinations

| Section | Landmark |
| --- | --- |
| Home | Kame House |
| About | Goku's Childhood Home |
| Projects | Capsule Corp |
| Experience | World Martial Arts Tournament |
| Skills | Dende's Lookout |
| Journal | Hyperbolic Time Chamber |
| Contact | Capsule Corp Spaceship |

Sections support URL hashes such as `#projects` and `#skills`. Panels open when a visitor engages with a destination.

## Make it your own

| File or directory | What to customize |
| --- | --- |
| `src/lib/portfolio.ts` | Name, theme colors, and destinations. |
| `src/lib/portfolio-content.ts` | Biography, contact links, skills, experience, and journal content. |
| `src/lib/project-catalog.ts` | Projects, images, descriptions, and URLs. |
| `public/images/` | Replace portfolio-specific photographs, screenshots, and artwork. |
| `src/components/planet/ProfilePortrait.tsx` | Portrait images and flip behavior. |
| `src/lib/landmarks.ts` | Landmark placement, scale, and camera framing. |
| `src/components/planet/DragonBallGlobe.tsx` | World rendering and flight. |
| `src/components/planet/SectionPanel.tsx` | Section layouts. |
| `src/app/globals.css` | Responsive styling. |

The repository includes the author's public portfolio content. Update the identity, biography, social links, and media when publishing your own version.

Talk to Nimbus accepts dictated or typed text after a short pause. With Wispr Flow installed, focus the receiver and use your Flow shortcut. The website receives inserted text through that field. Try “show projects,” “night mode,” or “show the whole planet.” The command parser lives in `src/lib/nimbus-commands.ts`.

## Contributing and checks

Fork the repository, create a branch, and keep pull requests focused on a specific improvement. Include a description of the change and the checks you ran. Add a screenshot for visible UI changes. Preserve model attribution when modifying scene assets.

```sh
npm run typecheck
node --test tests/*.test.mjs
npm run build
git diff --check
```

The imported globe component currently uses `@ts-nocheck`. Surrounding application code uses TypeScript checking, and the test suite covers flight input, destination engagement, camera entry, Nimbus commands, and visitor API handling.

## Credentials and local files

Git ignores `.env` files, local Vercel configuration, private keys, common credential files, dependency directories, build output, and logs. Only the root `.env.example` is included as a configuration template. Keep real values out of source code, screenshots, issues, and pull requests.

If a credential is accidentally committed, revoke or rotate it with its provider and remove it from Git history before publishing. Deleting a file from the latest commit alone leaves earlier versions accessible.

## Licensing

Application code and author-written documentation are licensed under [MIT](LICENSE), copyright 2026 Aniruddha Gharat. Preserve the copyright and license notice in copies or substantial portions of the software.

Bundled models and embedded textures retain their source licenses. Most use CC BY 4.0. Dende's Lookout uses CC BY-NC 4.0, and Dragon Ball Style Home uses CC BY-NC-SA 4.0. Their attribution, noncommercial, and share-alike conditions apply when those assets are reused. The complete bundled asset collection therefore has additional reuse restrictions beyond MIT.

Personal photographs, project screenshots, event photos, character artwork, and franchise branding are excluded from the MIT grant. Replace media for your own portfolio or obtain permission from the relevant rights holders. Dependencies retain their respective licenses.

- [Asset and dependency notices](THIRD_PARTY_NOTICES.md)
- [Kid Goku and Nimbus attribution](public/models/README.md)
- [Landmark attribution](public/models/landmarks/CREDITS.md)
- [Scenery attribution](public/models/scenery/CREDITS.md)
