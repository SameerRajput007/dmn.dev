# dmn.dev final release preparation

Date: 2026-11-17. Status: **Preview verified; waiting for final physical/user production approval.** No application redesign or additional repository cleanup was performed.

## Exact source and deployment

- Approved source: `dae00f2818f373cf8a966b6688fa0943f75aa05f`.
- Source branch: `feature/repository-cleanup-bde9baa-20261117`.
- Immutable Preview: **https://dmn-dcvek4ijv-daemon21.vercel.app**.
- Mission Control: **https://dmn-dcvek4ijv-daemon21.vercel.app/mission-control/**.
- Deployment ID: `dpl_C4Uj1T4ZFjMH3KmAf8bR25iPf4Zm`.
- State: `READY`; environment: Preview; Node: existing 26.x.
- Created through Vercel CLI from the clean approved checkout with explicit `--environment preview`; metadata confirms the exact Git commit. No production target, promotion or alias command was executed.

Existing Vercel authentication is preserved. Anonymous requests redirect to sign-in; authorized tests receive the actual portfolio/API responses, not a login page masquerading as a successful HTTP 200. Physical reviewers must sign in with the permitted Vercel account. Automation used an existing owner bypass credential restricted to this immutable Preview host; it was not placed in browser JavaScript, public URLs, source or reports. Access material is removed from temporary test storage after verification.

Existing Preview Groq and Upstash variables are inherited. No credentials were copied, created, changed or logged. `SITE_URL` remains Production-only. Local documentation changes made after deployment are not part of its immutable runtime; no new source commit or branch push was performed in this stage.

## Preserved production and recovery

| Item | Preserved value |
| --- | --- |
| Live alias | `dmn-dev.vercel.app` |
| Current production deployment | `dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP` |
| Immutable current production URL | `https://dmn-ht06xozda-daemon21.vercel.app` |
| Production source | `bde9baaa8ebd9efc0058f7c5429deb4b43e094b1` |
| Deployment state / target | `READY` / `production` |
| Public homepage / canonical | HTTP 200 / `https://dmn-dev.vercel.app/` |

The alias mapping and immutable target are identical before/after Preview creation and hosted testing. Production has no Preview `noindex` header. No production API quota was exercised; API tests use Preview's `testing` Redis namespace. Existing recovery commits `8b91cf5`, `53f5a50`, `c8e2097`, `bde9baa` and approved cleanup `dae00f2` remain intact.

External recovery and unfinished/Cortana projects remain untouched at:

- `../dmn.dev-cleanup-backup-bde9baa-20261117/`
- `../dmn.dev-cleanup-verification-20261117/`

New release-test evidence lives outside the project at `../dmn.dev-release-preparation-dae00f2/`. No backup, screenshot, recording or credential was added to the active project. All six mandatory documents are preserved and updated.

## Hosted browser and interaction verification

**21 browser/accessibility check records pass**, with no uncaught page errors or application CSP violations observed in covered flows.

- Full-motion cinematic entrance and its intended reveal; opaque entrance and hidden portfolio while initialization is pending.
- Reduced-motion entry and persistent light/dark switching; entrance and portfolio automated accessibility audits report zero violations.
- Mobile widths **320, 360, 375, 390, 414, 430 and 767px**: entry, chapter navigation, theme switching, screenshots and no horizontal overflow. A real emulated touch gesture verifies vertical scrolling at 390px.
- Desktop command centers for **Inkfall, Aetheris, Moonfall, Arcadia and Equinox**: expected region counts (6/8/6/7/8), four sectors, two cameras, optical viewport, camera look controls, return to command/orbit and no cloud-error state.
- Mobile Equinox: region/sector selection, camera switching, look/zoom controls, expanded camera routing and exactly one active optical viewport.
- **Event Horizon** at 1440px and 390px: canvas, observation probe switching and return navigation.
- **Mission Control** at 1440px and 390px: cabin, spacecraft diagnostics in solid/X-ray/wire/explode modes, voice/AI visualization panels, and planetary observation with region/sector changes.
- Desktop Mission Control uses the real hosted intelligence endpoint and decodes/plays a real provider WAV through Web Audio: 2.8798 seconds, one channel. Automated output is muted; speech/audio contexts and browser contexts are closed on teardown.

These are automated hosted tests, not a claim of physical microphone accuracy, native mobile GPU/thermal performance or manual screen-reader certification. Real microphone/browser permission and voice quality still require the user's final physical review.

## Actual server-side API verification

All four deployed functions are tested directly on the Preview, with real services rather than local mocks.

| Endpoint | Functional result | Guard checks |
| --- | --- | --- |
| `/api/telemetry` | 200; live public GitHub repository data | POST rejected with 405 |
| `/api/mission-control` | 200; live provider reply, `offline: false` | GET 405; invalid body 400; foreign Origin 403 |
| `/api/mission-intelligence` | 200; live structured reply and validated actions array; also works through Mission Control UI | GET 405; invalid body 400; foreign Origin 403 |
| `/api/mission-speech` | 200; `audio/wav`, valid RIFF payload (153,670 bytes in direct check); actual UI playback/decoding succeeds | GET 405; invalid body 400; foreign Origin 403 |

There are 14 initial functional/guard assertions. An additional bounded sequential rate test sends at most six short Preview requests: **five succeed, request six returns 429 with `Retry-After: 55`**. Testing stops at the limit. No limits are weakened, daily quota is not exhausted, Redis counters are not reset, and no Production environment/prefix is modified.

The existing server-side Redis protection is active on the hosted Preview. The real AI and speech tests are deliberately low-volume and use the already configured Preview credentials; provider availability and account quotas remain external operational dependencies.

## Assets, SEO/GEO and security

**53 deployed web files verify against the approved build.** Fifty non-HTML files are byte-identical, including JavaScript, shaders/worker chunks, CSS, models, spacecraft samples, textures, faces and decoder resources. The three HTML pages are byte-identical after removing only the exact deployment-specific Vercel toolbar script tag. No arbitrary application markup is masked. A local Finder `.DS_Store` entry is correctly excluded by Vercel; it is not a missing runtime asset. Nothing was deleted or replaced to force this result.

Verified:

- Home, Mission Control, resume, favicon/social/runtime files are accessible with authorized Preview access.
- Semantic prerendered owner/project content and six structured-data entities remain present.
- Critical first-paint entrance styles remain in the initial HTML.
- Preview `X-Robots-Tag: noindex` and authentication are preserved.
- Preview canonical and sitemap are intentionally absent because `SITE_URL` is Production-only; `/robots.txt` is present and `/sitemap.xml` returns the expected Preview 404. This is not a production sitemap regression. Existing public production canonical remains correct.
- Enforced CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, strict referrer policy, HSTS and `Permissions-Policy: camera=(), microphone=(self), geolocation=()` remain in place.
- No security policy, API allowlist, cache limit, rendering quality, asset or deployment configuration was changed.

The five historical browser-review failures documented in the cleanup report remain test-maintenance debt. They are not reclassified as passing: the hosted suite checks current approved markup and behavior instead. No new regression or missing required runtime asset was detected in the covered hosted flows.

## Deployment and rollback procedure — preparation only

**No production deployment, merge, promotion or production-alias assignment is authorized or executed.**

### Before any future approved release

1. Obtain final approval for the exact runtime SHA, physical desktop/mobile results and intended production domain scope. Retain the production receipt above and confirm its deployment is still READY.
2. Use a clean checkout of the approved runtime, correct linked project/team and the existing Production environment. Recheck lint, 29 unit tests/build, SEO, APIs, security and domain bindings. Do not copy secret values into source or public commands.
3. **Do not blindly promote this Preview artifact.** Its metadata is intentionally Preview-only: canonical/sitemap generation is omitted and API rate limiting uses the testing namespace. After explicit production-build approval, create a Production-target build without assigning domains:

   ```sh
   # FUTURE ONLY — not executed; requires approval.
   vercel deploy --environment production --skip-domain
   ```

4. Verify that immutable Production candidate with the Production `SITE_URL`, canonical/sitemap, credentials, server-side API behavior and approved visual flows. Only after explicit cutover approval, promote the verified candidate with the intended domain scope:

   ```sh
   # FUTURE ONLY — can move production domains; not executed.
   vercel promote <verified-staged-production-url>
   ```

### If a future approved cutover regresses

1. Stop further releases and re-read the live alias/deployment receipt. Do not merge, reset branches, delete the failed candidate or mutate environment settings to hide a failure.
2. Confirm current rollback eligibility, project/plan permissions and the exact domain scope. The currently preserved production target is:

   `https://dmn-ht06xozda-daemon21.vercel.app` (`dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP`, source `bde9baa`).

3. After explicit rollback authorization, use the eligible Production rollback operation:

   ```sh
   # FUTURE ONLY — not executed; verify target/domain scope first.
   vercel rollback https://dmn-ht06xozda-daemon21.vercel.app
   ```

4. If Instant Rollback is unavailable or its domain scope is inappropriate, the narrowly scoped fallback is restoring only the explicitly approved alias to the same verified previous deployment:

   ```sh
   # FUTURE ONLY — changes the live alias; not executed.
   vercel alias set https://dmn-ht06xozda-daemon21.vercel.app dmn-dev.vercel.app
   ```

5. Confirm the alias resolves to `dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP`; recheck home/Mission Control, both viewport classes, voice/AI/observations, headers, canonical/robots/sitemap and monitoring. An alias move does not restore project variable settings for future builds; compare the environment receipt separately. Keep checkpoints and recovery archives intact.

At this stage no rollback is needed: production never moved. The Preview can remain available for review while the current production continues serving unchanged.

## Install and preview commands

```sh
npm ci
npm run build
npm run preview -- --host 0.0.0.0 --port 4322 --strictPort
```

The existing local static preview remains available at:

- http://localhost:4322/
- http://10.226.203.186:4322/

Append `/mission-control/` for that route. Vite preview does not run Vercel serverless APIs; use the verified hosted Preview URLs above for complete AI/voice/backend testing. The local LAN address may change with networks.

## Final approval hold

The Preview is ready for the user's final physical desktop/mobile review. Check entrance/theme/navigation, touch scrolling, diagnostics and instrument controls, region/sector/camera switching, microphone permission and audible neural voice on the authorized HTTPS Preview. Manual assistive-technology and physical GPU/thermal checks remain distinct from automated coverage.

Existing Three.js chunk warning and Preview-only metadata omissions remain documented. No new architecture, cleanup or redesign is introduced. Production, all recovery checkpoints and external/Cortana archives remain preserved. Wait for explicit final approval before any production action.


## Approval received — 2026-11-17

The user accepted this Preview and successful physical desktop/mobile verification, and authorized production release of the exact dae00f2 application. The preceding approval-hold statements are historical. Follow production-release.md for the staged Production build, single-alias cutover, live verification and rollback receipt. Do not deploy application source from a later documentation commit.


## Production completed — 2026-11-17

Approved application dae00f2 has been deployed and verified at https://dmn-dev.vercel.app (dpl_FBJLuBCgVTKReQBns4ZJ6doKZPYf). The Preview remains a historical verified candidate. The definitive live verification and rollback receipt is production-release.md; the previous bde9baa deployment is preserved.
