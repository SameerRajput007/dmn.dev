# The Uncharted · final release qualification

[Final protected Preview](https://dmn-i94zxxizm-daemon21.vercel.app/)

Vercel deployment `dpl_6JAT1KjYsnV6e1o2kQse7RNqdq3i` is READY on `daemon21/dmn-dev`. The audited runtime source manifest is `00209b962dac6543d837a240b96f2c51fa5144f9504e4f95804082f6395d0604`. The 110-file upload contains the two reviewed Otis changes and excludes private configuration and test artifacts. The existing production alias remains on `dpl_4mXAGpihXkcyfvCrharYxEqynCmV`. The remote backup remains at `29cfc44876fccb955f01d719ab6d1986000de3b7`.

## Mobile pacing investigation

The comparison used Apple M1 Chrome, a 390 × 844 touch viewport at DPR 2, and the same physical scroll run through the portfolio’s early cloud passage and Otis boundary. Builds were rotated between trials. The approved baseline is the frozen Phase 2 output. Phase 3 was rebuilt locally from its audited runtime snapshot. Phase 4 and Phase 4.1 were served from their frozen distribution folders. Testing included the sequence in both directions. Percentiles are the median of the per-run percentiles. Missed slots are estimated from submission intervals at the existing 30 Hz and 60 Hz schedules.

| Frozen mobile build, 3 runs | Forward median / p95 / p99 | Worst forward frame | Forward missed slots | Reverse p99 |
| --- | ---: | ---: | ---: | ---: |
| Approved baseline | 33.3 / 34.0 / 34.4 ms | 126.5 ms | 8 | 34.9 ms |
| Phase 3 | 33.3 / 34.2 / 34.7 ms | 132.9 ms | 6 | 34.6 ms |
| Phase 4 | 33.3 / 34.2 / 34.5 ms | 84.1 ms | 4 | 34.2 ms |
| Phase 4.1 | 33.3 / 33.8 / 34.7 ms | 89.9 ms | 5 | 34.4 ms |

The earlier Phase 4.1 p99 deterioration did not reproduce in this matched four-build series. A single large frame in a short sweep can fall above its p99. The max, missed-slot estimate and counts over 50 ms are also reported to show visible-stutter risk. All builds produced one isolated long forward frame in each sample. The earlier baseline attached its long frame to Otis image completion, and the later builds showed the first Otis texture upload in the same affected window. That timing is a correlation. The current series does not establish a causal Phase 4.1 change to the camera or runway code.

Otis’s neutral portrait still initializes on entry. Its optional expression textures now warm after a 180 ms mobile scroll gap. A requested expression still loads immediately. The mobile listener is removed when leaving that viewport mode or unmounting. Desktop keeps its existing warm-up behavior. The qualification change is confined to Otis upload timing. The renderer uses the same volume shader, camera, density, textures and sampling.

### Selected build, interleaved pairs

| Sweep, 3 per build | Phase 4.1 median / p95 / p99 | Qualification median / p95 / p99 | Worst frame before → after | Missed slots before → after |
| --- | ---: | ---: | ---: | ---: |
| Mobile forward | 33.3 / 34.6 / 35.6 ms | 33.3 / 33.9 / 34.7 ms | 90.9 → 97.6 ms | 4 → 4 |
| Mobile reverse | 33.3 / 35.1 / 38.0 ms | 33.3 / 33.9 / 34.8 ms | 52.6 → 36.0 ms | 1 → 0 |
| Desktop forward | 16.7 / 17.4 / 17.9 ms | 16.6 / 17.4 / 17.8 ms | 75.8 → 88.9 ms | 15 → 17 |
| Desktop reverse | 16.7 / 17.5 / 22.2 ms | 16.7 / 17.4 / 22.5 ms | 36.7 → 37.5 ms | 5 → 5 |

Mobile reverse recorded nine optional texture uploads before the change and one after, with frames over 50 ms falling from one to zero. An independently measured four-pair prototype also reduced reverse p99 from 37.9 to 34.6 ms before the final version restricted the scroll listener to mobile viewports. The final forward comparison still recorded three long main-thread tasks and three frames over 50 ms per build. Desktop forward long-task counts moved from four to three, with individual frame maxima and estimated misses varying between runs. Desktop reverse had zero long tasks in both groups. The repeatable gain concerns reverse mobile travel. Cold portrait initialization and rare desktop frame spikes remain visible-stutter risks, so these tests do not demonstrate a complete recovery across all movement.

[Four-build mobile data](../../work/uncharted-42/mobile-baselines.jsonl) · [Final mobile pairs](../../work/uncharted-42/final-mobile.jsonl) · [Final desktop pairs](../../work/uncharted-42/final-desktop.jsonl)

## Bounded network qualification

Twelve interleaved curl pairs per target measured a new connection and a repeated request on that connection. The preceding protected Preview and public production returned HTTP 200 directly with CDN hits on every document in this sample. The anonymous Preview returned the intended Vercel sign-in redirect. No authenticated application redirect was observed.

| Target | Fresh TTFB median / p95 / max | Reused TTFB median / p95 / max |
| --- | ---: | ---: |
| Protected Preview | 219 / 538 / 538 ms | 101 / 173 / 173 ms |
| Public production | 216 / 342 / 342 ms | 69 / 100 / 100 ms |
| Anonymous Preview | 179 / 251 / 251 ms | 71 / 134 / 134 ms |
| Local portfolio | 1.8 / 7.0 / 7.0 ms | 0.8 / 1.4 / 1.4 ms |

| Fresh-connection phase | Protected Preview median / max | Production median / max |
| --- | ---: | ---: |
| DNS | 3.1 / 3.5 ms | 2.8 / 144.5 ms |
| TCP after DNS | 32.2 / 37.8 ms | 29.9 / 84.8 ms |
| TLS after TCP | 70.3 / 367.3 ms | 78.4 / 132.5 ms |
| First byte after connection ready | 109.7 / 165.8 ms | 76.0 / 127.1 ms |

The last phase combines connection travel and edge handling. Client timing cannot isolate them. The p95 equals the maximum at this sample size under nearest rank. Phase 4.1’s multi-second tails did not recur in this batch, so they remain an intermittent infrastructure risk. The portfolio HTML is served statically and the sampled CDN hits exclude a Vite application or function cold start for those requests. Production routing and caching settings were left intact. [Vercel static CDN caching](https://vercel.com/docs/caching/cdn-cache)

## Visual and local regression results

Matching fixed-camera nebula crops were pixel-identical to frozen Phase 4.1 on desktop and mobile. The sampled camera position used reduced motion to compare identical progression. The native motion path is exercised separately by the timed sweeps and browser interaction suite.

Production lint and build passed. All 32 unit tests passed. All eight local review suites passed, covering browser, five planet cameras, desktop and mobile accessibility, cross-browser navigation, SEO, security, and mobile controls. Repository-wide lint still reports the two pre-existing unused variables in the ignored Nebula Deep Field experiment. Screenshots and frame timing logs are local review artifacts. [Desktop candidate crop](../../work/uncharted-42/parity-desktop-candidate.png) · [Mobile candidate crop](../../work/uncharted-42/parity-mobile-candidate.png)

The hosted Preview responded with HTTP 302 for anonymous requests and HTTP 200 after authentication, both with `X-Robots-Tag: noindex`. Authenticated Chrome tested 320–1440 px, keyboard and touch, reduced-motion and WebGL fallbacks, Back and Forward, and exact scroll, theme and Otis-state restoration. Both sampled passage states passed axe. An initial desktop run timed out waiting for the first Otis draw. The fresh retry returned 200 for every expression asset and passed the complete desktop sequence. Firefox and Playwright WebKit passed the emulated mobile-size reduced-motion flow. All 15 hosted startup scenarios passed.

A separate hosted probe covered three entries and returns on each viewport. It found zero passage code, scene, density worker, or optical detail requests at the initial portfolio position before activation and verified the same physical canvas and a single journey WebGL context across all returns. [Hosted desktop](../../work/uncharted-42/hosted-desktop.jpg) · [Hosted mobile](../../work/uncharted-42/hosted-mobile.jpg) · [Startup cases](../../work/uncharted-42/hosted-startup-results.json)

Use `tests/qualification-pacing.mjs` to reproduce the matched timing with an explicit `PACING_BUILDS` map of frozen release names to loopback ports, `PACING_DEVICE`, and `PACING_ROUNDS`. The script rotates build order, records canvas submissions, and records eligible long animation frames and main-thread tasks over the same scroll trajectory.

## Owner device checklist

Use the protected qualification Preview and an authorized Vercel account. Repeat on native Safari on macOS, Safari on a physical iPhone, and Chrome on a physical Android device. Record device, OS, browser version, network, battery or Low Power mode, theme, and any screen recording. A desktop touch viewport is an emulation result.

1. **Cold entry.** In a fresh browser profile or private window, sign in to Vercel. Open the portfolio in a new tab and time the document opening separately from passage entry. Enter through Galactic Eye and verify the first visible portfolio frame.
2. **Discovery and cancellation.** Find the diamond near the wordmark using touch, mouse, and keyboard where available. Activate it from an identifiable scroll position. Cancel once during preparation. Check the viewport, theme and previous state immediately after cancellation.
3. **Forward and reverse motion.** Reopen, move slowly and then quickly through the opening rings, cloud boundaries, and starfield. Reverse inside the clouds. Check for freezes, jumps, visibly changing detail, and blank frames. Test native swipe scrolling on both phones.
4. **Return and warm entry.** Return using the control, then try browser Back and Forward. Compare the portfolio scroll position and focus with the original. Re-enter within 20 seconds to exercise the retained density and compare the cold and warm waits.
5. **Themes, accessibility and orientation.** Repeat with both portfolio themes and the OS reduced-motion preference. Confirm the reduced-motion still view and keyboard or switch access. Rotate each phone once and check scroll, controls, and readable attribution. Verify mobile Otis touch opt-in and vertical page scrolling with opt-in off.
6. **Sustained use.** Repeat forward and reverse travel and return several times over 10 minutes. Note heat, dimming, stutters, context failure, and any change after returning from a brief background period. Stop if the device issues a thermal warning.
7. **Network repeat.** Repeat cold discovery once on Wi-Fi and once on cellular or a different network if available. Record the approximate idle wait and any interrupted requests separately from frame pacing.

Owner participation is required for the native Safari and physical-device runs. The Mac’s native Safari automation setting was disabled in the previous capability probe. The automated review uses Playwright WebKit as a separate engine result.

## Adrian decision

Adrian remains at the existing standalone Astronomical Nebula lab path. His planet scene, camera, orbit and panel have their own build boundary. The production Vite inputs include the portfolio and Mission Control. The lab stays excluded from the portfolio deployment, and the portfolio Preview has no Adrian route.

| Option | Architecture | Performance implications |
| --- | --- | --- |
| Keep the existing local lab | Keep both projects and routes as they are | Portfolio downloads and GPU allocation stay unchanged |
| Publish a separately approved, protected lab | Build a separate entry or deployment and preserve the exact lab assets and routing | Lab pays its own renderer and asset startup only when visited. Isolation keeps its GPU workload away from the portfolio |
| Add an explicitly approved passage encounter | Load Adrian on demand into the existing journey renderer, with a new scoped scene and camera choreography | Adds meshes, texture uploads, and draw work while in view. Needs a new resource budget, mobile thermal tests, and visual approval |

Adrian stays in the standalone lab with its existing source and build boundary.

## Production and rollback plan

1. Complete the owner device matrix and record approval of the exact source manifest. Check a second real network for transport tails. Capture production alias, prior deployment ID, current environment scopes, and the authorized domain list immediately before any future release.
2. After explicit production authorization, build the approved source for the production environment with production metadata and automatic domain assignment disabled. Validate that staged build through its immutable URL. Check canonical and sitemap output, the hidden route, rendering on entry and return, cache behavior, headers, and fallback paths.
3. After separate approval to move the production alias, promote only the verified staged deployment. Check the alias target, HTTPS, production indexing, browser entry and return, plus error and latency traces. Keep the prior production deployment ready.
4. If navigation, rendering, accessibility, or production metadata regresses materially, restore the captured prior production deployment through the approved rollback path. Verify the exact alias, document, assets, and an interactive desktop and mobile pass after restoration. Reassess before promoting again. [Vercel staged promotion](https://vercel.com/docs/deployments/promoting-a-deployment) · [Vercel Instant Rollback eligibility](https://vercel.com/docs/instant-rollback)

No production action is authorized or executed in qualification.


## Production verdict

**HOLD for owner review.** The protected qualification Preview is ready. The release still needs native Safari and physical iOS/Android evidence, including sustained performance and heating. Cold forward travel still shows an isolated missed interval around portrait initialization. The bounded network sample was healthy, while the previously reproduced transport outliers remain intermittent. Keep the existing production deployment until the owner signs off on the device matrix and explicitly authorizes a release.
