# dmn.dev — Project Memory

## Project identity

- Exact project name: **dmn.dev**
- This is a new, independent official portfolio project.
- It is separate from **dmn.devfolio**. Existing code may be reviewed and selectively reused, but the repositories and releases remain separate.
- Keep the exact project name in prototypes, iterations, folders, and deliverables. Do not add phase/version suffixes to the project or ZIP filename.

## User intent

Sameer wants a complete portfolio that feels like a journey through an unfamiliar, cinematic world, inspired by the Star Atlas Experience. The experience should include deliberate movement through space, evolving scenes, camera motion, and 3D/blueprint-like project reveals. It should tell a personal story rather than feel like a gallery of unrelated components.

The visual tone should be quietly confident, composed, and precise. “Lovely” is a tone reference associated with Max Verstappen: understated and self-assured, not flowery or boastful.

The user asked for project-wide standards from existing work to carry over, including SEO/GEO, accessibility, performance, security, tests, deployment guidance, creative interactions, and the six required project markdown files.

## Known profile facts

- Name used in the existing portfolio: Sameer Singh Rajput.
- Role wording used: Junior Web Developer / UI Enthusiast.
- Availability label used: Open to opportunities.
- Described interests and focus include frontend, UI development, web development, and learning.
- Bio direction: enjoys creating clear, engaging web experiences and growing as a developer.

These details should be confirmed before final public launch if they are not already approved in project content.

## Experience references

- Star Atlas Experience: https://experience.staratlas.com/
- The reference is about pacing, journey structure, progress cues, camera movement, environmental scene changes, and a human-centered ending.
- Do not copy Star Atlas's proprietary source, assets, exact choreography, branding, or models.
- The previously discussed technical inspiration includes Three.js, GSAP, Draco-compressed assets, point-cloud visuals, and depth-of-field effects. Treat these as options to evaluate, not fixed implementation decisions.

## Prior portfolio context

The older dmn.devfolio work used React/Vite, Framer Motion, Lucide, dark styling, hero/about/skills/projects, a resume/contact direction, and experiments with a cinematic portrait, 3D avatar, Otis face states, and a 3D globe. The old project also had a TodoList feature, but dmn.dev's portfolio brief does not require a todo feature unless Sameer requests it for this new project.

Existing assets and code may be considered after inspection. Do not assume every prior experiment is stable, approved, or appropriate for the new project.

## Confirm before publication

- Final portrait/avatar and visual assets.
- Real projects, descriptions, contribution details, and URLs.
- Resume file.
- Contact email and social URLs.
- Domain and hosting platform.
- Any analytics or contact-form provider.

## Decisions and current status

- Repository: `SameerRajput007/dmn.dev` (created by the user; private).
- Initial repository contents: empty at creation.
- Six planning documents are the initial project setup.
- Application implementation has not yet been added.
- No project build, tests, or deployment has been run from this documentation-only setup.


## Current implementation status — 2026-11-12

- The repository now includes the React/Vite application, a procedural Three.js scene, six portfolio chapters, responsive styles, shared chapter/section components, and a centralized JavaScript content model.
- Added local setup instructions, ignore rules, ESLint configuration, and a basic crawler policy. The six required project documents remain present.
- The user reviewed the initial pass and wants a more complete journey: a looping route through space, traveling among particles and portfolio visuals. The new scene now follows a long space loop with a particle corridor, portrait assembly/dispersion, and the existing avatar model, while future refinement remains open.
- Existing approved portrait images, the public avatar model, the public contact address, and the existing project repository are now reused. The custom domain and hosting target remain unconfirmed. The printable resume is limited to verified profile, skills, and project information; add formal employment or education details only when supplied.
- No tests or production build have been run.


- User clarified that the initial pass was too basic and then asked to complete the remaining files and site foundation before refining it together. Current implementation now includes the loop corridor, particle field, portrait sequence, model, printable resume, and mailto contact form. Future creative iteration should build from this complete baseline.

- The project chapter now contains a working Task Manager mini-demo with browser-only persistence. The site also has a persistent dark/light toggle, a printable resume profile, and a mailto contact form.

## Spacecraft reference revision — 2026-11-13

- User supplied a Star Atlas recording and a screenshot of the current site, then
  explicitly asked to change `SameerRajput007/dmn.dev` to match the reference's ship
  formation, shape, appearance and movement throughout the portfolio.
- Replaced solid cone/flat-wing ship plus loose particle cloud with an original
  curved surface-sampled spacecraft. The original rings and wireframe worlds are preserved.
- Added continuous formation/approach/banking/dispersion, a mobile composition,
  fixed reduced-motion ship pose while preserving the original background animation.
- This is a reference-driven reconstruction; the exact source model is not present
  in the repository. No third-party model, source, branding or artwork was imported.
- Implementation is on `codex/particle-spacecraft`; production publishing remains
  separate from this review branch.

## Scope correction — 2026-11-13

The user explicitly rejected background changes: only change the spacecraft. Restored
the original stars (count, size, opacity), planets, wireframes, atmospheres, orbital
rings, background CSS, camera motion and background animation from commit 946b458.
The new particle spacecraft is retained. Preserve all surrounding visuals in future
spacecraft refinements unless explicitly requested otherwise.

## Jet silhouette and fly-by revision — 2026-11-13

The user found the rounded particle hull too drone-like and requested a closer
study of the supplied video's jet shape, formation, camera angle, size growth and
dispersion. Re-examined quarter-second frames, including the small arrival,
three-quarter view, close pass and breakup. Replaced the rounded hull with an
original swept-wing jet and replaced the restrained scale animation with a full
depth approach, bank and nose-to-tail particle release. Three flight windows cover
the main journey. Background scene code and CSS were compared to 4d360d0 and
verified unchanged apart from the spacecraft draw block.

## Approved models applied as particles — 2026-11-13

User approved both separately modeled spacecraft and requested applying them to
the website only as particles, preserving everything else except the repeated
flight path. The actual GLB surfaces are now baked into point samples. First and
third flights use the capital ship with distinct routes; the second uses the
fighter on a right-to-left sweep. No solid models are rendered. Background,
content, CSS and particle shaders are verified unchanged. Model sources remain
on codex/spacecraft-models; the website update is on codex/particle-spacecraft.

## Reference path correction — 2026-11-14
The user confirmed the spacecraft structures and asked to match Star Atlas motion.
The previous three invented routes are superseded by the reference upper-left
arrival, gradual reveal, stable close-pass angle and lower-right particle exit.
Both approved models remain in the existing chapter windows. Background and its
camera are unchanged. Timing is normalized to scroll, not literal video seconds.

## Spacecraft depth-focus correction — 2026-11-14
Supersedes earlier scattered formation/breakup descriptions. Approved surface
points remain fixed. A spacecraft-only projection coordinates FOV, dolly and
compound hull rotation; near/far depth windows control particle opacity and blur.
The hull passes beyond the near plane instead of exploding into random offsets.
Existing chapter selection, palette, background camera, geometry and CSS remain.
Lint, eight regression tests and production build pass. The existing bundle
warning remains. Reference behavior is reconstructed for the approved models;
exact pixel parity with the original ship is not claimed.

## Front-facing close approach — 2026-11-14
User explicitly wants the nose toward the viewer during the readable close view
and depth fade. Both baked models have noses along -Z, so final yaw is -PI with
zero pitch, roll and wrapper rotation. The approach converges to the center and
holds that heading through disappearance. Depth focus and background are unchanged.

## Shared space vista — 2026-11-14
User authorized the first website station prototype and a shared space journey,
with multiple planets visible together, a distant galaxy and black hole.
Added an original sampled-particle ring station with central tower, spokes,
docking arms and panel wings. Persistent distant landmarks share the camera view
with gentle parallax. Journey scroll length grows 25%, preserving existing copy.
The generated image was a mood reference, not a prebuilt 3D asset. This prototype
uses procedural Three.js geometry and existing lifecycle disposal.

## Dedicated mobile work — 2026-11-16

User requires the approved desktop experience to remain exact. Desktop baseline is `feature/aetheris-living-observatory`, commit `8b91cf5b28ece388358cdccbd5f23e70ac6051ff`; all work is isolated to `feature/mobile-experience`. No merge, deployment or change to the `dmn-dev.vercel.app` alias is authorized.

Below 768px, a lazy mobile journey reuses portfolio beats in normal document flow. Dedicated bounded scenes precede content. Planetary command has Region, Sector and Optical Monitoring stages with native swipe rails and one active camera. Full touch-look and Otis stretching are opt-ins. Diamond navigation, portrait effects/views, task interactions, contact and existing planetary/terrain assets remain available.

Mobile-only materials, trajectory colors, pixel budgets and rendering visibility controls are separated from desktop defaults. Desktop baselines and comparison artifacts are stored under ignored `work/mobile-review/`; reproducible browser checks are in `tests/mobile-review.mjs` and `tests/desktop-mobile-regression.mjs`. Final validation evidence and limitations are recorded in TASKS.md.

Final production validation: all seven requested mobile widths pass; 30/30 desktop screenshots and layout measurements match the approved baseline exactly. Lint, 14 unit tests, build, existing browser suite, mobile accessibility (zero audited violations), SEO/GEO and security reviews pass. Chromium and WebKit pass; Firefox cannot launch its installed Playwright profile and remains unverified. Physical-device review remains pending. Detailed report: `docs/mobile-implementation.md`. No push/merge/deployment/alias change performed.

Visual review also corrected inherited label clipping and light-mode label contrast. All six diamond navigation labels are visible below 768px. Event Horizon retains full touch rotation behind an opt-in, alongside scroll-friendly default gestures.

## Local commit and physical-device handoff — 2026-11-16
User approved a local commit on `feature/mobile-experience` with exact message `Optimize mobile experience while preserving desktop baseline`, plus a LAN-accessible Vite server. Approved desktop branch must remain at `8b91cf5`. Physical-device testing URLs/checklist and remaining Firefox, manual screen-reader, Three.js bundle and unset `SITE_URL` limitations are recorded in `docs/mobile-implementation.md`. Wait for physical mobile testing feedback before any deployment work. No push, merge, deployment or production Vercel alias change is authorized.

## Physical acceptance and second mobile pass — 2026-11-16

The user accepted physical mobile testing and commit `53f5a50` as the mobile recovery baseline. It is preserved by local tag `mobile-baseline-53f5a50`. The user authorized a measured second mobile-only performance pass, a feature-branch push and a separate Vercel preview. Previous no-push/local-only notes are superseded for this stage; no production deployment, merge into main/desktop branch, or modification of `dmn-dev.vercel.app` is authorized.

Before profiling measured repeated orbital context/shader creation, camera-switch buffer reuploads, section bounds reads during scroll and uneven nominal 30fps pacing. The refinement uses bounded scene retention, reusable mobile globe/optical adapters, paused visibility clocks, fractional frame scheduling and cached scroll measurements. Accepted mobile layout/assets/quality and desktop camera/timeline/style behavior are preserved. Detailed measurements, file inventory, test evidence and tradeoffs belong in `docs/mobile-performance.md`. Final production approval must follow another physical mobile/desktop preview review.

Second-pass validation completed locally: 19 unit tests, lint/build, seven mobile widths, 30 exact desktop PNG/layout comparisons, browser/planet/components, automated accessibility, SEO/GEO and security checks passed. Chromium/WebKit pass; Firefox's installed profile still cannot launch. Detailed before/after report and raw data: `docs/mobile-performance.md` and companion JSON files. Memory retention is bounded and explicitly trades a larger warm JS heap sample for reduced context/program/buffer churn. Feature push and protected preview are authorized; final production approval is still pending.

Hosted implementation preview `ccd8862` is READY and passed authenticated mobile/desktop smoke tests. Branch preview alias is `dmn-dev-git-feature-mobile-experience-daemon21.vercel.app` (separate from the live alias). Live `dmn-dev.vercel.app` remained on `dpl_BKseByJUSLAVPZnRvzkjmCYFD7Mv`; main and approved desktop refs are unchanged. Existing missing galactic-clouds.jpg was confirmed on both live and preview and deliberately left unchanged to preserve approved desktop assets. Preview SSO is retained. A documentation-only follow-up records the handoff; application source is unchanged. Wait for final approval before production work.

## Accepted checkpoints / final readiness — 2026-11-16

User accepted `c8e2097` and requested investigation, memory tradeoff documentation and a release/rollback plan before final approval. Recovery tags now cover desktop `8b91cf5`, initial mobile `53f5a50` and refined mobile `c8e2097`. The accepted runtime is unchanged.

Firefox's host-specific launch issue is now resolved in the test harness using temporary application-data directories; a complete Firefox review passed without sandbox or personal-profile changes. Earlier failure notes are historical. The existing cloud 404 has a visually identical candidate patch tested in a separate copy, not applied to accepted source. Three.js and SITE_URL were reviewed without architecture/configuration changes; isolated metadata tests cover configured/unset/invalid origins. `docs/release-readiness.md` and `docs/deployment-runbook.md` contain the findings, memory tradeoff and future procedures. No push, merge, production deployment, environment update or live-alias change is performed in this stage; wait for final physical mobile/desktop approval.

Readiness verification is complete locally: 24 unit tests, lint/build, all three browser reviews, four candidate opening comparisons and 30 exact candidate-versus-approved-desktop comparisons pass. Visual captures now use fresh per-theme pages to avoid capture during a theme transition; theme switching remains tested separately. Accepted runtime/config/assets/dependencies remain identical to `c8e2097`; the cloud patch remains separate. Changes are testing/tooling/docs only and uncommitted; no push or deployment occurred.


### First-paint entrance gate — 2026-11-16

Startup regression root cause: scripts/prepare-seo.mjs exposed semantic #root HTML before React replaced it; GalacticEye mounts only after bundle execution. The fix retains SEO/GEO HTML, adds a static pre-React entrance and critical visibility CSS, and releases content through the existing onEnter callback. No session skip or timed workaround added. Preserve recovery commits 8b91cf5, 53f5a50 and c8e2097. No merge, production deployment or live alias change authorized.

<!-- DMN_PRODUCTION_REVIEW_20261117 -->
### 2026-11-17 production optimization checkpoint

Production build completed in 1.07 seconds.
All 24 automated tests passed.
Ten browser scenarios completed without JavaScript errors,
failed requests, horizontal overflow or detected accessibility violations.
Portfolio idle animation timing: 58-60 FPS.
Mission Control idle animation timing: 60 FPS.
Mission Control local load times: 656-1339 ms.
Remaining concerns: startup long tasks, interactive regression
verification and physical-device testing.


## Repository cleanup — 2026-11-17

User requested comprehensive safe cleanup against deployed GitHub checkpoint bde9baa on feature/mission-control. Work is isolated on feature/repository-cleanup-bde9baa-20261117; existing cleanup branch was left untouched. External backup: ../dmn.dev-cleanup-backup-bde9baa-20261117/. It contains verified untracked work, baseline source/build, inventory/graph, archived experiments/work/legacy source and audit evidence. All production JS, public assets, API/security code and Vite/Vercel settings remain unchanged. Historical mobile modules are retained, not reintroduced into the current baseline. See REPOSITORY_CLEANUP.md for final verification and recovery. No merge/deployment/alias change is authorized.


## Final physical verification and GitHub checkpoint — 2026-11-17

The user accepted cleanup and authorized final verification plus commit/push only on feature/repository-cleanup-bde9baa-20261117. Production baseline bde9baa and ../dmn.dev-cleanup-backup-bde9baa-20261117 remain preserved. Supplementary physical-cleanup evidence and two disconnected mobile-module archives are outside the repository at ../dmn.dev-cleanup-verification-20261117/. The containing cleanup commit uses: Clean repository, eliminate redundant code and preserve production behavior. Final deployment approval remains pending; no merge, production deployment or live-alias change is authorized.


## Verified Vercel Preview — 2026-11-17

User approved cleanup checkpoint dae00f2818f373cf8a966b6688fa0943f75aa05f and authorized final Preview verification only. Created https://dmn-dcvek4ijv-daemon21.vercel.app (dpl_C4Uj1T4ZFjMH3KmAf8bR25iPf4Zm), protected by existing Vercel authentication. Existing Preview provider/Redis variables work; no secret copying/settings changes. Hosted APIs, real AI/TTS, rate limiting, mobile/desktop and planetary/instrument flows pass. Production remains bde9baa at dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP, immutable https://dmn-ht06xozda-daemon21.vercel.app. Archives/Cortana remain untouched. Documentation after deployment is local only; the Preview remains the exact approved cleanup runtime. Await final production approval.


## Production release authorization — 2026-11-17

The user approved physical desktop/mobile verification and the final production release. Commit/push release documentation separately, but deploy application source only from dae00f2818f373cf8a966b6688fa0943f75aa05f. Preserve bde9baa deployment dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP as the immediate rollback. Stage with Production settings and no domain assignment; verify before binding only dmn-dev.vercel.app. Any critical live failure requires immediate restoration of the previous alias target. No merge or further application changes. All recovery/Cortana archives remain protected. See docs/production-release.md.


## Production release completed — 2026-11-17

Official production now serves application dae00f2818f373cf8a966b6688fa0943f75aa05f at deployment dpl_FBJLuBCgVTKReQBns4ZJ6doKZPYf. All 21 final live checks, four real APIs, Production SITE_URL/SEO/sitemap/security and approved static assets pass. An initial automated Arcadia focus timeout triggered immediate verified bde9baa rollback; repeated baseline/candidate checks and fresh-browser full suites then passed without application changes, and the same candidate was successfully released. The old dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP remains READY for immediate rollback. Only the official alias moved; no merge, credential/configuration change or additional cleanup. All external/Cortana/recovery assets remain preserved. Final receipt: docs/production-release.md.

## The Uncharted local handoff

The Phase 2 entry route is preserved. Inside the portfolio, the passage borrows its WebGL canvas after intentional activation. The shared optical field is reference-counted and reusable for a brief return visit. Keep the portfolio as the visible scene until the passage has painted. Browser and capture evidence belongs in [the Phase 3 review](docs/uncharted/phase-3.md). Work stays local.

## The Uncharted protected Preview

The immutable Phase 4 Preview and exact deployment source receipt are recorded in [the hosted review](docs/uncharted/phase-4.md). This Preview preserves production `dmn-dev.vercel.app` and the remote `feature/nebula-latest` checkpoint. Record future production authorization separately.

## Phase 4.1 stabilization

The current protected preview, transport measurements, legacy regression comparison, and Adrian build boundary are recorded in [the stabilization review](docs/uncharted/phase-4.1.md). Production remains on its existing deployment.

## Phase 4.2 final qualification

The selected scheduling change defers optional Otis expression uploads while mobile visitors scroll. The earlier Phase 4.1 p99 regression did not reproduce in the four-build comparison. Reverse mobile travel improved in the matched pairs. Native device sign-off and the unchanged production gate are recorded in [the qualification report](docs/uncharted/phase-4.2.md).


### Complete hidden universe

The owner approved reusing Adrian in the hidden route after finding that the prior implementation only exposed a short portfolio nebula interval. The previously qualified preview predates this correction. The current local restoration uses the experimental chapter order, includes its original cinematic flyby, restores the normal portfolio's `3579aad` Petrova call, and preserves the local lab. Preserve the final green-only volumetric stage and keep discovery deliberate. Wait for owner visual approval on the local build. [Restoration report](docs/uncharted/complete-hidden-universe.md)


### The Petrova Connection

The complete hidden universe and restored portfolio were owner-approved and archived before this phase. The current local candidate adds the Petrova connection within that flight. The main portfolio still renders its original Petrova Line. Pause here for approval before any Armada design or implementation.


### Petrova fidelity and the Armada

The owner approved the original hidden universe and Petrova Connection before this pass. The source and built checkpoint are under work/armada-checkpoint. The new passage uses the original Petrova particle source and eight local craft. It is pending owner visual approval.


### Armada expansion

The owner identified six approved ship references. The pre-expansion eight-ship state is recoverable under work/armada-expansion/checkpoint. The 20-ship candidate remains local for owner visual review.


### Armada ship inspection

The owner supplied detailed mechanical references. The local inspector retains all 20 ship identities and the approved front-facing formation. Its pre-change checkpoint is under work/armada-inspection/checkpoint.


## Blender spacecraft production — 2026-11-21

The owner asked for production-quality Blender-authored spacecraft to replace the simplified procedural Armada hulls. Only the flagship and one interceptor design are built; the other 18 ships are NOT rebuilt until the owner approves these two visually.

- Pre-work checkpoint (read-only, includes uncommitted and untracked files): `work/checkpoints/pre-blender-20261120-114036/`.
- Editable sources: `work/blender/armada_flagship_hero.blend`, `work/blender/armada_interceptor_hero.blend`, regenerated by the scripts in `work/blender/scripts/`.
- Verified axis convention: Blender -Y exports to Three +Z. Flagship ring = Three +Z (faces the camera through `lookAt`); interceptor nose = Three -Z.
- Procedural hulls remain as the automatic fallback if a GLB fails to load.
- Known gap: the flagship looks flat at extreme close range (large plain plates, limited texel density). Details in [the Blender pipeline report](docs/uncharted/armada-blender.md).
