# The Uncharted · The Petrova Connection

[Local preview](http://127.0.0.1:4183/) · [Approved checkpoint preview](http://127.0.0.1:4194/)

Enter through Galactic Eye, then activate the diamond beside the dmn.dev wordmark. The trail begins to show through the clouds around 14–22% of the flight. At 39%, look to the left of Adrian's limb. Around 76–83%, dust breaks the trail into short visible stretches. At the exit, its warm cores fade into a distant bend. Reverse the scroll to revisit the same points in space.

## Approved checkpoint

The full approved source tree, including tracked and nonignored untracked work, is in [approved-source.tar.gz](../../work/petrova-checkpoint/approved-source.tar.gz). The checkpoint also holds the [original base commit](../../work/petrova-checkpoint/base-commit), [archive SHA-256](../../work/petrova-checkpoint/SHA256), and an exact copy of the approved build under `approved-dist/`. Verify the checksum from the project directory and extract into a separate review directory to recover the source. The previous visual evidence remains under `work/hidden-universe/`.

## Rendering

The hidden scene adds one deterministic world-space trail. The control points guide it past Adrian, through the green volume, and beyond the last volume slab. It uses the original Petrova shader's crimson, hot orange, and white-hot palette in a thinner point field. The signal is stationary. Changes in visibility come from camera perspective, foreground clouds, planet depth, and volume absorption.

Adrian writes ordinary depth before the trail draws. The original foreground cloud layers draw over the trail. In the green volume, each visible trail vertex samples the same gas, filament and dust optics used by the nebula fragment shader, integrating from the camera only as far as that vertex. That transmittance controls the signal's intensity. One world-space knot adds local warm scattering. The distant trail tapers in open space and has no destination or encounter.

The existing renderer, camera choreography, textures, worker, adaptive offscreen targets, and return transition are reused. The trail adds one draw call and no dedicated images, workers, intermediate framebuffers, or requests. Its geometry is disposed with the hidden scene. Reduced motion retains the approved static camera view. The main portfolio's Petrova implementation and production scene bundle are unchanged.

## Local evidence

| Moment | Desktop comparison | Mobile comparison |
| --- | --- | --- |
| First contact | [22%](../../work/petrova-connection/desktop-22-comparison.jpg) | [22%](../../work/petrova-connection/mobile-22-comparison.jpg) |
| Adrian | [39%](../../work/petrova-connection/desktop-39-comparison.jpg) | [39%](../../work/petrova-connection/mobile-39-comparison.jpg) |
| Deep nebula | [76%](../../work/petrova-connection/desktop-76-comparison.jpg) | [83%](../../work/petrova-connection/mobile-83-comparison.jpg) |
| Open space | [Exit](../../work/petrova-connection/desktop-100-comparison.jpg) | [Exit](../../work/petrova-connection/mobile-100-comparison.jpg) |

Each pair shows the approved checkpoint on the left and The Petrova Connection on the right. The cloud and particle animation clocks may differ slightly between browser captures.

| Recording | Desktop | Mobile emulation |
| --- | --- | --- |
| Full portfolio | [Recording](../../work/petrova-connection/desktop-portfolio.webm) | [Recording](../../work/petrova-connection/mobile-portfolio.webm) |
| Discovery, forward and reverse flight, Adrian, and return | [Recording](../../work/petrova-connection/desktop-uncharted.webm) | [Recording](../../work/petrova-connection/mobile-uncharted.webm) |

The mobile recordings use a 390 × 844 touch-enabled Chrome viewport on macOS. They verify framing and interactions in emulation. Native Safari and physical-device results require separate testing.

## Frame pacing

Local Chrome on the Mac Metal backend. Each configuration ran three 7.5-second forward sweeps at each viewport. Values are medians of the per-run percentiles. Missed slots are estimated from submission intervals against the existing 60 Hz desktop and 30 Hz mobile schedules.

| Layout | Approved p50 / p95 / p99 | Petrova p50 / p95 / p99 | Estimated missed slots, approved → Petrova |
| --- | --- | --- | --- |
| Desktop, 1280 × 800 | 16.7 / 33.4 / 50.0 ms | 16.7 / 33.4 / 50.0 ms | 209 → 199 |
| Mobile emulation, 390 × 844 | 33.3 / 33.4 / 33.4 ms | 33.3 / 33.4 / 33.5 ms | 7 → 15 |

The mobile increase came from one sweep through the dense volume. The other two sweeps under each configuration recorded zero estimated misses. The runs establish similar typical cadence, with an unresolved intermittent mobile tail. Desktop still misses intervals in the denser volume. There were no main-thread tasks of at least 50 ms during the measured forward sweeps. In one fresh context per configuration and viewport, the local entry took approximately 2.31 → 2.33 seconds on desktop and 2.58 → 2.55 seconds on mobile. The unchanged portfolio scene bundle matches the checkpoint byte for byte. Vite reports the hidden scene bundle increasing from roughly 17.5 to 19.4 kB gzip.

[Approved desktop samples](../../work/petrova-connection/approved/desktop-performance.log) · [Approved mobile samples](../../work/petrova-connection/approved/mobile-performance.log) · [Petrova desktop samples](../../work/petrova-connection/desktop-performance.log) · [Petrova mobile samples](../../work/petrova-connection/mobile-performance.log)

Two static geometry attributes occupy roughly 35 kB on desktop and 21 kB in the mobile configuration before renderer overhead. Dust transmittance uses 18 midpoint samples per visible trail vertex for bounded work. It approximates the full volume ray march, especially while the two existing nebula fields are blending.

## Regression results

- Production build, production lint and all 32 unit tests passed.
- Chromium passed the hidden route at nine widths from 320 to 1440 px, including keyboard and touch discovery, Adrian, simulated WebGL recovery, direct reduced-motion entry, exact scroll and focus restoration, and history navigation. Firefox and Playwright WebKit passed the reduced-motion entry/return smoke test. [Hidden route matrix](../../work/petrova-connection/hidden-regressions.log)
- Full-tree lint still reports the two existing unused variables in the unrelated Nebula Deep Field experiment. [Full lint log](../../work/petrova-connection/full-lint.log)
- The recorded exit shows the line continuing into open space on both layouts. A warm-color pixel check in the exit trail region found 364 desktop and 105 mobile pixels in the expanded build, against zero in the same regions of the approved build. This is a local visual sanity check, not a photometric measurement.
- All eight portfolio browser suites and 15 startup cases passed. [Portfolio suites](../../work/petrova-connection/regressions/results.json) · [Startup cases](../../work/petrova-connection/startup/results.json)
