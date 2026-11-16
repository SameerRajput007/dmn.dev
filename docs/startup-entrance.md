# First-paint entrance gate

The production SEO build inserts semantic portfolio HTML into `#root`. The client uses React `createRoot`, not hydration. Previously that semantic HTML could paint while the React/Three.js modules were downloading; the opaque GalacticEye only existed after React mounted. `inert` and `aria-hidden` constrained interaction/accessibility but did not prevent that early visual paint. A late effect or a lazy-component loading flag cannot cover this pre-JavaScript interval.

## Implementation

- `index.html`: critical head styling makes the document initially black, places an opaque static entrance outside the React root, matches the existing caption typography, hides prerendered content, and locks document scrolling during startup. No asset download or module execution is needed for this cover. A native link can reveal the semantic portfolio if modules fail. A retained head `noscript` style shows semantic content directly when JavaScript is disabled.
- `public/startup.js`: blocking same-origin classic script reads the existing persisted theme before page content paints. It uses the existing CSP without adding inline JavaScript, security exceptions, session flags or timed gates. Selecting the semantic fallback prevents a later module arrival from replacing it.
- `src/App.jsx`: layout-effect handoff removes the static shell only after React commits the existing opaque GalacticEye. The portfolio wrapper remains at opacity zero, inert and aria-hidden until the existing `onEnter` callback. Opacity switches without interpolation on this wrapper; child animation styles and layout remain unchanged. Using inherited visibility for this second gate was rejected because the existing universal reduced-motion transition rule briefly delayed descendant visibility and keyboard focus. Focus runs after the visible commit.
- `src/main.jsx`: a small error boundary restores the captured, build-generated semantic portfolio if React initialization fails. Native fallback selection (`#root`) skips interactive boot. Development builds without semantic prerendering offer the accessible resume on a React failure.
- `src/components/GalacticEye.jsx`: renderer construction retains its existing fallback; rendering/context loss now also exposes the existing accessible entrance fallback. Nebula shader, assets, particle count, camera trajectory, two-second departure, caption fade and reduced-motion immediate entry remain unchanged.
- `scripts/prepare-seo.mjs`: remove only the obsolete body noscript fallback, retaining the critical head no-JavaScript rules. SEO/GEO semantic HTML, structured data and SITE_URL behavior remain intact.

No arbitrary runtime timeout is used. No entry-session persistence existed in the accepted implementation; this fix preserves entry on each normal load. Returning to a live page via browser history retains its existing in-memory state. Choosing the explicit semantic fallback is the only new opt-out.

## Verification

Final results are recorded below after the complete suite. Local browser recordings are diagnostic evidence, not a claim of physical-device or compositor-perfect capture. Chromium uses software WebGL on this host; final physical Safari/Chrome checks remain required before release.

## Release boundaries

Work stays on `feature/mobile-experience`. Recovery refs remain at `8b91cf5`, `53f5a50` and `c8e2097`. This startup correction changes neither the accepted mobile layout nor post-entry desktop design. No merge, push, deployment, environment write or live alias change is part of this task.

The previously prepared cloud-texture fallback patch remains separate and unapplied. The existing cloud-texture 404, Three.js chunk warning and unset SITE_URL are not silently resolved by this startup fix. Existing readiness and deployment runbooks still apply; final physical approval remains pending.

## Handoff release candidate

The local startup implementation was preserved in `29778a1` on the isolated `feature/startup-release-review` branch. The previously validated cloud fallback was applied in `d751280`. Historical readiness results above describe the earlier investigation, not fresh validation of the combined candidate. All ten desktop startup combinations were reported passing before handoff; final failure-path, desktop parity, mobile and combined cloud checks remain pending. No production cutover is authorized.

### Combined candidate validation (3c01cae)

User-provided local terminal results confirm lint, production build, 24/24 unit tests, ten startup theme/load combinations (zero measured startup CLS), five failure paths, and Chromium/Firefox/WebKit functional reviews all passed. The separate browser review reported no browser errors. Desktop screenshot parity, seven-width mobile regression and physical/hosted checks remain pending. These results apply to the tested runtime at `3c01cae`; this documentation-only update does not change runtime code.

### Final local regression (f3ff938)

User-provided terminal results confirm desktop layout parity and all 30 byte-identical screenshots against the existing desktop-stable baseline. All seven mobile widths (320/360/375/390/414/430/767px), mobile component interactions, five world cameras, Event Horizon, orbital scenes in both themes, and four automated accessibility audits passed (empty violation arrays). Local automated regression is complete; hosted preview, physical-device and manual screen-reader review remain pending. No production cutover authorized. Known Three.js chunk warning and unset SITE_URL remain unchanged.
