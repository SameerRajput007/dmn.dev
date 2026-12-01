# The Uncharted · Expanded Armada

[Local production-build preview](http://127.0.0.1:4183/) · [Direct hidden entry](http://127.0.0.1:4183/?experience=uncharted)

Activate the diamond beside the wordmark. The fleet begins beyond the existing nebula at 72% progress. Continue to the end for the wide formation or reverse to Adrian. Reduced motion offers the existing fleet still.

## Design and rendering

The six owner-approved images guided the ship proportions and structural details. The flagship uses an illuminated circular spine with three elongated architectural booms. The twin interceptor views informed the tall fins and narrow keel. Fighters use a compact central fuselage, broad canted wings, and exposed propulsion. Battleships use layered industrial plating and machinery recesses. Transports feature heavier fuselages, wide wings, and four engines. The images served as visual references. The browser renders original Three.js meshes.

The fleet has one flagship, three capitals, four battleships, six interceptors, four fighters, and two transports. Its world-space formation spreads across multiple depths. The portrait camera widens only during the final approach to fit the formation above the existing controls. Reverse movement restores the earlier 55° lens. The main portfolio, both Petrova implementations, Adrian, and the original scroll distance and path are carried forward.

The lazily loaded hidden scene still borrows the portfolio renderer. Each spacecraft batches its parts into one geometry. All 20 share a material, with a per-draw illumination value. Depth testing and frustum culling use the existing renderer. Mobile reduces tessellation on collars and some hull details. The 3D nebula retains its existing adaptive render targets. The fleet uses no imported images, downloaded models, or separate render target.

## Visual review

| Evidence | Desktop | Mobile emulation |
| --- | --- | --- |
| Full in-journey wide shot | [Desktop](../../work/armada-expansion/desktop-100.jpg) | [Mobile](../../work/armada-expansion/mobile-100.jpg) |
| Previous Armada on the left, expanded Armada on the right | [Desktop](../../work/armada-expansion/desktop-before-after.jpg) | [Mobile](../../work/armada-expansion/mobile-before-after.jpg) |
| Forward flight, reverse to Adrian, and portfolio return | [Desktop](../../work/armada-expansion/desktop-uncharted.webm) | [Mobile](../../work/armada-expansion/mobile-uncharted.webm) |

Reverse-flight excerpts return from the wide formation to Adrian. [Desktop reverse](../../work/armada-expansion/desktop-reverse.webm) · [Mobile reverse](../../work/armada-expansion/mobile-reverse.webm)

Close-ups use an inspection camera and the production meshes and material. [Flagship](../../work/armada-expansion/flagship-close.jpg) · [Capital](../../work/armada-expansion/capital-close.jpg) · [Battleship](../../work/armada-expansion/battleship-close.jpg) · [Interceptor](../../work/armada-expansion/interceptor-close.jpg) · [Fighter](../../work/armada-expansion/fighter-close.jpg) · [Transport](../../work/armada-expansion/transport-close.jpg)

The browser depth pass renders each hull with a unique identifier and counts surviving pixels after occlusion. Both layouts show all 20 spacecraft. The audit complements the complete local preview screenshots, which include the actual UI and Petrova field. [Per-ship visibility](../../work/armada-expansion/visibility.jsonl)

## Recovery and scope

The pre-expansion source and production build are saved under `work/armada-expansion/checkpoint/`. The source archive was verified against its SHA-256. All work stayed local. [Source checkpoint](../../work/armada-expansion/checkpoint/approved-source.tar.gz)

## Visibility and GPU resources

At the final camera pose, the smallest visible hull covered 622 pixels on desktop and 422 pixels in the portrait viewport. The fleet geometry contains 50,316 desktop triangles and 36,564 mobile triangles, or approximately 6.0 MB and 4.4 MB of position, normal and plating data, respectively. These figures describe geometry attributes rather than total GPU memory.

Two measured visits on each viewport borrowed the same portfolio canvas and issued zero passage-specific requests before activation. Peak visible-scene buffer handles increased from 219 to 255. Both builds returned to seven buffers, seven textures, three programs, three vertex arrays, and zero temporary framebuffers after returning to the portfolio. Cold entry was approximately 2.34 seconds on both expanded layouts. [Eight-ship baseline](../../work/armada-expansion/baseline-gpu.jsonl) · [Expanded resource counts](../../work/armada-expansion/expanded-gpu.jsonl)

Mobile results use desktop Chrome with a touch viewport. Native Safari, physical mobile performance and device heating remain unverified. The dedicated close-ups use an inspection camera. The live portfolio retains its existing scroll controls.

## Frame pacing

Three 7.5-second forward Chrome Metal sweeps at each viewport. Figures are medians of per-run submission percentiles. Misses are estimated from the 60 Hz desktop and 30 Hz mobile scheduling targets. The comparison uses the prior Armada's recorded runs on the same machine and viewport sizes.

| Sweep | Desktop p50 / p95 / p99 | Mobile p50 / p95 / p99 | Estimated missed slots, desktop / mobile |
| --- | --- | --- | --- |
| Eight ships, full journey | 16.7 / 33.4 / 50.0 ms | 33.3 / 33.4 / 33.5 ms | 182 / 3 |
| Twenty ships, full journey | 16.7 / 33.4 / 50.0 ms | 33.3 / 33.4 / 33.4 ms | 221 / 4 |
| Eight ships, fleet segment | 16.7 / 16.7 / 16.8 ms | 33.3 / 33.4 / 33.4 ms | 0 / 0 |
| Twenty ships, fleet segment | 16.7 / 16.7 / 16.8 ms | 33.3 / 33.4 / 33.5 ms | 0 / 1 |

The expanded fleet stayed near the scheduling targets. The full desktop route had more estimated misses than the previous sample, concentrated before the fleet. The local runs do not establish GPU timing or physical handset behavior. [Expanded timing](../../work/armada-expansion/performance.log) · [Eight-ship timing](../../work/armada/full-optimized.log)

## Regression checks

The production build, production lint and all 34 unit tests passed. Repository-wide lint still reports two existing unused variables in the separate Deep Field experiment. The portfolio controller, world renderer, both Petrova implementations and the astronomical flight and volume source were verified byte for byte against the pre-expansion checkpoint. [Unit results](../../work/armada-expansion/unit.log) · [Full lint output](../../work/armada-expansion/full-lint.log)

All eight portfolio browser suites, the hidden-route matrix, and all 15 startup checks passed. The hidden-route matrix exercised Adrian, reverse scroll from the Armada, reduced-motion views, simulated WebGL recovery, and restoration of the exact portfolio scroll position and focus. [Portfolio suites](../../work/armada-expansion/regressions/results.json) · [Hidden-route matrix](../../work/armada-expansion/hidden-regressions.log) · [Startup results](../../work/armada-expansion/startup/results.json)
