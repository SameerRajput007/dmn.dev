# dmn.dev

A cinematic, scroll-led portfolio for Sameer Singh Rajput. The experience moves through six chapters—arrival, origin, signal, discoveries, record, and next—with an original Three.js world behind accessible page content.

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
- Use **Skip motion** to hold the 3D scene still while reading.
- The site respects the device's reduced-motion preference.
- If WebGL is unavailable, the portfolio content remains in the page over a CSS background.

## Project documents

Read [PRD.md](./PRD.md), [ARCHITECTURE.md](./ARCHITECTURE.md), [RULES.md](./RULES.md), [DESIGN.md](./DESIGN.md), [TASKS.md](./TASKS.md), and [MEMORY.md](./MEMORY.md) for requirements, technical direction, constraints, design principles, roadmap, and project context.

## Content still to confirm

The site now uses the existing approved portrait set and avatar model, links to the existing public project repository, includes a printable resume profile, and opens a prefilled email draft for contact. The registered domain and hosting target still need to be selected.