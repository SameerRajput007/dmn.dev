# dmn.dev production release

Date: 2026-11-17. Physical desktop/mobile verification and the verified Preview are approved by the user. Production release is authorized, without merging any branch or changing application code.

## Immutable source and separate documentation

- Application source: `dae00f2818f373cf8a966b6688fa0943f75aa05f`.
- Accepted Preview: `https://dmn-dcvek4ijv-daemon21.vercel.app` (`dpl_C4Uj1T4ZFjMH3KmAf8bR25iPf4Zm`).
- Documentation updates are committed/pushed separately. Deployment source is extracted directly from the approved application commit, not the documentation branch HEAD.
- Existing external recovery and Cortana assets are preserved. No additional cleanup, redesign, rendering-quality change or merge is authorized.

## Immediate rollback checkpoint

- Existing production source: `bde9baaa8ebd9efc0058f7c5429deb4b43e094b1`.
- Preserved READY Production deployment: `dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP`.
- Immutable previous URL: `https://dmn-ht06xozda-daemon21.vercel.app`.
- Official alias: `dmn-dev.vercel.app`.

Exact single-alias rollback, authorized immediately if a critical live verification fails:

```sh
vercel alias set https://dmn-ht06xozda-daemon21.vercel.app dmn-dev.vercel.app
```

Verify that the alias again maps to `dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP`, then confirm the public homepage/Mission Control, production metadata, APIs and security. Keep the failed candidate for investigation; do not delete deployments, merge branches or change environment values to conceal a failure. An alias restoration does not restore project-variable settings for future builds.

## Execution gates

1. Recheck the old alias/deployment and required Production environment variable names without printing secret values.
2. Commit/push documentation only. Create a separate source staging directory outside the active project using `git archive` of the exact approved application SHA.
3. Build/deploy with `--environment production --skip-domain`; keep the existing public alias untouched during staged verification.
4. Verify staged Production metadata, SITE_URL-derived canonical/social/sitemap/robots output, security headers, static assets and all four real server-side endpoints. Production credentials are inherited, not copied or changed.
5. Bind only the approved official alias to the verified candidate. The previous immutable deployment remains available as rollback.
6. Immediately verify the public portfolio, Mission Control, AI/voice, diagnostics, observations and mobile behavior. On a critical failure restore the old alias immediately using the command above.
7. Record the actual deployment ID/URL/source, API/visual/security evidence and final alias target in a separate documentation receipt.

## Production configuration

Existing Node 26.x and project settings are preserved. Required server-side names include `GROQ_API_KEY`, `UPSTASH_REDIS_KV_REST_API_URL`, `UPSTASH_REDIS_KV_REST_API_TOKEN` and Production-only `SITE_URL`. Correct values are validated through the staged/live behavior without exposing credentials. Expected public origin is `https://dmn-dev.vercel.app`.

The Preview artifact is not blindly promoted: Production metadata must be rebuilt with Production SITE_URL and runtime namespace. Tests remain low-volume; do not exhaust production rate limits or reset Redis counters.

## Final receipt

**Release completed and verified.**

| Field | Final value |
| --- | --- |
| Official production | https://dmn-dev.vercel.app/ |
| Mission Control | https://dmn-dev.vercel.app/mission-control/ |
| Resume | https://dmn-dev.vercel.app/resume/ |
| Sitemap | https://dmn-dev.vercel.app/sitemap.xml |
| Production deployment | `dpl_FBJLuBCgVTKReQBns4ZJ6doKZPYf` |
| Immutable deployment | https://dmn-66qmz1huh-daemon21.vercel.app |
| Deployed application commit | `dae00f2818f373cf8a966b6688fa0943f75aa05f` |
| Documentation-only pre-release commit | `f2f2c2fa2f8b245b685442862c9d772388303a98` |
| Immediate rollback source/deployment | `bde9baa` / `dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP` |

Only the approved official alias was rebound. No merge into main or feature/mission-control occurred. The source archive's 143 tracked files match the approved application commit; no unverified application or environment changes were included. Documentation is published separately from the deployed source.

### Verification results

- Staged Production build: correct target/READY/source, all required environment names inventoried by Production scope, all four real APIs and desktop/mobile smoke checks pass.
- All **49 approved static assets** are byte-identical to the verified build. Production-generated HTML/robots/sitemap are verified separately with the correct origin. No required runtime asset is missing.
- `SITE_URL` is verified through actual generated output: home/resume canonicals, absolute social image URL, six structured entities, correct sitemap locations and robots sitemap directive. The public Production response has no Preview `noindex` header.
- Enforced CSP, HSTS, nosniff, DENY framing, strict referrer policy and same-origin microphone permission are correct. Secret values are never printed, copied or changed. Unused integration variables are retained; variables consumed by the app are verified through real hosted behavior.
- All **14 live API functional/guard assertions** pass. GET `/api/telemetry` returns 200 with public GitHub data; POST `/api/mission-control` returns 200 with `offline: false`; POST `/api/mission-intelligence` returns a valid real reply/actions array; POST `/api/mission-speech` returns a valid real RIFF/WAV payload. Method, invalid-input and foreign-origin guards return expected 405/400/403 responses. No production rate-limit exhaustion or Redis reset is performed.
- All **21 final live browser/accessibility checks** pass: entrance/reduced/full motion, themes, 320/360/375/390/414/430/767px mobile navigation/scroll/overflow checks, all five planetary command centers, mobile Equinox camera controls, Mission Control at desktop/mobile, solid/X-ray/wire/explode diagnostics, AI/voice visualizations, real intelligence and muted real neural-WAV decoding/playback, and Event Horizon at both viewport classes.
- User-reported physical desktop/mobile verification was approved before release. Automated playback is muted and tracked audio/browser resources are closed; actual physical microphone/voice quality approval is distinct from the automated checks.
- Existing Three.js size warning and the five historical mobile/header browser-test assertions remain documented maintenance debt. They were not disabled or misreported as green. Final checks target the current approved product behavior.

### First-cutover safety incident and resolution

The first cutover was automatically rolled back after a **30-second Arcadia camera focus timeout** in the long-lived software-rendered browser test. The rollback alias assignment was executed immediately and verified against the preserved bde9baa deployment. API, SEO/security and the first three planetary checks had already passed; their success did not override the rollback gate.

Investigation repeated Arcadia twice on the restored baseline and twice on the immutable candidate, using fresh browsers: all four passed with no page/console errors (camera focus/open approximately 2.3–3.6 seconds). This points to cumulative software-renderer/test-resource contention; no application bug fix or code change was made. The external verification harness was changed only to isolate cases in fresh browser processes. All assertions, timeouts, particle/resolution settings and expected behavior remained unchanged.

The unchanged candidate then passed all 21 checks in isolation. A bounded second cutover reused the same immutable deployment and retained the immediate rollback guard. All final public checks passed, including Arcadia, and the official alias was verified on the new deployment. The first failure/rollback evidence is retained; it is not concealed as an uninterrupted successful first attempt.

### Evidence and recovery

Detailed deployment/source manifests, Production variable names/scopes (not values), staged/live API/SEO/security/browser results, screenshots, the first-attempt rollback receipt, isolation diagnostics and final alias receipt are preserved outside the active project at `../dmn.dev-production-release-dae00f2/`.

The original external recovery backup, supplementary cleanup verification, Cortana development projects and all recovery commits remain intact. The old immutable deployment stays READY. The exact rollback command above was tested successfully during the first-cutover restoration.

The documentation receipt commit containing these results is separate from both the application SHA and the pre-release documentation commit. Its hash is recorded in the external release receipt and final handoff, avoiding a self-referential commit hash.

## Install and local preview

```sh
npm ci
npm run build
npm run preview -- --host 0.0.0.0 --port 4322 --strictPort
```

Vite preview is static. Full server-side behavior is verified on the hosted Production deployment. Final public URLs are `https://dmn-dev.vercel.app/` and `https://dmn-dev.vercel.app/mission-control/`.
