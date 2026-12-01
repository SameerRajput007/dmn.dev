# dmn.dev — Design Direction

## Core idea

**A calm, precise journey through a new world.** The visitor moves through a sequence of connected scenes that reveal Sameer's introduction, capabilities, projects, and contact details. The experience should feel exploratory and composed, with confident pauses and purposeful transitions.

“Lovely” is a tone reference here: contained, confident, and quietly assured. Avoid exaggerated bravado, sentimental copy, and visual noise.

## Reference principles

The Star Atlas Experience is a reference for:

- A guided, chapter-based journey.
- A persistent progress cue.
- Large-scale scene changes tied to scroll.
- Movement through space that makes each chapter feel newly discovered.
- A final human-centered composition.

Create an original visual language. Do not reproduce Star Atlas artwork, models, fonts, source code, branding, or exact sequence.

## Visual system

- **Palette:** default to a pale mineral/ivory canvas with dark readable typography, a restrained burnt-orange accent, and cool blue point-cloud forms. Keep a persistent dark palette for visitors who prefer it.
- **Typography:** use an expressive display face for short chapter titles and a highly legible sans-serif for body copy and controls. Keep long text at comfortable line lengths.
- **Composition:** one primary focal point per chapter; maintain generous negative space for typography and scene movement.
- **Interface:** quiet, precise controls; persistent chapter progress; visible skip-motion control; strong focus states; consistent spacing and button behavior.
- **Texture:** use subtle grain, scan lines, point-cloud, or wireframe details sparingly and only when they support the scene. Avoid layering every effect at once.
- **Imagery:** use Sameer's approved portrait/avatar and original project visuals. Confirm usage rights for any third-party asset.

## Chapter art direction

1. **Arrival:** near-black field, subtle depth cues, an emerging portrait/avatar silhouette, restrained name typography, and a clear invitation to explore.
2. **About:** move closer to the portrait or character; introduce a warm, human light and concise biography.
3. **Skills:** show a navigable constellation or instrument panel. Keep skill names and descriptions visible as DOM text.
4. **Projects:** transition into original project-specific environments, such as a blueprint reveal or spatial showcase. The actual project screenshot/demo remains inspectable and clickable.
5. **Resume:** simplify the scene and foreground a readable record with an obvious document action.
6. **Contact:** bring the portrait and message together; reduce scene complexity; present direct contact and verified social links.

The composition and chapter count may be revised after asset review and responsive prototypes.

## Motion principles

- Tie camera, lighting, object placement, and effects to chapter progress.
- Prefer one intentional camera move and one meaningful visual reveal per transition.
- Use holds between transitions so text can be read.
- Make forward and reverse scrolling feel coherent.
- Use easing that feels controlled; avoid constant orbiting, jitter, and motion without narrative purpose.
- Never block scroll, focus, or chapter access while an animation completes.
- Avoid flashing, aggressive zoom, prolonged motion blur, and large parallax for its own sake.
- Respect reduced-motion preferences and offer a visible skip/simplify option.

## Responsive behavior

- On wide screens, the scene may occupy a fixed stage with chapter content beside or over it.
- On small screens, reduce model detail and camera travel; move text into a stable, readable layout and keep chapter controls easy to reach.
- Do not rely on hover, mouse movement, or precise pointer gestures.
- Keep interactive targets comfortably sized and preserve normal vertical scrolling.

## Accessibility and fallback

- Maintain strong contrast and scalable text.
- Use DOM text for all meaningful information; canvas graphics are decorative unless paired with accessible controls and descriptions.
- Provide a static scene/poster and preserve all chapter content when motion is reduced or WebGL is unavailable.
- Keep active chapter state perceivable without color alone.
- Ensure motion controls and chapter navigation work with keyboard and assistive technology.

## Design review checklist

- Does each effect help visitors understand the current chapter?
- Is there a quiet route through the portfolio?
- Can a visitor skip the journey and still reach every key item?
- Does the mobile layout preserve the story without forcing a large 3D workload?
- Are all visual assets original, approved, or properly licensed?

## Approved spacecraft integration — 2026-11-13

Use both separately approved reconstructions only as surface particle clouds:
the twin-hull capital ship and the twin-engine fighter. Their solid gray/olive
materials are not shown on the website. Keep the existing blue/violet/red/gold
palette, formation, close-pass size envelope and particle breakup treatment.

Latest direction (2026-11-14): match the supplied Star Atlas pass instead of the
invented opposing/rising routes. Both models use a small upper-left arrival,
gradual turn, stable three-quarter angle, accelerating lower-right close pass,
and hull-following particle dispersion. Keep the three existing chapter windows;
reverse scrolling retraces the same poses. This is a screen-space reconstruction
from the recording, not the original Star Atlas camera data. Mobile and reduced
motion remain supported.

Preserve the background stars, orbit rings, planets, wireframes, atmospheres,
colors, camera choreography, content and layout. Only spacecraft shape and flight
routes change in this integration.

## Spacecraft depth-focus correction — 2026-11-14
Supersedes earlier scattered formation/breakup descriptions. Approved surface
points remain fixed. A spacecraft-only projection coordinates FOV, dolly and
compound hull rotation; near/far depth windows control particle opacity and blur.
The hull passes beyond the near plane instead of exploding into random offsets.
Existing chapter selection, palette, background camera, geometry and CSS remain.
Lint, eight regression tests and production build pass. The existing bundle
warning remains. Reference behavior is reconstructed for the approved models;
exact pixel parity with the original ship is not claimed.

## Shared space vista — 2026-11-14
User authorized the first website station prototype and a shared space journey,
with multiple planets visible together, a distant galaxy and black hole.
Added an original sampled-particle ring station with central tower, spokes,
docking arms and panel wings. Persistent distant landmarks share the camera view
with gentle parallax. Journey scroll length grows 25%, preserving existing copy.
The generated image was a mood reference, not a prebuilt 3D asset. This prototype
uses procedural Three.js geometry and existing lifecycle disposal.

## Mobile composition — 2026-11-16

Use a continuous readable document below 768px. Place fitted orbital scenes and visible dotted trajectories before chapter content, with short captions and explicit Explore controls. Retain the original planetary surfaces, spacecraft, station and astronaut assets. Keep planets/rings within bounded visual regions.

The bottom navigation retains diamond markers and shows all six compact labels. Reserve content padding for navigation, browser height changes and safe areas. The portrait laboratory uses a fitted image viewport and 44px effect/view controls; no selectors are removed. Form inputs are at least 16px to avoid unintended mobile browser zoom.

Command Center presents an independent globe, region label, statistics, instructions and numbered Region / Sector / Optical Monitoring stages. Native horizontal cards support swiping while preserving vertical scroll. Show one camera with explicit switching, look and zoom buttons, expanded view and an opt-in for full touch manipulation. Light mode uses dark ink and trajectory dots; dark mode uses illuminated dots and readable pale text. Desktop art direction remains the approved baseline.

## Performance refinement without visual redesign — 2026-11-16

The accepted mobile design is commit `53f5a50`. No layout, typography, navigation, controls, assets, colors, trajectory styling or rendering-quality cuts are included in this pass. Preserve the exact mobile shaders and existing terrain camera presets.

Reuse recently visible orbital scenes so reverse scrolling does not rebuild a planet from a blank canvas. Pause their clocks offscreen. Preserve the previous optical frame while different terrain data loads; reuse the existing geometry for same-region sector/camera changes. Ease region turns and camera poses using time-based interpolation, with direct manipulation remaining responsive. Reduced motion uses immediate poses and static draws. All new renderer behavior is mobile-only; desktop retains its original composition and motion.

## Visual freeze for final verification — 2026-11-16

The accepted desktop/mobile layouts, assets and cinematic identity remain frozen at the approved checkpoints. Do not restore an arbitrary cloud photograph: that would change the approved opening. A candidate neutral-sampler fallback preserves its current procedural appearance and removes the missing request; four mobile/desktop theme screenshots are identical. It remains unapplied to accepted source. No bundle-driven reduction in image quality, particles, resolution or motion is proposed.


### First-paint entrance gate — 2026-11-16

Startup-only correction: the static loading shell uses the existing black entrance background and caption typography. No nebula, camera, asset, animation-duration, chapter layout or mobile-style changes. The native loading fallback is keyboard accessible. Portfolio focus is scheduled after its visible React commit, preserving the approved focus outline.

<!-- DMN_PRODUCTION_REVIEW_20261117 -->
### Optimization design constraints

Preserve the existing cinematic environment, planetary models,
spacecraft, holographic instruments, lighting, typography,
animations and responsive visual identity.
Performance changes must not intentionally degrade the design.


## Repository cleanup — 2026-11-17

Maintenance preserves the bde9baa appearance and cinematic identity without particle, texture, model, lighting, resolution, frame-rate or animation-timing reductions. Retire only selectors for the replaced in-page mc-spatial/mc-dialog UI; preserve the desktop and mobile mc-launch declarations verbatim. Keep the independent spacecraft cabin, solar environment and unique instrument visualizations intact. Paired screenshots and identical emitted JavaScript/asset hashes provide regression evidence.


## Final physical verification and GitHub checkpoint — 2026-11-17

Final verification preserves the cinematic entrance, camera/planet trajectories, spacecraft/particle quality, cabin/solar environment, unique instruments and desktop/mobile design. Sixteen final PNG/layout comparisons match the untouched baseline byte-for-byte. Archiving two disconnected historical mobile modules produces no build-file changes. Synthetic voice tests are muted and explicitly stopped; this does not alter production audio or voice controls.


## Verified Vercel Preview — 2026-11-17

The hosted Preview preserves the accepted cleanup rendering and all quality budgets. Seven mobile widths, both themes, full/reduced-motion entrance, five planetary command centers, mobile Equinox, Event Horizon at desktop/mobile and spacecraft visualization modes are verified without redesign. Web asset differences are limited to Vercel toolbar injection into HTML; no shader, trajectory, material, asset or layout change is introduced.


## Production release authorization — 2026-11-17

The user approved physical desktop/mobile verification and the final production release. Commit/push release documentation separately, but deploy application source only from dae00f2818f373cf8a966b6688fa0943f75aa05f. Preserve bde9baa deployment dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP as the immediate rollback. Stage with Production settings and no domain assignment; verify before binding only dmn-dev.vercel.app. Any critical live failure requires immediate restoration of the previous alias target. No merge or further application changes. All recovery/Cortana archives remain protected. See docs/production-release.md.


## Production release completed — 2026-11-17

Official production now serves application dae00f2818f373cf8a966b6688fa0943f75aa05f at deployment dpl_FBJLuBCgVTKReQBns4ZJ6doKZPYf. All 21 final live checks, four real APIs, Production SITE_URL/SEO/sitemap/security and approved static assets pass. An initial automated Arcadia focus timeout triggered immediate verified bde9baa rollback; repeated baseline/candidate checks and fresh-browser full suites then passed without application changes, and the same candidate was successfully released. The old dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP remains READY for immediate rollback. Only the official alias moved; no merge, credential/configuration change or additional cleanup. All external/Cortana/recovery assets remain preserved. Final receipt: docs/production-release.md.

## Astronomical nebula passage — 2026-11-18

The portfolio at `/` flies through one continuous green nebula during the existing arrival scroll. Its emerald gas, gold emission knots, opaque dust folds, and dark cavities share a single world-space density field. The field integrates directional scattering and extinction along each view ray. Foreground banks occlude distant gas and move past the viewer through perspective, while the flow remains subtle and respects reduced motion.

The renderer uses a dedicated viewpoint within the effect so the portfolio camera, encounter positions, and chapter timing retain their established paths. The Adrian visual lab preserves its initial cloud layers and fly-through, then enters the same green volume renderer. See the [single-volume review](docs/nebula-review/single-volume/README.md) for the desktop and mobile recordings and validation.

The current reconstruction separates ionized gas, opaque dust, narrow filaments, and source excitation into four material channels. A small band-pass ESO detail sample erodes the volume at bake time, and the visible star field is attenuated by the dust. See the [astronomical reconstruction review](docs/nebula-review/astronomical/README.md).

## The Uncharted entrance

An unlabelled diamond sits beside the dmn.dev wordmark, with “Follow the unidentified signal” as its accessible name. The title is revealed inside the fullscreen passage. The signal fades into the existing opening gates, followed by a continuous scroll through the green volume and out to the starfield. The passage offers touch scroll, a keyboard-adjustable progress control, and return at any point. Reduced motion presents a still view inside the volume.

### Discovery and return

Activation briefly lights the existing diamond while the portfolio remains on screen. The opening gates fade in once the real frame is ready. The visitor can cancel preparation with the same signal, Escape, or browser Back. The explicit return fades over the restored portfolio frame. Browser Back uses the same fade after discovery and cancels immediately during preparation.

### Hosted passage review

Review the hosted opening, diamond, green-volume travel, and restoration in the production build’s desktop and mobile layouts. The standalone Adrian lab keeps its existing local review path. [Preview receipt and evidence](docs/uncharted/phase-4.md)

### Stabilized interaction checks

The approved camera path and green volume carry through the stabilized preview. Mobile Otis exposes its touch opt-in and follows the motion preference. The existing local Adrian encounter keeps its animations and control.

### Qualification scope

The protected qualification build preserves the discreet diamond, reference-derived green volume, camera, and existing return interaction. Physical-device reviewers can use [the owner checklist](docs/uncharted/phase-4.2.md#owner-device-checklist).


### Complete hidden universe

The opening clouds retain the original authored star, dust, and depth-layer framing. Adrian becomes interactive near 37–43% of the hidden runway, then grows across the frame before the camera clears the limb. The authored flight transitions beyond Adrian at 64% into the green spatial volume and finishes in a dark star field. The old opening reference texture fades fully by 40%. The late passage uses the ray-marched field and stars. The reduced-motion default is a still within the green volume. The normal portfolio begins with Galactic Eye, dotted approach rings, and the original Petrova Line.


### The Petrova Connection

Petrova first appears as a faint broken chain of warm points. It grazes Adrian’s silhouette, then disappears into dusty folds and reappears through cavities. Its last visible stretch bends into open space. Preserve the crimson cores and emerald environment, and keep the approved camera and encounter timing.


### Petrova fidelity and the Armada

Petrova uses the established crimson layers, warm cores and animated particle motion. Past the emerald volume, distant silhouettes give way to a plated flagship and coordinated craft at staggered depths. Keep lighting restrained and the final heading unexplained.


### Armada expansion

A circular-spine flagship anchors separate capital and battleship groups, tall-finned interceptors, compact fighters, and four-engine transports at different depths.


### Armada ship inspection

Use layered armor, aft propulsion, restrained emissions and variable metallic roughness. Keep embedded fleet controls minimal and use a dedicated inspection view for full orbit.


### Blender spacecraft design — 2026-11-21

Flagship: open layered ring forward (outer armored band, truss band, habitat ring, collar, spoked hub), three splayed armored booms with swept dorsal blades joined by X-braced truss pylons, central spine, engine cluster aft. Interceptor: wedge fuselage, framed canopy, tall swept vertical wings with layered panels and tip cannons, twin nacelles. Palette is restrained gunmetal with sparing bronze accents, warm window light and cool cyan strips. Avoid neon, heavy bloom and flat plastic shading.
