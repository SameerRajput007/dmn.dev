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

The deployment and live verification results are recorded after execution. This document describes the exact authorized scope and rollback plan; no additional application changes may be included.

## Install and local preview

```sh
npm ci
npm run build
npm run preview -- --host 0.0.0.0 --port 4322 --strictPort
```

Vite preview is static. Full server-side behavior is verified on the hosted Production deployment. Final public URLs are `https://dmn-dev.vercel.app/` and `https://dmn-dev.vercel.app/mission-control/`.
