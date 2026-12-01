# dmn.dev — Delivery Roadmap

This is a living checklist. Mark work complete only after the result is present and verified. Keep the project name exactly **dmn.dev** in all project materials.

## 0. Confirm content and assets

- [x] Reuse the approved portrait/avatar assets already present in the existing portfolio repository.
- [x] Use the existing portfolio project descriptions and verified source repository; verify any new live project links before adding them.
- [x] Add a printable resume page using verified profile, skills, and project details; expand only with confirmed employment or education.
- [x] Reuse the public email and GitHub profile from the existing portfolio; keep LinkedIn omitted until verified.
- [ ] Confirm domain, hosting target, and analytics/privacy requirements.
- [x] Reuse approved portrait/avatar assets and verified project details; keep dmn.devfolio and dmn.dev as separate projects.

## 1. Foundation

- [x] Establish React JSX + Vite app in this repository.
- [x] Add the six required markdown project documents.
- [x] Add ESLint and production build scripts.
- [ ] Add typecheck and automated-test infrastructure when those are scheduled.
- [x] Establish design tokens, semantic page shell, global typography, and responsive layout.
- [x] Add page metadata and an accessible skip link.
- [x] Create a centralized content model using currently known facts; verify final public project details before launch.

## 2. Usable portfolio before 3D

- [x] Build responsive Home, About, Skills, Projects, Resume, and Contact content, including the printable profile and email-compose contact flow.
- [x] Add a persistent dark/light theme toggle and an interactive task-list project demo.
- [x] Add keyboard-accessible chapter navigation and visible active state.
- [x] Add “Skip motion” / “Skip to content” controls.
- [x] Use known profile facts and verified GitHub link; keep resume, email, imagery, and unconfirmed project links as pending.
- [ ] Ensure the site remains useful with JavaScript or WebGL unavailable where practical.

## 3. Cinematic journey

- [x] Prototype the opening scene using the approved portrait sequence and avatar model.
- [x] Create explicit, deterministic scene states for each chapter, with eased camera holds and reversible point-cloud scene transitions.
- [x] Connect scroll progress to camera and scene transitions.
- [x] Support reverse scrolling, anchor jumps, resize, and touch.
- [x] Add image/model loading behavior, a portrait fallback for WebGL failure, and a WebGL context-loss fallback.
- [x] Add reduced-motion/skip-motion behavior and pause rendering when the page is hidden.
- [ ] Optimize models, textures, and bundle loading.

## 4. Project showcases

- [ ] Create original visual treatment for each verified project.
- [ ] Include project summary, role, stack, and working live/source links.
- [ ] Make screenshots or demos directly inspectable without relying on 3D.
- [ ] Verify third-party licenses and attribution.

## 5. SEO, GEO, security, and launch readiness

- [ ] Add accurate title, description, canonical URL, social metadata, favicon, sitemap, and robots configuration.
- [ ] Ensure meaningful content is crawlable and structured data is accurate and eligible.
- [ ] Add security headers and HTTPS configuration at the hosting layer.
- [x] Use an email-compose form with required fields, length limits, validation, and a clear status. It opens the user's email app and does not collect or store submissions; a backend is not configured.
- [ ] Document any analytics or third-party data processing.
- [ ] Configure staging vs production indexing and environment variables safely.

## 6. Verification

- [x] Run lint (`npm run lint`; passes).
- [ ] Run typecheck (not configured).
- [ ] Run unit/component tests.
- [x] Run production build (`npm run build`; passes with a 586 kB lazy-loaded Three.js scene chunk warning).
- [ ] Test Chrome, Safari, Firefox, and Edge at desktop sizes.
- [ ] Test a representative mobile browser and narrow viewport.
- [ ] Test keyboard-only navigation, screen-reader landmarks, contrast, and focus.
- [ ] Test reduced motion, skip motion, WebGL unavailable, failed asset, and context loss.
- [ ] Check reverse scroll, direct chapter links, page reload, and browser history.
- [ ] Review performance, bundle size, image/model sizes, and layout shifts.
- [ ] Check all outbound links and production metadata.

## 7. Deployment

- [ ] Select hosting provider and configure preview deployments.
- [ ] Configure production domain, redirects, caching, security headers, and rollback.
- [ ] Confirm search indexing and sitemap availability after launch.
- [ ] Record deployment URL and release notes in project memory.

## Spacecraft revision verification — 2026-11-13

- [x] Replace solid polygonal ship with a seeded, surface-sampled particle hull.
- [x] Restore original orbit/planet overlays and background; change only the spacecraft.
- [x] Add continuous scroll formation/approach/banking/dispersion and mobile framing.
- [x] Add fixed reduced-motion spacecraft pose; preserve the background animation loop.
- [x] `npm run lint`, `npm test` (3 tests), and `npm run build` pass.
- [x] Chromium checks: forward/reverse scroll, 1440×1000 desktop, 390×844 mobile,
  dark theme, no horizontal overflow, keyboard motion toggle, OS reduced motion,
  and WebGL context-loss poster with readable content. No browser errors observed.
- [ ] Safari/Firefox and physical mobile GPU performance remain unverified.
- [ ] Visual approval against the supplied reference; this is an original procedural
  reconstruction, not the unavailable Star Atlas source model.
- Build retains the existing Three.js chunk warning (about 587 kB / 151 kB gzip).
  No model or texture downloads were added by this change.

Background restoration verified with lint, all 3 unit tests, production build, and
the Chromium browser review suite. Screenshot previews now show the original
background with the new spacecraft.

## Jet and flight refinement verification — 2026-11-13

- [x] Re-examine the supplied recording at quarter-second intervals, including
  small arrival, formation, three-quarter bank, close pass and particle breakup.
- [x] Replace the rounded hull with a pointed-nose jet, swept wings, cockpit,
  engine housings, forward spars and twin canted tail fins.
- [x] Replace fixed-distance scaling with a perspective approach from distance,
  including a frame-filling close pass and progressive nose-to-tail dispersion.
- [x] Use continuous interpolation through flight poses; verify reverse scroll,
  direct jumps, all three flight windows and a fixed reduced-motion pose.
- [x] Lint, all 4 unit tests, production build and Chromium browser suite pass.
- [x] Compare source against 4d360d0: background scene code and CSS are identical;
  only the spacecraft draw block and its module changed in the scene.
- [x] Update desktop, mobile and close-pass preview screenshots.
- The existing Three.js chunk warning remains (~596 kB / 154 kB gzip).
- Exact source-model parity, Safari/Firefox and physical mobile GPU performance
  remain outside the verification performed here.

## Approved spacecraft integration — 2026-11-14

- [x] Bake particle surfaces from both approved GLBs: twin-hull capital ship and twin-engine fighter.
- [x] Render only particles; retain the existing particle palette and formation/breakup shaders.
- [x] Give all three scroll passes distinct trajectories, banking and exits; preserve reverse-scroll determinism.
- [x] Preserve the background, planets, rings, stars, world camera and site styling.
- [x] Verify lint, all 8 unit tests and production build.
- Two baked surfaces add 1.44 MB uncompressed. The existing Three.js chunk warning remains.
- [x] Chromium desktop/mobile checks pass: reverse scroll, dark theme, reduced motion, keyboard toggle and context-loss fallback; no browser errors.

## Star Atlas path correction — 2026-11-14

- [x] Replace invented opposing/rising paths with the reference upper-left reveal and lower-right pass for both approved models.
- [x] Settle the viewing angle before accelerating into the frame-filling approach.
- [x] Delay breakup, reduce sideways scatter and retain opacity through the close pass.
- [x] Preserve original background scene/camera and CSS byte-for-byte.
- [x] Lint, all 8 tests and production build pass; existing bundle warning remains.
- Timing is normalized to scroll. This reconstructs the visible recording, without original Star Atlas camera data.
- [x] Production-preview Chromium suite passes: desktop/mobile, reverse scroll, dark theme, reduced motion, keyboard toggle and context-loss fallback; no browser errors.

## Spacecraft depth-focus correction — 2026-11-14
Supersedes earlier scattered formation/breakup descriptions. Approved surface
points remain fixed. A spacecraft-only projection coordinates FOV, dolly and
compound hull rotation; near/far depth windows control particle opacity and blur.
The hull passes beyond the near plane instead of exploding into random offsets.
Existing chapter selection, palette, background camera, geometry and CSS remain.
Lint, eight regression tests and production build pass. The existing bundle
warning remains. Reference behavior is reconstructed for the approved models;
exact pixel parity with the original ship is not claimed.

Production Chromium desktop/mobile suite passes, including reverse scrolling, reduced motion, dark theme and context-loss fallback; no browser errors.

## Shared space prototype — 2026-11-14
- Added procedural particle ring station, spiral galaxy, three simultaneous distant planets and black-hole silhouette/accretion disk.
- Extended scroll length by 25%; preserved content and existing spacecraft.
- Lint, nine existing regression tests and build pass. Existing bundle warning remains.
- Reviewed station screenshot at 35% progress; first visual prototype, not a reproduction of the generated concept image.

## Next visual upgrade — Project Hail Mary inspiration

After the current animated 360-degree camera footage task:
- [ ] Upgrade galaxy with emerald/teal nebulae, layered stars, illuminated dust and depth.
- [ ] Upgrade Aetheris first with realistic atmospheric scattering, cloud layers, lighting and orbital surface detail; extend to other planets while preserving their distinct identities.
- [ ] Refine cinematic planetary approaches while preserving scroll timing, spacecraft, Explore World interactions and command center layout.
- [ ] Use original visuals, free assets/tools only, and verify browser performance on the existing MacBook Air M1 target. No movie footage reuse required.
- [ ] Verify visual approval, lint, tests, build and browser performance before marking complete.

Current priority remains Inkfall / Obsidian Coast animated spherical camera footage. Colab Blender 4.0.2 CUDA T4 test rendered a 1024x512 panorama successfully; production landscape and animation remain pending.

## Production release gate

- [ ] Complete and record evidence for every applicable gate in [PRODUCTION.md](PRODUCTION.md) before public launch. Preserve the approved visual design.

## Dedicated mobile implementation — 2026-11-16

- [x] Isolate implementation on `feature/mobile-experience` from approved desktop commit `8b91cf5`.
- [x] Replace mobile pinned/nested chapter scrolling with semantic flowing sections.
- [x] Add staged mobile command center, horizontal region/sector cards and a single switchable camera.
- [x] Reuse planetary, terrain, spacecraft, station and astronaut assets.
- [x] Add bounded scenes before content, theme-specific trajectory contrast and mobile rendering budgets.
- [x] Improve portrait selectors, labeled diamond navigation, safe areas and touch opt-ins.
- [x] Add mobile touch/browser validation and approved-branch desktop screenshot comparison scripts.
- [x] Record final validation results below.
- [ ] Physical iOS/Android GPU, browser chrome and safe-area review remain manual release checks.

No merge, deployment or Vercel alias change is included.

### Mobile validation evidence

- `npm run lint`: passed. `git diff --check`: passed.
- `npm test`: 14/14 passed, including mobile terrain coverage and particle-budget regression.
- `npm run build`: passed. Existing Three.js chunk warning remains (~587 kB / 150 kB gzip); `SITE_URL` remains unconfigured, preserving existing sitemap/canonical behavior.
- `npm run test:browser` against the production preview: passed; animated desktop/reverse scroll, mobile, theme and motion controls, context-loss fallback; no browser errors.
- `node tests/mobile-review.mjs` against production: passed at 320, 360, 375, 390, 414, 430 and 767px. Includes native touch scroll, region swipe, navigation, both themes, region/sector/camera controls, one active optical viewport, touch-look opt-in, expanded view/Escape, portrait selectors, reduced motion and viewport-height changes.
- `node tests/desktop-mobile-regression.mjs`: 30/30 production PNGs byte-identical to the approved branch, with identical measured layouts. Captures 768, 1024 and 1440px, both themes and five journey positions using deterministic particles and reduced motion. Live-frame pixel identity is not implied.
- `node tests/mobile-accessibility-review.mjs`: zero automated WCAG violation types for light/dark portfolio and light/dark selected-region command center. Fixed mobile accent, completed-task, portrait-panel, action-button and visible navigation-label contrast findings.
- Existing cross-browser review: Chromium and WebKit passed. Firefox could not launch because its installed Playwright build reports “Could not find profile folder”; retrying with `TMPDIR=/private/tmp` produced the same launch failure. Firefox behavior remains unverified.
- Existing SEO/GEO review: passed, including JavaScript-free content, project entities, author relationships and resume response.
- Existing security review: headers verified and no CSP findings.
- Evidence: ignored `work/mobile-review/results.json`, `desktop-comparison.json`, `accessibility.json`, screenshots, and `work/cross-browser-review/`. Detailed file/decision report: `docs/mobile-implementation.md`.
- Physical iOS/Android devices, actual browser chrome/safe areas, thermal behavior, field Core Web Vitals and manual screen-reader review remain release checks. No merge, push, deployment or production alias change was performed.
- Additional mobile component review passed: Otis touch toggle/keyboard, task add/complete/filter/remove, all five planetary cameras, Event Horizon probes/approach/return, and orbit scenes in both themes.

### Physical-device handoff — 2026-11-16
- User approved committing the completed implementation locally with message `Optimize mobile experience while preserving desktop baseline`.
- LAN Vite testing command and concise physical-device checklist are in `docs/mobile-implementation.md`.
- Wait for user physical-device feedback before proceeding toward deployment. No push, merge, production deployment or alias modification is authorized.

## Measured mobile performance refinement — 2026-11-16

- [x] Verify initially clean `feature/mobile-experience`, accepted mobile HEAD `53f5a50`, and approved desktop ref `8b91cf5`.
- [x] Preserve recovery checkpoint with local tag `mobile-baseline-53f5a50`.
- [x] Profile the accepted production build in three identical mobile runs before editing implementation.
- [x] Remove measured context/shader/buffer churn from warm orbital revisits and same-region optical switches.
- [x] Fix fractional frame-budget loss; cache section measurements and stabilize mobile content/card renders.
- [x] Preserve layout, assets, accepted shaders, camera presets, resolution and sample counts.
- [x] Add deterministic frame pacing, lifecycle/eviction, shader parity and camera-preset regression tests.
- [x] Record final full validation and before/after performance results in `docs/mobile-performance.md`.
- Preview delivery is authorized after validation: commit/push only the feature branch, create a separate preview and compare live alias identity. Deployment evidence is recorded in `work/mobile-performance/` and the final handoff.
- [ ] Await final physical mobile and desktop approval; no production deployment or merge is authorized.

Second-pass validation: lint, 19 unit tests, build, all seven mobile widths, 30 exact desktop screenshots, all five planetary flows, existing/mobile accessibility (zero audited findings), component, SEO/GEO and security checks pass. Chromium and WebKit pass. The all-review runner reports Firefox's existing profile-folder launch failure; no universal browser pass is claimed. Three-run medians: orbit p50 49.9→33.3ms, six same-region switches 6→0 contexts and 26.88→0 MB attribute uploads, 60-step scrolling 662→0 section bounds reads. Warm JS heap sample increased 8.06→11.37 MB with bounded retention; detailed limitations and raw measurements are in the report.

Hosted preview handoff: implementation `ccd8862` pushed only to the feature branch; preview READY and authenticated mobile/desktop flows passed. Live alias deployment ID, main and approved desktop refs were unchanged. Preview requires Vercel sign-in. Existing `/galactic-clouds.jpg` 404 was confirmed on both live and preview; no asset replacement was made. Build also reports existing Three.js/SITE_URL and vendor npm cache-dir warnings. Detailed deployment evidence and URLs are in `docs/mobile-performance.md`; final approval remains pending.

## Final release-readiness investigation — 2026-11-16

- [x] Preserve desktop `8b91cf5`, initial mobile `53f5a50`, and refined mobile `c8e2097` with local recovery tags.
- [x] Reverify live cloud 404; prepare a minimal isolated candidate and four identical opening screenshots, without applying it to accepted source.
- [x] Reproduce default Firefox launch failure; verify isolated app-data launch and the complete Firefox review pass. Add test-only isolation and cleanup regressions.
- [x] Review Three.js bundle/manifest without changing imports, quality or warning threshold.
- [x] Confirm SITE_URL is unset in relevant Vercel scopes; test existing metadata generation/validation in isolated fixtures without writing environment values.
- [x] Document bounded retention, larger warm heap sample and limits of GPU-memory inference.
- [x] Prepare exact staged deployment, cutover, rollback and post-rollback verification procedure in `docs/deployment-runbook.md`.
- [ ] Complete final physical mobile/desktop and manual assistive-technology sign-off; select the exact release SHA/origin before any production change.

The accepted app, existing preview and live alias remain unchanged. Investigation details and final test outcomes are recorded in `docs/release-readiness.md`. Runtime cloud patch delivery remains a separate, explicitly selected action.

Final readiness results: lint/build/diff checks pass; 24 unit tests pass; Chromium, Firefox and WebKit full reviews pass. The isolated cloud candidate has four identical opening captures plus 30 exact approved-desktop PNG/font/layout comparisons. The patch is unapplied and app/config/dependency source is identical to `c8e2097`. No remote/deployment/environment/alias action was taken. Final physical verification, cloud patch/release selection and origin approval remain pending.


### First-paint entrance gate — 2026-11-16

Startup flash fix: inspect prerender/createRoot handoff; add critical opaque HTML entrance gate, theme initialization, commit-based handoff, native fallback and React/WebGL failure paths. Validate frame samples/recordings, both themes, load/cache/throttle cases, existing browser/mobile suites and desktop parity. See docs/startup-entrance.md for final results. Production deployment remains on hold.

<!-- DMN_PRODUCTION_REVIEW_20261117 -->
### Production optimization review

- [x] Production lint
- [x] All 24 automated tests
- [x] Production build
- [x] Dependency vulnerability audit
- [x] Ten production browser audit scenarios
- [x] Automated accessibility checks
- [x] Startup and CPU profiling
- [ ] Full interactive regression verification
- [ ] Physical mobile-device verification
- [ ] GitHub release checkpoint
- [ ] Official production deployment


## Repository cleanup — 2026-11-17

Repository cleanup: preserve bde9baa, create an isolated branch, hash-verify 79 untracked backups, inventory tracked/ignored/hidden/nested files, build the dependency/asset graph and record baseline validation. Archive historical work/prototypes and verified legacy source, remove one unused direct dependency plus its orphaned transitive package, prune retired Mission Control CSS, and keep uncertain mobile modules and visual references. Add current-route snapshot and synthetic voice regression coverage plus fail-closed security tests. Final metrics, audit outcomes, limitations and recovery instructions are in REPOSITORY_CLEANUP.md.


## Final physical verification and GitHub checkpoint — 2026-11-17

Final physical verification: hash-check every archived/untracked backup entry; restore-smoke the Cortana project; verify all 54 served build files; prove eight removed source/style paths and unused package directories are physically absent; remove generated review output from the active project. Rerun production/full lint, all 29 unit tests, build, paired screenshots, baseline/final legacy reviews and muted voice/process-cleanup checks. Record category disk measurements and exact failure parity in REPOSITORY_CLEANUP.md before the authorized GitHub checkpoint.


## Verified Vercel Preview — 2026-11-17

Release preparation completed: isolated Preview READY from dae00f2; 21 hosted browser/a11y checks pass; all four hosted APIs return correct functional and security responses; real speech WAV decodes/plays muted in-browser; visitor limit returns 429 on request six. Fifty-three deployed web files verify, with exact platform toolbar normalization on three HTML pages. Production alias/source/public canonical are unchanged. Final physical-device/manual microphone and production approval remain pending. Detailed report and rollback: docs/release-preparation.md.


## Production release authorization — 2026-11-17

The user approved physical desktop/mobile verification and the final production release. Commit/push release documentation separately, but deploy application source only from dae00f2818f373cf8a966b6688fa0943f75aa05f. Preserve bde9baa deployment dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP as the immediate rollback. Stage with Production settings and no domain assignment; verify before binding only dmn-dev.vercel.app. Any critical live failure requires immediate restoration of the previous alias target. No merge or further application changes. All recovery/Cortana archives remain protected. See docs/production-release.md.


## Production release completed — 2026-11-17

Official production now serves application dae00f2818f373cf8a966b6688fa0943f75aa05f at deployment dpl_FBJLuBCgVTKReQBns4ZJ6doKZPYf. All 21 final live checks, four real APIs, Production SITE_URL/SEO/sitemap/security and approved static assets pass. An initial automated Arcadia focus timeout triggered immediate verified bde9baa rollback; repeated baseline/candidate checks and fresh-browser full suites then passed without application changes, and the same candidate was successfully released. The old dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP remains READY for immediate rollback. Only the official alias moved; no merge, credential/configuration change or additional cleanup. All external/Cortana/recovery assets remain preserved. Final receipt: docs/production-release.md.

## The Uncharted entrance

- [x] Verify hidden signal discovery, forward and reverse passage, scroll and focus restoration, initialization and recovery fallbacks, and desktop/mobile visual continuity. [Local validation and captures](docs/uncharted/README.md)

### Independent loading and cinematic handoff

- [x] Share the portfolio renderer and the nebula field across the internal handoff.
- [x] Gate passage visibility on its first rendered frame and keep preparation cancellable.
- [x] Preserve the discovery signal, normal portfolio state, and existing motion and fallback paths.
- See [Phase 3 validation](docs/uncharted/phase-3.md) for performance, recordings, and remaining limitations.

### Hosted Preview review

- [x] Freeze and audit the deployable runtime, verify the backup branch, and publish an authenticated Vercel Preview.
- [x] Compare hosted loading, validate the final protected build, and capture hosted desktop and mobile recordings.
- See the [Preview receipt and validation record](docs/uncharted/phase-4.md) for hosted results and production release limitations.

### Phase 4.1 stabilization

- [x] Reproduce the protected document timing outlier and compare production, anonymous Preview, and local timings.
- [x] Reproduce seven old suite failures on the frozen baseline and pass all eight updated local suites.
- [x] Preserve Adrian’s separate lab and record the protected stabilization deployment.
- See [the stabilization review](docs/uncharted/phase-4.1.md) for the release verdict and hosted evidence.

### Phase 4.2 final qualification

- [x] Compare the four frozen mobile builds and isolate optional expression uploads during scroll.
- [x] Qualify network timing with a bounded sample and prepare an owner device matrix.
- [ ] Owner sign-off on native Safari, physical iPhone, and physical Android after sustained use.
- See the [qualification report](docs/uncharted/phase-4.2.md) for the selected build, evidence and release plan.


### Complete hidden universe

- Recovered the original cloud passage, flight path, Adrian encounter and planet shaders, limb flyby, and green ray-marched departure behind the diamond.
- Restored the original Petrova renderer in the normal portfolio. Ordinary scrolling stays in the portfolio.
- Added desktop keyboard and emulated-mobile touch coverage for opening Adrian and returning to the encounter marker.
- Review the local recordings and the proposed Petrova connection before expanding or releasing the experience. [Restoration report](docs/uncharted/complete-hidden-universe.md)


### The Petrova Connection

Implemented the on-demand Petrova continuation behind the existing diamond. The [validation report](docs/uncharted/petrova-connection.md) contains the approved checkpoint, local preview, visual comparisons, recordings, and measured pacing. Owner visual approval is pending.


### Petrova fidelity and the Armada

Completed the Petrova fidelity pass and appended the Armada reveal. Review the browser captures, videos, checkpoint and measured pacing. [Armada review](docs/uncharted/armada.md)


### Armada expansion

Review the 20-ship local expansion and its recordings. [Expansion evidence](docs/uncharted/armada-expansion.md)


### Armada ship inspection

Review direct selection, wraparound orbit and return in the [Armada inspection report](docs/uncharted/armada-inspection.md).


## Blender spacecraft (flagship + interceptor) — 2026-11-21

- [x] Non-destructive checkpoint, Blender capability audit, orientation verified against the exporter.
- [x] Flagship and interceptor modeled, baked and exported (three detail tiers each, Draco GLB).
- [x] Inspector loads the Blender model lazily, relaxes minimum zoom, keeps the procedural hull as fallback.
- [x] Fleet view swaps in the fleet-tier models while preserving layout, picking and reverse scroll.
- [ ] Owner visual approval of flagship and interceptor. Do not rebuild the other 18 ships before this.
- [ ] Raise flagship close-range detail (texel density, panel-line geometry) if requested.
- [ ] Extend the approved approach to capital ships, battleships, fighters and transports.

Evidence and measurements: [Blender spacecraft pipeline](docs/uncharted/armada-blender.md).
