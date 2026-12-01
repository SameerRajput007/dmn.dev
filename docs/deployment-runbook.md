# dmn.dev — final deployment and rollback procedure

> Current release preparation (2026-11-17): use [release-preparation.md](release-preparation.md). The verified current production/rollback target is `dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP` at `https://dmn-ht06xozda-daemon21.vercel.app`. Earlier targets and receipts below are historical and must not be used without fresh verification. No production action is authorized now.

**Prepared only. Final physical mobile/desktop approval is still required. No command below that writes environments, deploys, promotes, restores aliases or merges is authorized for execution now.**

## 1. Confirm the exact release

Record the final approved commit SHA, physical mobile/desktop result, cloud-fallback patch decision, final public HTTPS origin, and explicitly approved domain list. The current accepted code is `c8e2097`; applying the prepared cloud patch would require a new reviewed candidate SHA and preview verification. Do not silently substitute a dirty checkout.

Preserve all three recovery points and keep their commits intact:

- Desktop: `8b91cf5`, tag `desktop-baseline-8b91cf5`.
- Initial mobile: `53f5a50`, tag `mobile-baseline-53f5a50`.
- Refined mobile: `c8e2097`, tag `mobile-refined-c8e2097`.

Current project: `dmn-dev`, project ID `prj_znMo6mWH467vSPRvWdt2uydepn9J`, team `daemon21`. Current registered domain list is `dmn-dev.vercel.app` only; re-read it immediately before any future promotion. No main/desktop merge is implied by deployment approval.

## 2. Read-only preflight

Run from an isolated clean checkout of the exact approved SHA, linked to the **existing** project. Stop if the project/team, SHA, domain list or working tree differs from the approval.

```sh
git status --porcelain
git rev-parse HEAD
git show --no-patch desktop-baseline-8b91cf5
git show --no-patch mobile-baseline-53f5a50
git show --no-patch mobile-refined-c8e2097
vercel project inspect dmn-dev --json
vercel api /v4/aliases/dmn-dev.vercel.app --raw
vercel api /v9/projects/prj_znMo6mWH467vSPRvWdt2uydepn9J/domains --raw
vercel inspect https://dmn-rbi96dwk7-daemon21.vercel.app --json
```

Archive a fresh deployment receipt containing old live deployment ID/URL, domain scope, approved release SHA and environment **names/scopes**. Protect any private environment-value backup separately; never commit credentials. Verify the previous immutable deployment is retained and READY. Do not delete the previous deployment or recovery checkpoints.

As of 2026-11-16 the known live target is `dpl_BKseByJUSLAVPZnRvzkjmCYFD7Mv` at `https://dmn-rbi96dwk7-daemon21.vercel.app`; replace this rollback receipt if the user changes production before the future release.

## 3. Complete final validation gates

- Resolve/accept the isolated cloud request fix; preserve opening visual parity and entry controls.
- Run lint, unit tests, build, all browser reviews, seven mobile widths and 30-state desktop visual comparisons against the approved reference.
- Firefox reviews use the temporary application-data helper, with browser sandbox defaults retained.
- Complete actual iOS/Android, Safari/Chrome, orientation/browser chrome, reduced-motion and VoiceOver/TalkBack checks. Record manual findings rather than inferring them from automated audits.
- Retain the accepted memory/quality budgets and known Three.js bundle warning; monitor cold/warm camera behavior and memory pressure.
- Checks currently run on Node 26.11.1 and Vercel is configured for Node 26.x. The older Node 22 line in PRODUCTION.md remains an explicit release-gate reconciliation item; do not change runtimes silently.

Suggested local commands (start the production preview first):

```sh
npm ci
npm run lint
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
# Run the following in another terminal:
REVIEW_URL=http://127.0.0.1:4173 node tests/review-all.mjs
REVIEW_URL=http://127.0.0.1:4173 node tests/mobile-review.mjs
DESKTOP_REVIEW_OUTPUT=work/release-readiness/desktop-stable REVIEW_URL=http://127.0.0.1:4173 node tests/desktop-mobile-regression.mjs
```

The desktop reference set must first be generated from an independently served copy of approved source `8b91cf5` with the same harness/font settings, e.g.:

```sh
CAPTURE_BASELINE=1 DESKTOP_REVIEW_OUTPUT=work/release-readiness/desktop-stable REVIEW_URL=http://127.0.0.1:4174 node tests/desktop-mobile-regression.mjs
```

The current harness uses a fresh page per theme; regenerate references when changing capture controls. Do not overwrite reference PNGs with candidate output. Full command/evidence details are in `mobile-performance.md`.

## 4. Production metadata — only after approval

Confirm the final public origin. If the user confirms the existing alias, add `SITE_URL=https://dmn-dev.vercel.app` to **Production only** through the existing Vercel project. Do not set it globally or copy a protected preview URL into public canonical metadata.

Future interactive command, **not executed**:

```sh
vercel env add SITE_URL production
# Enter only the exact approved HTTPS origin when prompted.
```

A production-origin change requires a new build. Verify homepage/resume canonicals, absolute social image URLs, Person/WebSite/project references, `/sitemap.xml`, `/robots.txt` and status codes. Do not promote the current SITE_URL-less preview artifact as a shortcut.

## 5. Stage the production artifact without moving domains

Only after explicit production-build approval, create a production-target candidate with automatic domain assignment disabled:

```sh
# NOT EXECUTED — requires final production-build approval.
vercel deploy --environment production --skip-domain
```

Record the returned immutable deployment URL/ID and ensure the environment is `production` and state is READY. This stage must still leave the existing live alias unchanged. Verify the candidate's source SHA, environment selection, metadata, assets/workers, security headers, CSP, desktop/mobile navigation, all world cameras and mailto-only contact behavior. Preserve preview protection; do not weaken account security for testing.

## 6. Approved cutover

Reconfirm explicit permission to change the exact production domain list and capture its current alias target again. Freeze unrelated pushes to main during cutover: the configured production Git branch is `main`, and a later unapproved main push could replace a manually selected deployment.

Future command, **not executed**:

```sh
# NOT EXECUTED — promotes and can move project production domains.
vercel promote <verified-production-candidate-url>
```

Inspect the live alias mapping after completion; it must reference the verified candidate. Check HTTP 200, cache/security headers, public metadata, social image, sitemap/robots, opening/entry, mobile and desktop navigation, theme/reduced motion and camera/return flows. Record the exact live deployment ID, approved SHA, tests and timestamp. Do not merge either protected branch unless separately authorized.

## 7. Rollback triggers and authorization

Before cutover, agree who can authorize an immediate rollback and the triggers: broken entry/navigation/camera controls, desktop regression, widespread rendering failures, incorrect metadata/origin, or unacceptable device behavior. In absence of that authorization, report the problem and preserve evidence; do not assume permission to reassign production.

Rollback restores a known immutable build, not a Git reset or force-push. Never rewrite `8b91cf5`, `53f5a50`, `c8e2097`, main or the desktop branch. The app has no server database/contact submission migration; keep browser task/theme storage intact.

## 8. Restore the known deployment

**Not executed.** Vercel Instant Rollback is appropriate only when the exact prior deployment is eligible for the project/plan and the proposed domain list matches approval. Prior preview deployments are not automatically eligible, custom aliases need verification, and rollback uses the old build rather than rebuilding with newly edited environment variables. [Vercel rollback documentation](https://vercel.com/docs/instant-rollback)

If Vercel confirms eligibility and scope:

```sh
# NOT EXECUTED — requires rollback authorization.
vercel rollback <previous-eligible-deployment-url>
```

If Instant Rollback is unavailable or its domain scope is unsuitable, the known single-alias restoration fallback is:

```sh
# NOT EXECUTED — changes only the explicitly named live alias.
# Re-verify the previous deployment is READY and matches the pre-cutover receipt.
vercel alias set https://dmn-rbi96dwk7-daemon21.vercel.app dmn-dev.vercel.app
```

This restores the alias to the known current live build if that remains the approved rollback target at release time. Do not run both methods concurrently, and never guess a different domain or deployment. If the old deployment has been deleted or lost eligibility/access, stop: recreating a recovery build from a checkpoint with verified environment values needs a separate approved recovery action.

## 9. Verify rollback and hold

Read the alias mapping and confirm the exact recorded previous deployment ID. Re-run live smoke tests for home, entry, both viewport classes, navigation, theme/motion, representative world cameras, resume and metadata. Preserve logs/screenshots and document the incident.

Check Production variable values against the pre-cutover receipt: moving an alias does not restore the project's environment settings for future builds. Review Vercel's production auto-assignment state; do not automatically re-enable releases or promote another deployment. Keep the failed candidate available for investigation and wait for renewed approval.

## 10. Completed release receipt — 2026-11-16

The user approved all six physical review checks, the staged production candidate, and promotion to the single public domain. Release source `d4e60e57497d76545b38ffccfc6f10e58cc3ed6c`; Production-only SITE_URL `https://dmn-dev.vercel.app`; Node 26.x retained. Preview `dpl_CtWWqVz8ZjXp9gErxwsu5CRctWL4`; production `dpl_4vbU9mKYxakvDtZQMD6bMEMkWCKY` (`https://dmn-mainckctj-daemon21.vercel.app`). User terminal confirms promotion and alias mapping, HTTP 200, security headers, absence of public noindex header, sitemap and robots.txt. Prior rollback target `dpl_BKseByJUSLAVPZnRvzkjmCYFD7Mv` (`https://dmn-rbi96dwk7-daemon21.vercel.app`) retained by release procedure. No merge or force push. All local regression gates passed; final public interactive smoke check remains recommended. Known Three.js chunk warning retained. This receipt is a documentation-only commit after deployment, not a new deployed runtime SHA.


## Current release authorization — 2026-11-17

The user has now approved production release after physical verification. docs/production-release.md is the current execution receipt. Use exact application source dae00f2 and retain dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP as rollback. Only the official dmn-dev.vercel.app alias may move; no merges or additional application changes.


## Completed current release — 2026-11-17

Application dae00f2 is now live at dpl_FBJLuBCgVTKReQBns4ZJ6doKZPYf, official alias dmn-dev.vercel.app. The immediate previous rollback target remains dpl_HA2HKnSvamXVgSFAx4eNqYvBp8VP / https://dmn-ht06xozda-daemon21.vercel.app. Use the exact single-alias restoration in production-release.md. Historical targets earlier in this file are not the immediate rollback.

## The Uncharted protected Preview — 2026-11-19

The authorized phase used the existing project’s explicit Preview environment from a frozen runtime-source allowlist. The production alias was read on both sides of the upload and retained its existing deployment. See [the immutable Preview receipt](uncharted/phase-4.md) for the actual mapping, source digest, hosted evidence, and limits.

## Phase 4.1 stabilization — 2026-11-19

Use the [stabilization receipt](uncharted/phase-4.1.md) for the protected candidate and exact source digest. Native browser and physical device evidence remain release requirements. No production deployment or alias reassignment is authorized by this phase.

## The Uncharted qualification — 2026-11-19

The protected qualification receipt, device matrix and proposed staged promotion and rollback procedure are in [the Phase 4.2 report](uncharted/phase-4.2.md). The current production alias remains the rollback reference until it is re-read at an explicitly authorized release.
