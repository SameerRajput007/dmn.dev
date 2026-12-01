# Production release gate

Preserve approved UI, portrait, motion choreography and exploration layout. No visual changes without before/after review.

## Required evidence before public launch
- [ ] Clean npm ci, lint, unit tests and production build on Node 22 (22.12+).
- [ ] Review npm audit --omit=dev and full dependency audit; resolve or document findings.
- [ ] Update browser review for current opening and command center; test all five planets, both themes, keyboard, reduced motion, mobile, WebGL loss and navigation.
- [ ] Capture visual baselines and compare on Chromium, Firefox and WebKit; review actual mobile devices.
- [ ] WCAG 2.2 AA automated and manual review, including focus, contrast, dialogs and motion.
- [ ] Measure LCP <=2.5s, INP <=200ms, CLS <=0.1 at 75th percentile once field data exists; use lab tests before launch.
- [ ] Profile first camera open, repeat open, GPU memory, frame times and context count on M1 and mobile; move expensive generation off main thread and bound caches.
- [ ] Audit assets, licenses, download sizes, fallback and CDN caching.
- [ ] Confirm actual production domain and hosting provider; configure HTTPS, redirects, canonical URL, sitemap and absolute social URLs.
- [ ] Verify crawlable HTML and accurate Person/WebSite structured data; no invented credentials. GEO means clear factual content, not guaranteed AI citations.
- [ ] Review CSP in report-only mode before enforcement, security headers, secrets, dependency supply chain, privacy and contact flow.
- [ ] Verify deployment preview, production smoke tests, monitoring, rollback and ownership of DNS.
- [ ] Record test outputs, unresolved risks and explicit launch approval.

No checklist item is a pass without evidence. The existing email-compose flow is not a server contact service. Do not add analytics or collection without approval.

## Prepared final release procedure — 2026-11-16

Use [docs/release-readiness.md](docs/release-readiness.md) and [docs/deployment-runbook.md](docs/deployment-runbook.md) for the accepted checkpoints, investigated issues and staged release/rollback procedure. These documents do not authorize execution. Final physical mobile/desktop approval, the selected release SHA and origin, and explicit production/domain authorization remain required.


## Repository cleanup gate — 2026-11-17

The current cleanup baseline is bde9baa. REPOSITORY_CLEANUP.md records paired build/visual/audit evidence and existing test limitations. Archived artifacts are outside the active repository. This maintenance does not authorize deployment, merging, pushing, environment changes or reassignment of the live Vercel alias.


## Verified release Preview — 2026-11-17

See [docs/release-preparation.md](docs/release-preparation.md) for exact source/deployment IDs, hosted verification, current rollback target and remaining physical sign-off. Production remains bde9baa; no production, merge, environment or alias change is authorized. The current Preview artifact omits Production-only SITE_URL metadata and must not be blindly promoted.


## Approved production release — 2026-11-17

Physical desktop/mobile and hosted Preview verification are accepted. Production release is authorized only for application commit dae00f2, with separate documentation commits and immediate bde9baa alias rollback on critical failure. No branch merge is authorized. Final deployment receipt: docs/production-release.md.


## Completed production receipt — 2026-11-17

Production dpl_FBJLuBCgVTKReQBns4ZJ6doKZPYf / application dae00f2 is live at https://dmn-dev.vercel.app. Final staged/live gates pass. Immediate rollback remains https://dmn-ht06xozda-daemon21.vercel.app (bde9baa). See docs/production-release.md for exact tests, initial rollback incident and final receipt. No merges or unverified application changes.

## The Uncharted stabilization gate — 2026-11-19

The protected candidate passes the current regression suite. Keep production on its prior deployment while transport tails, emulated-mobile frame pacing, and native Safari and physical mobile evidence remain open. [Stabilization assessment](docs/uncharted/phase-4.1.md)

## The Uncharted final qualification — 2026-11-19

Continue the production hold pending the owner’s native and physical-device checklist and explicit release approval. See [the qualification report](docs/uncharted/phase-4.2.md) for measured frame timing, protected Preview and the staged promotion and rollback plan.
