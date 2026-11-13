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

## Spacecraft refinement — 2026-11-13

The supplied seven-second recording is the visual target. The revised spacecraft
has a pointed nose, swept wings, raised cockpit, twin engine housings, canted tail
fins and forward spars. Fine translucent particles define its surfaces. Cool blue
upper surfaces shift through violet and red toward gold at the nose.

A complete flight starts as a distant speck at the upper-left, arcs toward the
center, banks into a top/side view, approaches until it grows beyond the frame,
and breaks into particles progressively from nose to tail. It no longer remains
at a fixed distance with a modest scale change. Three full flights span the main
portfolio journey. Mobile reduces the closest pass; reduced motion holds a static
formed jet. Existing content remains in the DOM above the canvas.

Only the spacecraft changes. Preserve the original stars, orbit rings, particle
planets, wireframes, atmospheres, colors and background camera choreography.
The procedural jet is original geometry, not the reference site's source model;
visual parity is subject to review against the recording.
