# dmn.dev — Delivery Roadmap

This is a living checklist. Mark work complete only after the result is present and verified. Keep the project name exactly **dmn.dev** in all project materials.

## 0. Confirm content and assets

- [ ] Confirm the approved portrait/avatar assets and usage rights.
- [ ] Confirm the real project list, descriptions, roles, stacks, and live/source links.
- [ ] Confirm resume file and whether it may be published.
- [ ] Confirm public email and social profile URLs.
- [ ] Confirm domain, hosting target, and analytics/privacy requirements.
- [ ] Review existing dmn.devfolio code for components/assets worth selectively reusing; keep the projects separate.

## 1. Foundation

- [ ] Establish React + TypeScript + Vite app in this repository.
- [ ] Add the six required markdown project documents.
- [ ] Add formatting, lint, typecheck, test, and production build scripts.
- [ ] Establish design tokens, semantic page shell, global typography, and responsive layout.
- [ ] Add page metadata and an accessible skip link.
- [ ] Create content data models with verified facts only.

## 2. Usable portfolio before 3D

- [ ] Build responsive Home, About, Skills, Projects, Resume, and Contact content.
- [ ] Add keyboard-accessible chapter navigation and visible active state.
- [ ] Add direct “Skip motion” / “Skip to content” path.
- [ ] Use real content and verified links; keep unconfirmed fields as internal TODOs.
- [ ] Ensure the site remains useful with JavaScript or WebGL unavailable where practical.

## 3. Cinematic journey

- [ ] Prototype the opening scene using approved assets.
- [ ] Create explicit, deterministic scene states for each chapter.
- [ ] Connect scroll progress to camera and scene transitions.
- [ ] Support reverse scrolling, anchor jumps, resize, and touch.
- [ ] Add loading, error, WebGL-disabled, and context-lost fallbacks.
- [ ] Add reduced-motion behavior and stop or simplify offscreen rendering.
- [ ] Optimize models, textures, and bundle loading.

## 4. Project showcases

- [ ] Create original visual treatment for each verified project.
- [ ] Include project summary, role, stack, and working live/source links.
- [ ] Make screenshots or demos directly inspectable without relying on 3D.
- [ ] Verify third-party licenses and attribution.

## 5. SEO, GEO, security, and launch readiness

- [ ] Add accurate title, description, canonical URL, social metadata, favicon, sitemap, and robots configuration.
- [ ] Ensure meaningful content is crawlable and structured data is accurate and eligible.
- [ ] Add security headers and HTTPS configuration at the hosting layer.
- [ ] If a contact form is used, configure a real secure endpoint, validation, spam controls, and clear success/error states.
- [ ] Document any analytics or third-party data processing.
- [ ] Configure staging vs production indexing and environment variables safely.

## 6. Verification

- [ ] Run lint and typecheck.
- [ ] Run unit/component tests.
- [ ] Run production build.
- [ ] Test Chrome, Safari, Firefox, and Edge at desktop sizes.
- [ ] Test a representative mobile browser and narrow viewport.
- [ ] Test keyboard-only navigation, screen-reader landmarks, contrast, and focus.
- [ ] Test reduced motion, skip motion, WebGL unavailable, failed asset, and context loss.
- [ ] Check reverse scroll, direct chapter links, page reload, and browser history.
- [ ] Review performance, bundle size, image/model sizes, and layout shifts.
- [ ] Check all outbound links and production metadata.

## 7. Deployment

- [ ] Select hosting provider and configure preview deployments.
- [ ] Configure production domain, redirects, caching, security headers, and rollback.
- [ ] Confirm search indexing and sitemap availability after launch.
- [ ] Record deployment URL and release notes in project memory.
