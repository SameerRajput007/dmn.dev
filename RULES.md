# dmn.dev — Project Rules

These rules apply to every implementation, prototype, review, and release in this repository.

## Project identity and scope

- The project name is exactly **dmn.dev**. Use that name in project-facing titles, docs, prototypes, folders, and deliverables. Do not append phase or version labels to the project name or ZIP filename.
- dmn.dev is a new independent portfolio. Do not merge it into, rename, or overwrite dmn.devfolio.
- Existing code may be inspected and selectively reused, but keep the new app self-contained and document reused assets or components.
- Preserve the six project documents: `PRD.md`, `ARCHITECTURE.md`, `RULES.md`, `DESIGN.md`, `TASKS.md`, and `MEMORY.md`. Update them as decisions change.

## Truth and content

- Use only facts Sameer has supplied or that are verified in the project.
- Do not invent credentials, employment, clients, awards, project performance, testimonials, or contact/social links.
- Label unconfirmed content as a TODO in internal docs; never ship it as visitor-facing copy.
- Keep project descriptions specific, accurate, and respectful of third-party intellectual property.
- Use original models, visuals, copy, and choreography. A reference is for learning interaction principles, not copying proprietary work.

## Implementation

- Keep the DOM as the accessible source of content. The 3D scene is an enhancement.
- Every feature must have a usable fallback for mobile constraints, unsupported WebGL, asset errors, and reduced motion.
- Keep scroll natural. Do not trap wheel/touch input or make the visitor wait through an unskippable sequence.
- Make animations reversible and deterministic as the visitor scrolls backward or jumps to a chapter.
- Use semantic HTML, correct heading order, explicit form labels, accessible names, and visible focus.
- Keep components focused and data-driven when that improves maintainability.
- Avoid unnecessary dependencies and avoid duplicating content or URLs.
- Do not add sound or autoplay audio.

## Accessibility and motion

- Meet WCAG 2.2 AA targets for the interface.
- Respect `prefers-reduced-motion` and provide a visible way to skip or simplify the motion journey.
- Keep navigation, chapter state, and controls available to keyboard and screen-reader users.
- Do not communicate active state or meaning using color alone.
- Avoid flashing content, rapid camera movement, disorienting zooms, and motion that blocks reading.
- Ensure the experience remains complete when animation is disabled.

## Performance

- Set a performance budget before final visual asset production.
- Compress and lazy-load models, textures, and noncritical imagery.
- Minimize main-thread work and avoid repeated layout reads in animation loops.
- Pause or reduce rendering when the scene is hidden, the page is backgrounded, or motion is disabled.
- Reserve image/scene dimensions to prevent layout shift.
- Review bundle and asset sizes before production release.

## Security and privacy

- Never commit secrets, credentials, private keys, or production tokens.
- Do not put secrets in `VITE_*` client variables.
- Validate and safely handle user input on the server for any contact endpoint.
- Use HTTPS, least-privilege integrations, dependency review, and appropriate security headers.
- Minimize personal data collection and document third-party services.
- Do not expose private repository data in public builds.

## SEO and GEO

- Provide accurate page title, description, social metadata, canonical URL, sitemap, and robots policy for the real deployment domain.
- Keep useful project and biography content crawlable as text.
- Use structured data only for accurate, eligible facts.
- Avoid hidden keyword stuffing and unsupported claims.
- GEO means making accurate, well-structured information easier for search and answer systems to interpret. It does not guarantee inclusion or ranking.

## Verification and release

- Before release, run the documented lint, typecheck, test, build, accessibility, responsive, and browser checks.
- Verify important flows with keyboard and reduced-motion settings.
- Check both the WebGL experience and its fallback.
- Review links, form behavior, metadata, and production asset paths.
- Keep a record of findings and fixes in `TASKS.md` or the relevant project doc.
- Do not claim a check passed unless it was actually run and its result recorded.

## Approved desktop / mobile boundary — 2026-11-16

- Work only on `feature/mobile-experience`; use `feature/aetheris-living-observatory` (`8b91cf5`) as the approved desktop baseline.
- Mobile means viewport width strictly below 768px. Verify 767px and 768px explicitly.
- Keep mobile CSS inside the media query and mobile JavaScript behind the media subscription or explicit mobile options. Desktop camera presets, timelines, layouts, materials and assets must remain unchanged.
- Reuse original model/terrain factories and content; preserve all selectors, world destinations, camera slots and keyboard alternatives.
- Vertical touch scrolling is the default. Explicitly enable gesture capture only for intentional manipulation.
- Test 320, 360, 375, 390, 414, 430 and 767px, themes, touch, reduced motion, navigation and interactions. Compare desktop screenshots to the approved branch.
- No merge, production deployment, or modification of the `dmn-dev.vercel.app` Vercel alias is authorized.

## Second mobile pass / preview authorization — 2026-11-16

- Recovery checkpoint: accepted mobile commit `53f5a50` and local tag `mobile-baseline-53f5a50`; never amend or overwrite it.
- Profile before optimizing. Preserve accepted mobile layout, assets, functions, shader calculations, sample counts and resolution; do not use unmeasured quality cuts.
- Confine refinements to the sub-768px tree. Desktop source presets, timelines and styling remain approved at `8b91cf5`; require 30-state desktop visual parity.
- Bound retained resources, cancel stale asynchronous work and stop hidden/reduced-motion idle work. Report retained-memory tradeoffs honestly.
- Pushing `feature/mobile-experience` and a separate **preview** deployment are now authorized. Do not merge either protected branch, deploy to production, or assign/change `dmn-dev.vercel.app`.
- Preserve existing preview protection. Record live deployment identity before and after preview deployment. Await final physical mobile/desktop approval before production work.

## Final deployment hold — 2026-11-16

- Preserve all three checkpoint commits and recovery tags; do not amend or rewrite them.
- Current cloud fix is a reviewable candidate patch, not an accepted runtime change. Any selected patch needs a new explicit release SHA and verification.
- Keep Firefox app-data isolation scoped to test launches; do not alter personal profiles, OS privacy permissions or browser sandbox defaults.
- Do not hide the bundle warning, invent a canonical origin or write Production variables during this investigation.
- `docs/deployment-runbook.md` is preparation only. No push, merge, production deployment, promotion, rollback or live-alias assignment is performed now. Await final physical mobile/desktop approval.


### First-paint entrance gate — 2026-11-16

Keep entrance-critical CSS in the HTML head and startup theme logic in a CSP-compatible same-origin script. Never expose prerendered content during module loading, gate entry on an arbitrary timeout, or remove semantic HTML to hide a flash. Preserve native module-failure access, no-JavaScript content and reduced-motion entry. Desktop startup bug fixes must not alter approved post-entry visuals.

<!-- DMN_PRODUCTION_REVIEW_20261117 -->
### Performance preservation rules

- Do not reduce visual quality to improve benchmark scores.
- Do not remove existing interactive functionality.
- Validate production builds before deployment.
- Distinguish emulated viewport tests from physical-device tests.
- Preserve experimental projects outside release commits unless explicitly approved.


## Repository cleanup — 2026-11-17

For this authorized cleanup, work on feature/repository-cleanup-bde9baa-20261117 from bde9baa. Preserve existing feature branches/checkpoints and production deployment. Back up untracked work outside the repository before changes. Treat import/reference and SHA-256 results as candidates, not deletion authorization for uncertain assets or public interfaces. Archive prototypes rather than destroy them. Record baseline failures separately from cleanup regressions. No merge, push, production deployment or alias change is performed.


## Final physical verification and GitHub checkpoint — 2026-11-17

Only feature/repository-cleanup-bde9baa-20261117 may be committed/pushed for this checkpoint, with the exact user-approved cleanup commit message. Do not merge main or feature/mission-control, deploy, change production variables or reassign the live alias. Preserve the complete external recovery archive. Measure physical folder usage by category and do not count relocated archives as genuinely freed disk space. Remove generated review output physically after testing and stop all test-owned audio/browser resources.


## Verified Vercel Preview — 2026-11-17

Current authorization permits a separate Preview deployment and hosted tests only. Keep production alias dmn-dev.vercel.app on dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP, preserve bde9baa/dae00f2 and older recovery checkpoints, and preserve all external/Cortana archives. No merge, production deployment/promotion, environment mutation or alias assignment is permitted before final approval. Do not promote a Preview artifact built without Production metadata as a shortcut.


## Production release authorization — 2026-11-17

The user approved physical desktop/mobile verification and the final production release. Commit/push release documentation separately, but deploy application source only from dae00f2818f373cf8a966b6688fa0943f75aa05f. Preserve bde9baa deployment dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP as the immediate rollback. Stage with Production settings and no domain assignment; verify before binding only dmn-dev.vercel.app. Any critical live failure requires immediate restoration of the previous alias target. No merge or further application changes. All recovery/Cortana archives remain protected. See docs/production-release.md.


## Production release completed — 2026-11-17

Official production now serves application dae00f2818f373cf8a966b6688fa0943f75aa05f at deployment dpl_FBJLuBCgVTKReQBns4ZJ6doKZPYf. All 21 final live checks, four real APIs, Production SITE_URL/SEO/sitemap/security and approved static assets pass. An initial automated Arcadia focus timeout triggered immediate verified bde9baa rollback; repeated baseline/candidate checks and fresh-browser full suites then passed without application changes, and the same candidate was successfully released. The old dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP remains READY for immediate rollback. Only the official alias moved; no merge, credential/configuration change or additional cleanup. All external/Cortana/recovery assets remain preserved. Final receipt: docs/production-release.md.

### The Uncharted loading invariants

Keep the discovery signal visually unlabelled and operable with keyboard and touch. Load passage-specific modules and start its preparation only after intentional interaction or a direct visit. Keep the portfolio visible during preparation, bound temporary rendering resources, and preserve a usable cancellation and failure path. Keep the approved nebula’s camera, density, and lighting independent of the handoff. Document measured GPU allocations separately from estimated memory and physical-device coverage.

### The Uncharted Preview scope

Use the existing Vercel project with an explicit Preview target and preserve its authentication. Verify the production alias around the upload. Keep the hidden passage out of server-rendered navigation and indexing, and keep local evidence and access material outside deployment inputs.

### Stabilization evidence

Compare release failures with the frozen approved portfolio and preserve equivalent interaction and security assertions. Record timing phases for transport outliers and keep browser emulation separate from physical device results.

### Final qualification evidence

Keep native device results, viewport emulation, and network probes distinct. Keep Adrian in the existing standalone lab pending an explicit integration decision. Treat a protected Preview and a production release as separate approvals.


### Complete hidden universe

Keep hidden assets and preparation scoped to intentional discovery. Preserve the original lab. Keep the cloud approach, Adrian encounter and flyby, and green volume together in the hidden route. Keep the Petrova Line inside the normal portfolio pending separate creative approval for any connection. Verify the sequence visually on desktop and mobile as well as running interaction and regression tests. This restoration is local and awaits owner visual approval.


### The Petrova Connection

Keep the approved restoration recoverable, preserve the original Petrova scene in the main portfolio, and load the spatial continuation only on intentional hidden entry. Run desktop and mobile visual comparisons against the checkpoint. The local implementation ends at the signal’s unresolved destination and awaits owner review.


### Petrova fidelity and the Armada

Keep the pre-Armada local checkpoint recoverable. Maintain the original portfolio Petrova behavior, preserve the original flight’s scroll length, and verify the fleet in both directions on desktop and mobile. This phase stays local for owner visual review.


### Armada expansion

Use the six approved reference images for proportions and design language. Build original geometry. Keep the expansion confined to the hidden fleet chapter and verify distinguishability in actual browser frames.


### Armada ship inspection

Preserve the flagship’s +Z ring-forward convention and the other hulls’ −Z convention. Keep fleet complexity bounded and allocate only the selected inspector hull at full detail.


### Blender spacecraft rules — 2026-11-21

- Do not rebuild or replace any additional Armada hull until the owner has approved the flagship and interceptor visually.
- Keep the flagship ring on Three +Z and every other hull's nose on Three -Z. Export from Blender with +Y up; the flagship ring end is Blender -Y.
- Load only the selected ship's inspection tier, lazily. Use the medium tier on coarse-pointer or low-memory devices. Fleet view uses the fleet tier only.
- Keep the procedural hull as the fallback. Never block the fleet or inspector on a model download.
- Blender sources, bakes and renders live under `work/` and are not shipped. Shipped assets are `public/models/armada/*.glb` and `public/draco/`.
