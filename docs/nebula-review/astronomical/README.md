# Astronomical reconstruction

The current build is available at [the portfolio root](http://127.0.0.1:4183/). After the Galactic Eye entrance, scroll slowly through the first 15% of the journey. The previous single-volume build is available for local comparison at [port 4187](http://127.0.0.1:4187/).

[Interactive reference comparison](comparison.html) · [Desktop comparison image](pass-4-desktop-comparison.jpg) · [Mobile comparison image](pass-4-mobile-comparison.jpg)

[Desktop fly-through](continuous-desktop.webm) · [Mobile fly-through](continuous-mobile.webm)

Earlier recordings capture [folded walls](pass-1-fly-through.webm), [curved cavities](pass-2-fly-through.webm), and [astronomical dust detail](pass-3-fly-through.webm).

| Portfolio frame | Desktop | Mobile |
| --- | --- | --- |
| Arrival in the nebula | [Screenshot](pass-4/desktop-green.jpg) | [Screenshot](pass-4/mobile-green.jpg) |
| Interior cavity | [Screenshot](pass-4/desktop-cavity.jpg) | [Screenshot](pass-4/mobile-cavity.jpg) |
| Backlit dust during departure | [Screenshot](pass-4/desktop-rim.jpg) | [Screenshot](pass-4/mobile-rim.jpg) |
| Return to the portfolio starfield | [Screenshot](pass-4/desktop-exit.jpg) | [Screenshot](pass-4/mobile-exit.jpg) |
| Light theme | [Screenshot](pass-4/desktop-light.jpg) | [Screenshot](pass-4/mobile-light.jpg) |
| Reduced motion | [Screenshot](pass-4/desktop-reduced.jpg) | [Screenshot](pass-4/mobile-reduced.jpg) |

## Architecture and refinement history

The previous volume built most of its silhouette from overlapping rounded lobes. Interpolating those broad lobes through the view rays produced smooth banks with similar color and contrast. The reconstruction uses curved ionization walls, folded sheets, distinct absorptive dust, and a curved cavity that changes width and cross-section along the camera path. Foreground, middle, and distant structures remain in the same world-space field.

1. Rebuilt the density into four separate channels for gas, dust, filaments, and localized excitation. Directional light sampled from three in-world sources is attenuated by two dust samples. The first browser comparison showed a much stronger golden core and a dark opening. A straight dark stripe still looked artificial.
2. Replaced the stripe with a branching, depth-varying canyon, narrowed the broad golden hotspot, and gave the distant sky an antialiased distribution of stars behind the dust. The second comparison showed multiple dark pockets with a broken, illuminated boundary.
3. Added a 64 KiB grayscale residual generated from the existing ESO Eagle Nebula photograph. It is smoothed, band-pass filtered, and sampled along two warped, oblique directions when the worker bakes the volume. It perturbs local erosion and extinction. The render has no photographic plane. The comparison showed a modest increase in small breaks along the lit boundaries. A worker build error initially left the previous build on the preview port. The invalid captures were replaced after fixing the worker and checking the production asset.
4. Added compact embedded sources with a world-space intersection test. The ray march adds their light at the source depth, so nearer dust can mask them when the camera advances. This avoids skipping the core between integration intervals. The effect is subtler than the larger change to the cavity and dust morphology.

The density now occupies 15 MiB before WebGL driver overhead, compared with 4.75 MiB in the frozen renderer. The bake stays in a worker on the supported path. If the detail file fails to load, the same procedural shape and filament channels remain available. The camera continues through one green field. The same effect is shared with the Adrian lab.

The three originals were reviewed before editing and compared with the desktop and mobile results. Their SHA-256 digests remained unchanged. Target 01 guided the emerald-to-gold color and darkness distribution. Target 02 guided hollow structure and dust occlusion. Target 03 guided the folded, backlit boundaries. Target 01 still has finer filaments, a richer spread of small stars, and more luminous golden material across the frame. The closest foreground folds remain softer on mobile. [Image measurements](image-metrics.log)

The original ESO material is used as a grayscale optical residual adapted with AI-assisted code. The portfolio links to the image in the nebula passage. Regenerate the residual with `node scripts/bake-astronomical-detail.mjs /path/to/ESO-source.jpg` and FFmpeg on the path. [ESO source image](https://www.eso.org/public/images/eso0926a/) · [ESO usage terms](https://www.eso.org/public/outreach/copyright/)

## Performance and validation

The paired Apple M1 Metal test alternated the frozen and reconstructed built portfolios, with two samples for each renderer and viewport. Desktop averaged about **57.7 canvas draws per second in motion and 60.0 while settled**, compared with **57.2 and 60.0** in the frozen version. The emulated mobile viewport averaged **28.9 in motion and 29.8 while settled**, compared with **30.0 and 29.8**. The sampled motion spans the dense part of the passage. [Raw timings](pass-4-performance.log)

The production build, production ESLint, targeted renderer ESLint, and all 29 unit tests passed. The final browser captures reported zero errors and zero horizontal overflow on desktop and mobile. [Build](build.log) · [Production lint](lint.log) · [Targeted lint](targeted-lint.log) · [Unit tests](unit-tests.log) · [Capture log](pass-4.log)

Chromium, Firefox, and WebKit rendered the shader and loaded the detail residual. Chromium verified navigation, WebGL fallback and recovery, and zero axe A/AA violations in the sampled desktop and mobile states. The layout comparison matched all 48 cases outside the passage. All 15 startup cases passed on retry after the first, concurrent capture run timed out focusing the entrance button. The shared Adrian lab rendered in both viewports. [Browser validation](browser-validation.log) · [Startup results](startup-results.json) · [First startup run](startup.log) · [Layout comparison](layout.log) · [Adrian lab capture](lab.log) The [earlier integration checkpoint](../README.md) documents pre-existing legacy selector and repository-wide lint limitations.
