# dmn.dev — measured mobile performance refinement

Date: 2026-11-16. Branch: `feature/mobile-experience`.

Accepted mobile recovery checkpoint: `53f5a5020ae8b1d5ba17a2c0404d63075bd06c4b`, preserved by local tag `mobile-baseline-53f5a50`. Approved desktop branch remains at `8b91cf5b28ece388358cdccbd5f23e70ac6051ff`.

## Measurement method

Profiled the accepted production build before modifying implementation. Used the same Playwright harness for three before and three after runs on the local production preview, with no other browser reviews running during the final after measurements. Environment: Mac, Node 26.11.1, Chromium headless with SwiftShader, 390×844 CSS pixels, device scale factor 2, no CPU throttle. Actual mobile renderer DPR remains the accepted value of 1.

The harness instruments successful WebGL context creation, shader compilation, attribute buffer allocation/upload, canvas draw timestamps, long tasks, section-bound measurements and Chromium JS heap size. It exercises a settled EQUINOX orbit, three warm returns to that orbit, sixty small document-scroll steps, six optical camera switches within one region, and a sector switch. The table uses the median result across three runs, including the median of each run's p95 frame interval. Draw intervals are grouped by canvas; they are not display-present times or hardware GPU timer measurements.

These measurements locate real work in the running application, but SwiftShader timings are not physical-phone GPU benchmarks. Raw run summaries are committed alongside this report as `mobile-performance-before.json` and `mobile-performance-after.json`.

## Before and after

| Scenario / metric | Accepted mobile baseline | Refined mobile |
| --- | ---: | ---: |
| Orbit draw interval, median | 49.9 ms | 33.3 ms |
| Orbit draw interval, p95 | 50.7 ms | 33.6 ms |
| Three warm EQUINOX revisits: new contexts | 3 | 0 |
| Three warm revisits: shader compiles | 24 | 0 |
| Three warm revisits: total long-task duration | 4693 ms | 0 ms |
| Six same-region camera switches: new contexts | 6 | 0 |
| Six camera switches: attribute uploads | 26.88 MB | 0.00 MB |
| Camera draw interval during switching, p95 | 143.5 ms | 33.9 ms |
| 60-step scroll: section bounds reads | 662 | 0 |
| End-of-scenario JS heap (not forced-GC retained heap) | 8.06 MB | 11.37 MB |

No particle-count, geometry-detail, rendering-resolution, material-quality or asset cuts were used to produce these improvements. The accepted terrain ceiling remains 160,000 points. Planet geometry and original factory materials are reused; mobile optical shader strings are checked against the accepted implementation by a regression test.

## Changes and reasons

1. **Frame pacing:** the old orbit loop reset its last-draw timestamp on every draw. On a 60Hz RAF clock, small rounding differences repeatedly pushed a nominal 33.3ms budget to 50ms. The mobile scheduler carries fractional time forward. Interaction invalidation draws promptly; hidden/offscreen scheduling stops, and resumed clocks do not jump by hidden wall time.
2. **Orbital continuity:** accepted orbital entry/exit disposed and rebuilt context/program resources. Retain at most two idle orbital scenes, evict the oldest idle scene, and dispose all retained resources on tree unmount. Active scenes are never evicted mid-frame. Recent reverse-scroll visits resume existing scenes rather than rebuilding from a blank canvas. Cold entries and revisits after eviction still incur first-use setup.
3. **Optical camera transitions:** remove keyed camera remounts. A mobile-only renderer survives region, sector, camera, motion, touch-look and theme updates. Same-region views reuse the exact existing geometry. Different terrain loads retain the previous frame until ready; superseded worker jobs are cancelled and stale results ignored. Motion-enabled camera poses interpolate toward the accepted presets; reduced motion switches immediately. Manual look and zoom remain direct.
4. **Globe interaction:** retain its renderer through theme/motion/selection changes, interpolate region headings and apply touch offsets directly. Pause its loop when offscreen or hidden. The same planetary factory, marker/ring geometry and camera placement remain.
5. **Scrolling and React work:** cache section boundaries on size changes, rather than querying/measuring all sections during each scroll. Keep chapter/card trees memoized with stable callbacks. Mobile progress updates the existing transform directly; desktop uses its original progress/state path.
6. **Desktop isolation:** all new renderer and scheduling behavior is in `src/mobile`. New command renderer modules load lazily. No changes to desktop exploration components, scene factories, shaders, styles, CSS breakpoints, assets, dependencies, security/SEO configuration or Vercel configuration are included in this pass.

## Memory tradeoff and bounds

The final JS heap sample is higher because geometry and recent scenes are deliberately retained. It is an unforced-GC sample, not a retained-heap snapshot and not a GPU-memory measurement. The result is an explicit latency/memory tradeoff, not a claim that every memory metric decreased.

- At most two **idle** orbital renderers; visible scenes can add active renderers. Eviction releases geometry, materials and the WebGL context.
- One optical renderer per open command center and at most two retained optical geometries.
- Four cached compact cloud datasets. At 160,000 points × seven float32 values, the array ceiling is approximately 17.92 MB; two full optical GPU attribute sets account for approximately 8.96 MB before driver overhead. These are allocation bounds, not measured total GPU use.
- Worker concurrency is one for the mobile optical adapter; pending obsolete jobs are cancelled.
- Frame callbacks are cancelled while inactive and after disposal; reduced motion performs static invalidated draws.
- The desktop renderer and its quality/performance budgets are preserved.

## Modified files

- `src/App.jsx`: stable mobile exploration callback and mobile-only progress transform ref.
- `src/mobile/MobileJourney.jsx`: cached section positions and memoized content tree.
- `src/mobile/MobilePlanetScene.jsx`: bounded retention, reusable theme/material configuration and paused frame scheduling.
- `src/mobile/MobileCommandCenter.jsx`: stable/memoized card callbacks and lazy mobile globe/optical adapters; existing layout and controls retained.
- New `src/mobile/frameLoop.js`: fractional frame scheduling and idle-scene retention.
- New `src/mobile/MobileGlobe.jsx`: reusable mobile globe and eased region rotation.
- New `src/mobile/MobileOpticalCamera.jsx`: reusable renderer, bounded CPU/GPU data, cancellation and camera transitions.
- New `src/mobile/opticalMaterial.js` and `opticalPose.js`: exact accepted shader calculations and camera presets, isolated from desktop.
- New `tests/mobile-frameLoop.test.js`: cadence, idle/resume behavior, retention eviction, shader parity and special camera-preset checks.
- New `tests/mobile-performance.mjs`: reproducible before/after profiling.
- `tests/desktop-mobile-regression.mjs`: await font readiness, use consistent browser font positioning, include status text/font/geometry in all layout checks, and isolate comparison output directories. No pixel masks or comparison tolerance are used.
- New `tests/review-all.mjs`: executes all existing browser review scripts and stores individual logs without stopping after an unrelated failure.
- `PRD.md`, `ARCHITECTURE.md`, `RULES.md`, `DESIGN.md`, `TASKS.md`, `MEMORY.md`: accepted checkpoint, measured changes, bounds and preview-only authorization.
- This report and the two raw performance JSON summaries.

## Verification and reproduction

Final validation outcomes are recorded below. Local logs are stored in ignored `work/mobile-performance/validation/`; mobile width and desktop screenshot evidence remains in `work/mobile-review/`.

```sh
npm run lint
npm test
npm run build
REVIEW_URL=http://127.0.0.1:4173 PERF_RUNS=3 PERF_OUTPUT=work/mobile-performance/after.json node tests/mobile-performance.mjs
REVIEW_URL=http://127.0.0.1:4173 node tests/review-all.mjs
REVIEW_URL=http://127.0.0.1:4173 node tests/mobile-review.mjs
CAPTURE_BASELINE=1 DESKTOP_REVIEW_OUTPUT=work/mobile-performance/desktop REVIEW_URL=http://127.0.0.1:4174 node tests/desktop-mobile-regression.mjs
DESKTOP_REVIEW_OUTPUT=work/mobile-performance/desktop REVIEW_URL=http://127.0.0.1:4173 node tests/desktop-mobile-regression.mjs
```

The before benchmark should target an independently built/served copy of commit `53f5a50`, with the same current harness and browser configuration. Do not reset or rewrite the working feature branch to reproduce the benchmark.

## Remaining limits and release boundaries

Physical testing accepted the first mobile baseline; this refined version requires another physical mobile and desktop review. No new physical-phone GPU, thermal, battery or field Core Web Vitals measurements are claimed. Cold WebGL shader compilation and first-use model loading remain device-dependent costs; the measurements above isolate warm/repeated interactions.

Firefox's installed Playwright profile has previously failed to launch; the final all-browser result is recorded below. Automated accessibility does not replace manual VoiceOver/TalkBack verification. The existing Three.js chunk warning (~587 kB / 150 kB gzip) and unset local `SITE_URL` behavior remain. The local build omits public canonical URLs and a sitemap until configured through the existing deployment process.

GitHub feature-branch push and a separate Vercel **preview** are authorized. Existing preview SSO protection is preserved; a preview may require the owner's Vercel sign-in. The deployment identifier and live-alias before/after check are kept in ignored `work/mobile-performance/` and reported in the final handoff. `dmn-dev.vercel.app`, its deployment target, both protected branches and production are not modified. Await final approval before production work.

### Screenshot capture control

An initial comparison detected a small rasterization difference in the unchanged fixed status text. Direct inspection of the approved and refined builds confirmed identical text nodes, computed font, letter spacing and bounding rectangle. The capture harness now waits for fonts and uses the same disabled-subpixel-positioning browser flag for **both** builds; status text is included in layout/font checks. Reference captures are generated from an independently served, source-hash-verified copy of approved commit `8b91cf5`. No application styling was changed to accommodate the test, and no screenshot masking or pixel tolerance is used.

## Final local validation

| Check | Result |
| --- | --- |
| ESLint / `git diff --check` | Passed |
| Unit regressions | 19/19 passed |
| Production build | Passed; existing Three.js warning and unset SITE_URL behavior retained |
| Mobile widths | 320, 360, 375, 390, 414, 430 and 767px passed |
| Desktop visual/layout comparison | 30/30 PNGs byte-identical, with matching text/font/layout measurements at 768/1024/1440px in both themes |
| Existing animated browser review | Passed; no browser errors |
| Five-planet desktop review | Passed; region/sector/fullscreen camera/return flows |
| Existing accessibility review | Zero violations in all six audited states |
| Mobile accessibility review | Zero violations in all four audited theme/view combinations |
| Mobile component review | Passed; Otis, tasks, all five optical world cameras and Event Horizon |
| SEO/GEO review | Passed |
| Security review | Headers verified; no CSP findings |
| Cross-browser review | Chromium and WebKit passed; Firefox launch failed with “Could not find profile folder” |

The all-review runner returns failure because Firefox could not launch; this is not reported as a universal browser pass. Local validation JSON/logs preserve the individual outcomes. The desktop source/stylesheet/security/deployment files are unchanged from accepted mobile commit `53f5a50`, except the explicitly conditional App mobile callback/progress integration. Both local and remote approved desktop refs were checked at `8b91cf5`; main is not modified.


## Hosted preview delivery — 2026-11-16

Implementation commit `ccd886297b0ef65ccd56b6f3463ce861f39caa5e` was pushed only to `feature/mobile-experience`. The GitHub integration created a READY deployment with environment `preview`; no CLI production deployment or alias assignment was used.

- Branch preview: https://dmn-dev-git-feature-mobile-experience-daemon21.vercel.app
- First verified immutable implementation preview: https://dmn-jnd7jaim7-daemon21.vercel.app
- Authenticated hosted checks passed at 390px and 1440px: opening, mobile chapters, EQUINOX region/camera switching, theme control, no horizontal overflow and desktop navigation. No uncaught page errors occurred.
- Existing Vercel SSO protection is retained. Anonymous access redirects to Vercel sign-in; owner-authenticated requests serve the application. Verification credentials are never included in this report, committed files or handoff URLs.
- `dmn-dev.vercel.app` retained deployment `dpl_BKseByJUSLAVPZnRvzkjmCYFD7Mv` before and after the feature preview. Main stayed at `946b458`; the approved desktop branch stayed at `8b91cf5`. Recovery checkpoint `53f5a50` remains an ancestor and a local recovery tag.
- Hosted inspection found `/galactic-clouds.jpg` returns 404 on both the preview and existing live site; the asset is absent from both accepted baseline trees. The existing procedural opening fallback remains, and no approved desktop asset was replaced to hide this pre-existing warning.
- Vercel's build passed. Remaining build notices are the existing Three.js chunk size, unset `SITE_URL` and a Vercel/npm `cache-dir` environment warning. Firefox profile launch, manual screen-reader review and physical-device profiling remain documented limitations.

A final documentation-only push records these results; its application source and build assets are identical to the verified implementation commit. The final handoff supplies the current immutable preview URL. Await final physical mobile and desktop approval; no merge or production promotion is authorized.
