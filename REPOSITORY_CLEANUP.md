# dmn.dev repository cleanup

Date: 2026-11-17. Baseline: `bde9baaa8ebd9efc0058f7c5429deb4b43e094b1` on `feature/mission-control`. Cleanup branch: `feature/repository-cleanup-bde9baa-20261117`. The pre-existing `feature/repository-cleanup` branch was not modified. The user authorized a verified commit/push of this cleanup branch only. No merge, deployment, production variable change or Vercel alias operation is authorized or performed.

## Safety and recovery evidence

External recovery folder: `../dmn.dev-cleanup-backup-bde9baa-20261117/` (next to the repository, outside the active project).

- `untracked/experiments/`: all 79 untracked files, copied and SHA-256 verified before cleanup. Includes the avatar model and original prototype iterations.
- `untracked-manifest.json`: per-file sizes and hashes for that backup.
- `baseline-source.tar`: exact tracked source archive from `bde9baa`.
- `baseline-dist/` and `baseline-dist-manifest.json`: preserved production build and hashes.
- `before-inventory.json`: complete tracked/untracked/hidden/ignored/nested file-size inventory; no environment or credential values printed.
- `dependency-asset-graph.json`: entry roots, conservative reference graph, runtime path strings, reachability candidates, asset hashes and duplicate groups.
- `archive-manifest.json`: **every archived file/symlink**, original path, exact recovery location, size, SHA-256 or symlink target. The complete per-file list is linked here rather than embedding thousands of artifact names in this report.
- `cleanup-actions.json`: removed/reduced source files and evidence.
- `visual/`: 16 baseline PNG/layout records and 16 comparisons, all byte-identical.
- `baseline-audits/`, `after-audits/`, `baseline-legacy/`, `after-legacy/`: original logs and structured test results. New voice regression evidence uses `baseline-voice/` and `after-voice/`.

`.git`, `.vercel`, environment/credential files, all existing feature branches and recovery commits `8b91cf5`, `53f5a50`, `c8e2097`, and `bde9baa` are preserved. Archives are intentionally retained; they were not permanently deleted to increase a disk-space figure.

## Measurements

Final inventory and audit summaries appear in the final-results section below. Initial whole-directory inventory: **6,472 files**, **2,243,164,029 logical bytes**, **2,268,225,536 allocated bytes**, including Git, dependencies, ignored output and local prototypes. Baseline tracked files: **146**. Source-line counting includes tracked JS/JSX/TS/TSX/MJS/CSS/HTML and new review scripts, excluding vendor/generated output.

| Production artifact | Before | After |
| --- | ---: | ---: |
| Complete `dist/` bytes | 13,248,964 | 13,229,858 |
| Portfolio CSS, raw bytes | 78,050 | 58,944 |
| Portfolio CSS, standalone gzip bytes | 16,646 | 12,585 |
| Three.js engine | 632.14 kB / 161.30 kB Vite gzip | unchanged |

Portfolio CSS decreases by **19,106 bytes (24.48%)**, approximately **4,061 gzip bytes** using the same standalone compressor. No emitted JavaScript contents, models, images, workers, shared engine or Mission Control instrument contents change. `index.html` changes only generated asset-hash references. Vite also renames the portfolio JavaScript entry chunk because its CSS dependency changed; the JavaScript contents remain byte-identical. No resolution, particle, frame-rate, texture, model, lighting or animation-quality cuts.

**Disk accounting:** moving 2 GB of artifacts outside the project reduces the active project footprint; it does not free 2 GB on the whole disk. Removing the unused installed packages deletes 614,933 reproducible logical bytes, plus 10,244 bytes of Finder metadata. Backups, the preserved baseline build and new validation evidence consume additional disk space. No net whole-disk free-space gain is claimed.

## Reference and dependency audit

Reviewed both Vite entries (`index.html`, `mission-control/index.html`), public resume HTML, static/dynamic and extensionless TypeScript imports, React lazy loading, worker URLs, shader/material code, CSS and HTML references, API/server imports, build/SEO scripts, tests, package scripts, GitHub CI, Vite/Vercel configuration and documentation. Public resources are not classified as unused because they lack static imports.

Runtime families explicitly retained: 14 dynamically selected Otis faces; all portrait views and social images; eye texture; avatar and NASA/Draco models/decoders; baked spacecraft samples and provenance manifest; generated cloud worker; all five planetary factories, camera presets and optical shaders; Event Horizon; Mission Control cabin/solar/instrument geometry; speech, recognition, intelligence and telemetry endpoints. No video, audio or font files were removed. System fonts need no asset cleanup. Conditional legacy/fallback world paths are not treated as evidence of a missing required production asset.

SHA-256 inspection found **no duplicate public-asset group**. Six duplicate-content groups were confined to prototype backups; they were archived with all iterations intact. Node-installed Draco copies remain because the build deliberately copies them into public runtime paths. Build outputs likewise remain reproducible rather than being mistaken for duplicate source assets.

The custom graph is conservative: dynamic concatenation, embedded selectors, exported APIs and callback side effects require manual verification. ESLint findings and import reachability were used as candidates, not automatic deletion rules. No permanent audit dependency was installed.

## Deleted tracked files and archived implementations

The first six tracked deletions below remain recoverable in Git at `bde9baa` and at `archived/obsolete-source/<original-path>` in the original external recovery folder. Two additionally verified disconnected mobile modules are archived in the supplementary external verification folder; all eight remain recoverable in Git. Full hashes and file sizes are in `cleanup-actions.json`.

| Path | Evidence supporting removal |
| --- | --- |
| `src/components/MissionDepth.jsx` | Retired in-page core renderer; no inbound import, lazy path, route or test/build reference. Independent Mission Control uses its retained instrument renderers. |
| `src/exploration/CameraWorld.jsx` | Superseded procedural camera prototype; no caller or dynamic discovery path. HolographicCamera and all current observation adapters are retained. |
| `src/exploration/LegacyPlanetExplorer.jsx` | Unreferenced GLB-flight prototype. The active lazy route imports CommandCenter, not this implementation. |
| `src/exploration/PlanetExplorer.jsx` | Unreferenced video-probe prototype; App's variable of the same name loads `CommandCenter.jsx`. No Vite HTML/worker/glob entry reaches this file. |
| `src/exploration/observation.css` | No CSS import, HTML link, runtime stylesheet loader or build entry references it. |
| `src/exploration/observation-cinematic.css` | No CSS import, HTML link, runtime stylesheet loader or build entry references it. |
| `src/mobile/MobileJourney.jsx` | Disconnected historical journey, not imported by either bde9baa entry, tests, workers or build scripts. Current mobile uses WorldScene. Archived in the supplementary verification folder. |
| `src/mobile/MobilePlanetScene.jsx` | Disconnected historical renderer with no inbound production/test/build path. Current mobile optical/globe renderers are retained. Archived in the supplementary verification folder. |

`src/components/MissionControl.css`: preserve the desktop `.mc-launch` rule and its sub-768px bottom-offset rule verbatim. Remove only obsolete `mc-spatial`/`mc-dialog`/in-page core selectors and associated keyframes. The active independent cabin has no `mc-*` references. The original full stylesheet is archived at the same source-relative path. Paired full PNGs/layouts and unchanged emitted JavaScript verify equivalent active output.

Other deletions: ignored root `.DS_Store` is regenerable Finder metadata. `lint:experiments` is removed because those local-only prototypes are archived. No production lint/test command was removed.

No active shader, material, geometry, hook, component API or function was consolidated. Duplicated-looking scene implementations have different visual roles; changing them would introduce unnecessary behavioral risk.

## Archived artifacts and prototypes

- Entire previous `work/` tree → `archived/work/`: historical recordings, screenshots, profiles, logs, scratch builds and source copies. Directory/symlink structure is preserved; restoring the original location restores relative links.
- Entire untracked `experiments/` tree → `archived/experiments/`: Cortana avatar, holographic avatar/room, spatial-intelligence prototypes and every dated backup. Their local HTML entry points are not production Vite inputs or published portfolio routes.
- Six original obsolete modules/styles and the original Mission Control stylesheet → `archived/obsolete-source/`.

The archive manifest enumerates all files and recovery locations. None of these archives is included in the active project/build. `.gitignore` now excludes restored local experiments and generated Playwright reports/test-results so future local work does not accidentally enter release commits.

## Dependencies

Removed with `npm uninstall @upstash/ratelimit --ignore-scripts --offline --no-audit --no-fund`:

- Direct: `@upstash/ratelimit@2.2.1`; no import/require/runtime/package-script use.
- Orphaned transitive: `@upstash/core-analytics@0.0.10`; used only by that package.

`@upstash/redis` remains. The active limiter is the existing atomic Redis/Lua implementation in `server/mission-security.js`; all API/server source is unchanged. Five new credential-free tests cover cross-origin rejection, JSON enforcement, hosted fail-closed behavior, local development fallback and prevention of hosted localhost bypass. Package manifests/lockfile are consistent; no retained package was upgraded.

## Preserved uncertain and historical files

- `api/mission-control.js`: older first-party endpoint; public/external caller compatibility cannot be disproved. Retain alongside the currently used intelligence endpoint.
- Exported renderer helpers, shared styles, fallback resources and dynamically selected assets: keep when static analysis cannot prove callback/runtime use absent.
- `docs/spacecraft-*.png`, `docs/space-station-preview.png`: approved visual/history evidence, not disposable active profiling output.
- Prior cloud patch, release reports and performance JSON: historical review evidence. Some prose is outdated; this report establishes the current cleanup scope without rewriting historical receipts.
- All package/tool dependencies used by Node/browser audits, configuration or scripts, including both Playwright entry packages and both axe packages.
- `.git`, `.vercel`, environment/credential files, CI/security/deployment settings and generated required NASA/Draco runtime assets.

## Verification method and limitations

Production lint, full lint, unit tests and production builds are run locally. Paired current-route tests use seeded randomness, a fixed virtual clock and reduced motion on the same browser; screenshots are compared byte-for-byte with no masks or tolerance. Widths: 320/390/768/1440; themes: light/dark; routes: portfolio/Mission Control. Layout/text/font/color measurements and HTTP/page-error observations are compared too. Telemetry is a deterministic local fixture in paired screenshots.

The existing startup, experience/performance, interaction and neural scripts run against both preserved and cleaned production builds. Opt-in `HEADLESS`, `AUDIT_URL`, `AUDIT_OUTPUT` and software-WebGL controls make these tools runnable without writing to the user's Desktop; original defaults remain. These are tooling controls, not production rendering settings.

New synthetic voice checks exercise the microphone event path, local AI-panel navigation, an intelligence response and valid PCM WAV decoding/playback. Provider responses and transcripts are mocked; this does not certify actual microphone permissions, a paid cloud provider, speech quality or physical-device GPU behavior. Vite preview does not execute Vercel serverless functions. No live provider quota or credentials are used.

Software WebGL under shared host load is far slower and noisier than the accepted native/physical production measurements. Timing results are kept as lab observations, not a claim of an FPS improvement or a rendering-quality tradeoff. JavaScript/rendering budgets and assets are unchanged.

Existing browser suites are retained and run, including failures reproduced on the untouched baseline. They are not silently disabled or relabeled as passes. Current `bde9baa` uses the shared journey on mobile, while several older reviews still require `.mobile-journey`, `.mobile-otis-toggle` and legacy Explore controls. The old security review expects `microphone=()` although the approved Mission Control baseline intentionally uses `microphone=(self)`. The Vite/Vercel policies are not weakened to satisfy that obsolete assertion.

## Recovery

For a separate clean recovery checkout without resetting this work:

```sh
git worktree add ../dmn.dev-recovery-bde9baa bde9baa
cd ../dmn.dev-recovery-bde9baa
npm ci
```

Restore a source file from `archived/obsolete-source/<path>` or the baseline Git checkout. Restore prototypes with `cp -a ../dmn.dev-cleanup-backup-bde9baa-20261117/archived/experiments ./experiments` from the original repository, after verifying the destination does not already contain new work. Restore historical artifacts similarly from `archived/work` when an older review needs its ignored goldens. Prefer copying so the recovery archive remains intact. The additional pre-cleanup untracked copy is at `untracked/experiments`.

Do not force-reset, amend checkpoints, delete backups, modify production variables or reassign domains as a cleanup recovery action.

## Install and local preview

```sh
npm ci
npm run build
npm run preview -- --host 0.0.0.0 --port 4322 --strictPort
```

The current review server is already running with the enforced production CSP:

- Portfolio: http://localhost:4322/
- Mission Control: http://localhost:4322/mission-control/
- LAN portfolio: http://10.226.203.186:4322/
- LAN Mission Control: http://10.226.203.186:4322/mission-control/

Use a device on the same network. The LAN address can change when networks change; microphone permissions can also require a secure origin on a physical device. No production permission or alias changes are implied.

## Final results

All requested local audit phases are complete. Machine-readable evidence: [docs/repository-cleanup-evidence.json](docs/repository-cleanup-evidence.json).


### Validation outcomes

| Check | Untouched baseline | Cleanup |
| --- | --- | --- |
| Production lint | pass | pass |
| Full lint | local prototypes excluded from release lint | pass |
| Unit tests | 24/24 | 29/29 (five added security checks) |
| Production build | pass | pass |
| Paired PNG/layout review | 16 captures | 16/16 byte-identical |
| Mission startup audit | 5 widths; 0 JS errors / axe violations | same |
| Experience/performance audit | 10 scenarios; 0 JS/request failures, overflow or axe violations | same |
| Interactive Mission Control | 18 checks passed; desktop voice-toggle click timed out | all 24/24 checks pass |
| Neural command scenarios | 4/4; no page errors | 4/4; no page errors |
| Synthetic recognition/intelligence/WAV speech | desktop + mobile pass | desktop + mobile pass |
| Existing `review-all.mjs` suite | 3 pass, 5 fail | identical outcomes |
| Final localhost/LAN preview | preserved separately at port 4321 | HTTP 200, CSP enforced at port 4322 |

Five legacy failures reproduce on both builds: `browser-review`, `cross-browser-review` (all three engines reach the same old mobile-selector assertion), `security-review` (obsolete microphone-policy expectation), `mobile-accessibility-review` and `mobile-components-review` (legacy mobile controls). Passing existing suites: five-planet observation/camera review, desktop accessibility and SEO/GEO. No cleanup-specific regression was observed. Existing tests are preserved, not disabled.

The legacy experience script looks for the retired entrance button label. Its portfolio performance scenario therefore measures the entrance, not a completed journey; the paired visual tests explicitly enter via the existing session behavior and cover actual portfolio layouts. Both old-script timing datasets are retained without treating their low/noisy SwiftShader FPS as a physical-device result. A separate test-maintenance pass should reconcile historical mobile assertions with the currently approved product requirements, rather than changing the deployed UI to satisfy old selectors.

Remaining warnings: unchanged 632 kB Three.js chunk warning, local unset SITE_URL (no hosted variable changes), obsolete historical review assumptions, native/physical GPU timing and manual screen-reader/real microphone/cloud-provider verification. Vite local preview cannot certify hosted serverless behavior. All production API/server/configuration files and all emitted JavaScript/assets are unchanged.

### Git diff summary

29 review files: 16 modified, eight tracked deletions (externally archived), and five new files. New files are this report, the compact machine-readable evidence, one security unit-test file and two browser-review scripts. All six mandatory project documents and PRODUCTION.md are updated. The commit containing this report is the verified cleanup checkpoint on the isolated branch, published only after final checks. Its exact hash and GitHub receipt are provided in the handoff. No existing branch or recovery checkpoint is rewritten.

<!-- CLEANUP_METRICS_START -->
### Accepted cleanup snapshot before the final physical pass

| Metric | Before | After |
| --- | ---: | ---: |
| Whole active-directory files | 6,472 | 3,794 |
| Logical bytes, including Git/dependencies | 2,243,164,029 | 188,758,282 |
| Sum of allocated file bytes | 2,268,225,536 | 201,052,160 |
| Versioned/intended review files | 146 | 145 |
| Source lines (defined above) | 25,873 | 24,110 |
| Complete production build bytes | 13,248,964 | 13,229,858 |

Active directory reduction: **2,054,405,747 logical bytes** (91.59%). Source reduction: **1,763 lines**. Archives contain 2,663 files/symlinks, including newly generated validation artifacts. The final `work/` outputs are kept at external `validation-work/`; no historical or newly generated review recordings remain in the active project. File counts use the same non-following traversal before/after; directory symlinks are separately retained in the archive manifest. This is an active-directory snapshot, not a claim that the equivalent space was freed on the whole disk.
<!-- CLEANUP_METRICS_END -->


## Final physical cleanup and checkpoint verification — 2026-11-17

The original external recovery backup remains intact. Supplemental evidence and archives are at `../dmn.dev-cleanup-verification-20261117/`; no backup was created inside the active project. Two previously retained historical mobile modules are now archived there because the stricter current-website-only requirement authorizes removing conclusively disconnected implementations. Existing import/build/worker/route analysis and identical emitted output confirm no functionality change.

Recovery verification covers all **2,663 original archive entries**, all **79 untracked backup files**, the exact Git source tar and all 54 baseline build files. No hash mismatch occurred. The Cortana avatar GLB is **19,126,924 bytes**, intact and valid GLB v2; its model, HTML and JavaScript were restored to an external temporary directory, hash-checked and the temporary restore removed. All experimental projects and unfinished iterations remain archived.

All eight deleted source/style files and both unused dependency directories are verified physically absent from the active project. No obsolete prototype, nested backup tree or historical work directory remains. All current public images/models/decoders are required runtime resources; no genuinely unused public image/video/audio/font asset was identified for deletion. Approved visual documentation and compatible public API contracts remain. Empty-directory inspection found none to remove in the active source/public/test/tool trees; Git, dependencies and Vercel internals are protected.

Every final build file is byte-identical to the accepted cleanup build, including the additional mobile-module archival. All **54 served build files** return HTTP 200 with exact expected hashes. Protected runtime/API/server/HTML/Vite/Vercel/public configuration paths remain unchanged from bde9baa. Final screenshots and layout measurements still match all 16 baseline states.

Voice tests now launch an owned, muted Chromium server. In success and failure cleanup, they cancel speech, pause media, close tracked AudioContexts, close page contexts and the browser/server, and assert that owned process IDs are no longer running. Both baseline and final desktop/mobile cases report all audio contexts closed, no pending/speaking speech, browser exit code zero and no remaining owned processes. Provider responses/transcripts remain deterministic fixtures; actual physical microphone permissions and live cloud-provider quality are not claimed.

Physical disk figures below are explicitly separated from archive relocation. The single current `dist/` is retained because it serves the requested preview. No duplicate builds/caches/recordings are retained inside the project. Final rerun artifacts are moved to external `generated-review-artifacts/` after the suites finish. All 29 unit tests, lint/build, failure-parity details and final physical inventories are recorded in this verification folder and the machine-readable evidence.

The original gross deletion was **625,177 logical bytes** of unused installed-package files and Finder metadata (737,280 summed allocated file bytes). This is distinct from net whole-disk space. Archived source, models, prototypes and recordings count as **zero genuinely recovered bytes**; validation artifacts and Git checkpoint objects consume additional space. This final verification archives files rather than permanently destroying recovery data, so no positive net whole-disk recovery is claimed.

Disk snapshots are taken immediately before committing. Git history/remote-tracking files necessarily grow when the checkpoint is created/pushed; post-push measurements are preserved in the external checkpoint receipt. The report identifies its containing commit rather than embedding a self-referential commit hash.

<!-- FINAL_PHYSICAL_METRICS_START -->
### Actual physical directory measurements

These are `du -sk` measurements in **KiB**, not archive-relocation savings. Source/assets includes current development, tests, documentation and configuration. The original before-cleanup inventory remains separately preserved in the accepted-cleanup snapshot above. The table compares this final verification's starting folder with the verified pre-checkpoint folder.

| Category | Before final verification (KiB) | After physical cleanup (KiB) |
| --- | ---: | ---: |
| Active source/assets/development/documentation | 19,436 | 19,444 |
| node_modules | 117,648 | 117,648 |
| Git history | 44,772 | 44,772 |
| Current generated build | 14,484 | 14,444 |
| Total active project | 196,340 | 196,308 |
| Original external recovery archive | 2,119,424 | 2,117,660 |
| New external verification/archive evidence | 0 | 31,728 |

**Net disk space genuinely recovered in this final verification: 0 bytes.** Measured project-plus-recovery footprint increased by 29,932 KiB because recoverable archives, validation evidence and documentation are retained. Relocating files to either external archive counts as **0 freed bytes**. The original backup's file hashes are unchanged; allocated block counts can change when identical comparison artifacts are rewritten. This is scoped file-footprint accounting, not an attribution of unrelated APFS/other-application volume changes. The new evidence folder starts at zero before this verification's logging/archive creation.

Final pre-checkpoint inventory: **3,792 files**, **188,769,169 logical bytes**, **23,934 source lines**, **143 intended versioned files**. All eight deleted paths, removed dependency folders and obsolete root work/prototype trees are physically absent. Empty source/public/test/tool directories requiring deletion: zero. The single current build is required for the running preview; Git/Vercel/environment internals remain protected.

Fresh final checks: production/full lint, all 29 unit tests and build pass; 16/16 PNG/layout comparisons match. Five-planet observations, desktop accessibility and SEO/GEO pass on both builds. All five legacy failure fingerprints match exactly between fresh baseline and final runs, including all three engines and the same microphone-policy mismatch. There are no new failures. Muted voice checks verify no open tracked audio contexts, pending/speaking speech or remaining owned browser processes.
<!-- FINAL_PHYSICAL_METRICS_END -->
