# The Uncharted · Front-facing Armada

[Local preview](http://127.0.0.1:4183/). Activate the diamond beside the wordmark. The existing fleet chapter starts after the nebula at 72% of the journey. Continue to the end for the full formation, or reverse to revisit the earlier chapters.

## Composition

The 20 approved hulls retain their original geometry, class variants, materials and lighting. Separate portrait and landscape compositions set spatial positions at the end of the flight. Positions interpolate by camera aspect and use distinct world-space depths. Camera movement and short, staggered ship approaches grow the formation from distant contact into the wide view. Each mesh's authored local −Z nose turns toward the camera, with restrained yaw, pitch and roll variation. The formation uses the existing shared renderer and fleet draw count.

The existing nebula and camera path up to the Armada are carried forward. The portrait lens adjustment is confined to the end of the fleet chapter and resets when reversing out of it. Petrova continues behind and through the formation.

## Browser captures

The before-and-after comparisons put the checkpoint on the left and the new formation on the right.

| Layout | Final frame | Comparison |
| --- | --- | --- |
| 1920 × 1080 | [Frame](../../work/armada-frontal/desktop-1920-100.jpg) | [Comparison](../../work/armada-frontal/desktop-1920-comparison.jpg) |
| 1440 × 900 | [Frame](../../work/armada-frontal/desktop-1440-100.jpg) | [Comparison](../../work/armada-frontal/desktop-1440-comparison.jpg) |
| 390 × 844 | [Frame](../../work/armada-frontal/mobile-390-100.jpg) | [Comparison](../../work/armada-frontal/mobile-390-comparison.jpg) |
| 375 × 812 | [Frame](../../work/armada-frontal/mobile-375-100.jpg) | [Comparison](../../work/armada-frontal/mobile-375-comparison.jpg) |
| 768 × 1024 | [Frame](../../work/armada-frontal/tablet-768-100.jpg) | [Comparison](../../work/armada-frontal/tablet-768-comparison.jpg) |
| 2560 × 1080 | [Frame](../../work/armada-frontal/ultrawide-2560-100.jpg) | [Comparison](../../work/armada-frontal/ultrawide-2560-comparison.jpg) |

[Desktop forward and reverse recording](../../work/armada-frontal/desktop-uncharted.webm) · [Mobile-emulated forward and reverse recording](../../work/armada-frontal/mobile-uncharted.webm)

## Verification

The browser depth pass found visible pixels from all 20 spacecraft in all six layouts. The smallest hull in each required view covered 1,048, 702, 315 and 292 pixels, respectively. All nose axes were within 11° of the ship-to-viewer direction. Projecting the actual mesh vertices verified that no hull crossed the frustum edge at the tested final poses. Across all six layouts the visible bounds spanned about 89–91% of the viewport width and 78–83% of its height, leaving clearance for the controls. The audited counts complement the in-journey captures with the real title, controls, and Petrova field. [Per-ship visibility and orientation](../../work/armada-frontal/final-visibility.jsonl)

The source checkpoint and its production build are under `work/armada-frontal/checkpoint/`. The tar archive matches its SHA-256. The hull generators and shaders match the checkpoint byte for byte. The main portfolio and earlier scene files were also verified against it. [Recoverable source](../../work/armada-frontal/checkpoint/source.tar.gz)

Mobile captures and timings use Chrome emulation on macOS. Physical-device visuals, thermal behavior and sustained performance remain unverified.

For hulls whose rectangular screen bounds intersected, separate depth passes showed zero hull pixels hidden by another ship at the audited final pose.

## Frame pacing

Three forward Chrome Metal sweeps per layout used the same camera scroll script as the previous phase. Results below use the median of the three runs' submission percentiles. Missed slots are estimates against 60 Hz desktop and 30 Hz mobile scheduling.

| Sweep | Previous p50 / p95 / p99 | Front-facing p50 / p95 / p99 | Estimated misses before → after |
| --- | --- | --- | --- |
| Desktop full flight | 16.7 / 33.4 / 50.0 ms | 16.7 / 33.4 / 50.0 ms | 221 → 215 |
| Desktop fleet | 16.7 / 16.7 / 16.8 ms | 16.7 / 16.8 / 16.8 ms | 0 → 16 |
| Mobile-emulated full flight | 33.3 / 33.4 / 33.4 ms | 33.3 / 33.4 / 50.0 ms | 4 → 8 |
| Mobile-emulated fleet | 33.3 / 33.4 / 33.5 ms | 33.3 / 33.4 / 33.5 ms | 1 → 4 |

The fleets have comparable typical frame intervals. One desktop fleet sweep and one emulated-mobile fleet sweep produced excess missed slots. The short browser samples do not establish sustained frame-rate parity. [Previous samples](../../work/armada-expansion/performance.log) · [Front-facing samples](../../work/armada-frontal/performance.log)

## Checks

Production build, production lint and all 35 unit tests passed. The repository-wide lint run still reports the two pre-existing unused-variable errors in the separate Deep Field experiment. [Unit results](../../work/armada-frontal/unit.log) · [Full lint output](../../work/armada-frontal/full-lint.log)

All eight portfolio browser suites, the hidden-route regression matrix and all 15 startup cases passed. Browser and recording review covered forward flight, reverse movement through the nebula to Adrian, reduced motion, context recovery, and exact portfolio scroll and focus restoration. [Portfolio results](../../work/armada-frontal/regressions/results.json) · [Hidden-route results](../../work/armada-frontal/hidden-regressions.log) · [Startup results](../../work/armada-frontal/startup/results.json)
