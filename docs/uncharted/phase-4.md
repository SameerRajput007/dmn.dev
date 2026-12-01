# The Uncharted · Vercel Preview validation

[Desktop recording](../../work/uncharted-phase4/desktop.mp4) · [Mobile recording](../../work/uncharted-phase4/mobile.mp4) · [Raw performance data](../../work/uncharted-phase4/measurements.json) · [Controlled A/B data](../../work/uncharted-phase4/parallel-preparation.jsonl)

The recordings come from the final deployment. Only leading connection idle was trimmed. They show the Galactic Eye, unobtrusive signal, forward and reverse travel through the green volume, starfield exit, and return to the portfolio.

## Deployment receipt

- [Final protected Preview](https://dmn-q54xikb33-daemon21.vercel.app/) is Vercel deployment `dpl_8tNpW4HBEFwQA6z8ogcDgu3vFSkD`, READY on the existing `daemon21/dmn-dev` project. Sign in with an authorized Vercel account. The [first Preview](https://dmn-94o86v7vz-daemon21.vercel.app/) remains the protected comparison build at `dpl_9StEkV3FRfn9UcpeC9aCAMPRqjk1`.
- The deployment source is the accepted `feature/nebula-performance` working tree based on `29cfc44`, reviewed as a frozen allowlist. The first Preview’s source-manifest SHA-256 is `45c82bdcc44cbee1d324367563073177f9349cd0e77ba263a5e604e638a33567`. Vercel’s dry run found 110 files and 10,986,168 bytes, including the deployment ignore file. The archive omitted private configuration, credentials, source history, test output, recordings, references, and local experiments. The NASA astronaut model matched its pinned Git blob hash. The first deployment matched the accepted runtime. The final deployment changed four runtime files to overlap preparation after activation. Its manifest SHA-256 is `e9b916b38a52e109cd8c4978c047855a2d283c2931e36739c6fba443c3b02337`. The final dry run found 110 files and 10,987,183 bytes.
- GitHub confirmed that remote `feature/nebula-latest` remains at `29cfc44876fccb955f01d719ab6d1986000de3b7`. The source branch and `main` were preserved.
- The production alias `dmn-dev.vercel.app` resolved to `dpl_4mXAGpihXkcyfvCrharYxEqynCmV` before and after both Preview uploads. This is the actual current mapping, later than the historical production receipts. There was no production deployment, promotion, alias assignment, environment edit, or merge.

Anonymous traffic received HTTP 302 to Vercel sign-in. Authenticated traffic received HTTP 200 with `X-Robots-Tag: noindex`, enforced CSP, HSTS, permissions policy, and the existing framing and MIME protections. The authenticated homepage contained the portfolio structured data. The hidden route is absent from server-rendered navigation and sitemap. Preview `/sitemap.xml` returned 404 with the existing Production-only `SITE_URL` scope. Production robots and sitemap returned 200, with only the homepage and resume in the sitemap. [Vercel Preview indexing behavior](https://vercel.com/docs/headers/response-headers)

The Adrian visual lab remains a standalone experiment. It loaded and scrolled in the local smoke test. Its path returned 404 on the portfolio Preview. Galactic Eye is part of the deployed portfolio opening and appears in both recordings.

## Parallel preparation

The first Preview exposed a serial network dependency. One mobile-emulated cold entry took 12.70 seconds. The lazy UI and CSS requests spent about 10.71 seconds in flight, while the worker returned its density in 1.79 seconds. The refinement starts the scene module and an existing-renderer density lease alongside the UI after deliberate activation. It retains the first-rendered-frame gate and the original renderer, field, sampling, lighting, and camera. Cancelling the last lease cancels the pending density work.

The controlled hosted A/B ran against both immutable previews, with a 2.2-second delay added to the lazy UI module and initial portfolio requests settled before activation. All figures are activation-relative.

| Viewport | Worker start, first → final | Ready, first → final |
| --- | ---: | ---: |
| 1280 px | 2,377 → 22 ms | 4,340 → 2,834 ms |
| 390 px, emulated | 2,407 → 19 ms | 4,348 → 2,827 ms |

## Localhost and final Preview performance

Matched runs used installed Chrome on the Apple M1, with 1280 × 800 desktop and 390 × 844 touch emulation. TTFB and LCP describe initial navigation through the portfolio opening. Passage time starts at deliberate activation and ends when its controls become available. Canvas rate counts presented WebGL submissions in a 3.6-second sweep.

| Metric | Local desktop | Preview desktop | Local mobile viewport | Preview mobile viewport |
| --- | ---: | ---: | ---: | ---: |
| Initial document TTFB | 18 ms | 405 ms | 11 ms | 289 ms |
| Opening LCP | 136 ms | 1,252 ms | 412 ms | 752 ms |
| Observed layout shifts | 0.00 | 0.00 | 0.00 | 0.00 |
| Cold passage ready | 1,595 ms | 2,830 ms | 1,673 ms | 2,393 ms |
| Warm passage ready | 49 ms | 33 ms | 87 ms | 80 ms |
| Density worker turnaround | 1,549 ms | 2,785 ms | 1,570 ms | 2,303 ms |
| Forward canvas rate / p99 | 60.0 FPS / 17.8 ms | 60.0 FPS / 17.5 ms | 30.0 FPS / 34.6 ms | 30.0 FPS / 33.7 ms |
| Reverse canvas rate / p99 | 60.0 FPS / 17.7 ms | 60.0 FPS / 17.7 ms | 30.0 FPS / 34.1 ms | 30.0 FPS / 33.7 ms |

The early-loading sample contained zero passage-specific code, worker, or optical-detail requests before activation on either host. The four hosted UI, style, scene and worker resources total 4,653 encoded bytes. The optical detail asset decodes to 65,536 bytes and is used to generate a 15 MiB density field. Hosted shader link calls rounded to 0 ms in JavaScript timing. GPU driver compile time was not isolated. The largest observed Event Timing interaction was 80 ms on both hosted viewports. These short lab sessions do not provide field INP or Core Web Vitals percentiles.

The refined Preview used one journey WebGL context, one full density upload, and one successful density bake across three consecutive entries. The idle desktop check observed deletion of the full density texture and a return to seven tracked textures after the unused-field window. This tracks application allocations separately from total GPU memory.

At 4× main-thread CPU throttling, 240 ms additional latency, and 125 kB/s download throughput, a cancelled activation returned to the exact original scroll position. Re-entry completed in 4.01 seconds. In a separate blocked optical-detail test, the renderer used its procedural fallback and presented at 10.20 seconds. That sample still paid for protected asset fetches and startup work. The first Preview's corresponding tests were 11.07 and 1.95 seconds. The spread is why the controlled delay comparison is the stronger evidence of the scheduling improvement.

### Settled cold and cached loading

All four settled viewport and cache combinations on each host had zero passage-specific requests. Transfer totals include response overhead.

| Browser navigation | Localhost | Final Preview |
| --- | ---: | ---: |
| Cold, settled portfolio transfer | 7,705,829 bytes | 7,226,473 bytes |
| Cached reload transfer | 6,600 bytes | 900 bytes |
| Requests, cold / cached | 23 / 22 | 23 / 22 |

A separate hosted probe timed out once at 30 seconds awaiting the page load event. A retry completed, with cold document TTFB of 19.39 seconds desktop and 6.30 seconds mobile-emulated, and opening LCP of 23.48 and 12.81 seconds. Cached-reload LCP in those sessions measured 0.31 and 0.52 seconds. These outliers were measured before discovery and remain important for release review. The earlier matched samples in the table above represent another run.

### Forward-scroll attribution

In the first Preview’s normal portfolio sweep, the forward pass averaged 58.3 FPS on desktop and 30.0 FPS in mobile emulation. A desktop React callback took 111 ms even though p99 was 18.0 ms. The corresponding local trace captured a 61 ms React callback. During cold activation on the refined Preview, remaining long frames included callbacks in the shared model-loading code. The dedicated passage itself stayed near 60 or 30 FPS in the sampled motion. The approved portfolio’s asset schedule and volumetric detail were retained. Rare stalls and slower requests still need more samples on physical devices.

## Checks and readiness

Production lint, all 32 unit tests, the production build, and the 15 local startup cases passed. Repository-wide lint reported two unused variables in the ignored, undeployed `nebula-deep-field` experiment. The local and final hosted passage regression passed in Chrome, Firefox, and Playwright WebKit. The final hosted startup suite passed all 15 scenarios. Chrome covered 320–1440 px and the 767/768 px boundary, both themes, touch and keyboard, Back and Forward, context loss and recovery, cancellation, and exact scroll and interaction-state restoration. Firefox and Playwright WebKit covered the mobile-size reduced-motion flow. Axe found zero violations in the sampled hosted desktop and mobile passage states. The normal measured journeys reported no same-origin failed HTTP responses or page exceptions. A fixed 700 ms test delay was replaced with a rendered readiness check for Otis after the first hosted run exposed that assumption.

The expanded legacy local harness passed SEO and reported seven failures. The checked-out runtime and frozen Phase 2 baseline both lack its retired mobile selectors and old Aetheris scroll coordinate. The current Aetheris control opened and returned in sampled desktop and mobile runs on both the frozen baseline and first Preview, with no page exceptions or CSP reports. The legacy security test also expects an older microphone policy. The actual Preview preserves the established `microphone=(self)` policy. The production dependency audit reported zero advisories.

The final protected Preview is ready for review. Production promotion remains on hold pending investigation of cold network outliers, native Safari and physical iOS/Android testing, and reconciliation of the legacy regression harness. Installed Safari refused the WebDriver session because remote automation was disabled. Playwright WebKit passed its reduced-motion path. Total GPU-process memory and field performance percentiles remain unmeasured. The first Preview and final Preview stay protected, and production remains on its prior deployment.
