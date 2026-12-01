# The Uncharted · Armada ship inspection

[Local preview](http://127.0.0.1:4183/) · [Direct hidden entry](http://127.0.0.1:4183/?experience=uncharted)

Activate the diamond beside the wordmark and continue to the Armada. Point at a ship and click or tap to inspect it. Keyboard visitors can open **Inspect ships** and select any hull. Drag to orbit, use the wheel or pinch to zoom, or focus the orbit surface and use the arrow keys and +/−. **Reset view** returns to the default framing. **Return to Armada** or Escape closes inspection.

## Hulls and materials

The original flagship treated the same local −Z axis as the rest of the fleet, even though its ring is on the +Z end. The flagship now faces along +Z, carries non-propulsive housings at the ring end, and exhausts at the aft end. The other classes keep their original forward convention. The formation uses the same fleet membership, slots, and approach choreography.

The supplied references informed recessed machinery, segmented plating, illuminated details and layered outlines. New inspection-only components add finer collars, vents, engine supports and underside plating. The inspector uses Three.js physically based metal and roughness shading, geometry-derived panel wear, and controlled individual emissive surfaces. The existing fleet shader uses a cheaper lighting budget. The new models are original procedural geometry.

## Lifecycle and accessibility

The inspector borrows the existing WebGL renderer and uses its own camera. The runway locks during inspection. The fleet scroll, pointer interpolation and time are held while the other camera renders. Closing restores the previous scroll and focus. The nested modal makes the hidden journey controls inert during the inspection. The higher-detail mesh is generated only for the viewed ship and released on selection change or close. A shared shader program stays ready for the next inspection until the visitor leaves The Uncharted. Reduced motion skips the fade and damping.

## Visual evidence

| Evidence | Desktop | Mobile emulation |
| --- | --- | --- |
| Flagship before and after, previous pose on the left | [Comparison](../../work/armada-inspection/desktop-orientation.jpg) | [Comparison](../../work/armada-inspection/mobile-orientation.jpg) |
| Full formation | [Frame](../../work/armada-inspection/desktop-ring-forward.jpg) | [Frame](../../work/armada-inspection/mobile-ring-forward.jpg) |
| Inspection and full journey return | [Recording](../../work/armada-inspection/desktop-uncharted.webm) | [Recording](../../work/armada-inspection/mobile-uncharted.webm) |

[Flagship](../../work/armada-inspection/desktop-ship-1.jpg) · [Capital](../../work/armada-inspection/desktop-ship-2.jpg) · [Battleship](../../work/armada-inspection/desktop-ship-5.jpg) · [Interceptor](../../work/armada-inspection/desktop-ship-9.jpg) · [Fighter](../../work/armada-inspection/desktop-ship-15.jpg) · [Transport](../../work/armada-inspection/desktop-ship-19.jpg)

The recoverable local checkpoint predates the orientation and inspector changes. Its source was verified against SHA-256 and its production output is saved beside it. [Recovery archive](../../work/armada-inspection/checkpoint/source.tar.gz)

## Resource use

The local Chrome audit logged two visits per layout. Opening the inspector added four buffer handles, one vertex array and one shader program, while texture and framebuffer counts held steady. Switching ships held the same counts. Closing returned the buffer and vertex-array counts to the active-fleet levels. Leaving The Uncharted returned every monitored handle count to the original portfolio levels. This is a WebGL handle audit, not a driver memory-byte measurement. [GPU audit](../../work/armada-inspection/gpu.jsonl)

Chrome desktop emulation was used for mobile evidence. Physical-device gestures, Safari shader performance, and handheld thermals remain unverified.

Generated fleet vertex attributes total about 8.11 MB on the desktop geometry setting. A selected inspection mesh adds approximately 0.45–3.11 MB of vertex attributes, depending on class. The flagship has 7,508 fleet triangles and 19,916 inspection triangles. These byte totals describe geometry arrays before renderer and driver overhead.

## Fleet frame pacing

Three 7.5-second Chrome Metal forward sweeps at each viewport. The table shows the median of each run's p99 submission interval.

| Segment | Prior desktop | Inspection build desktop | Prior emulated mobile | Inspection build emulated mobile |
| --- | --- | --- | --- | --- |
| Full flight | 50.0 ms | 66.7 ms | 50.0 ms | 33.4 ms |
| Armada | 16.8 ms | 16.8 ms | 33.5 ms | 33.5 ms |

The Armada interval stayed near the prior sample. The desktop full-flight tail was slower in this measurement series, including delays before the fleet. These browser measurements do not isolate the source of that increase and do not measure GPU execution time. [Previous timing](../../work/armada-frontal/performance.log) · [Current timing](../../work/armada-inspection/performance.log)

## Interaction checks

A local Chromium harness calculated a raycast point on each real fleet hull, then clicked each on desktop and tapped each in mobile emulation. Both runs verified the twenty identities, reset, exact scroll return and focus. The orbit audit exercised more than one full horizontal turn, both polar limits and zoom for each hull, and checked the modal with Axe on both viewports. [Picking results](../../work/armada-inspection/picking.log) · [Orbit and accessibility results](../../work/armada-inspection/orbits.log)

Production build, production lint and all 36 unit tests passed. Full-repository lint still reports the two pre-existing unused variables in the separate Deep Field experiment. [Unit tests](../../work/armada-inspection/unit.log) · [Full lint](../../work/armada-inspection/full-lint.log)

All eight portfolio browser suites, the hidden-route matrix and all 15 startup checks passed. The mobile recording includes touch drag and synthetic pinch using Chrome input events. The desktop recording includes drag and wheel zoom. [Portfolio results](../../work/armada-inspection/regressions/results.json) · [Hidden-route results](../../work/armada-inspection/hidden-regressions.log) · [Startup results](../../work/armada-inspection/startup/results.json)
