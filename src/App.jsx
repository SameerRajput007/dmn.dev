import { useEffect, useRef, useState } from "react";
import WorldScene from "./WorldScene.jsx";

const chapters = [
  { id: "arrival", number: "01", name: "Arrival", eyebrow: "A curious maker" },
  { id: "about", number: "02", name: "Origin", eyebrow: "A little about me" },
  { id: "skills", number: "03", name: "Signal", eyebrow: "What I work with" },
  { id: "projects", number: "04", name: "Discoveries", eyebrow: "Selected work" },
  { id: "resume", number: "05", name: "Record", eyebrow: "The short version" },
  { id: "contact", number: "06", name: "Next", eyebrow: "Stay in touch" },
];

const skills = [
  { name: "HTML & CSS", note: "Responsive, considered interfaces", level: "01" },
  { name: "JavaScript", note: "Interaction with purpose", level: "02" },
  { name: "React", note: "Components, state, and hooks", level: "03" },
  { name: "Git & GitHub", note: "A steady build and review workflow", level: "04" },
];

const projects = [
  {
    number: "01",
    title: "dmn.dev",
    type: "PERSONAL PORTFOLIO · IN PROGRESS",
    description: "A new portfolio shaped as one continuous journey: a personal introduction, evolving scenes, and a clear path to the work.",
    stack: ["React", "Three.js", "Scroll narrative"],
    className: "project-card--orange",
  },
  {
    number: "02",
    title: "Task Manager",
    type: "PRODUCTIVITY · INTERFACE STUDY",
    description: "A focused task workspace exploring how small interactions can make everyday planning feel clear and satisfying.",
    stack: ["React", "Hooks", "CSS"],
    className: "project-card--blue",
  },
  {
    number: "03",
    title: "UI Experiments",
    type: "INTERFACE DESIGN · ONGOING",
    description: "A growing collection of visual studies, motion tests, and small ideas for the web.",
    stack: ["HTML", "CSS", "JavaScript"],
    className: "project-card--violet",
  },
];

function Arrow({ diagonal = false }) {
  return <span aria-hidden="true" className="arrow">{diagonal ? "↗" : "↓"}</span>;
}

function ChapterNav({ active, onSelect }) {
  return (
    <nav className="chapter-nav" aria-label="Journey chapters">
      <span className="chapter-nav__caption">JOURNEY</span>
      <ol>
        {chapters.map((chapter, index) => (
          <li key={chapter.id}>
            <a
              href={`#${chapter.id}`}
              aria-label={`Chapter ${chapter.number}: ${chapter.name}`}
              aria-current={active === index ? "step" : undefined}
              className={active === index ? "is-active" : ""}
              onClick={() => onSelect(index)}
            >
              <span className="chapter-nav__dot" />
              <span className="chapter-nav__label">{chapter.name}</span>
            </a>
          </li>
        ))}
      </ol>
      <span className="chapter-nav__count">{String(active + 1).padStart(2, "0")} <i>/</i> 06</span>
    </nav>
  );
}

function SectionLabel({ number, children }) {
  return (
    <div className="section-label">
      <span>{number}</span>
      <span className="section-label__line" />
      <span>{children}</span>
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [motionOn, setMotionOn] = useState(true);
  const [reducedPreference, setReducedPreference] = useState(false);
  const sectionsRef = useRef([]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedPreference(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    const nodes = sectionsRef.current.filter(Boolean);
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const index = Number(visible.target.dataset.chapterIndex);
      setActive(index);
    }, { threshold: [0.25, 0.5, 0.75] });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? window.scrollY / max : 0);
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
            <span className="topbar__status"><span /> AVAILABLE FOR OPPORTUNITIES</span>
            <button
              className="motion-toggle"
              type="button"
              aria-pressed={!motionOn}
              onClick={() => setMotionOn((value) => !value)}
            >
              <span className="motion-toggle__icon" aria-hidden="true">{motionOn ? "Ⅱ" : "▶"}</span>
              {motionOn ? "Skip motion" : "Motion off"}
            </button>
          </div>
        </header>

        <WorldScene progress={progress} motionOn={motionOn && !reducedPreference} />
        <div className="scene-vignette" aria-hidden="true" />

        <ChapterNav active={active} onSelect={setActive} />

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
              <h1 id="hero-title">Sameer<br /><span>Singh Rajput</span><b>.</b></h1>
              <div className="hero-bottom">
                <p>Junior web developer<br />UI enthusiast</p>
                <button className="circle-link" type="button" onClick={() => goTo("about")} aria-label="Begin the journey">
                  <Arrow />
                </button>
                <p className="hero-note">CURIOUS BY NATURE<br />BUILDING FOR THE WEB</p>
              </div>
              <div className="hero-scroll" aria-hidden="true"><span /> SCROLL TO EXPLORE</div>
            </div>
            <div className="hero-coordinate" aria-hidden="true">28°36' N&nbsp; / &nbsp;77°12' E</div>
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
                <p>I’m building my craft across React, JavaScript, accessible interfaces, and thoughtful motion. I like trying a new direction, understanding how it works, then refining the details until the whole thing feels right.</p>
                <div className="about-signoff"><span className="about-signoff__rule" /> <span>IN PROGRESS, BY DESIGN</span></div>
              </div>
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
                <p className="skills-intro">A practical toolkit, growing with every project.</p>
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
                    <div className="project-meta"><span>{project.type}</span><span>{project.number} / 03</span></div>
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                    <ul className="tag-list" aria-label={`Technologies for ${project.title}`}>
                      {project.stack.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                    {project.number === "01" ? (
                      <a className="text-link" href="https://github.com/SameerRajput007/dmn.dev" target="_blank" rel="noreferrer">
                        Follow the build <Arrow diagonal />
                      </a>
                    ) : <span className="project-status">A WORK IN PROGRESS <span aria-hidden="true">↗</span></span>}
                  </article>
                ))}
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
                <SectionLabel number="05">RECORD</SectionLabel>
                <p className="eyebrow">The short version</p>
                <h2 id="resume-title">A foundation<br /><em>in the making.</em></h2>
                <p className="lead">Junior Web Developer · UI Enthusiast</p>
                <p>Focused on building responsive interfaces with HTML, CSS, JavaScript, and React. Currently learning by making, exploring, and improving with each iteration.</p>
                <a className="button button--outline" href="https://github.com/SameerRajput007" target="_blank" rel="noreferrer">
                  View my profile <Arrow diagonal />
                </a>
                <span className="resume-note">A downloadable resume will be added when the approved file is ready.</span>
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
              <SectionLabel number="06">NEXT</SectionLabel>
              <p className="eyebrow">The next chapter is open</p>
              <h2 id="contact-title">Have a good<br /><em>one in mind?</em></h2>
              <p className="contact-lead">I’m open to opportunities, thoughtful collaborations, and conversations about making for the web.</p>
              <a className="button button--bright" href="https://github.com/SameerRajput007" target="_blank" rel="noreferrer">
                Find me on GitHub <Arrow diagonal />
              </a>
              <div className="contact-footer">
                <a className="wordmark" href="#arrival"><span className="wordmark__mark">d<span>.</span></span><span className="wordmark__name">dmn.dev</span></a>
                <span>MADE WITH CURIOSITY · 2026</span>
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
