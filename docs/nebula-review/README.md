# dmn.dev nebula implementation and validation

The [astronomical reconstruction](astronomical/README.md) has the current preview, recordings, and performance results. The [single-volume review](single-volume/README.md) captures the preceding uninterrupted green rendering.

The nebula is integrated into the portfolio’s existing arrival journey at `/`. After the Galactic Eye entrance, scroll through the first 15% of the page to see the gas and dust passage. The volume uses a separate viewpoint within the effect so the portfolio camera, chapters, and existing destination positions retain their timing. The Adrian visual lab uses the same renderer through its original fly-through.

## Review locally

From the `dmn.dev` project directory, run `npm run build`, then `npm run preview -- --host 127.0.0.1 --port 4183`. Open [the local portfolio](http://127.0.0.1:4183/). Scroll through the arrival in dark mode, backtrack through the passage, and try the light theme. The dark theme gives the closest direct reference comparison.

Open the [portfolio comparison gallery](portfolio-comparison.html) from disk and select Desktop or Mobile. The [visual lab gallery](comparison.html) and [visual lab checkpoint report](lab-report.md) show the Adrian fly-through and the initial five refinements.

| Portfolio evidence | Desktop | Mobile |
| --- | --- | --- |
| Frozen baseline against the three originals | [Comparison](comparison-portfolio-baseline-desktop.jpg) | [Comparison](comparison-portfolio-baseline-mobile.jpg) |
| Final against the three originals | [Comparison](comparison-portfolio-final-desktop.jpg) | [Comparison](comparison-portfolio-final-mobile.jpg) |
| Galactic Eye handoff | [Screenshot](portfolio-final/desktop-opening.jpg) | [Screenshot](portfolio-final/mobile-opening.jpg) |
| Reverse scroll in light mode | [Screenshot](portfolio-final/desktop-light.jpg) | [Screenshot](portfolio-final/mobile-light.jpg) |
| Reduced motion | [Screenshot](portfolio-final/desktop-reduced.jpg) | [Screenshot](portfolio-final/mobile-reduced.jpg) |
| Aetheris after the passage | [Screenshot](portfolio-final/desktop-aetheris.jpg) | [Screenshot](portfolio-final/mobile-aetheris.jpg) |

[Baseline portfolio recording](portfolio-baseline-journey.webm) · [Final portfolio recording](portfolio-final-journey.webm)

## Reference fidelity

I inspected all three source images before editing and compared each significant refinement from actual Chromium captures. The on-disk files are [target-01.webp](../../../.vercel/references/nabula/target-01.webp), [target-02.jpeg](../../../.vercel/references/nabula/target-02.jpeg), and [target-03.webp](../../../.vercel/references/nabula/target-03.webp). Their before-and-after SHA-256 digests matched.

Five iterations developed the visual lab renderer, followed by five retained portfolio refinements and two rear-dust trials. The lab work introduced the volumetric field, restored high-frequency photographic structure, removed sampling artifacts, reduced stellar overdraw, and carved foreground dust silhouettes. The portfolio passes integrated the field, aligned the color stages to its scroll timing, reshaped the warm plume and rear rim, reopened the desktop and mobile framing, and reduced foreground point overdraw during the densest portion. The two additional rear-dust trials added a broad bank and then narrowed it into an absorbing ridge. Both softened the adjacent blue cavity or produced a diffuse streak above the late rim. The sharper checkpoint was retained. The gallery includes both trials.

- **Target 01** informed the green emission, warmer central plume, and dark pockets. The final desktop edges are darker and the brightest knots occupy different positions.
- **Target 02** informed the pale blue cavity and dark foreground pillars. The mid-journey frame is closest to this target. The footprint and pillar positions follow the project’s Eagle Nebula source.
- **Target 03** informed the slanted foreground dust, warm rim, and cooler rear illumination. The deepest folds and opaque sculpted walls remain softer, and the photograph places several bright features differently.

The rendered result retains the UI’s edge shading. Its luminance distribution therefore also reflects the framing, interface, and portrait crop. Luminance is sampled from the displayed images. [Portfolio measurements](validation/portfolio-luminance.log) · [Lab measurements](validation/shared-lab-luminance.log)

The rear field uses ESO’s Eagle Nebula observation. The project’s resized photograph is color graded and projected using AI-assisted code. A visible attribution links to ESO during the passage. [ESO source image](https://www.eso.org/public/images/eso0926a/) · [ESO usage terms](https://www.eso.org/public/outreach/copyright/)

## Implementation

| Files | Change |
| --- | --- |
| `src/scene/nebula/nebulaVolume.js` | Added world-space ray marching, separate gas emission and dust absorption, density-dependent rim lighting, and a depth-tested composite. The offscreen target is bounded by viewport aspect and quality. Stable frames reuse the volume image. |
| `src/scene/nebula/nebulaDensity.js`, `nebulaDensity.worker.js` | Added deterministic domain-warped gas and dust channels. A worker transfers a 4.75 MiB density field. Synchronous generation supplies the field if worker startup fails. |
| `src/scene/nebula/journeyNebula.js`, `journeyWindow.js` | Added the arrival-only viewpoint and fade envelope. The 2,048 px rear photograph loads when the visitor enters the early journey. Mobile uses a wider view of the effect. |
| `src/scene/createJourneyScene.js`, `astrophageEnvironment.js` | Integrated the volume into the standard portfolio draw path and reduced foreground particulate opacity and point count during the volume. |
| `src/WorldScene.jsx`, `src/styles.css` | Added viewport-specific credit, localized text shading, and redraw after WebGL context recovery. |
| `index.html` | Kept the pre-root background black while the browser parses the entrance cover. |
| `public/images/cinematic/eagle-nebula.jpg` | Added the optimized 1.0 MB derivative of the existing ESO photograph. |
| `experiments/nebula-astronomical/` | Preserved the lab’s entrance and Adrian camera. The lab’s `main.js` now uses the same volume renderer as the portfolio. See the [checkpoint report](lab-report.md) for lab-only changes. |
| `DESIGN.md`, `docs/nebula-review/` | Documented the integration, captured browser evidence, and retained the validation logs and comparisons. |

## Validation and failure attribution

- The production build, production ESLint, and all 29 unit tests passed. Full ESLint still reports two unused variables in the separate `nebula-deep-field` experiment. The project has no TypeScript validation script. [Build](validation/portfolio-build.log) · [Production lint](validation/lint-production.log) · [Unit tests](validation/unit-tests.log) · [Full lint](validation/lint.log)
- **Startup.** The frozen build failed in light mode under 6× CPU throttling. Its failing sample showed a light background before `#root` or the entrance cover existed. The early CSS correction passed all ten cold, refresh, cached, slow-network, and CPU-throttled theme combinations and all five fallback cases. [Original failure](validation/startup-review.log) · [Passing results](validation/portfolio-startup-results.json)
- **Selectors and mobile.** The frozen and integrated builds both lack the former `.mobile-journey` and `.mobile-otis-toggle` elements. The mobile layout had already returned to the shared cinematic timeline in commit `5d92d90`. The frozen build also misses Aetheris at the older test’s hard-coded `16.0888889 / 37.2` scroll fraction. Chromium verified the actual Aetheris and EQUINOX controls, the Event Horizon probe interaction and return, reduced motion, and horizontal overflow on both viewports. The legacy scripts were left intact. [Current journey checks](validation/portfolio-current-journey.log) · [Legacy mobile suite](validation/mobile-review.log) · [Legacy browser suite](validation/browser-review.log)
- **WebGL and accessibility.** The integrated Chromium checks exercised a forced WebGL failure, simulated context loss and restoration, theme switching, and reverse scroll. Axe found zero WCAG A/AA violations in the sampled integration states on both viewports. [Journey checks](validation/portfolio-current-journey.log)
- **Cross-browser.** Chromium, Firefox, and WebKit rendered the portfolio volume. Firefox and WebKit confirmed delivery of the complete density field. The existing local report-only CSP diagnostic in WebKit is present on the frozen build and the candidate. [Cross-browser evidence](validation/portfolio-engines.log)
- **Desktop baseline.** The original comparison failed before it could compare pixels because the expected baseline existed in neither the source tree nor the local generated baseline directory. The 30 captures were reconstructed from the frozen build. The rerun passed the layout assertion and failed pixel equality at 14% scroll, where the new nebula is visible by design. A separate settled-layout check matched the frozen build at six positions outside the effect, across four widths and both themes. [Layout parity](validation/portfolio-layout-parity.log) · [Original missing-artifact failure](validation/desktop-mobile-regression.log) · [Reconstruction log](validation/desktop-baseline-recovery.log) · [Strict comparison](validation/portfolio-desktop-regression.log)
- **Performance.** At the blue cavity, Chromium on Apple M1 Metal recorded 47.3 canvas draws per second at 1,280 × 800 and 30.0 at 390 × 844. The mobile viewport uses the site’s 30 FPS render pacing and ran on the Mac. The lab checkpoint also records slower SwiftShader behavior. [Portfolio measurements](validation/portfolio-performance.log) · [Software sample](validation/lab-checks.log)
