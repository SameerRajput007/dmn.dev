# The Uncharted · Petrova fidelity and the Armada

[Local preview](http://127.0.0.1:4183/) · [Direct hidden journey](http://127.0.0.1:4183/?experience=uncharted)

Enter through the diamond beside the dmn.dev wordmark. The first 72% of the extended runway follows the approved flight in its original order and at its original scroll length. Around 28%, open Adrian's encounter. At 55%, look for the brighter Petrova clusters moving through the green dust. At 72%, the camera continues into open space. Silhouettes emerge before the flagship and its formation come into view. The trail continues through the group and the scene ends without identifying its destination. Reverse scroll to revisit Adrian and return through the original entrance controls.

## Recovery checkpoint

The source and production-build snapshot in `work/armada-checkpoint/` are from before the fidelity and Armada changes. Verify `SHA256` from the repository root and extract `approved-source.tar.gz` into a separate directory to recover a working copy. The recorded portfolio and hidden-route evidence for that checkpoint remain in `work/petrova-connection/`.

## Petrova fidelity

The original portfolio is the reference. The two renderers share its seeded four-population geometry generator, including the turbulent branch distribution, distinct particle sizes, fragment noise, hot cores, haze, and pulse functions. The main route keeps its previous count, time, camera-relative wrap, and opacity window. The hidden route maps repeated sections of the source distribution to a 3D curve and preserves its small animated offsets. It uses world-space culling and depth testing, so Adrian and ship hulls obscure the trail. Trail clusters use six coarse extinction samples against the existing density texture. Foreground cloud planes remain in front. This bounded attenuation approximates the detailed ray march. The smallest grains use a volume fade to cap the vertex workload. Each hidden particle type compiles separately so the GPU can discard unrelated shader paths. Desktop reduces fine grains and haze sprites while keeping the bright particle counts. The approved emerald volume and localized warm illumination remain.

The initial fidelity checkpoint was inspected before writing fleet geometry. The linked comparisons show the final particle budget at the same open-space transition. Each pair shows the original portfolio and the corrected hidden field. Camera, background, and screen framing differ because they are different encounters.

[Desktop Petrova comparison](../../work/armada/desktop-petrova-comparison.jpg) · [Mobile Petrova comparison](../../work/armada/mobile-petrova-comparison.jpg)

## Armada rendering

Eight original spacecraft use procedural 3D lofts, inset assemblies, plated hulls, tiny practical lights, and multiple variants. Each hull merges into one mesh. Mobile reduces the number of repeated surface parts. The shader uses directional key and rim lighting, view-dependent highlights, and distance-dependent illumination. The reveal stays inside the existing renderer and its color/depth buffers. Geometry, shading and formations use no downloaded models or textures. The scene is compiled on intentional hidden activation, and its buffers and materials are disposed with the existing scene.

An appended camera curve continues from the approved exit. Its keyed sightline makes slightly different framing adjustments in portrait mode. The existing scroll distance, path and encounter are preserved before the new segment. Reduced motion keeps the approved nebula still and exposes an optional static Armada view. The fleet offers a visual reveal within the existing passage controls.

## Reviewing the browser output

| Evidence | Desktop | Mobile emulation |
| --- | --- | --- |
| Complete flight and reverse travel | [Recording](../../work/armada/desktop-uncharted.webm) | [Recording](../../work/armada/mobile-uncharted.webm) |
| Normal portfolio | [Recording](../../work/armada/desktop-portfolio.webm) | [Recording](../../work/armada/mobile-portfolio.webm) |
| Adrian encounter | [Frame](../../work/armada/desktop-adrian-encounter.jpg) | [Frame](../../work/armada/mobile-adrian-encounter.jpg) |
| Green nebula | [Frame](../../work/armada/desktop-55.jpg) | [Frame](../../work/armada/mobile-55.jpg) |
| First silhouettes | [Frame](../../work/armada/desktop-77.jpg) | [Frame](../../work/armada/mobile-77.jpg) |
| Flagship approach | [Frame](../../work/armada/desktop-89.jpg) | [Frame](../../work/armada/mobile-89.jpg) |
| Final formation | [Frame](../../work/armada/desktop-100.jpg) | [Frame](../../work/armada/mobile-100.jpg) |

The touch-enabled mobile recordings use Chrome emulation on macOS. The recordings use consistent scripted scroll, with the hidden entrance and Adrian activated using desktop keyboard or mobile touch. Native Safari visuals, physical-device thermals, and sustained frame pacing on mobile hardware remain unmeasured.

## Verification

- The production build, production lint and 32 unit tests passed.
- All portfolio browser suites passed after rerunning the planet suite, which timed out during a concurrent run. [Suite logs](../../work/armada/regressions/) · [Planet retry](../../work/armada/planet-retry.log)
- All 15 startup cases passed. [Startup log](../../work/armada/startup.log)
- The final hidden-route run passed nine Chromium widths, direct reduced motion with both stills, no-WebGL and failed-module handling, keyboard and touch use, context recovery, and Firefox/WebKit reduced-motion checks. Otis now pauses as soon as entry begins, preventing its expression from resetting during delayed preparation. [Hidden-route retry](../../work/armada/hidden-retry.log)
- Repository-wide lint reproduced two existing unused variables in the separate Deep Field experiment. [Full lint output](../../work/armada/full-lint.log)
- Original portfolio vertex and fragment source matched the approved checkpoint byte for byte. Browser request captures showed the individual passage scene, cloud detail and density worker loading only after discovery. The Armada has no standalone assets or requests.

## Frame pacing

The comparison uses Chrome with Metal on the development Mac. Each layout ran three 7.5-second forward sweeps. For the matched test, the checkpoint swept its entire journey and the candidate swept the same original-length route, ending at the new 72% boundary. An additional series swept the entire candidate, including the fleet. Timing is inferred from WebGL submission intervals against 60 Hz desktop and 30 Hz mobile budgets. These are percentile medians across runs, and missed slots are estimates rather than compositor presentation counts.

| Sweep | Desktop p50 / p95 / p99 | Mobile emulation p50 / p95 / p99 | Missed slots, desktop / mobile |
| --- | --- | --- | --- |
| Approved original-length route | 16.7 / 33.4 / 33.4 ms | 33.3 / 33.4 / 33.4 ms | 200 / 5 |
| Optimized original-length route | 16.7 / 33.4 / 50.0 ms | 33.3 / 33.4 / 33.4 ms | 271 / 11 |
| Optimized complete journey | 16.7 / 33.4 / 50.0 ms | 33.3 / 33.4 / 33.5 ms | 182 / 3 |
| Armada segment within complete journey | 16.7 / 16.7 / 16.8 ms | 33.3 / 33.4 / 33.4 ms | 0 / 0 |

The denser Petrova field still costs desktop tail latency on the original-length route. The renderer optimization improved the candidate's desktop p99 from 83.3 ms to 50.0 ms in sequential local samples while keeping the bright knot counts. Median and p95 frame times match the approved build in the matched test. These runs do not show parity in missed slots. Frame submissions during the new segment stayed near the scheduling targets. The measured forward runs reported no main-thread tasks of at least 50 ms.

[Approved timing](../../work/armada/matched-approved/run.log) · [Optimized matched timing](../../work/armada/matched-optimized/run.log) · [Full journey timing](../../work/armada/full-optimized.log)
