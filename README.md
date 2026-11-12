# dmn.dev

A cinematic, scroll-led portfolio for Sameer Singh Rajput. The six-chapter journey travels through a Three.js starfield loop, planet, wireframe ship, project constellation, portrait sequence, and avatar. The page content, navigation, printable resume, and contact flow remain accessible.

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
- Use the persistent theme control to switch between dark and light palettes.
- Try the Task Manager project demo; its tasks stay in this browser.
- The site respects the device's reduced-motion preference.
- If WebGL is unavailable, the portfolio content remains in the page with a static portrait fallback.
- The contact form opens a prefilled email draft; the site does not send or store submissions.
- The Resume chapter opens a printable profile page that can be saved as PDF.

## Project documents

Read [PRD.md](./PRD.md), [ARCHITECTURE.md](./ARCHITECTURE.md), [RULES.md](./RULES.md), [DESIGN.md](./DESIGN.md), [TASKS.md](./TASKS.md), and [MEMORY.md](./MEMORY.md) for requirements, technical direction, constraints, design principles, roadmap, and project context.

## Content still to confirm

The site now uses the existing approved portrait set and avatar model, links to the existing public project repository, includes a printable resume profile, and opens a prefilled email draft for contact. The registered domain and hosting target still need to be selected.