# dmn.dev — final release readiness

Date: 2026-11-16. Accepted runtime: `c8e2097`. No application, asset, dependency, deployment or environment configuration changes are applied in this investigation.

## Recovery checkpoints

| Purpose | Commit | Local recovery tag |
| --- | --- | --- |
| Approved desktop | `8b91cf5b28ece388358cdccbd5f23e70ac6051ff` | `desktop-baseline-8b91cf5` |
| Initial mobile optimization | `53f5a5020ae8b1d5ba17a2c0404d63075bd06c4b` | `mobile-baseline-53f5a50` |
| Accepted refined mobile | `c8e2097bc31d61cf39368dc9fa1d28e6130c7e33` | `mobile-refined-c8e2097` |

Tags are local; no tag or branch push was performed during this investigation. All three commits remain intact. Production, main, the approved desktop branch and the existing preview are not changed.

## 1. Existing cloud-texture 404

The live homepage returns HTTP 200; `https://dmn-dev.vercel.app/galactic-clouds.jpg` returns HTTP 404. No tracked copy exists at the accepted checkpoints. `GalacticEye.jsx` requests this optional image, leaves `cloudReady` at zero on failure and displays its existing procedural sky. Restoring an unknown photograph could change the approved desktop opening and is not the proposed fix.

A minimal candidate is in [patches/cloud-fallback.patch](patches/cloud-fallback.patch). It replaces only the unavailable cloud image load with a one-pixel neutral `THREE.DataTexture`, retains `cloudReady = 0`, and reuses the existing texture cleanup. The shader, camera, scene geometry, eye image, motion, controls and procedural colors are unchanged. The candidate removes the request without adding a new external asset or changing hosting routes.

**The patch is not applied to the accepted source or hosted preview.** It was applied only to an independently built copy of `c8e2097` under ignored `work/release-readiness/cloud-candidate/`. Review and explicitly select it for a future candidate release; do not silently expand the accepted release SHA.

Candidate validation:

- Four opening PNG comparisons: 390px and 1440px, light and dark, all byte-identical.
- The baseline image request was forced to the verified hosted 404 for a realistic, controlled comparison; the candidate made zero requests to the missing path.
- Keyboard entry passed in all four cases. Seeded randomness, reduced motion and matching font controls were used without masks or pixel tolerance.
- Evidence: [cloud-fallback-validation.json](cloud-fallback-validation.json). Additional desktop comparison results are recorded below.

The current live/accepted-preview 404 therefore remains until the candidate is explicitly selected and delivered. This is an identified, independently validated resolution, not a claim that production was repaired.

## 2. Firefox launch investigation

Environment: macOS 27.0.1, Apple arm64, Node 26.11.1, Playwright 1.65.0, bundled Firefox 159.0. A fresh default Playwright launch reproduced the profile-folder failure. Giving only the test profile a different temporary location was insufficient in the previous investigation.

The controlled probe changed only Firefox's **application-data** locations to fresh temporary directories using `MOZ_APP_DATA` and `MOZ_LOCAL_APP_DATA`. Firefox then launched and the complete existing Firefox portfolio, planetary camera and mobile/reduced-motion review passed. This is consistent with the documented macOS application-data access issue described in [Mozilla bug 2060476](https://bugzilla.mozilla.org/show_bug.cgi?id=2060476).

The test-only helper `tests/launch-review-browser.mjs` now supplies those directories for Firefox on macOS and cleans them on browser close or launch failure. No browser sandbox flags, personal Firefox data, macOS privacy settings, browser binaries or package versions are changed. Chromium/WebKit launch behavior is preserved. Unit checks cover option preservation and cleanup after success/failure.

A passing automated Firefox review does not replace physical mobile Safari/Chrome or manual VoiceOver/TalkBack verification. Earlier performance reports retain their historical launch-failure observations; this readiness report records the subsequent resolution.

## 3. Three.js warning review

The accepted production engine chunk is `three-engine-My5E8Jy1.js`, 586,787 uncompressed bytes. Vite reports approximately 149.75 kB gzip; standalone gzip estimates vary slightly by compressor settings. Vite's default warning threshold is 500 kB and checks uncompressed size, not transfer size. It is a warning, not a failed build. [Vite build configuration](https://vite.dev/config/build-options.html#build-chunksizewarninglimit)

The build manifest confirms one shared engine chunk imported by the entry, with journey scenes, mobile content and command features split into dynamic chunks. The approved Galactic Eye itself imports Three.js and needs it at entry. Deferring the engine would change opening/loading behavior; rewriting or replacing the engine is outside this release-readiness pass.

Decision: preserve the accepted module graph, warning threshold, rendering quality, imports and dependencies. Do not raise the threshold merely to hide the warning. Keep the measured bundle size as an explicit release observation. Build-audit artifacts live only in `work/release-readiness/bundle-audit/` and are excluded from source linting.

## 4. SITE_URL review

Read-only Vercel checks found no configured environment variables for the Production scope or this branch's Preview scope. The existing build logs confirm `SITE_URL` is unset. The current script intentionally retains crawlable portfolio/structured data while omitting public canonical URLs, absolute social URLs and a sitemap.

No value was set during this investigation. The project name `dmn.dev` is not proof of ownership of the `dmn.dev` DNS origin. Confirm the final public HTTPS origin with the user. If the existing live alias is chosen, the proposed Production-only value is `https://dmn-dev.vercel.app`.

Three isolated test cases now verify the existing script without modifying the real build/environment:

1. Unset value: crawlable content and structured data remain; no fabricated canonical/sitemap is emitted.
2. Valid HTTPS origin: consistent home/resume canonicals, social URLs, two sitemap locations and robots sitemap reference are generated.
3. Insecure URLs, credentials, non-root paths, query strings and fragments are rejected.

Configure the approved value in **Production only**, after explicit authorization, then rebuild the production candidate. Do not simply promote the current Preview artifact and assume Production variables will be retroactively inserted. Preview protection and indexing behavior must remain separate. The deployment procedure details this gate.

## 5. Caching: memory versus performance

The accepted three-run local measurement observed a warm JS heap sample of approximately 8.06 MB rising to 11.37 MB while eliminating repeated context/program creation and 26.88 MB of same-region camera-switch attribute uploads. It also removed scroll-time section bounds reads and improved orbit draw cadence from about 49.9 ms to 33.3 ms. These are headless software-rendered browser observations, not physical GPU measurements or forced-GC retained-heap snapshots.

| Resource | Accepted bound / lifecycle |
| --- | --- |
| Idle orbital scenes | At most two; active scenes are additional. Oldest idle scene is evicted. |
| Optical renderer | One per open mobile command center. |
| Optical geometries | At most two GPU attribute sets; geometry is disposed on eviction/close. |
| Compact CPU datasets | At most four, each <=160,000 points. |
| CPU attribute-array ceiling | About 17.92 MB for four full datasets; excludes driver overhead and other page data. |
| Optical GPU attributes | About 8.96 MB for two full sets before driver overhead; not total GPU memory. |
| Hidden scenes | Animation callbacks pause; bounded cached resources can remain allocated. |
| Cleanup | Orbital eviction/unmount and camera close release GPU resources; obsolete worker requests are cancelled. |

Typed-array backing stores and GPU allocations are not fully represented by `JSHeapUsedSize`, so the heap sample must not be presented as total memory. Retention improves warm interaction latency at a bounded allocation cost. Cold loading and revisits after eviction still incur setup. No resolution, particle-count, asset or quality cuts are proposed. Physical-device memory pressure, thermal behavior and manual assistive-technology checks remain final sign-off items.

## 6. Deployment and rollback

The exact procedure is [deployment-runbook.md](deployment-runbook.md). It is preparation only. No production deployment, merge, environment write, push or alias reassignment was performed.

At investigation time, `dmn-dev.vercel.app` is registered to this project and still targets:

- Deployment ID: `dpl_BKseByJUSLAVPZnRvzkjmCYFD7Mv`
- Immutable URL: `https://dmn-rbi96dwk7-daemon21.vercel.app`
- State: `READY`
- API target: `preview`

Because of that target/history, do not assume that a generic Instant Rollback action will restore the intended live alias. Verify eligibility and domain scope first. The runbook includes a narrowly scoped, explicitly authorized alias-restoration fallback and requires post-rollback smoke tests.

## Scope / modified files

- Testing only: `tests/launch-review-browser.mjs`, `tests/cross-browser-review.mjs`, `tests/desktop-mobile-regression.mjs`, `tests/review-browser.test.js`, `tests/seo-config.test.js`.
- Development tooling: `eslint.config.js` excludes ignored `work/**` artifacts; authoritative source checks remain enabled.
- Prepared candidate only: `docs/patches/cloud-fallback.patch` and `docs/cloud-fallback-validation.json`.
- Documentation: this report, deployment runbook, release-gate link, and all six mandatory project documents.
- `src/`, `public/`, package manifests, Vite/Vercel configuration and the accepted runtime remain unchanged from `c8e2097`.

## Verification capture notes

An additional candidate comparison against older desktop captures found a small status-text raster difference immediately after switching themes. Fresh per-theme probes at 768px/1440px matched exactly for accepted versus candidate builds. The visual harness now starts each theme in a fresh page while retaining all 30 viewport/theme/journey states and strict text/font/layout/PNG comparisons. Functional theme switching remains exercised by the existing browser suites. No application style, screenshot mask or pixel tolerance was introduced. Reference captures must be regenerated from the approved desktop source with the same harness.

## Final investigation results

- `npm run lint`, `git diff --check` and the production build pass.
- `npm test`: 24/24 passed, including isolated Firefox success/failure cleanup and configured/unset/invalid SITE_URL tests.
- The complete cross-browser review now passes Chromium, Firefox and WebKit against the accepted application.
- The isolated cloud candidate passes four byte-identical opening comparisons and all 30 byte-identical desktop PNG/text/font/layout comparisons against approved `8b91cf5`, using the same fresh-per-theme capture harness for reference and candidate. Entry controls passed; no comparison masking/tolerance was used.
- The candidate remains unapplied. `git diff c8e2097 -- src public scripts package.json package-lock.json vite.config.js vercel.json` is empty.
- All six mandatory documents are updated. No push, merge, deployment, environment write or live-alias assignment was executed. The live alias still targets `dpl_BKseByJUSLAVPZnRvzkjmCYFD7Mv`.
- Remaining decisions are final physical mobile/desktop and manual assistive-technology approval, explicit selection of the cloud patch/release SHA, and confirmation/configuration of the production origin. Bundle and bounded-memory observations remain documented rather than hidden by configuration or quality changes.

Changes are local and uncommitted for review. The accepted application and hosted preview remain at `c8e2097`.
