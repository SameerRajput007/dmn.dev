# dmn.dev mobile implementation report

Date: 2026-11-16. Working branch: `feature/mobile-experience`.
Approved desktop baseline: `feature/aetheris-living-observatory`, commit `8b91cf5b28ece388358cdccbd5f23e70ac6051ff`.

## Scope and audit

Reviewed the React application and chapter content, global and component styles, existing 620/720/760/850/900px responsive decisions, scene factories and shaders, particle spacecraft and destinations, WebGL lifecycle, weighted desktop scroll mapping, command-center carousels and camera generation/scheduling, portrait engine and selectors, existing browser/unit checks, build/SEO/security/deployment files, and all six required project documents.

The main mobile problems were architectural: a pinned viewport with independently scrolling chapter text, a long desktop animation runway, overlapping absolute globe overlays, nested carousel gestures, simultaneous optical previews, and mobile controls inherited from dense desktop interfaces.

## Implementation decisions

### Strict desktop boundary

A live `(max-width: 767px)` subscription chooses the mobile tree. At 768px and above, App retains the existing desktop stage, weighted scroll stops, chapter content and navigation behavior. Mobile CSS is entirely media-scoped and loaded after the approved stylesheet. Mobile journey code loads lazily.

The desktop journey scene's only source change is exporting the existing astronaut factory for reuse. Existing camera stops, world placement, spacecraft poses, desktop animation windows, materials, scene assets, original styles, SEO metadata, security headers, dependency manifests and deployment configuration remain intact. Shared globe/camera/portrait enhancements use explicit options whose defaults preserve desktop behavior.

### Natural scrolling and navigation

Mobile renders all twelve content beats in normal document flow. The browser owns vertical scrolling; no mobile chapter has its own scroll viewport or artificial desktop scroll runway. The task list also expands naturally. Section navigation uses real anchors, and active state comes from actual section positions.

The six diamond navigation markers remain, with compact persistent labels. The header and bottom rail account for safe-area insets; document padding prevents fixed navigation from covering final content. Dynamic viewport units support browser-height changes. Forms use readable inputs and touch targets.

### Planetary encounters

Bounded scene regions precede related chapter/project content, preventing planets, rings and trajectory marks from covering interfaces. They reuse the original Inkfall, Aetheris, Moonfall, Arcadia and Equinox factories, both approved particle spacecraft, orbital station/Saturn and astronaut. Explore actions preserve all planetary destinations and Event Horizon, whose full touch rotation is also available through an explicit opt-in.

The mobile scene owns its fitted camera and theme-specific dotted orbital trajectories. Light mode uses dark trajectory marks and adjusted additive materials; dark mode uses illuminated trajectories. Mobile scenes mount only when visible, cap DPR at 1 and animation rendering at 30fps, dispose GPU resources on exit, and draw static views with reduced motion.

### Mobile Command Center

All planets, including EQUINOX, use numbered Region, Sector and Optical Monitoring stages. The globe, selected-region label, statistics and instructions occupy separate layout regions. Region and sector cards use native horizontal swipe rails, preserving browser-owned vertical scrolling.

A single active optical camera renders at a time. All existing regions, four sectors and two cameras per sector remain selectable. Controls include camera switching, look arrows, zoom, expanded view, Escape/return, focus containment and a theme toggle. Full touch-look is an explicit opt-in; vertical gestures scroll by default. Camera poses and terrain profiles are reused unchanged.

Mobile cloud sampling has a separate cache key and a spatially distributed 160,000-point ceiling. A regression test verifies coverage, atmospheric categories and finite geometry. Mobile optical rendering caps DPR at 1, throttles frames and skips offscreen draws. Theme/touch controls preserve the desktop camera defaults.

### Portrait laboratory and Otis

The laboratory has a bounded portrait viewport and a wrapping three-column selector grid with 44px touch targets. All five effects and seven existing view selectors remain. The descriptions continue to identify the views as 2D experiments, rather than claiming a reconstructed anatomical scan.

Otis has an explicit touch-stretching toggle so its hit layer does not consume normal mobile scrolling. Keyboard activation remains available. Its mobile DPR is capped at 1.25; reduced motion removes spring/poke motion and expression crossfades while preserving interaction state.

## Modified files

| Group | Files |
| --- | --- |
| Mobile implementation | `src/mobile/useMobile.js`, `MobileJourney.jsx`, `MobilePlanetScene.jsx`, `MobileCommandCenter.jsx`, `mobile.css` |
| Entry/routing | `src/App.jsx`, `src/main.jsx` |
| Existing scene reuse | `src/scene/createJourneyScene.js` (export only) |
| Shared exploration components | `src/exploration/CommandCenter.jsx`, `HolographicCamera.jsx`, `HorizonExplorer.jsx`, `holographicCloud.js` |
| Portrait integration | `src/components/otis/OtisPortrait.jsx`, `face/FaceCanvas.tsx`, `face/engine.ts` |
| Existing browser checks | `tests/browser-review.mjs`, `tests/cross-browser-review.mjs` (support the new mobile tree after resize) |
| Added validation | `tests/desktop-mobile-regression.mjs`, `mobile-review.mjs`, `mobile-accessibility-review.mjs`, `mobile-components-review.mjs`, `mobile-cloud.test.js` |
| Required documentation | `PRD.md`, `ARCHITECTURE.md`, `RULES.md`, `DESIGN.md`, `TASKS.md`, `MEMORY.md` |
| Detailed report | `docs/mobile-implementation.md` |

## Validation

Lint, all 14 unit tests, the production build and existing browser suite passed. All seven requested mobile widths passed. All thirty production desktop PNGs and layout measurements match the approved branch exactly. Additional component checks passed for Otis, task interactions, all five planetary cameras and Event Horizon. Automated mobile accessibility found zero violations in the four audited theme/view combinations. Existing SEO/GEO and security reviews passed; security headers were verified with no CSP findings.

The existing cross-browser review passed Chromium and WebKit. Firefox could not launch its local Playwright profile, including a retry with a direct `/private/tmp` profile path; it remains unverified.

Final results are recorded in TASKS.md and the evidence files under `work/mobile-review/`. Browser tests use local production previews. The approved branch is served from an isolated copy for baseline comparison; its branch pointer and source are not changed.

Reproduction commands:

```sh
npm run lint
npm test
npm run build
REVIEW_URL=http://127.0.0.1:4173 npm run test:browser
REVIEW_URL=http://127.0.0.1:4173 node tests/mobile-review.mjs
REVIEW_URL=http://127.0.0.1:4173 node tests/mobile-components-review.mjs
REVIEW_URL=http://127.0.0.1:4173 node tests/mobile-accessibility-review.mjs
REVIEW_URL=http://127.0.0.1:4173 node tests/cross-browser-review.mjs
REVIEW_URL=http://127.0.0.1:4173 node tests/seo-review.mjs
CAPTURE_BASELINE=1 REVIEW_URL=http://127.0.0.1:4174 node tests/desktop-mobile-regression.mjs
REVIEW_URL=http://127.0.0.1:4173 node tests/desktop-mobile-regression.mjs
```

The desktop regression script captures 768/1024/1440px, both themes, five journey positions, deterministic particles and reduced motion: thirty PNGs plus layout measurements. The width suite checks 320/360/375/390/414/430/767px with touch emulation, theme switching, overflow, navigation, native vertical scrolling, region swiping, region/sector/camera selection, look/zoom controls, touch opt-in, expanded camera return, portrait selectors, reduced motion and browser-height changes.

## Remaining limits

Desktop screenshots cover fixed reduced-motion poses; they do not establish pixel identity for every live animation frame. Original desktop scene timelines and camera definitions are retained, and the existing animated browser flow is also tested.

Emulation does not replace physical iOS/Android GPU, safe-area, browser-chrome or thermal testing. No field Core Web Vitals or physical-device performance claim is made. Checks ran on Node v26.11.1; a clean Node 22 release-gate run remains pending. Manual screen-reader review remains part of the existing production gate. Firefox verification is blocked by the installed browser’s profile-folder launch error.

The existing Three.js chunk warning remains (approximately 587 kB / 150 kB gzip). `SITE_URL` remains unconfigured in this environment, so the build preserves its existing behavior of omitting production canonical URLs and the sitemap. No production configuration was invented or changed.

The implementation is committed locally on `feature/mobile-experience` with message `Optimize mobile experience while preserving desktop baseline`. No branch merge, remote push, production deployment or Vercel alias modification is performed or authorized by this work.


## Physical-device review handoff — 2026-11-16

Run Vite with `npm run dev -- --host 0.0.0.0 --port 5175 --strictPort`.
MacBook: `http://localhost:5175/`. Current Wi-Fi address: `http://10.228.234.186:5175/`.
Use the same Wi-Fi network on the mobile device. The network address may change when the Mac reconnects.

- Scroll from arrival to contact; check for trapped gestures, horizontal page overflow, overlaps and blank runways.
- Tap every labeled diamond navigation item; check selected state and content clearance.
- In EQUINOX, swipe Region/Sector cards, switch cameras, expand/return, use look/zoom controls and toggle touch look.
- Try all portrait effects/views, Otis touch opt-in, and task add/complete/remove.
- Switch themes in the portfolio and command center; check text and dotted trajectories.
- Rotate the phone and collapse/expand browser chrome; check safe areas, fixed controls and keyboard-open forms.
- Enable the device's reduced-motion setting; check static visuals and usable controls.
- Use VoiceOver/TalkBack to check reading order, control names, focus and dialog return.

Remaining limitations: Firefox's installed Playwright build cannot launch its profile; manual screen-reader and physical-device verification remain pending; the existing Three.js bundle warning remains (~587 kB / 150 kB gzip); `SITE_URL` is unset, so production canonical URLs and sitemap remain omitted. Deployment must wait for the user's physical-device feedback and subsequent approval. Do not push, merge, deploy or change the Vercel production alias.
