# The Uncharted entrance

[Final qualification Preview and owner checklist](phase-4.2.md) · [Stabilization Preview and recordings](phase-4.1.md) · [Phase 4 hosted review](phase-4.md) · [Phase 3 local review](phase-3.md)

A small diamond beside the dmn.dev wordmark is the discovery point. It has a 44 px hit area and the accessible name “Follow the unidentified signal.” The title appears after activation. The passage fills the screen and uses the existing dark-rendering preset for its opening gates, green volume, and final starfield. The portfolio retains its selected theme.

The viewport follows normal wheel and touch scrolling. The progress control supports keyboard travel in either direction. Return is available throughout, including during density preparation. Escape and browser Back return to the portfolio, and browser Forward can reopen the passage. The portfolio keeps its scroll position while the passage is open. Its signal regains focus without scrolling on return.

## Loading and rendering

The passage UI and CSS total about 2.36 kB gzip, with a separate 0.26 kB gzip renderer entry. The 8.05 kB gzip shared opening module contains the existing camera, rings, and volume. A direct passage visit loads these modules and the shared Three.js runtime without loading the full portfolio renderer or its model assets. The normal portfolio keeps its established opening and renderer. No passage bundle requests were observed before discovery.

The threshold fades into the opening once the density is ready. The entry starts at the original gates and uses the same camera calibration and density field all the way through the volume. Scrubbing scroll positions are sampled once per animation frame. Context restoration keeps the passage position. No portfolio canvas draws were observed during the measured passage exploration. The volume’s density, illumination, sampling logic, and adaptive quality profiles carry over from the [performance pass](../nebula-performance/README.md).

## Browser evidence

Each strip shows the portfolio signal, threshold after discovery, interior, and final starfield.

- [Desktop at 1440 × 900, dark portfolio](desktop.jpg)
- [Mobile at 390 × 844, light portfolio](mobile.jpg)

Run the passage checks against the local production preview:

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 4183
node tests/uncharted-review.mjs
```

Set `REVIEW_OUTPUT` to save browser captures. `REVIEW_URL` overrides the preview address and `REVIEW_BROWSERS` can restrict the engine list.

The desktop and mobile Chromium checks exercise disclosure, asset requests, exact scroll and focus restoration, both themes, wheel, touch, keyboard scrubbing, Back and Forward, and WebGL and module fallback. Axe found no violations in the sampled 390 px and 1440 px passage views. Firefox and WebKit review the mobile-size reduced-motion path. Shipping Safari and physical iOS and Android devices were outside this local review.

Production build, production lint, all 32 unit tests, and all 15 startup review cases passed. The Chromium passage check passed at 320, 360, 375, 390, 414, 430, 767, 768, and 1440 px. In-passage WebGL loss and recovery preserved the selected position. Matching desktop and mobile crops of the normal portfolio nebula were pixel-identical to the frozen pre-performance portfolio build at the tested camera position. The local Adrian visual lab loaded and scrolled successfully.
