# dmn.dev

A cinematic, scroll-led portfolio for Sameer Singh Rajput. Its pale orbital canvas and six chapters guide a fixed Three.js view through an orbital corridor, point-cloud planet, scanned ship, orbital settlement, project constellation, and a portrait that assembles into the closing composition. Camera poses and scene fades follow the active chapter and reverse cleanly with scrolling. Portfolio content, navigation, printable resume, and contact flow remain accessible in the DOM.

## Run locally

Install a current Node.js LTS release, then run these commands in the repository folder:

```bash
npm install
npm run dev
```

Vite prints a local URL, usually `http://localhost:5173/`. Open it in your browser.

To lint the current JavaScript/JSX files, run:

```bash
npm run lint
```

To make a production bundle:

```bash
npm run build
npm run preview
```

## Experience controls

- Scroll naturally through the chapters, or use the fixed chapter navigation.
- Each chapter has a camera approach and short hold; planet, ship, settlement, and portrait forms use original point-cloud effects.
- Use **Skip motion** to hold the 3D scene still while reading.
- The light orbital palette is the default; use the persistent theme control to switch to dark.
- Try the Task Manager project demo; its tasks stay in this browser.
- The site respects the device's reduced-motion preference.
- If WebGL is unavailable, the portfolio content remains in the page with a static portrait fallback.
- The contact form opens a prefilled email draft; the site does not send or store submissions.
- The Resume chapter opens a printable profile page that can be saved as PDF.

## Project documents

Read [PRD.md](./PRD.md), [ARCHITECTURE.md](./ARCHITECTURE.md), [RULES.md](./RULES.md), [DESIGN.md](./DESIGN.md), [TASKS.md](./TASKS.md), and [MEMORY.md](./MEMORY.md) for requirements, technical direction, constraints, design principles, roadmap, and project context.

## Content still to confirm

The site now uses the existing approved portrait set and avatar model, links to the existing public project repository, includes a printable resume profile, and opens a prefilled email draft for contact. The registered domain and hosting target still need to be selected.

### Spacecraft checks

- `npm test` checks finite/reproducible hull data, scroll continuity, reverse-scroll
  equivalence and reduced-motion poses.
- `npm run test:browser` checks the running Vite site and saves review screenshots
  in `work/browser-review/` (ignored by Git). Install a Playwright Chromium browser
  with `npx playwright install chromium`, or set `CHROME_PATH` to an installed
  Chromium executable. Optionally set `REVIEW_URL` and `REVIEW_OUTPUT`.
- `npm run lint` and `npm run build` remain the release checks. The Three.js chunk
  still exceeds Vite's 500 kB warning threshold.

### Rebuilding the approved spacecraft particles

The running website uses baked samples from the two approved GLBs, not solid
models. To rebuild them, obtain `model-deliverables/` from the
`codex/spacecraft-models` branch and run:

```sh
node scripts/bake-spacecraft.mjs /path/to/model-deliverables
```

Commit the generated `public/models/spacecraft/*.bin` and `manifest.json` together.
Each cloud is 720 kB; the manifest records source and output hashes. This command
is for model changes only and is not required to start or build the website.
