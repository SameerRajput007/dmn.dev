import { useEffect, useRef, useState } from "react";
import WorldScene from "./WorldScene.jsx";
import ChapterNav from "./components/ChapterNav.jsx";
import SectionLabel from "./components/SectionLabel.jsx";
import ContactForm from "./components/ContactForm.jsx";
import TaskManagerDemo from "./components/TaskManagerDemo.jsx";
import VisualLab from "./components/VisualLab.jsx";
import OtisPortrait from "./components/otis/OtisPortrait.jsx";
import { chapters, faqs, profile, projects, services, skills } from "./content/portfolio.js";

function Arrow({ diagonal = false }) {
  return <span aria-hidden="true" className="arrow">{diagonal ? "↗" : "↓"}</span>;
}

export default function App() {
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [motionOn, setMotionOn] = useState(true);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem("dmn-scroll-theme") === "dark" ? "dark" : "light"; }
    catch { return "light"; }
  });
  const [reducedPreference, setReducedPreference] = useState(false);
  const sectionsRef = useRef([]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("dmn-scroll-theme", theme); } catch { /* Keep the theme for this visit. */ }
  }, [theme]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedPreference(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const nodes = sectionsRef.current.filter(Boolean);
        if (!nodes.length) return;
        const readingLine = window.scrollY + window.innerHeight * 0.5;
        let index = nodes.findIndex((node) => readingLine < node.offsetTop + node.offsetHeight);
        if (index < 0) index = nodes.length - 1;
        const section = nodes[index];
        const local = Math.min(1, Math.max(0, (readingLine - section.offsetTop) / Math.max(section.offsetHeight, window.innerHeight)));
        nodes.forEach((node, nodeIndex) => node.classList.toggle("is-current", nodeIndex === index));
        setActive(index);
        setProgress((index + local) / nodes.length);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: motionOn && !reducedPreference ? "smooth" : "auto" });

  const setSectionRef = (index) => (node) => {
    sectionsRef.current[index] = node;
  };

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="site-shell">
        <header className="topbar">
          <a className="wordmark" href="#arrival" aria-label="dmn.dev, back to the beginning">
            <span className="wordmark__mark">d<span>.</span></span>
            <span className="wordmark__name">dmn.dev</span>
          </a>
          <div className="topbar__right">
            <span className="topbar__status"><span /> {profile.availability.toUpperCase()}</span>
            <button
              className="motion-toggle"
              type="button"
              aria-pressed={!motionOn}
              onClick={() => setMotionOn((value) => !value)}
            >
              <span className="motion-toggle__icon" aria-hidden="true">{motionOn ? "Ⅱ" : "▶"}</span>
              {motionOn ? "Skip motion" : "Motion off"}
            </button>
            <button
              className="theme-toggle"
              type="button"
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              aria-pressed={theme === "light"}
              onClick={() => setTheme((value) => value === "dark" ? "light" : "dark")}
            >
              <span aria-hidden="true">{theme === "dark" ? "☼" : "◐"}</span>
              <span className="theme-toggle__label">{theme === "dark" ? "Light theme" : "Dark theme"}</span>
            </button>
          </div>
        </header>

        <WorldScene progress={progress} motionOn={motionOn && !reducedPreference} />
        <div className="scene-vignette" aria-hidden="true" />

        <ChapterNav chapters={chapters} active={active} onSelect={setActive} />

        <main id="main" className="story">
          <section
            id="arrival"
            className="chapter chapter--hero"
            data-chapter-index="0"
            ref={setSectionRef(0)}
            aria-labelledby="hero-title"
          >
            <div className="hero-copy">
              <SectionLabel number="01">PORTFOLIO — 2026</SectionLabel>
              <p className="eyebrow hero-eyebrow">A curious maker, finding his way through the web.</p>
              <h1 id="hero-title">{profile.nameParts[0]}<br /><span>{profile.nameParts[1]}</span><b>.</b></h1>
              <div className="hero-bottom">
                <p>{profile.role}<br />{profile.focus}</p>
                <button className="circle-link" type="button" onClick={() => goTo("about")} aria-label="Begin the journey">
                  <Arrow />
                </button>
                <p className="hero-note">CURIOUS BY NATURE<br />BUILDING FOR THE WEB</p>
              </div>
              <div className="hero-scroll" aria-hidden="true"><span /> SCROLL TO EXPLORE</div>
            </div>
            <div className="hero-coordinate" aria-hidden="true">INDEPENDENT / ALWAYS IN MOTION</div>
          </section>

          <section
            id="about"
            className="chapter chapter--about"
            data-chapter-index="1"
            ref={setSectionRef(1)}
            aria-labelledby="about-title"
          >
            <div className="chapter-content chapter-content--split">
              <div>
                <SectionLabel number="02">ORIENTATION</SectionLabel>
                <p className="eyebrow">A little about me</p>
                <h2 id="about-title">Still learning.<br /><em>Always making.</em></h2>
              </div>
              <div className="about-copy">
                <p className="lead">I’m Sameer—a junior web developer who enjoys turning a good idea into a clear, engaging experience.</p>
                <p>I enjoy good-looking, intuitive websites that work across devices. I’m focused on strengthening my frontend skills and building projects that solve real problems. I learn by making, welcome feedback, and keep the person using the interface in mind.</p>
                <p>My approach is design minded and code driven: try a direction, understand how it works, then refine the details until the whole thing feels right.</p>
                <OtisPortrait />
                <div className="about-signoff"><span className="about-signoff__rule" /> <span>DESIGN MINDED / CODE DRIVEN</span></div>
              </div>
            </div>
            <div className="service-block">
              <div className="service-block__heading"><span className="section-label"><span>WHAT I CAN HELP WITH</span><span className="section-label__line" /></span><p className="service-block__tagline">Building with purpose.</p></div>
              <div className="service-grid">{services.map((service) => <article className="service-card" key={service.number}><span>{service.number}</span><h3>{service.title}</h3><p>{service.text}</p></article>)}</div>
              <p className="service-block__aside">React is my current focus. I bring a UI/UX mindset and a habit of always learning.</p>
            </div>
            <div className="orbit-caption" aria-hidden="true"><span>HUMAN / DIGITAL</span><span>01 — 06</span></div>
          </section>

          <section
            id="skills"
            className="chapter chapter--skills"
            data-chapter-index="2"
            ref={setSectionRef(2)}
            aria-labelledby="skills-title"
          >
            <div className="chapter-content skills-content">
              <div className="skills-heading">
                <div>
                  <SectionLabel number="03">SIGNAL</SectionLabel>
                  <p className="eyebrow">What I work with</p>
                  <h2 id="skills-title">Learn it.<br /><em>Build it. Improve it.</em></h2>
                </div>
                <p className="skills-intro">A practical toolkit, growing with every project. Levels are my own current estimates.</p>
              </div>
              <div className="skills-list">
                {skills.map((skill) => (
                  <div className="skill-row" key={skill.name}>
                    <span className="skill-row__index">{skill.level}</span>
                    <h3>{skill.name}</h3>
                    <p>{skill.note}</p>
                    <span className="skill-row__spark" aria-hidden="true">✳</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="skills-orbit-label" aria-hidden="true">FIELD NOTES / 2026</div>
          </section>

          <section
            id="projects"
            className="chapter chapter--projects"
            data-chapter-index="3"
            ref={setSectionRef(3)}
            aria-labelledby="projects-title"
          >
            <div className="chapter-content projects-content">
              <div className="projects-heading">
                <div>
                  <SectionLabel number="04">DISCOVERIES</SectionLabel>
                  <p className="eyebrow">Selected work &amp; experiments</p>
                  <h2 id="projects-title">Things I’ve<br /><em>been shaping.</em></h2>
                </div>
                <p>Each one starts with a question.<br />The details are still unfolding.</p>
              </div>
              <div className="project-grid">
                {projects.map((project) => (
                  <article className={`project-card ${project.className}`} key={project.number}>
                    <div className="project-art" aria-hidden="true">
                      <span className="project-art__ring" />
                      <span className="project-art__core">{project.number}</span>
                      <span className="project-art__cross">+</span>
                    </div>
                    <div className="project-meta"><span>{project.type}</span><span>{project.number} / {String(projects.length).padStart(2, "0")}</span></div>
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                    <ul className="tag-list" aria-label={`Technologies for ${project.title}`}>
                      {project.stack.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                    {project.demo === "task-manager" && <TaskManagerDemo />}
                    {project.href ? (
                      <a className="text-link" href={project.href} target="_blank" rel="noreferrer">
                        {project.linkLabel} <Arrow diagonal />
                      </a>
                    ) : <span className="project-status">IN PROGRESS</span>}
                  </article>
                ))}
              </div>
              <div className="lab-block">
                <div className="lab-block__heading">
                  <div><SectionLabel number="05">INTERACTION LAB</SectionLabel><p className="eyebrow">A little less ordinary</p><h2>A portrait.<br /><em>Different possibilities.</em></h2></div>
                  <p>Built with Canvas, CSS &amp; curiosity. A hands-on collection of visual experiments.</p>
                </div>
                <VisualLab />
              </div>
            </div>
          </section>

          <section
            id="resume"
            className="chapter chapter--resume"
            data-chapter-index="4"
            ref={setSectionRef(4)}
            aria-labelledby="resume-title"
          >
            <div className="chapter-content resume-content">
              <div className="resume-copy">
                <SectionLabel number="06">RECORD</SectionLabel>
                <p className="eyebrow">The short version</p>
                <h2 id="resume-title">A foundation<br /><em>in the making.</em></h2>
                <p className="lead">{profile.role} · {profile.focus}</p>
                <p>Focused on building responsive interfaces with HTML, CSS, JavaScript, and React. Currently learning by making, exploring, and improving with each iteration.</p>
                <a className="button button--outline" href="/resume/">
                  Open / print resume <Arrow diagonal />
                </a>
                <a className="resume-profile-link" href={profile.github} target="_blank" rel="noreferrer">
                  View GitHub profile <Arrow diagonal />
                </a>
              </div>
              <div className="resume-stamp" aria-hidden="true">
                <span>FIELD<br />RECORD</span>
                <strong>SR</strong>
                <span>DMN / 2026</span>
              </div>
            </div>
          </section>

          <section
            id="contact"
            className="chapter chapter--contact"
            data-chapter-index="5"
            ref={setSectionRef(5)}
            aria-labelledby="contact-title"
          >
            <div className="contact-content">
              <SectionLabel number="07">NEXT</SectionLabel>
              <p className="eyebrow">The next chapter is open</p>
              <h2 id="contact-title">Have a good<br /><em>one in mind?</em></h2>
              <p className="contact-lead">I’m open to opportunities, thoughtful collaborations, and conversations about making for the web.</p>
              <ContactForm />
              <div className="faq-block">
                <SectionLabel number="08">A FEW NOTES</SectionLabel>
                <p className="eyebrow">Questions, answered</p>
                <div className="faq-list">{faqs.map((faq) => <details key={faq.question}><summary>{faq.question}<span aria-hidden="true">＋</span></summary><p>{faq.answer}</p></details>)}</div>
              </div>
              <div className="contact-footer">
                <a className="wordmark" href="#arrival"><span className="wordmark__mark">d<span>.</span></span><span className="wordmark__name">dmn.dev</span></a>
                <span>DESIGNED &amp; BUILT BY SAMEER · {new Date().getFullYear()}</span>
                <a href="#arrival" className="back-top">BACK TO BEGINNING ↑</a>
              </div>
            </div>
          </section>
        </main>

        <div className="progress-line" aria-hidden="true"><span style={{ transform: `scaleX(${progress})` }} /></div>
        <div className="scene-status" aria-hidden="true">
          <span className="scene-status__light" /> WORLD SYSTEMS ONLINE
          <span className="scene-status__separator">/</span> {chapters[active].eyebrow.toUpperCase()}
        </div>
      </div>
    </>
  );
}
