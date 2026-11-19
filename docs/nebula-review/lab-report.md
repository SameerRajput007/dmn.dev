# Astronomical Nebula review

The implementation lives in the existing Adrian visual lab on `feature/cinematic-background-enhancement`. The lab is under the repository’s ignored `experiments/` directory and runs through Vite’s development server. The commercial portfolio and Mission Control are separate production build entries.

## Review locally

Run `npm run dev -- --host 127.0.0.1 --port 4173` from `dmn.dev` and open [the Astronomical Nebula lab](http://127.0.0.1:4173/experiments/nebula-astronomical/). Scroll past Adrian at approximately 64%, then inspect the cavity at 77%, the warm rear rims at 88%, and the exit at 100%. Scroll back up to see the foreground shift against the distant pillars. The theme and pause controls are in the header.

Open [the comparison gallery](comparison.html) as a local file. Choose a viewport and iteration to compare the same three scroll positions. The gallery reads the originals from the workspace reference directory.

| Evidence | Desktop | Mobile |
| --- | --- | --- |
| Baseline with references | [Desktop](comparison-baseline-desktop.jpg) | [Mobile](comparison-baseline-mobile.jpg) |
| Final with references | [Desktop](comparison-final-desktop.jpg) | [Mobile](comparison-final-mobile.jpg) |
| Adrian approach at 49% | [Desktop](final/desktop-0.49.jpg) | [Mobile](final/mobile-0.49.jpg) |
| Reverse scroll and light mode at 73% | [Desktop](final/desktop-light.jpg) | [Mobile](final/mobile-light.jpg) |
| Exit | [Desktop](final/desktop-1.jpg) | [Mobile](final/mobile-1.jpg) |

The browser recordings show forward travel to the exit and a short reverse pass. [Baseline recording](baseline-journey.webm) · [Final recording](final-journey.webm)

## References and visual decisions

The three files discovered on disk were [target-01.webp](../../../.vercel/references/nabula/target-01.webp), [target-02.jpeg](../../../.vercel/references/nabula/target-02.jpeg), and [target-03.webp](../../../.vercel/references/nabula/target-03.webp). All three were inspected before editing, and their SHA-256 digests matched before and after the implementation. The lab uses its existing credited ESO Eagle Nebula photography for the distant layer.

1. Replaced the repeated post-Adrian photo planes with a ray-marched field. The first desktop and mobile captures showed depth through camera travel, soft cloud interiors, and a visible sampling pattern.
2. Added a distant photographic projection and strengthened dust absorption and rim lighting. The blue cavity, pillars, and warm rims became legible. High shader work and diagonal sampling artifacts remained visible.
3. Baked the domain-warped density into a two-channel 3D texture on a worker. Midpoint sampling removed the diagonal pattern. The remaining variation came from the density and the photograph.
4. Reduced stellar point highlights and entrance-plane overdraw, added a static WebGL fallback, and switched the runtime to a 3,072 px derivative of the existing ESO image. The runtime photo payload fell from 23 MB to 2.6 MB. The source photograph remains in the lab.
5. Carved additional near-side dust silhouettes into the density field and let the lit green cavity show through more strongly during the early reveal. Captured the final views in both themes and compared the desktop and mobile output with all three targets.

The final captures show a green-gold reveal with obscuring dust, a blue cavity with embedded stars, and warm, backlit dust around the departure. The first stage is darker than Target 01 on desktop. The final late-stage photograph has fewer opaque, sharply folded cloud walls than Target 03, and its brightest knots and pillars are in different positions. The tighter portrait framing concentrates the bright center of the image. The screenshots show the remaining differences in silhouette and brightness distribution directly.

### Luminance

Values are the 10th, 50th, and 90th percentiles of display-space luminance on a resized central crop, from 0 to 255. Portrait framing and target aspect ratios affect the distributions. [Full measurements](validation/luminance.log)

| Reference and corresponding scroll position | Reference | Baseline desktop | Final desktop | Final mobile |
| --- | --- | --- | --- | --- |
| Target 01 · 64% | 42 / 125 / 190 | 47 / 113 / 143 | 52 / 95 / 159 | 85 / 138 / 179 |
| Target 02 · 77% | 20 / 89 / 141 | 50 / 86 / 114 | 33 / 104 / 172 | 70 / 147 / 191 |
| Target 03 · 88% | 63 / 109 / 170 | 36 / 46 / 61 | 22 / 85 / 174 | 29 / 144 / 200 |

## Implementation files

| File under `experiments/nebula-astronomical/` | Change |
| --- | --- |
| `nebulaVolume.js` | Added a world-space ray march with separate gas emission and dust absorption, density-dependent illumination, and a depth-tested composite over the existing scene. The pass uses a bounded adaptive render target, caches a stable view, and rebuilds after context recovery. |
| `nebulaDensity.js` | Added a deterministic multiscale density field with separate gas and dust channels, carved cavities, an ionization front, and tilted dust banks. |
| `nebulaDensity.worker.js` | Added background density generation and transferred the result to the render thread. The volume texture occupies about 4.75 MiB before driver overhead. |
| `main.js` | Wired the existing camera and theme to the volume, reduced foreground dust opacity, integrated fallback and recovery, and corrected the frame-time readout to include slow frames. |
| `nebulaParticleWorld.js` | Reduced entrance plane count and faded the entrance photography into the post-Adrian volume. |
| `index.html` | Added text shadows for contrast and a static image presentation when WebGL is disabled. |
| `assets/eagle-preview.jpg` | Added the optimized derivative of the existing credited ESO source. |

Updated [DESIGN.md](../../DESIGN.md) and saved the local captures, comparison gallery, recordings, and validation logs under this review directory.

## Validation

Desktop and mobile screenshots were captured in headless Chromium at 1,440 × 900 / DPR 1 and 390 × 844 / DPR 2. Additional lab checks covered resize, reverse scroll, restart, light and dark themes, reduced motion, a forced no-WebGL fallback, and simulated WebGL context loss and restoration.

| Check | Result |
| --- | --- |
| Local lab browsers | Chromium, Firefox, and WebKit rendered without page or console errors during the tested flows. [Log](validation/lab-cross-browser.log) |
| Hardware performance | On Apple M1 Metal in Chromium, the 36-frame sample at 78% scroll averaged 58.4 FPS at 1,280 × 800 and 60.0 FPS at 390 × 844 with reduced motion. Both had a median frame interval of about 16.7 ms. The phone viewport ran on the Mac. [Log](validation/lab-cross-browser.log) |
| Software performance | The prior iteration averaged 7.9 FPS in the 1,280 × 800 SwiftShader sample and 60 FPS in the static reduced-motion mobile sample. The software path remains substantially slower on desktop. [Log](validation/lab-checks.log) |
| Build, production lint and unit tests | Build and production ESLint passed. All 29 unit tests passed. [Build](validation/build.log) · [Production lint](validation/lint-production.log) · [Unit tests](validation/unit-tests.log) |
| Lab ESLint and repository-wide ESLint | Targeted lab ESLint passed. Full ESLint reported two unused variables in the separate `nebula-deep-field` experiment. The project has no TypeScript validation script. [Full lint](validation/lint.log) |
| Existing portfolio startup and desktop regression | Startup reported exposed content in the light CPU-throttled case. The desktop pixel regression could not read its expected baseline JSON. [Startup](validation/startup-review.log) · [Regression](validation/desktop-mobile-regression.log) |
| Existing portfolio mobile reviews | The arrival check expected 12 items and found zero. The component check timed out waiting for the OTIS toggle. [Mobile](validation/mobile-review.log) · [Components](validation/mobile-components-review.log) |
| Existing portfolio accessibility and cross-browser reviews | Axe reported zero violation types in the checked opening and portfolio states. Later checks timed out waiting for planet controls. The portfolio cross-browser suite timed out on the same Aetheris selector in all three engines. [Accessibility](validation/accessibility-review.log) · [Mobile accessibility](validation/mobile-accessibility-review.log) · [Cross-browser](validation/cross-browser-review.log) |
