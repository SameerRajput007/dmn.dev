# dmn.dev — Architecture

## Architectural direction

Build **dmn.dev** as a new, independently deployable React portfolio. The existing dmn.devfolio repository is a reference for reusable components and verified assets, not a dependency or deployment target.

The initial implementation should favor a small client application with semantic content rendered in the DOM and an isolated visual scene. The site must retain its essential content and navigation when the scene cannot run.

## Proposed stack

Confirm versions against the project environment when implementation begins.

- React with JSX for UI and scene integration. The current application uses JavaScript; keep the implementation consistent with that choice unless a TypeScript migration is separately planned.
- Vite for local development and production bundling.
- Three.js for custom 3D rendering, with React Three Fiber only if it simplifies integration and remains maintainable.
- GSAP ScrollTrigger or an equivalent tested scroll-progress controller for chapter choreography.
- CSS modules or a small, consistent global/component CSS system.
- A lightweight icon set only where icons improve clarity.
- Vitest and Testing Library for unit/component coverage; Playwright for key browser journeys and responsive/accessibility smoke checks.
- Hosting provider to be chosen before deployment configuration is added.

Keep the rendering and scroll libraries behind small adapters so the scene can be simplified or replaced without rewriting content sections.

## High-level structure

```text
dmn.dev/
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   ├── images/                 # approved imagery, when supplied
│   ├── models/                 # optimized 3D assets, when supplied
│   └── resume/                 # approved resume, when supplied
├── src/
│   ├── components/
│   │   ├── ChapterNav.jsx
│   │   └── SectionLabel.jsx
│   ├── content/
│   │   └── portfolio.js
│   ├── App.jsx
│   ├── WorldScene.jsx
│   ├── main.jsx
│   └── styles.css
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── vite.config.js
├── PRD.md
├── ARCHITECTURE.md
├── RULES.md
├── DESIGN.md
├── TASKS.md
└── MEMORY.md
```

This is a proposed structure, not a requirement to create every folder before it is needed.

## Rendering model

- Render all essential portfolio text, links, project details, and navigation as ordinary DOM content.
- Treat the 3D canvas as a progressive visual enhancement, not the source of truth for content.
- Keep a fixed scene layer behind or beside chapter content. The DOM owns scroll and focus; the canvas never captures scrolling by default.
- Map normalized chapter progress to explicit scene states: camera position/target, object visibility, lighting, and effect intensity.
- Make scene state deterministic for a given chapter and progress value. Support reverse scroll and direct anchor navigation.
- Avoid continuous, expensive animation when the scene is offscreen or motion is disabled.
- Lazy-load chapter-specific models and textures. Provide a poster, static illustration, or CSS scene while assets load or if WebGL fails.
- Dispose GPU resources, event listeners, observers, and animation timelines when components unmount.
- Handle WebGL context loss and asset load errors without hiding the content.

## Motion and scroll

Use one motion controller as the source of chapter progress. Prefer a small number of deliberate timelines over separate competing scroll listeners. Avoid pinning the whole page in a way that prevents normal reading, browser history, anchor navigation, or touch scrolling.

The controller should:

1. Observe chapter boundaries and update the active chapter.
2. Convert chapter progress into scene state.
3. Expose navigation state to the DOM.
4. Respect reduced-motion preferences and the visitor's skip-motion choice.
5. Clean up on route changes, resize, and unmount.

Provide stable camera presets for chapter arrival and transitions. Use easing and short holds so visitors can read. Support keyboard navigation through the chapter links and normal browser scrolling.

## Content model

Keep personal and project content in typed data modules where practical. Model fields should include title, short description, role/contribution, stack, image or visual reference, and verified destination URL. Optional fields should be omitted when unknown rather than filled with invented claims.

Keep contact destinations and social links in one source file. Do not duplicate raw URLs in multiple components.

## SEO and metadata

- Use one canonical source for title, description, social image, and canonical URL.
- Ensure project names and descriptions are present in crawlable HTML.
- Generate sitemap and robots rules for the selected domain and environment.
- Add structured data only when the content meets the relevant schema requirements.
- Do not index previews, staging environments, or private assets.
- Do not expose personal contact information beyond what Sameer has chosen to publish.

## Security and privacy

- Keep API keys and provider secrets server-side; never place secrets in Vite client environment variables.
- The current contact form uses a mailto draft and does not collect or store data. If a server endpoint is added later, use provider-side validation, rate limiting, spam protection, and safe error handling.
- Avoid collecting analytics or personal data without a documented purpose and appropriate notice.
- Pin and review dependencies; remove unused packages.
- Serve through HTTPS and apply hosting security headers where supported.

## Deployment

Deployment target and custom domain are open decisions. Before launch, configure a production build, environment-specific metadata, redirects for SPA routes if any, secure headers, asset caching, and a rollback path. Keep preview deployments separate from production indexing.

## Particle spacecraft implementation — 2026-11-13

`src/scene/particleSpacecraft.js` owns seeded hull surface sampling, a pure normalized
scroll-to-pose function, and the GPU dispersion/round-point shaders. Desktop samples
60,000 points; initial narrow viewports use 24,000. The ship has no opaque mesh and
requires no downloaded model or texture. Geometry is allocated once; formation and
dispersion update shader uniforms instead of rewriting particle buffers each frame.
The camera-relative ship moves through depth at a fixed model scale. Its close
pass deliberately grows beyond the viewport before dispersion; mobile reduces
the closest approach. The world camera and surrounding scene remain unchanged. WorldScene
retains its original animation loop for background planet motion and the avatar. All GPU geometry and materials are disposed by
the existing scene lifecycle. The context-loss poster and semantic DOM remain.

The flight controller maps three scroll windows to monotone cubic pose keyframes.
Position, distance and viewing angle are reversible, with no elapsed-time state.
GPU formation and a nose-to-tail release wave drive the particle breakup. Point
size responds to perspective distance and remains capped for legibility.
