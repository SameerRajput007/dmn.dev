# The Uncharted · production readiness stabilization

[Protected Preview](https://dmn-9cel95zsj-daemon21.vercel.app/) · [Desktop recording](../../work/uncharted-41/desktop.mp4) · [Mobile recording](../../work/uncharted-41/mobile.mp4)

Vercel deployment `dpl_C99QiSpL3rUaCj9yBPGVjHMaWW9n` is READY on the existing `daemon21/dmn-dev` project. The audited runtime manifest is `05f9970ec589612f8dd29ab2d518fb9359dcfc80de764cc0254455b64e7212a7`. Vercel’s dry run included 110 allowlisted files. Documentation, experiments, access cookies, browser captures, and test artifacts stayed outside the upload. The production alias remained on `dpl_4mXAGpihXkcyfvCrharYxEqynCmV`. GitHub source and the production configuration remained unchanged.

## Document TTFB investigation

The original 19.4 s browser measurement did not capture transport phases. A controlled rerun reproduced the symptom with plain HTTP clients, before app JavaScript could run. Each row is 12 samples per mode, interleaved across targets on the same connection network. The curl client made a new connection, then reissued the request on its existing connection. Anonymous requests stopped at the first response, so they do not include interactive sign-in. Values in milliseconds give median, nearest-rank p95, and maximum. With 12 samples the nearest-rank p95 is the observed maximum.

| Target | Fresh median / p95 / max | Reused median / p95 / max |
| --- | ---: | ---: |
| Phase 4 Preview, authorized HTTP 200 | 406 / 20,667 / 20,667 | 140 / 3,721 / 3,721 |
| Phase 4 Preview, anonymous HTTP 302 | 333 / 18,091 / 18,091 | 97 / 5,056 / 5,056 |
| Public production HTTP 200 | 272 / 13,424 / 13,424 | 117 / 7,720 / 7,720 |
| Local static preview HTTP 200 | 2.7 / 71.8 / 71.8 | 1.3 / 9.3 / 9.3 |

Every authorized Preview and public production document in this run was a CDN HIT. The slowest authorized Preview document spent about 6.9 s completing TLS and 13.7 s after the connection was ready. Public production and anonymous Preview also had multi-second tails. DNS for the authenticated Preview had a 4.6 ms median and 13.9 ms maximum in that run. A reused connection still had a multi-second response without a new TLS handshake. The evidence places the reproduced delay in transport and edge response, with TLS accounting for part of a fresh connection. Client-side rendering, the density worker, an origin function cold start, and authentication as a necessary trigger are excluded for the reproduced cache-hit outliers. The original browser sample cannot be broken down retrospectively. This test cannot isolate the exact ISP, transit, proxy, or edge component, since the post-handshake interval includes network round-trip time and edge handling. The portfolio document is a static Vite response. [Vercel CDN request and cache behavior](https://vercel.com/docs/how-vercel-cdn-works)

The stabilized Preview reproduced the transport tails. All 12 authorized responses on fresh connections and all 12 on reused connections were CDN hits.

| Repeated target | Fresh median / p95 / max, ms | Reused median / p95 / max, ms |
| --- | ---: | ---: |
| Stabilized Preview, authorized | 698 / 15,970 / 15,970 | 263 / 11,110 / 11,110 |
| Stabilized Preview, anonymous | 827 / 15,894 / 15,894 | 192 / 11,074 / 11,074 |
| Public production | 800 / 14,151 / 14,151 | 204 / 11,977 / 11,977 |
| Local static preview | 2.5 / 68.1 / 68.1 | 1.0 / 13.5 / 13.5 |

Six conditional requests with the current ETag returned HTTP 304 with no body. Their fresh-connection median was 284 ms, with p95 and max of 440 ms. This separates HTTP cache revalidation from transport connection reuse. The unchanged CDN and protection settings preserve the deployment boundary. [First timing run](../../work/uncharted-41/timing.jsonl) · [Final timing run](../../work/uncharted-41/timing-final.jsonl)

## Legacy regressions

The seven failures were reproduced with the original test files against the frozen Phase 2 portfolio. The original SEO check passed when its source fixture was present. The refreshed suite verifies the live journey controls and keeps graphics readiness, camera, keyboard, touch, accessibility, security, and state assertions.

| Suite | Baseline failure | Resolution | Stabilized local |
| --- | --- | --- | --- |
| Browser | Retired mobile journey, planet canvas, and fallback selectors | Exercise the shared canvas and verify the visible fallback after actual WebGL loss | Pass |
| Planet | Encounter positions belonged to a previous runway | Drive the five real scroll encounters, cameras, and return flows | Pass |
| Accessibility | Obsolete Aetheris position | Inspect opening, portfolio, command, selected region, fullscreen camera, and mobile viewport | Pass |
| Cross-browser | Old Aetheris position and mobile renderer selector | Exercise the current desktop command and mobile journey in all three engines | Pass |
| Security | Obsolete microphone policy and encounter coordinate | Assert exact current same-origin microphone policy, other security headers, and zero CSP reports through an actual camera view | Pass |
| Mobile accessibility | Retired world button label | Reach Equinox through the current scroll encounter, then audit both themes and camera controls | Pass |
| Mobile components | Mobile Otis opt-in was unreachable and chapter/world fixtures were obsolete | Restore mobile and reduced-motion props and exercise Otis, task list, five world cameras, Event Horizon, and both themes | Pass |
| SEO | Passed on baseline | Original structured-data and no-JavaScript assertions retained | Pass |

Passing the supported device mode into Otis is an application fix. The existing mobile touch opt-in can be toggled again, and the portrait respects reduced motion. The expected console message from deliberate WebGL loss is separated from unexpected errors in the recovery check. No deployed experiment was modified to silence unrelated lint output.

## Adrian deployment boundary

Adrian lives in `experiments/nebula-astronomical/adrian.js`, instantiated by the standalone lab scene. Its authored planet, orbit, animations, and interactive information panel belong to that scene. Vite’s production input lists the portfolio and Mission Control, and the runtime upload excludes the ignored lab. The portfolio’s shared opening and hidden passage do not import the lab. The hosted 404 is therefore the expected result of a separate build boundary. Integrating Adrian into the main journey would be a distinct product decision, separate from preserving the existing lab. The stabilization keeps the files, path, and cinematic timing in place. A fresh local smoke test reached Adrian at 37% of the full runway, opened its panel with Enter, and returned using the original control.

## Frame pacing

The scroll handler uses cached runway dimensions, refreshed on resize. One sampled scroll state drives camera progress and chapter labels, and stable chapter positions are computed once. Otis avoids unrelated scroll-driven React renders. The shared camera rig reuses its position and target vectors while retaining the same interpolation math, field, shader, and sampling budgets.

Matched Chrome/Apple M1 runs include forward and reverse camera sweeps, CDP scroll/layout/GC timing, renderer callbacks and GPU disjoint timer queries. The ray pass median stayed in the same range, about 3.6 ms desktop and 0.6–0.7 ms emulated mobile in the first pair. Each trace observed one full volume upload. GPU timers cover the measured volume draws. The software shader-link timings cover JS call duration and exclude GPU driver link completion. Density preparation is still off-thread when workers are available.

The first desktop forward trace reduced the attributed React callback from 137 ms to 100 ms. Total traced desktop layout time fell from 368 to 287 ms, and V8 scavenge time fell from 181 to 118 ms across those instrumented sessions. A large mobile frame remained and mobile p99 worsened in that pair. These measurements support the reduction in redundant work. They do not demonstrate consistent sub-frame tails across all runs.

| Local forward sweep | Phase 4 p95 / p99 | Stabilized p95 / p99 |
| --- | ---: | ---: |
| Desktop, first | 17.4 / 18.7 ms | 17.6 / 21.9 ms |
| Desktop, repeat | 18.1 / 48.3 ms | 17.2 / 17.7 ms |
| Mobile emulation, first | 34.2 / 36.7 ms | 34.4 / 150.6 ms |
| Mobile emulation, repeat | 33.5 / 93.3 ms | 35.1 / 124.0 ms |

The second desktop profile reduced both forward and reverse tails. The two mobile p99 comparisons were worse, with long animation frames lacking script attribution and GPU ray-pass timing remaining close. CPU measurements include browser tracing overhead and setup, and the sweeps were short. The repeated mobile tail remains a release issue. No shader, density, quality, or camera-interpolation changes were used to conceal it. Worker turnaround in the repeated desktop runs was 1.88 s and 1.74 s, with one upload per run. JavaScript shader-link submissions were at most 0.1 ms in those samples. [First pair](../../work/uncharted-41/profile-after.jsonl) · [Repeated pair](../../work/uncharted-41/profile-repeat-after.jsonl)

## Compatibility and release decision

Native Safari WebDriver refused a session because the Mac’s **Allow remote automation** setting is disabled. The system setting was preserved. Production lint, build, all 32 unit tests, all eight refreshed local suites, and initial local startup checks passed. The stabilized Preview passed the passage checks in Chrome across 320–1440 px, including touch, keyboard, context recovery, cancellation, Back/Forward and exact return. Hosted Firefox and Playwright WebKit passed the mobile-size reduced-motion flow. All 15 hosted startup scenarios passed after a connection timeout in the initial hosted run. The sampled desktop and mobile reduced-motion nebula crops were pixel-identical to the frozen Phase 4 build. The reviewed recordings include discovery, entry, forward and reverse travel, the starfield exit, and return. Native Safari, physical iOS and Android, and cross-network measurements remain release gates. **Production verdict: HOLD.** The Preview is ready for protected review. Repeated transport outliers, unresolved mobile frame tails, and manual native Safari and physical-device validation remain open. Production deployment and promotion remain unapproved.
