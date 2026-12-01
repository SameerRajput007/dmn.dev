# The Uncharted · Complete hidden universe

[Local production-build preview](http://127.0.0.1:4183/) · [Direct hidden entry](http://127.0.0.1:4183/?experience=uncharted)

Enter through Galactic Eye, then activate the diamond beside the dmn.dev wordmark. Use the scroll area or keyboard-operated progress control. Explore Adrian around 39%, close the encounter panel, continue past the planet into the green volume, and finish the passage to return. The current build is for owner visual review.

## Root cause and source inventory

Both local feature branches pointed to `29cfc44` at the start of this restoration. That snapshot had replaced the portfolio's Petrova renderer with a green volumetric effect. The subsequent hidden route extracted that effect plus the portfolio approach, with its progress limited to roughly 0–0.069 of the portfolio timeline. The full 3D camera sequence and Adrian had remained in the ignored Astronomical Nebula lab. The approved Petrova source is in `release/petrova-line` at `3579aad`.

| Sequence | Recovered implementation |
| --- | --- |
| Hidden entry and cloud travel | Lab star field, spatial dust, moving cloud planes and the original resized ESO detail, faded out during the approach |
| Adrian | Lab planetary surface, turbulent atmosphere, rotation, orbit framing, world-projected encounter marker and information panel |
| Flyby | Lab camera trajectory and attention toward Adrian, followed by departure off the limb and a continuous camera turn into the volume |
| Green passage and exit | Lab post-Adrian ray march, shared density worker and deterministic 3D field, with the original green-to-clear-space flight path |
| Normal portfolio | Original Petrova renderer and its 0.015–0.065 scene-progress window. Galactic Eye, dotted approach rings, planets and their interactions remain on the portfolio timeline |

The local lab is still available as its own experiment. The production-build hidden route now has the recovered source it needs. The only scene photography is the original approach detail, fully faded by 40%. The final green passage contains live volumetric gas and dust plus stars.

## Runtime

Entry retains the portfolio canvas and frame until the hidden scene is ready. The same WebGL renderer draws only one journey at a time. The hidden module, resized ESO detail, and density worker load after activation. The production build's originally authored cloud texture adds 2.74 MB of post-activation image transfer. Its cold cost depends on cache and network conditions. The volume keeps a resolution-bounded offscreen pass and reuses the result for a stationary camera. Desktop and mobile retain their existing 60 Hz and 30 Hz scheduling targets. Direct entry uses one owned renderer and leaves the portfolio scene dormant until return.

## Petrova connection proposal

Preserve today's original Petrova segment and the independent diamond entrance. For a future pass, test a continuation in The Uncharted that lines up with Petrova's trajectory and particle cadence when the owner activates the diamond near the main portfolio's Petrova interval. The branch could appear briefly in the opening cloud approach, then disappear behind the same cloud occlusion used in the flight. Reuse the current particle data and borrowed renderer so the cue has no dedicated portfolio-startup cost. An owner review could compare versions with and without that brief trace. This proposal leaves the scroll path, route activation, and return behavior unchanged.

## Local validation

Evidence is stored in `work/hidden-universe/`. Chrome's mobile recording uses a touch-enabled 390 × 844 viewport on macOS. It cannot establish physical-device performance or heating. The local lab and restored journey retain their existing artistic choices. Production, hosting and repository remotes were outside this restoration.

### Recordings and captures

| Journey | Desktop | Emulated mobile |
| --- | --- | --- |
| The Uncharted, discovery through return | [Recording](../../work/hidden-universe/desktop-uncharted.webm) · [Filmstrip](../../work/hidden-universe/desktop-journey-filmstrip.jpg) | [Recording](../../work/hidden-universe/mobile-uncharted.webm) · [Filmstrip](../../work/hidden-universe/mobile-journey-filmstrip.jpg) |
| Normal portfolio, Galactic Eye through the last chapter | [Recording](../../work/hidden-universe/desktop-portfolio.webm) · [Petrova frame](../../work/hidden-universe/desktop-petrova.jpg) | [Recording](../../work/hidden-universe/mobile-portfolio.webm) · [Petrova frame](../../work/hidden-universe/mobile-petrova.jpg) |
| Adrian encounter | [Browser capture](../../work/hidden-universe/desktop-adrian-encounter.jpg) | [Browser capture](../../work/hidden-universe/mobile-adrian-encounter.jpg) |
| Green volume before and after pacing refinement | [Comparison](../../work/hidden-universe/desktop-volume-comparison.jpg) | [Comparison](../../work/hidden-universe/mobile-volume-comparison.jpg) |

The recordings use scripted continuous scroll for consistent coverage, with keyboard or touch activation of the entrance and Adrian. The automated interaction review additionally exercises wheel and synthesized touch scrolling. The actual browser frames show the foreground clouds moving against the distant environment, Adrian growing and passing off the camera's right side, the green volume occluding its own distant details, a reverse segment, and the return to the same location.

### Frame pacing

Three 7.5-second forward sweeps per configuration in local Chrome with the Metal backend. These figures are medians of each run's percentiles. Missed slots are estimates from WebGL submission intervals against each layout's frame budget. Runs were sequential. The fixed-resolution comparison uses the same restored sequence, unlike the earlier qualification's short nebula-only path.

| Layout | Fixed resolution p50 / p95 / p99 | Selected p50 / p95 / p99 | Estimated missed slots, fixed → selected |
| --- | ---: | ---: | ---: |
| Desktop, 1280 × 800 | 16.7 / 49.9 / 66.7 ms | 16.7 / 33.4 / 50.0 ms | 333 → 286 |
| Mobile emulation, 390 × 844 | 33.3 / 33.4 / 49.9 ms | 33.3 / 33.4 / 33.4 ms | 4 → 5 |

The initial shader factoring experiment recorded worse desktop pacing and was discarded. The selected treatment reuses the existing quality controller and changes only the offscreen pixel budget at discrete steps, while keeping the world-space march and full-resolution stars. The desktop sample still shows missed slots, especially through the two-field transition and the densest cloud section. No forward-run long tasks of 50 ms or more were observed in these six selected samples. Single fresh-context activation observations were about 2.32 s desktop and 2.56 s mobile. These local observations include input automation and preparation, and do not establish remote network or physical-device behavior.

[Fixed-resolution samples](../../work/hidden-universe/before-shader/performance.json) · [Discarded shader experiment](../../work/hidden-universe/shader-experiment.json) · [Selected samples](../../work/hidden-universe/performance.json)

### Regression results

- Production build and production lint passed. All 32 unit tests passed.
- All eight portfolio browser suites and all 15 startup cases passed. [Portfolio results](../../work/hidden-universe/regressions/results.json) · [Startup results](../../work/hidden-universe/startup/results.json)
- The hidden-route matrix passed at nine Chromium widths from 320 px to 1440 px. It covered Adrian by keyboard and touch, exact scroll/theme/focus restoration, repeated use, Back and Forward, simulated context loss and recovery, reduced-motion direct entry, and no-WebGL and module-failure paths. Firefox and Playwright WebKit passed the mobile-size reduced-motion smoke test. [Hidden route results](../../work/hidden-universe/uncharted-review.log)
- Browser network captures recorded zero hidden scene, cloud image, or density-worker requests before discovery. The standalone lab source and image were left in place.
- Native Safari and physical-device tests remain outside this local browser review.
