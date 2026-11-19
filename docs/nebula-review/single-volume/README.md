# Single green volumetric nebula

The current portfolio at `/` uses one spatial nebula after the Galactic Eye entrance. Its color stays within emerald, green, and localized yellow-gold illumination. Target 01 guided color and atmosphere. Target 02 guided cavities and depth. Target 03 guided folded dust, filament direction, and rim lighting.

Run `npm run build` and `npm run preview -- --host 127.0.0.1 --port 4183` from `dmn.dev`. Open the preview root, enter the portfolio, and scroll slowly through the first 15% of the journey.

[Desktop recording](continuous-desktop.webm) · [Mobile recording](continuous-mobile.webm) · [Interactive reference comparison](comparison.html)

[Desktop progression frames](desktop-progression.jpg) · [Mobile progression frames](mobile-progression.jpg)

| Browser evidence | Desktop | Mobile |
| --- | --- | --- |
| Previous color-stage render | [Comparison](baseline-desktop-comparison.jpg) | [Comparison](baseline-mobile-comparison.jpg) |
| Current single volume | [Comparison](pass-3-desktop-comparison.jpg) | [Comparison](pass-3-mobile-comparison.jpg) |
| Interior | [Screenshot](pass-3/desktop-cavity.jpg) | [Screenshot](pass-3/mobile-cavity.jpg) |
| Exit | [Screenshot](pass-3/desktop-exit.jpg) | [Screenshot](pass-3/mobile-exit.jpg) |
| Light theme | [Screenshot](pass-3/desktop-light.jpg) | [Screenshot](pass-3/mobile-light.jpg) |
| Reduced motion | [Screenshot](pass-3/desktop-reduced.jpg) | [Screenshot](pass-3/mobile-reduced.jpg) |

## What changed

The previous renderer mixed a distant photographic layer, a projected emission texture, and a projected opaque-fold texture. Each layer carried its own palette and composition. Its dominant features moved as planes even though there was a ray-marched layer in front.

The active portfolio now builds one 3D gas and dust field in a worker. Its only texture inputs are procedural 3D density and procedural 3D noise. The display composite reads the integrated volume once. The projected imagery, color-stage transitions, and red arrival particle field have been removed from this render path.

The virtual viewpoint travels within the same field from before its front boundary to beyond its rear boundary. Offset lobes, foreground banks, cavities, and the rear ridge occupy fixed positions in that field. As the camera advances, density on the near part of a ray absorbs light from farther gas. The view changes as rays pass from the front bank through the cavity and around the rear ridge. The established portfolio camera, scroll navigation, and destinations remain in place. The Adrian lab keeps its original opening cloud layers and Adrian choreography, then hands off to the same 3D green renderer.

- [nebulaDensity.js](../../../src/scene/nebula/nebulaDensity.js) builds the overlapping domain-warped lobes, dust folds, cavities, and high-frequency density variation.
- [nebulaVolume.js](../../../src/scene/nebula/nebulaVolume.js) integrates extinction, directional lighting, and two locally emissive knots. It uses two shadow samples per lit interval. Ray samples stay anchored in world space, and a small depth-dependent drift supplies ambient motion.
- [journeyNebula.js](../../../src/scene/nebula/journeyNebula.js) maps the existing early scroll to the volume viewpoint. [WorldScene.jsx](../../../src/WorldScene.jsx) and [styles.css](../../../src/styles.css) preserve reading contrast without the removed photo credit.

## Visual acceptance

The first pass established occlusion and continuous travel. The second added folded density bands and stronger separation between emerald gas and shadow. The third attached emissive knots to the cloud walls, added a second scale of optical detail, and shortened the lab’s opening-layer handoff. I inspected browser captures against all three originals on desktop and mobile.

The three sampled views remain green-dominant in both viewports. This was measured over chromatic, non-dark pixels in a central crop. Shadowed parts remain softer than the astronomical references. Target 01 still has much finer stellar grain and narrower luminous filaments than the current field. The viewed structure changes with camera position, so the images do not track a fixed two-dimensional silhouette. The three original files match their prior SHA-256 digests. [Image measurements](image-metrics.log)

## Validation

- Desktop Metal Chromium averaged **55.4 canvas draws per second during travel**, compared with **40.6** in the frozen multi-stage build. The refined samples were 53.1 and 57.8. Settled desktop averaged **59.8**. The emulated mobile viewport averaged **29.2 in motion and 30.0 while settled**. These are two repeated samples per build and viewport on one Apple M1 Mac. [Measured samples](performance.log)
- Checked the actual browser fly-through from the entrance rings through the nebula and back to the portfolio starfield, including reverse scroll. Both viewport capture runs reported zero browser errors and zero horizontal overflow. [Capture log](pass-3.log) · [Recording log](continuous-recording.log)
- Production build, production ESLint, targeted ESLint, and all 29 unit tests passed. [Build](build.log) · [Production lint](lint.log) · [Targeted lint](targeted-lint.log) · [Unit tests](unit-tests.log)
- Chromium verified desktop and mobile navigation, WebGL recovery and fallback, both themes, and reduced motion. Axe reported zero A/AA violations in the sampled states. Chromium, Firefox, and WebKit rendered the volume with the density worker as its only nebula asset request. All 15 startup scenarios passed. The Adrian lab rendered the shared field on both viewports. [Browser validation](browser-validation.log) · [Startup results](startup-results.json) · [Adrian capture log](lab-validation.log) The broader repository lint and legacy test-selector limitations are recorded in the [earlier integration report](../README.md).
