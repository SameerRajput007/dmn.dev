# Nebula refinement cycle

The refined nebula runs during the existing arrival sequence at `/`. The portfolio and Adrian lab share the ray-marched renderer. Run `npm run build` and `npm run preview -- --host 127.0.0.1 --port 4183` from `dmn.dev`, then enter the portfolio at the local preview address and scroll through the arrival. The strongest emission, cavity, and fold views are near 8%, 11%, and 13% of the scroll distance.

| Browser evidence | Desktop | Mobile |
| --- | --- | --- |
| Frozen previous implementation | [Baseline comparison](baseline-desktop-comparison.jpg) | [Baseline comparison](baseline-mobile-comparison.jpg) |
| Refined implementation | [Current comparison](pass-4-desktop-comparison.jpg) | [Current comparison](pass-4-mobile-comparison.jpg) |
| Light theme on reverse scroll | [Screenshot](pass-4/desktop-light.jpg) | [Screenshot](pass-4/mobile-light.jpg) |
| Reduced motion | [Screenshot](pass-4/desktop-reduced.jpg) | [Screenshot](pass-4/mobile-reduced.jpg) |

[All passes with original references](comparison.html) · [Previous fly-through](baseline-journey.webm) · [Refined fly-through](portfolio-final-journey.webm)

## Visual findings

- **Target 01.** Rebuilt the central orange emission spine, interconnected left-hand cavities, and right-hand group of three bright knots. The procedural field uses individually placed knots and warped boundaries, with a separate perspective crop to retain the cluster on phones. In the desktop image the strongest local peaks near the three target landmarks were at approximately `(.693, .476)`, `(.750, .510)`, and `(.833, .600)` in top-left normalized coordinates. The photographic target contains denser stellar grain and finer wisps.
- **Target 02.** Retained the photographic blue cavity and surrounding pillars. The adjacent gold dust uses a warmer grade and the fine luminance relief has more contrast. The target has a deeper black field on the left and more surrounding amber along the cavity wall.
- **Target 03.** Reconstructed a slanted opaque foreground bank, a separated upper ridge, and coral structures on the right. Nested turbulence, ravines, and narrow raking highlights expose the fold boundaries against the backlit cavity. The target still has higher brightness, finer scallops, and more variation across its surface.

Actual desktop and mobile captures guided four passes. The second pass removed veiling over the early emission and split the large late sheet. The third pass reframed the portrait view and restored cavity relief. The fourth pass lifted illumination on the opaque folds and reduced the ray-march pixel budget behind the two authored formations. All three original reference files retained their starting SHA-256 digests. [Image measurements](image-metrics.log)

## Rendering and performance

Two independently projected procedural formation textures carry silhouette and microtexture alongside the existing photographic plate and ray-marched medium. Their opacity and projection depth determine how they obscure the volume and shift relative to the cavity as the camera travels. They are generated from analytical shapes and noise. The source reference files are used for visual review.

- [nebulaVolume.js](../../../src/scene/nebula/nebulaVolume.js) projects the two formations, preserves the existing volume for gas and parallax, moves invariant transforms outside the march, and skips lighting calculations on purely absorbing dust.
- [bake-nebula-plates.mjs](../../../scripts/bake-nebula-plates.mjs) generates the procedural textures. Run `node scripts/bake-nebula-plates.mjs` with `cwebp` on the path to regenerate them. The two WebP assets total about 308 KiB, and the production build uses the existing generated files.
- The covered-stage ray-march target uses 74% of the standard width and height, or about 55% of its pixels. The photographic middle stage retains the standard resolution. Stable views reuse the volume until camera motion or drift crosses a threshold. The procedural formation textures are sampled in the full-screen composite.

The paired Chromium test alternated the frozen and refined builds on the same Apple M1 Metal renderer, with two samples per viewport and build. Desktop moving coverage rose from **40.1 to 49.2 canvas draws per second** on average. The individual results varied. Settled desktop cadence averaged 53.8 versus 49.7 draws per second, while the settled volume itself fell from six offscreen draws per sample to zero or one. The emulated mobile viewport averaged about 29 draws per second in motion and 30 while settled in both builds. [Performance samples](final-performance.log)

## Validation

- Production build, production ESLint, and all 29 unit tests passed. [Build](build.log) · [Lint](lint.log) · [Unit tests](unit-tests.log)
- Chromium recaptured all stages in both viewport sizes, including reverse scroll, light theme, reduced motion, and the Aetheris stage. Both viewport runs reported zero browser errors and zero horizontal overflow. [Capture log](pass-4.log)
- Portfolio navigation checks exercised Aetheris, EQUINOX, and Event Horizon, WebGL context loss and restoration, the forced no-WebGL fallback, and an axe scan on each viewport. Firefox and WebKit verified the worker and both new textures. [Browser validation](browser-validation.log)
- All 15 startup scenarios passed, including light and dark cold startup, refresh, cached startup, network and CPU throttling, and five fallback states. [Startup results](startup-results.json)
- The Adrian lab rendered its approach, blue cavity, late folds, exit, and reverse scroll in both viewports. [Desktop lab](lab/desktop-0.88.jpg) · [Mobile lab](lab/mobile-0.88.jpg) · [Lab capture log](lab-validation.log)
- The preceding [portfolio integration checkpoint](../README.md) records the legacy selector, strict pixel-baseline, and repository-wide ESLint limitations. This cycle leaves the camera timeline, layout, entry markup, and test selectors as they were at that checkpoint.
