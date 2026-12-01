# The Uncharted nebula performance

The working branch is `feature/nebula-performance`, based on `29cfc44` from `feature/nebula-latest`. The current build is available at [the local portfolio](http://127.0.0.1:4183/). The [frozen source build](http://127.0.0.1:4380/) is available for comparison. The existing entrance and journey remain the entry point.

## Bottlenecks and changes

- **Main-thread startup work.** Chrome’s Long Animation Frame attribution showed a model-loading callback of 278 ms on desktop and 215 ms in mobile emulation. Time slicing the existing astronaut point preparation, preallocating typed arrays, and reusing its vectors and colors reduced that attributed callback to 149 ms and 148 ms in the traced candidate samples. The sampled positions, colors, seeds, point counts, and chapter choreography follow the same deterministic calculations. The decode and scene initialization are still visible in the startup trace.
- **Forward-scroll spikes.** Chrome traced a roughly 86–98 ms Otis image callback during the measured motion in both builds. Otis is outside this rendering change. The volume already cached steady views, and the same cache remains in use.
- **Motion scheduling.** Portfolio scene, asset completion, resize, and reduced-motion updates coalesce through one requestAnimationFrame scheduler. The mobile scheduler holds an absolute 30 Hz deadline. The camera uses a time-based spring in the passage, and the animation clock resets its frame delta on suspension or WebGL loss.
- **Quality management.** The controller uses measured timing during scroll through the active nebula. Sustained pressure reduces the pixel budget, and recovery requires a longer period of headroom. The active scale moves gradually with a render-target resize deadband. Density, ray spacing, lighting, and the final star composite keep their original settings. Fresh desktop starts at High and mobile starts at Balanced, both matching their previous native pixel budgets. The controller may move through Low, Balanced, High, and Ultra. The existing poster remains the WebGL fallback, and reduced motion requests native resolution.
- **Density and shader preparation.** Hoisted invariant bake work and used a bounded Euclidean norm. Identical input produced byte-identical density output with and without the optical detail asset. The density remains asynchronously generated in the worker, with a yieldable main-thread fallback. Supporting drivers receive the two shader programs early via parallel shader compile support. Scene disposal cancels the worker or the fallback bake.
- **Experiment rejected.** A conservative empty-space brick skip raised desktop median volume cost from about 3.80 to 4.16 ms across the two matched samples. Its mobile medians also rose. The shader change and occupancy texture were removed. History blending was left out because the scene already reuses stable volume frames, and history reprojection would introduce an unverified ghosting risk at the fast-moving dust edges.

## Measurements

On Apple M1 with Chromium using ANGLE Metal, the warmed 45-second candidate exercise averaged 59.9 canvas draws per second. A WebGL disjoint timer measured 180 offscreen volume draws with median 3.70 ms and p95 5.94 ms. This is the volume pass, measured separately from the rest of the portfolio. Browser frame cadence measures the intervals between canvas submissions and can include CPU or compositor stalls. The JavaScript shader-link call registered roughly 0–0.2 ms. Driver compile duration cannot be isolated from that submission number.

The standalone Node density bake averaged 1.83 s before and 1.62 s after in two alternating runs, about a 12% reduction. An isolated parity test verified matching density checksums against the source implementation for both the detailed and optical-detail-free bakes. The matched browser runs measured mean worker turnaround of 1.66 s → 1.52 s on desktop and 1.65 s → 1.47 s in mobile emulation. The worker still transfers 15 MiB of density, and the residual image payload stays at 64 KiB. The constrained browser test used 3× CDP CPU throttling and an emulated network with 70 ms latency and 1 MB/s download throughput. Cold and cached sessions uploaded density once and measured approximately 2.39 s and 1.96 s from worker creation through its result in the instrumented candidate.

| Production asset | Before gzip bytes | After gzip bytes |
| --- | ---: | ---: |
| Portfolio entry | 19,688 | 19,764 |
| Journey scene chunk | 20,516 | 21,178 |
| Three.js shared chunk | 159,312 | 159,312 |
| Density worker | 1,413 | 1,526 |

Gzip sizes are measured locally as a transfer proxy. The density uses 15 MiB plus a 32 KiB 3D noise lattice. At the tested native desktop render size the offscreen RGBA16F buffer is roughly 1.4 MiB, excluding driver overhead. It shares its fullscreen quad geometry with the final composite, roughly 140 bytes for the indexed quad attributes. Whole-GPU-process VRAM is unavailable in these browser runs.

## Matched frame cadence

Chromium on Apple M1, using the same scroll trajectories and viewports for each build. Each cell gives the mean of two per-run measurements, baseline → candidate. The 1% low is the inverse of the average duration of the slowest 1% of intervals in each run. Stationary cadence measures the canvas outside the volume. The forward and reverse passages include the surrounding journey as well as the volume.

| Test | Average FPS | 1% low FPS | Median ms | p95 ms | p99 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Desktop stationary | 60.0 → 60.0 | 55.3 → 55.2 | 16.7 → 16.7 | 17.6 → 17.6 | 18.0 → 17.9 |
| Desktop forward | 58.1 → 58.6 | 12.0 → 12.7 | 16.7 → 16.7 | 17.6 → 17.8 | 59.8 → 60.8 |
| Desktop reverse | 60.0 → 60.0 | 35.9 → 32.9 | 16.7 → 16.7 | 17.8 → 17.8 | 27.3 → 26.6 |
| Mobile stationary | 30.0 → 30.0 | 29.1 → 29.1 | 33.3 → 33.3 | 34.1 → 34.1 | 34.4 → 34.4 |
| Mobile forward | 29.5 → 29.3 | 8.7 → 9.3 | 33.3 → 33.4 | 34.2 → 34.4 | 114.6 → 108.1 |
| Mobile reverse | 30.0 → 30.1 | 22.0 → 22.0 | 33.3 → 33.3 | 34.2 → 34.2 | 45.6 → 46.6 |

Forward p99 increased slightly on desktop and improved on emulated mobile. Reverse p99 changed by about 1 ms or less in both configurations. Long frames remain visible in the tails even when typical frame intervals meet their budgets.

## Visual regression and validation

The two still comparisons below show baseline on the left and the candidate on the right. The native-quality, reduced-motion desktop images matched pixel for pixel at two camera positions. The mobile images had mean absolute channel differences of 0.074 and 0.077 on a 0–255 scale, with no channel difference greater than 8. I also visually inspected the matched frames.

[Desktop matched frame](desktop.jpg) · [Mobile matched frame](mobile.jpg)

The build and production ESLint passed. All 32 unit tests passed, including three profile tests for isolated stalls, gradual degradation, and recovery. Browser verification exercised cold and cached constrained loading, a 45-second motion sequence, visibility suspension and resume, and a simulated unavailable density worker that completed a volume upload through its fallback.

The repository startup review passed all 15 scenarios, including both themes under cold, hard-refresh, cached, slow-network, and CPU-throttled modes and five failure and fallback cases.

Chromium covered desktop and mobile navigation, both themes, reduced motion, explicit WebGL context loss and restoration, and startup with WebGL disabled. Axe reported no violations in the checked desktop and mobile states. Firefox and Playwright WebKit loaded the candidate worker and uploaded the full volume without application errors. Mobile measurements used viewport and input emulation on the M1 host. Physical iOS and Android devices and shipping Safari remain unverified. The legacy browser review uses a mobile selector absent from the source and candidate. The targeted Chromium checks used the current layout.

## Changed files

- `src/WorldScene.jsx` schedules frames, controls the animation clock, and pauses during context loss.
- `src/scene/createJourneyScene.js` yields between deterministic astronaut sampling batches and coalesces readiness redraw requests.
- `src/scene/nebula/journeyNebula.js` feeds eligible frame intervals into the quality controller.
- `src/scene/nebula/nebulaQuality.js` defines profile thresholds and rate limits.
- `src/scene/nebula/nebulaDensity.js` optimizes the unchanged bake and supplies a yieldable fallback.
- `src/scene/nebula/nebulaVolume.js` adjusts offscreen target size, warms shader programs, and coordinates bake and WebGL resource lifetime.
- `tests/nebula-quality.test.js` checks sustained load, hysteresis, and normal mobile quality.

## Remaining limitations and next steps

The Apple M1 browser is already near its 60 Hz desktop and 30 Hz mobile budgets in ordinary motion. The startup preparation improvement does not eliminate isolated forward-scroll stalls. The traced image decode is the clearest remaining candidate if optimization expands to unrelated portfolio components. Test on physical iOS and Android devices, including thermal throttling and high-refresh displays, before tuning the profile thresholds for those devices.
