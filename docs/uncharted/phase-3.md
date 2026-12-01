# The Uncharted · independent loading and cinematic handoff

[Local portfolio](http://127.0.0.1:4183/) · [Desktop recording](../../work/uncharted-phase3/desktop.mp4) · [Mobile recording](../../work/uncharted-phase3/mobile.mp4)

The diamond beside the wordmark is the only visible discovery point. Activation keeps the real portfolio on screen while the passage fetches its code and prepares its density and shaders. The opening gates fade in after the passage has rendered a frame. On return, the portfolio redraws at its stored scroll position beneath the closing passage. During preparation, the diamond, Escape, and browser Back can cancel the request.

The internal route borrows the existing journey WebGL canvas. The camera, dark theme preset, starfield, and green volume use the approved artwork and paths. The shared renderer also shares the density and noise textures. The two scenes keep their own camera and render-target state. Otis pauses while the passage is open and keeps its existing interaction state. Direct visits use their own renderer and skip the portfolio renderer until return.

## Measured comparison

These are local Chromium measurements on Apple M1. Mobile uses a 390 × 844 emulated viewport. The baseline is a frozen Phase 2 build. “Ready” measures from intentional activation to an interactive passage. In Phase 2 the visible threshold began before that point. In Phase 3 the portfolio stays visible until the frame is ready. The frame samples are one matched 3.6-second sweep in each direction, reported as FPS and p95/p99 frame intervals. Preview transfers were uncompressed.

| Metric | Phase 2 desktop | Phase 3 desktop | Phase 2 mobile | Phase 3 mobile |
| --- | ---: | ---: | ---: | ---: |
| Cold entry ready | 1,846 ms | 1,827 ms | 1,876 ms | 1,842 ms |
| Warm entry ready | 1,530 ms | 43 ms | 1,529 ms | 89 ms |
| Third entry ready | 1,527 ms | 42 ms | 1,548 ms | 78 ms |
| Forward FPS | 59.7 | 60.0 | 30.0 | 30.0 |
| Forward p95 / p99 | 18.3 / 18.7 ms | 17.0 / 17.1 ms | 35.1 / 35.8 ms | 34.8 / 35.2 ms |
| Reverse FPS | 60.0 | 60.0 | 30.0 | 30.0 |
| Reverse p95 / p99 | 18.3 / 18.4 ms | 17.0 / 17.1 ms | 34.8 / 35.5 ms | 34.8 / 35.5 ms |
| Journey WebGL contexts created across three entries | 4 | 1 | 4 | 1 |
| Density workers created across three entries | 3 | 1 | 3 | 1 |

The dedicated passage did not show long animation frames above 50 ms in the measured sweeps. Pointer input is now smoothed, and the offscreen ray pass runs once before scrolling can start. GPU uploads and render targets remain unchanged in resolution and precision. FPS remained near its previous cap across the dedicated passage sweeps.

### Forward-scroll stalls in the normal portfolio

The surrounding portfolio trace includes the approach to Otis. The Phase 2 mobile trace attributed a 90–91 ms callback to the Otis image load, and the desktop trace attributed 97 ms to the same path. An exploratory build decoding every expression at once produced a 271 ms mobile frame. The final approach awaits the base image decode only and schedules the remaining GPU expression uploads individually. It also pauses Otis rendering and expression timers while the modal is visible.

In the retained implementation, the 3.3-second portfolio sweeps recorded roughly 30 FPS in both mobile-emulated forward runs, with p99 of 89–96 ms versus 94–96 ms in Phase 2. The desktop forward sample was 58.1 FPS with p99 of 65.4 ms, versus 58.1 FPS and 68.8 ms in Phase 2. The final trace still contains a 60 ms React callback and long frames without script attribution. These isolated traces show which stalls remain and leave room for further profiling on physical devices.

### Portfolio startup and failures

The matched initial browsing sequence generated 23 requests on each build with zero dedicated passage or density worker requests. Resource Timing attributed 7,704,337 bytes at baseline and 7,705,712 bytes to the candidate. The renderer and density assets shared with the normal portfolio remain eligible to load for its original early-scene scroll. The final build’s four changed shared chunks add 1,375 bytes gzip combined. This is a local compression estimate from the generated files. No new startup asset request was introduced.

At 4× main-thread CPU throttling with 240 ms emulated latency and 125 kB/s download throughput, a cold passage prepared in 2.62 s. An earlier activation in that session was cancelled while the portfolio was still visible and restored the original scroll position. With the residual dust detail request blocked in a separate run, the existing procedural field fallback produced one volume upload and a usable passage in 1.70 s.

### Memory and rendering resources

Across three entries on each viewport, Phase 3 created one journey context, one density worker, and one full 3D density allocation. The tracked live journey texture count at reveal stayed at ten from first through third entry. After the third close and the 20-second unused-field window, the desktop test observed deletion of the full density texture and a return to seven tracked textures. The field stays alive when the normal portfolio volume still uses it. A pending field is released when its last consumer cancels. These context and texture counts concern the journey canvases. Galactic Eye and Otis have their own lifecycle.

The raw density data is 15 MiB and the noise lattice is 32 KiB. A desktop 1280 × 800 RGBA transition copy at device pixel ratio 1 is about 3.91 MiB before browser overhead. The outgoing frame is released once the entry fade ends and the return copy is removed with the dialog. Passage-specific offscreen render targets and materials are disposed on exit. These byte estimates exclude framebuffer, driver, compositor, program cache, and texture padding overhead. Browser instrumentation does not expose total GPU-process memory.

## Regression and reproduction

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 4183
node tests/uncharted-review.mjs
BASELINE_URL=http://127.0.0.1:4393/ node tests/uncharted-performance.mjs
```

Production build and lint passed, as did all 32 unit tests and 15 startup scenarios. Passage review passed in Chromium from 320 to 1440 px, including both sides of the 768 px breakpoint. It covered wheel and touch travel, keyboard scrubbing, exact scroll and focus restoration, both portfolio themes, Back and Forward during the fade, WebGL loss and recovery, direct entry, missing-module fallback, and an Otis expression held across a visit longer than its usual reset interval. Axe reported no violations in the two sampled passage states. Matching reduced-motion portfolio crops were pixel-identical to Phase 2 at the sampled desktop and mobile camera positions. I inspected both recorded sequences, and a near-black frame scan found no blank intervals after the original Galactic Eye entrance. Firefox and WebKit passed the mobile-size reduced-motion flow. A forced worker-constructor failure still uploaded the 15 MiB volume through the yieldable fallback. The existing local Adrian visual lab loaded and scrolled successfully.

The performance review needs a frozen Phase 2 build at the baseline URL. Set `REVIEW_OUTPUT` to retain the trace file. The recording files and [raw browser metrics](../../work/uncharted-phase3/measurements.json) are local review artifacts under `work/uncharted-phase3/`. The [Phase 2 report](README.md) retains the prior captures and measurements.

### Remaining limits

Cold exposure remains limited by the optical detail request and 3D density bake. The signal can wait several seconds on a constrained connection while the portfolio remains responsive. Total GPU-process memory, shipping Safari, physical iOS and Android, and thermal behavior were outside these local measurements. A direct link has no previously displayed portfolio frame to restore. Browser navigation away from the document follows the browser’s normal transition behavior.
