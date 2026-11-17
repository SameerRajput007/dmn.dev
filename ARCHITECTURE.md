# dmn.dev — Architecture

## Architectural direction

Build **dmn.dev** as a new, independently deployable React portfolio. The existing dmn.devfolio repository is a reference for reusable components and verified assets, not a dependency or deployment target.

The initial implementation should favor a small client application with semantic content rendered in the DOM and an isolated visual scene. The site must retain its essential content and navigation when the scene cannot run.

## Proposed stack

Confirm versions against the project environment when implementation begins.

- React with JSX for UI and scene integration. The current application uses JavaScript; keep the implementation consistent with that choice unless a TypeScript migration is separately planned.
- Vite for local development and production bundling.
- Three.js for custom 3D rendering, with React Three Fiber only if it simplifies integration and remains maintainable.
- GSAP ScrollTrigger or an equivalent tested scroll-progress controller for chapter choreography.
- CSS modules or a small, consistent global/component CSS system.
- A lightweight icon set only where icons improve clarity.
- Vitest and Testing Library for unit/component coverage; Playwright for key browser journeys and responsive/accessibility smoke checks.
- Hosting provider to be chosen before deployment configuration is added.

Keep the rendering and scroll libraries behind small adapters so the scene can be simplified or replaced without rewriting content sections.

## High-level structure

```text
dmn.dev/
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   ├── images/                 # approved imagery, when supplied
│   ├── models/                 # optimized 3D assets, when supplied
│   └── resume/                 # approved resume, when supplied
├── src/
│   ├── components/
│   │   ├── ChapterNav.jsx
│   │   └── SectionLabel.jsx
│   ├── content/
│   │   └── portfolio.js
│   ├── App.jsx
│   ├── WorldScene.jsx
│   ├── main.jsx
│   └── styles.css
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── vite.config.js
├── PRD.md
├── ARCHITECTURE.md
├── RULES.md
├── DESIGN.md
├── TASKS.md
└── MEMORY.md
```

This is a proposed structure, not a requirement to create every folder before it is needed.

## Rendering model

- Render all essential portfolio text, links, project details, and navigation as ordinary DOM content.
- Treat the 3D canvas as a progressive visual enhancement, not the source of truth for content.
- Keep a fixed scene layer behind or beside chapter content. The DOM owns scroll and focus; the canvas never captures scrolling by default.
- Map normalized chapter progress to explicit scene states: camera position/target, object visibility, lighting, and effect intensity.
- Make scene state deterministic for a given chapter and progress value. Support reverse scroll and direct anchor navigation.
- Avoid continuous, expensive animation when the scene is offscreen or motion is disabled.
- Lazy-load chapter-specific models and textures. Provide a poster, static illustration, or CSS scene while assets load or if WebGL fails.
- Dispose GPU resources, event listeners, observers, and animation timelines when components unmount.
- Handle WebGL context loss and asset load errors without hiding the content.

## Motion and scroll

Use one motion controller as the source of chapter progress. Prefer a small number of deliberate timelines over separate competing scroll listeners. Avoid pinning the whole page in a way that prevents normal reading, browser history, anchor navigation, or touch scrolling.

The controller should:

1. Observe chapter boundaries and update the active chapter.
2. Convert chapter progress into scene state.
3. Expose navigation state to the DOM.
4. Respect reduced-motion preferences and the visitor's skip-motion choice.
5. Clean up on route changes, resize, and unmount.

Provide stable camera presets for chapter arrival and transitions. Use easing and short holds so visitors can read. Support keyboard navigation through the chapter links and normal browser scrolling.

## Content model

Keep personal and project content in typed data modules where practical. Model fields should include title, short description, role/contribution, stack, image or visual reference, and verified destination URL. Optional fields should be omitted when unknown rather than filled with invented claims.

Keep contact destinations and social links in one source file. Do not duplicate raw URLs in multiple components.

## SEO and metadata

- Use one canonical source for title, description, social image, and canonical URL.
- Ensure project names and descriptions are present in crawlable HTML.
- Generate sitemap and robots rules for the selected domain and environment.
- Add structured data only when the content meets the relevant schema requirements.
- Do not index previews, staging environments, or private assets.
- Do not expose personal contact information beyond what Sameer has chosen to publish.

## Security and privacy

- Keep API keys and provider secrets server-side; never place secrets in Vite client environment variables.
- The current contact form uses a mailto draft and does not collect or store data. If a server endpoint is added later, use provider-side validation, rate limiting, spam protection, and safe error handling.
- Avoid collecting analytics or personal data without a documented purpose and appropriate notice.
- Pin and review dependencies; remove unused packages.
- Serve through HTTPS and apply hosting security headers where supported.

## Deployment

Deployment target and custom domain are open decisions. Before launch, configure a production build, environment-specific metadata, redirects for SPA routes if any, secure headers, asset caching, and a rollback path. Keep preview deployments separate from production indexing.

## Particle spacecraft implementation — 2026-11-13

`src/scene/particleSpacecraft.js` loads surface samples from the two approved GLBs,
selects their particle clouds by flight, and owns reversible route interpolation
and GPU particle shaders. Solid spacecraft meshes and their materials never enter
the scene. The palette and perspective point sizing are preserved. Formation and breakup
timing follow the reference; reduced sideways scatter keeps the exit coherent.

`scripts/bake-spacecraft.mjs` samples triangles by surface area from the approved
capital ship and fighter GLBs on `codex/spacecraft-models` (a462c22). It applies
world transforms, turns their +Z noses to -Z and normalizes length to 6.95 units.
`public/models/spacecraft/manifest.json` records source and output hashes. Each
binary contains 60,000 float32 XYZ samples (720 kB); narrow screens use the first
24,000 unbiased samples. The page fetches 1.44 MB of surface data rather than the
full solid GLBs. Sampling is performed offline, not during scroll or page load.

All three flight windows use the reference upper-left to lower-right approach,
with capital/fighter/capital model selection. Angle changes settle before the
close pass, depth accelerates late, and the final fade follows hull dispersion.
The latest user direction supersedes the previously invented routes. Reduced
motion holds a fixed capital-ship pose. Geometry stays allocated, with only the
selected cloud visible. Failed assets hide their own cloud without replacing the
background. Pending fetches are cancelled on disposal; late results cannot attach
geometry. Completion redraws the latest scroll pose even when motion is disabled.

The original background geometry, camera movement, CSS, and animation remain.
The existing scene lifecycle disposes geometry/materials and preserves the
context-loss poster and semantic DOM.

## Spacecraft depth-focus correction — 2026-11-14
Supersedes earlier scattered formation/breakup descriptions. Approved surface
points remain fixed. A spacecraft-only projection coordinates FOV, dolly and
compound hull rotation; near/far depth windows control particle opacity and blur.
The hull passes beyond the near plane instead of exploding into random offsets.
Existing chapter selection, palette, background camera, geometry and CSS remain.
Lint, eight regression tests and production build pass. The existing bundle
warning remains. Reference behavior is reconstructed for the approved models;
exact pixel parity with the original ship is not claimed.

## Mobile isolation — 2026-11-16

`src/mobile/useMobile.js` uses a live `(max-width: 767px)` media subscription. App selects `MobileJourney` only below 768px; the original desktop stage, scroll stops, world camera, animation timelines and CSS remain the desktop path. The mobile journey is lazy-loaded and reuses the same beat content. Scroll state comes from actual section positions; navigation scrolls to semantic anchors.

`MobilePlanetScene` reuses the existing planet factories, compact particle spacecraft, station/Saturn and astronaut factories. Its own camera, dotted orbital geometry, material adjustments, DPR cap of 1 and 30fps budget are confined to mobile instances. Intersection observers mount visible encounters; disposal releases contexts and resources. Reduced motion draws a static scene. The original journey factory is unchanged except exporting the existing astronaut factory for reuse.

`CommandCenter` routes mobile visitors to `MobileCommandCenter`, preserving its desktop component. Native horizontal rails replace mobile carousel animation loops. The shared globe and holographic camera accept explicit mobile options; desktop defaults retain existing camera positions and rendering. Mobile clouds have a separate cache key and sampling budget, with one optical viewport, visibility gating and explicit touch-look opt-in. Otis also defaults to scroll-friendly touch behavior on mobile.

All mobile CSS lives inside the sub-768px media query in `src/mobile/mobile.css`, loaded after the original stylesheet. SEO generation, content identity, security headers, dependencies and deployment configuration are preserved.

## Mobile renderer lifecycle refinement — 2026-11-16

Profiled accepted commit `53f5a50` before implementation: repeated orbital visits recreated contexts/programs; same-region camera switches reuploaded identical cloud data; the scroll observer measured every section each frame; resetting frame timestamps lost fractional budget on 60Hz displays.

`src/mobile/frameLoop.js` provides a fractional-time 30fps scheduler, immediate invalidation for interactions, static reduced-motion draws, visibility suspension and a paused clock. A mobile-only retention manager keeps at most two idle orbital scenes and evicts oldest idle resources, disposing contexts on eviction/unmount. Active scenes are never evicted mid-frame.

`MobileGlobe` and `MobileOpticalCamera` are lazily loaded mobile adapters. They reuse original world factories, accepted optical shader calculations and camera presets. One optical renderer survives camera/sector/theme/motion updates; cloud changes keep the last valid frame until data arrives, cancel stale requests and retain at most two GPU geometries. CPU cloud data uses a four-entry cache; accepted compact clouds remain <=160,000 points. Globe region turns and camera changes interpolate only when motion is enabled. Default desktop exploration components are unchanged in this pass.

MobileJourney caches section positions on size changes instead of measuring during scroll. Memoized content/card trees and stable callbacks prevent progress updates from rebuilding the chapter tree. The mobile progress bar receives a direct transform update; the original desktop progress/state path is preserved. No CSS, assets, desktop scene factories or deployment/security configuration changes are part of this refinement.

## Release-readiness findings — 2026-11-16

Runtime architecture and source remain unchanged from `c8e2097`. A separate cloud-fallback patch replaces an absent optional image request with a neutral DataTexture while retaining the existing procedural blend; candidate-only screenshots verify parity. Firefox review launches isolate application-data directories in addition to their profiles, with cleanup and unchanged sandbox defaults. SITE_URL behavior is tested in disposable fixtures. Bundle review retains the shared Three.js chunk and existing lazy feature modules. Resource bounds and the memory/latency tradeoff are documented in `docs/release-readiness.md`.


### First-paint entrance gate — 2026-11-16

Production SEO preparation inserts semantic HTML into #root; React uses createRoot, not hydration. Critical head CSS and a static entrance outside #root now cover this handoff. A same-origin blocking startup.js initializes the persisted theme under the existing CSP. App removes the static cover in a layout effect only after the React entrance commits; data-entrance-pending hides portfolio paint until entered. StartupBoundary restores the captured semantic HTML on React initialization errors.

<!-- DMN_PRODUCTION_REVIEW_20261117 -->
### Runtime optimization

- Visibility-aware instrument rendering.
- Shared geometry and reusable vector allocations.
- Deferred planetary observation dependencies.
- Lazy initialization of secondary WebGL renderers.
- Production CPU profiling identifies Three.js as the primary sampled workload.


## Repository cleanup — 2026-11-17

Cleanup reference analysis covers both Vite HTML entries, static/dynamic and extensionless TS/TSX imports, worker URLs, public/runtime asset families, API routes, build/SEO scripts, tests and tooling. Four disconnected legacy renderers and two unimported stylesheets are archived outside the repository. MissionControl.css contains only the two existing launcher rules; the independent cabin route and its instrument modules are unchanged. Redis/Lua protection remains authoritative; the unused @upstash/ratelimit package and orphaned analytics dependency are removed. Older MobileJourney/MobilePlanetScene documentation is historical; these disconnected modules are archived externally during final physical verification, without rewiring the approved bde9baa experience.


## Final physical verification and GitHub checkpoint — 2026-11-17

Current bde9baa mobile and desktop journeys use the shared WorldScene path. The disconnected MobileJourney.jsx and MobilePlanetScene.jsx are now physically archived in ../dmn.dev-cleanup-verification-20261117/archived/src/mobile/, superseding the earlier retention note. All 54 final build files remain byte-identical to the accepted cleanup build. Voice regression tooling uses muted, owned browser servers, explicit speech cancellation/audio-context closure, and process-exit assertions.


## Verified Vercel Preview — 2026-11-17

Preview deployment dpl_C4Uj1T4ZFjMH3KmAf8bR25iPf4Zm uses the exact dae00f2 runtime and existing Preview Groq/Upstash variables. No code/config/environment changes are needed. All four serverless endpoints are verified on Vercel, including Redis rate enforcement and live provider responses. SITE_URL remains Production-only; Preview is protected/noindex and intentionally omits canonical/sitemap generation. See docs/release-preparation.md for artifact provenance and platform-only HTML injection.


## Production release authorization — 2026-11-17

The user approved physical desktop/mobile verification and the final production release. Commit/push release documentation separately, but deploy application source only from dae00f2818f373cf8a966b6688fa0943f75aa05f. Preserve bde9baa deployment dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP as the immediate rollback. Stage with Production settings and no domain assignment; verify before binding only dmn-dev.vercel.app. Any critical live failure requires immediate restoration of the previous alias target. No merge or further application changes. All recovery/Cortana archives remain protected. See docs/production-release.md.


## Production release completed — 2026-11-17

Official production now serves application dae00f2818f373cf8a966b6688fa0943f75aa05f at deployment dpl_FBJLuBCgVTKReQBns4ZJ6doKZPYf. All 21 final live checks, four real APIs, Production SITE_URL/SEO/sitemap/security and approved static assets pass. An initial automated Arcadia focus timeout triggered immediate verified bde9baa rollback; repeated baseline/candidate checks and fresh-browser full suites then passed without application changes, and the same candidate was successfully released. The old dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP remains READY for immediate rollback. Only the official alias moved; no merge, credential/configuration change or additional cleanup. All external/Cortana/recovery assets remain preserved. Final receipt: docs/production-release.md.
