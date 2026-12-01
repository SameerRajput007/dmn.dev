# dmn.dev — Product Requirements

## Product summary

**dmn.dev** is Sameer Singh Rajput's independent developer portfolio: a complete, cinematic journey through his work and interests. It takes inspiration from the feeling of exploration in the Star Atlas Experience—an evolving scene, deliberate camera movement, and chapter-based pacing—while using original visuals, copy, and motion.

This is a new project, separate from **dmn.devfolio**. Existing code and assets may be reviewed and selectively reused when useful, but this repository is the source of truth for dmn.dev.

## Product goals

1. Make a memorable first impression through a short, polished opening scene.
2. Guide visitors through a clear story: introduction, about, capabilities, selected work, resume, and contact.
3. Make the experience feel exploratory and composed, with scroll-led scene changes rather than an unrelated collection of effects.
4. Keep the portfolio understandable and usable without 3D, animation, sound, or a pointer device.
5. Present only verified personal details and genuine project information.

## Audience and primary tasks

Visitors include recruiters, collaborators, clients, and other developers. They should be able to:

- Understand who Sameer is and what he is learning or building.
- Inspect selected projects, their role, technologies, and working links.
- Find the resume and contact channels quickly.
- Skip or reduce motion and navigate directly to any chapter.
- Use the site on mobile, keyboard, and assistive technology.

## Identity and content constraints

Use the established identity where relevant:

- Name: **Sameer Singh Rajput**
- Current role wording: **Junior Web Developer / UI Enthusiast**
- Availability wording: **Open to opportunities**
- Bio direction: curious, actively learning, and building clear web experiences.

Do not invent employers, clients, awards, years of professional experience, metrics, project outcomes, credentials, or social URLs. Treat project descriptions and links as pending until confirmed from real sources. Avoid presenting placeholder projects as completed work.

## Experience concept

The site is a guided expedition with a fixed cinematic viewport and a scrollable chapter narrative. A persistent chapter indicator communicates position and lets visitors jump between sections. A skip-motion control provides a direct route to the standard portfolio content.

The reference's visual principles are: a calm interface surrounding a full-scene visual, precise camera choreography, transitions that reveal a new environment, and a final human-centered composition. The implementation must be original; do not copy proprietary Star Atlas models, textures, source, branding, or exact choreography.

### Chapter outline

1. **Arrival / Home** — A restrained opening, Sameer's name, role, concise introduction, and clear “Explore” and “Skip to content” actions.
2. **About / Orientation** — Portrait or avatar in a grounded scene; a short personal introduction and current focus.
3. **Skills / Equipment** — Skills presented as readable labels or markers connected to the scene, with real skill descriptions.
4. **Projects / Discoveries** — Selected work shown as project chapters, preceded by a project constellation. Use original blueprint, scan, or spatial presentation only where it helps visitors inspect the actual work.
5. **Resume / Record** — A readable summary and a download/open resume link when the final resume file is supplied.
6. **Contact / Departure** — A concise invitation, verified contact methods, and social links.

The final chapter should bring the human portrait and contact message together, then offer direct links. Exact chapter count can change during implementation if usability or content requires it.

## Functional requirements

- Responsive layout across narrow mobile, tablet, and desktop viewports.
- Semantic HTML, visible keyboard focus, skip link, accessible names, and logical heading order.
- Chapter navigation with active state and direct anchor destinations.
- Interactive task-list demo with add, complete, filter, remove, and browser-only persistence.
- Scroll-linked scene transitions through a looping orbital path: particle corridor, planet, ship, project constellation, and portrait/avatar reveal, with stable section content and no scroll trapping.
- Visible “Skip motion” or equivalent control; respect `prefers-reduced-motion`.
- Static or simplified fallback when WebGL is unsupported, context creation fails, or the user requests reduced motion.
- Loading and failure states for large assets; the portfolio content must remain available if a 3D asset fails.
- Pale orbital canvas as the initial art direction, with a persistent dark-theme toggle, cool-blue and burnt-orange scene accents, and strong text contrast.
- Project links, resume link, and contact actions must use verified destinations.
- Contact form opens a prefilled message in the visitor's email app via the verified public email. Explain that dmn.dev does not send or store the message.
- Appropriate page title, description, canonical URL when domain is known, social preview metadata, favicon, sitemap, and robots policy.
- Useful content in the initial HTML and a coherent experience with JavaScript unavailable where practical.

## Quality requirements

- Performance: load the first view quickly; defer nonessential scenes and models; compress textures and 3D assets; avoid blocking the main thread; prevent layout shifts.
- Accessibility: target WCAG 2.2 AA for the interface; offer non-motion alternatives; do not use color as the only status cue.
- Security: no secrets in client code; validate and sanitize any server-bound input; use HTTPS in deployment; document third-party services.
- SEO and GEO: meaningful headings and text, descriptive metadata, crawlable project content, accurate structured data only where eligible, and clear canonical/social metadata. GEO work must strengthen factual, indexable content and must not promise AI-result placement.
- Browser support: test the current stable versions of Chrome, Safari, Firefox, and Edge, plus a representative mobile browser.
- Visual quality: no generic template styling; use a coherent visual system, measured typography, intentional whitespace, and motion tied to the story.

## Success criteria

- A first-time visitor can identify Sameer and reach projects, resume, or contact without completing the motion journey.
- Each chapter has a clear content purpose and a distinct, stable scene state.
- Camera and visual changes follow chapter progress predictably and work in both forward and reverse scrolling.
- Reduced-motion and WebGL fallback modes preserve the full information architecture.
- No unverified biography, project claim, contact detail, or social URL is published.
- Performance, accessibility, security, SEO/GEO, and deployment checks are documented in the project workflow.

## Out of scope for the initial release

- Reproducing Star Atlas's proprietary assets or source.
- Requiring a 3D-capable device to read the portfolio.
- Autoplay audio.
- A backend or message database unless a real contact-form requirement and provider are selected.
- Unverified testimonials, client logos, or performance claims.

## Open inputs

Before final content launch, confirm the real project list and URLs, resume file, contact email, social profiles, final portrait/avatar assets, domain, and hosting target.

## Spacecraft acceptance direction — 2026-11-13

Use the user's supplied screen recording as the spacecraft visual target: recognizable
curved spacecraft geometry made of fine particles, cool-to-warm color variation,
formation from distance, approach and rotation with scroll, and dispersal. Keep the
ship present through the main journey, preserve readable portfolio content, and
support reverse scroll, narrow screens, reduced motion, and WebGL fallback. The
implementation uses an original procedural hull; source-model parity needs visual
review against the recording rather than an assertion of exact duplication.

Scope clarification: only the spacecraft changes. Preserve the original starfield,
planets, orbit rings, wireframes, atmospheres, colors and background choreography.

Spacecraft follow-up: the silhouette must read as a jet (pointed nose, cockpit,
swept wings and tail fins). The approach must grow from a distant speck to a
frame-filling close pass before the surface breaks into particles. A gently
resized rounded hull does not satisfy this direction.

Approved-model integration: use both user-approved spacecraft reconstructions as
particle-only surface geometry. Latest direction: replace the invented routes with
the supplied Star Atlas reveal, approach, viewing-angle progression and particle
exit. Preserve background and content.

## Dedicated mobile experience — 2026-11-16

Below 768px, dmn.dev uses a natural vertical document instead of a pinned scroll runway. Every chapter, task demo, portrait selector, contact action and world remains accessible. Bounded orbital scenes precede their related content; planets and trajectories never sit behind project controls. The diamond navigation has persistent compact labels and safe-area spacing.

Planetary command on mobile follows Region → Sector → Optical Monitoring, with native horizontal card rails, one active camera, camera switching, look/zoom controls and an expanded camera view. Touch look and Otis stretching are explicit opt-ins so ordinary vertical gestures scroll. Light/dark styling and reduced-motion behavior are mobile-specific.

The approved desktop baseline is `feature/aetheris-living-observatory` at `8b91cf5b28ece388358cdccbd5f23e70ac6051ff`. Implementation belongs only to `feature/mobile-experience`. Do not merge, deploy, or change the `dmn-dev.vercel.app` alias without explicit approval.

## Accepted mobile baseline and performance refinement — 2026-11-16

Physical mobile testing accepted commit `53f5a50` as the mobile baseline. Preserve it as recovery tag `mobile-baseline-53f5a50`. The next pass improves measured resource churn, frame pacing, scrolling and command interactions only below 768px. The layout, assets, controls, cinematic identity, particle budgets and resolution remain accepted requirements. Desktop stays at the approved `8b91cf5` baseline.

The user now authorizes pushing `feature/mobile-experience` and creating a separate Vercel preview for review. This supersedes earlier local-only/no-push instructions; production deployment, merges into main or the approved desktop branch, and modification of `dmn-dev.vercel.app` remain prohibited pending final approval.

## Final approval preparation — 2026-11-16

The refined mobile runtime at `c8e2097` is accepted for final physical verification. Preserve recovery commits `8b91cf5`, `53f5a50` and `c8e2097`. Current work is release investigation and test/documentation maintenance, not another redesign. The missing optional cloud request has a separately validated candidate patch; it is not applied to the accepted runtime. No production, merge, environment or live-alias change is authorized before final approval.


### First-paint entrance gate — 2026-11-16

Startup must show the opaque cinematic entrance before prerendered portfolio content can paint. The existing entrance completion callback reveals the portfolio; no timed loading gate is permitted. Semantic content and an explicit native fallback remain accessible if modules fail; JavaScript-disabled visitors receive the semantic page directly.

<!-- DMN_PRODUCTION_REVIEW_20261117 -->
### Production optimization acceptance

- Preserve existing cinematic visuals and interactions.
- Production browser audit: 10/10 scenarios completed.
- Mission Control idle animation timing: 60 FPS across tested viewports.
- Full interaction and physical-device verification remain required.


## Repository cleanup — 2026-11-17

Repository maintenance uses the deployed checkpoint bde9baa as the current product baseline. Cleanup must preserve the portfolio, cinematic entrance, shared mobile/desktop journey, Mission Control cabin, intelligence, neural speech, spatial controls, optical cameras and all quality budgets. Only proven unused implementations and generated/experimental artifacts may be removed or archived. See REPOSITORY_CLEANUP.md.


## Final physical verification and GitHub checkpoint — 2026-11-17

The final maintenance checkpoint preserves bde9baa production behavior while physically removing verified obsolete files from the VS Code project folder. Recoverable historical code and unfinished experiments live outside the active project. No runtime asset, cinematic quality setting, instrument, observation, AI/voice, accessibility, SEO or security behavior is changed. GitHub publication is limited to the cleanup branch; production still requires final approval.


## Verified Vercel Preview — 2026-11-17

Final release preparation deploys only approved cleanup commit dae00f2 to the isolated, authenticated Vercel Preview https://dmn-dcvek4ijv-daemon21.vercel.app. Hosted portfolio/mobile interactions, Mission Control instruments, five planets, Event Horizon, real AI intelligence and neural speech are verified. Preview approval does not authorize production deployment or merging. Physical microphone/assistive-technology review remains part of user sign-off.


## Production release authorization — 2026-11-17

The user approved physical desktop/mobile verification and the final production release. Commit/push release documentation separately, but deploy application source only from dae00f2818f373cf8a966b6688fa0943f75aa05f. Preserve bde9baa deployment dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP as the immediate rollback. Stage with Production settings and no domain assignment; verify before binding only dmn-dev.vercel.app. Any critical live failure requires immediate restoration of the previous alias target. No merge or further application changes. All recovery/Cortana archives remain protected. See docs/production-release.md.


## Production release completed — 2026-11-17

Official production now serves application dae00f2818f373cf8a966b6688fa0943f75aa05f at deployment dpl_FBJLuBCgVTKReQBns4ZJ6doKZPYf. All 21 final live checks, four real APIs, Production SITE_URL/SEO/sitemap/security and approved static assets pass. An initial automated Arcadia focus timeout triggered immediate verified bde9baa rollback; repeated baseline/candidate checks and fresh-browser full suites then passed without application changes, and the same candidate was successfully released. The old dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP remains READY for immediate rollback. Only the official alias moved; no merge, credential/configuration change or additional cleanup. All external/Cortana/recovery assets remain preserved. Final receipt: docs/production-release.md.

## The Uncharted

The portfolio offers an unlabelled, keyboard- and touch-accessible signal beside the wordmark. Discovery opens a fullscreen passage through the same green volumetric environment. The portfolio remains visible while the passage prepares. Return restores the portfolio’s scroll position, theme, focus, and application state. Reduced motion presents a composed still inside the nebula.

### Protected Preview review

Review the hidden passage in the existing dmn.dev project’s authenticated, non-indexed Preview. Its diamond remains the discovery point. Real-device sign-off and any production release require their own evidence and approval.

### Production readiness stabilization

The protected review keeps the hidden passage, renderer ownership, and scroll-state contract. Production readiness includes reproducible transport diagnostics, current journey regression coverage, and native desktop and physical mobile evidence.

### Final release qualification

The owner review covers native Safari and physical iPhone and Android behavior, including sustained travel, return and thermal stability. Release remains gated on that evidence and explicit approval of the protected qualification build.


### Complete hidden universe

The diamond opens the recovered astronomical flight from the first star and cloud approach through Adrian's animated encounter and limb flyby, then on through the green volume and out into clear space. The main portfolio retains its own Galactic Eye, Petrova Line, planets, rings, navigation, and scroll choreography. Entry requires intentional activation. Return restores the previous portfolio location, theme, state, and focus. Any future Petrova connection requires owner approval.


### The Petrova Connection

The Petrova Line continues from the known portfolio universe into the hidden flight. The signal appears in the approach clouds, passes near Adrian, crosses the green volume and fades toward an unexplored region. The owner reviews this local chapter before any Armada work.


### Petrova fidelity and the Armada

The approved hidden flight now continues past the nebula to the Armada. Petrova retains the original portfolio appearance and leads through the formation. Preserve the earlier chapters and leave the group’s purpose open.


### Armada expansion

The final Armada chapter presents at least 20 distinguishable 3D spacecraft from six classes. The complete formation must be visible on desktop and mobile.


### Armada ship inspection

The 20-ship Armada includes direct 3D selection and a keyboard-accessible selector. The inspector opens a separately framed 3D view and returns to the same fleet scroll point.


### Blender spacecraft requirement — 2026-11-21

The Armada ships must be genuinely detailed, original, Blender-authored geometry that stays convincing in the 360-degree inspector, including close-up mechanical detail. Acceptance for the first stage: flagship ring faces the viewer in the final formation, interceptor reads correctly from every side, no regression to the portfolio, passage, Adrian, nebula, fleet interactions or return behaviour, and owner visual approval before the remaining 18 ships are rebuilt.
