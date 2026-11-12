import { useEffect, useMemo, useRef, useState } from "react";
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

function ProjectDetails({ project }) {
  return (
    <div className="stage-project">
      <p className="stage-project__type">{project.type}</p>
      <p className="stage-project__description">{project.description}</p>
      <ul className="tag-list" aria-label={`Technologies for ${project.title}`}>
        {project.stack.map((item) => <li key={item}>{item}</li>)}
      </ul>
      {project.demo === "task-manager" && <TaskManagerDemo />}
      {project.href && <a className="text-link" href={project.href} target="_blank" rel="noreferrer">{project.linkLabel} <Arrow diagonal /></a>}
      {!project.href && <span className="project-status">IN PROGRESS</span>}
    </div>
  );
}

function makeBeats() {
  const projectBeats = projects.map((project, index) => ({
    id: index === 0 ? "projects" : `project-${project.number}`,
    nav: 3,
    number: `0${index + 5}`,
    eyebrow: project.type,
    headline: project.title,
    signal: project.stack.join("  ·  "),
    content: <ProjectDetails project={project} />,
  }));

  return [
    {
      id: "arrival", nav: 0, number: "01", eyebrow: "A curious maker, finding his way through the web.",
      headline: profile.name,
      signal: `${profile.role}  ·  ${profile.focus}`,
      content: <><p className="stage-lead">{profile.role} <span>·</span> {profile.focus}</p><p className="stage-note">CURIOUS BY NATURE / BUILDING FOR THE WEB</p></>,
    },
    {
      id: "about", nav: 1, number: "02", eyebrow: "ORIENTATION / A LITTLE ABOUT ME",
      headline: "Still learning.\nAlways making.",
      signal: "Design minded  ·  code driven",
      content: <>
        <p className="stage-lead">I’m Sameer—a junior web developer who enjoys turning a good idea into a clear, engaging experience.</p>
        <p>I enjoy intuitive websites that work across devices. I’m focused on strengthening my frontend skills and building projects that solve real problems. I learn by making, welcome feedback, and keep the person using the interface in mind.</p>
        <p>My approach is design minded and code driven: try a direction, understand how it works, then refine the details until the whole thing feels right.</p>
        <div className="stage-portrait"><OtisPortrait /></div>
      </>,
    },
    {
      id: "services", nav: 1, number: "03", eyebrow: "WHAT I CAN HELP WITH",
      headline: "Building with\npurpose.",
      signal: "Web development  ·  UI implementation  ·  responsive design",
      content: <>
        <p className="stage-lead">A thoughtful interface, built to work wherever it is used.</p>
        <div className="stage-service-list">{services.map((service) => <article key={service.number}><span>{service.number}</span><div><h3>{service.title}</h3><p>{service.text}</p></div></article>)}</div>
      </>,
    },
    {
      id: "skills", nav: 2, number: "04", eyebrow: "SIGNAL / WHAT I WORK WITH",
      headline: "Learn it. Build it.\nImprove it.",
      signal: "HTML5  ·  CSS3  ·  JavaScript  ·  React\nResponsive design  ·  Git & GitHub  ·  Bootstrap 5  ·  PHP",
      content: <>
        <p className="stage-lead">A practical toolkit, growing with every project.</p>
        <div className="stage-skill-list">{skills.map((skill, index) => <div className="stage-skill" key={skill.name}><span>{String(index + 1).padStart(2, "0")}</span><strong>{skill.name}</strong><small>{skill.note}</small></div>)}</div>
        <p className="stage-note">LEVELS ARE MY OWN CURRENT ESTIMATES</p>
      </>,
    },
    ...projectBeats,
    {
      id: "interaction-lab", nav: 3, number: "09", eyebrow: "INTERACTION LAB / A LITTLE LESS ORDINARY",
      headline: "A portrait.\nDifferent possibilities.",
      signal: "Particles  ·  visual treatments  ·  interface experiments",
      content: <><p className="stage-lead">A hands-on portrait study with particles, visual treatments, and small interface experiments.</p><VisualLab /></>,
    },
    {
      id: "resume", nav: 4, number: "10", eyebrow: "RECORD / THE SHORT VERSION",
      headline: "A foundation\nin the making.",
      signal: "React  ·  JavaScript  ·  HTML  ·  CSS",
      content: <>
        <p className="stage-lead">{profile.role} · {profile.focus}</p>
        <p>Focused on building responsive interfaces with HTML, CSS, JavaScript, and React. Currently learning by making, exploring, and improving with each iteration.</p>
        <div className="stage-actions"><a className="button button--outline" href="/resume/">Open / print resume <Arrow diagonal /></a><a className="text-link" href={profile.github} target="_blank" rel="noreferrer">View GitHub profile <Arrow diagonal /></a></div>
      </>,
    },
    {
      id: "contact", nav: 5, number: "11", eyebrow: "NEXT / THE NEXT CHAPTER IS OPEN",
      headline: "Have a good one\nin mind?",
      signal: `${profile.availability}  ·  ${profile.email}`,
      content: <><p className="stage-lead">I’m open to opportunities, thoughtful collaborations, and conversations about making for the web.</p><ContactForm /></>,
    },
    {
      id: "notes", nav: 5, number: "12", eyebrow: "A FEW NOTES / QUESTIONS, ANSWERED",
      headline: "Keep the signal\nclear.",
      signal: "Questions  ·  answers  ·  ways to connect",
      content: <>
        <div className="stage-faq-list">{faqs.map((faq) => <details key={faq.question}><summary>{faq.question}<span aria-hidden="true">＋</span></summary><p>{faq.answer}</p></details>)}</div>
        <div className="stage-footer"><a className="wordmark" href="#arrival"><span className="wordmark__mark">d<span>.</span></span><span className="wordmark__name">dmn.dev</span></a><a className="text-link" href={`mailto:${profile.email}`}>{profile.email} <Arrow diagonal /></a></div>
      </>,
    },
  ];
}

export default function App() {
  const beats = useMemo(makeBeats, []);
  const [activeBeat, setActiveBeat] = useState(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const [progress, setProgress] = useState(0);
  const [motionOn, setMotionOn] = useState(true);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem("dmn-scroll-theme") === "dark" ? "dark" : "light"; }
    catch { return "light"; }
  });
  const [reducedPreference, setReducedPreference] = useState(false);
  const journeyRef = useRef(null);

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
        const element = journeyRef.current;
        if (!element) return;
        const maxScroll = Math.max(1, element.offsetHeight - window.innerHeight);
        const nextProgress = Math.min(1, Math.max(0, (window.scrollY - element.offsetTop) / maxScroll));
        const beatIndex = Math.min(beats.length - 1, Math.round(nextProgress * (beats.length - 1)));
        setProgress(nextProgress);
        setActiveBeat(beatIndex);
        setActiveChapter(beats[beatIndex].nav);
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
  }, [beats]);

  const goToBeat = (id) => {
    const index = beats.findIndex((beat) => beat.id === id);
    const element = journeyRef.current;
    if (index < 0 || !element) return;
    const top = element.offsetTop + ((element.offsetHeight - window.innerHeight) * index) / (beats.length - 1);
    window.scrollTo({ top, behavior: motionOn && !reducedPreference ? "smooth" : "auto" });
  };

  const goToChapter = (chapterIndex) => {
    const target = beats.find((beat) => beat.nav === chapterIndex);
    if (target) goToBeat(target.id);
  };

  const beat = beats[activeBeat];
  const sceneHeadlines = useMemo(() => beats.map((item) => item.headline), [beats]);
  const sceneSignals = useMemo(() => beats.map((item) => item.signal), [beats]);
  const nextBeat = beats[Math.min(beats.length - 1, activeBeat + 1)];

  return (
    <>
      <a className="skip-link" href="#arrival">Skip to content</a>
      <div className="site-shell" data-motion={motionOn && !reducedPreference ? "on" : "off"}>
        <header className="topbar">
          <a className="wordmark" href="#arrival" aria-label="dmn.dev, back to the beginning" onClick={(event) => { event.preventDefault(); goToBeat("arrival"); }}>
            <span className="wordmark__mark">d<span>.</span></span><span className="wordmark__name">dmn.dev</span>
          </a>
          <div className="topbar__right">
            <span className="topbar__status"><span /> {profile.availability.toUpperCase()}</span>
            <button className="motion-toggle" type="button" aria-pressed={!motionOn} onClick={() => setMotionOn((value) => !value)}>
              <span className="motion-toggle__icon" aria-hidden="true">{motionOn ? "Ⅱ" : "▶"}</span>{motionOn ? "Reduce motion" : "Motion on"}
            </button>
            <button className="theme-toggle" type="button" aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} aria-pressed={theme === "light"} onClick={() => setTheme((value) => value === "dark" ? "light" : "dark")}>
              <span aria-hidden="true">{theme === "dark" ? "☼" : "◐"}</span><span className="theme-toggle__label">{theme === "dark" ? "Light theme" : "Dark theme"}</span>
            </button>
          </div>
        </header>

        <ChapterNav chapters={chapters} active={activeChapter} onSelect={goToChapter} />

        <main id="main" ref={journeyRef} className="journey" style={{ "--beat-count": beats.length }}>
          <section className="journey-stage" aria-label="dmn.dev portfolio journey">
            <WorldScene progress={progress} motionOn={motionOn && !reducedPreference} headlines={sceneHeadlines} signals={sceneSignals} />
            <div className="scene-vignette" aria-hidden="true" />
            <article className="stage-copy" key={beat.id} data-beat-id={beat.id} aria-labelledby={`beat-title-${beat.id}`}>
              <SectionLabel number={beat.number}>{beat.eyebrow}</SectionLabel>
              <h1 id={`beat-title-${beat.id}`} className="sr-only" aria-live="polite">{beat.headline.replace("\n", " ")}</h1>
              <div className="stage-copy__body">{beat.content}</div>
              <button className="stage-continue" type="button" onClick={() => goToBeat(nextBeat.id)} aria-label={activeBeat === beats.length - 1 ? "At the end of the journey" : `Continue to ${nextBeat.eyebrow}`} disabled={activeBeat === beats.length - 1}>
                <span>{activeBeat === beats.length - 1 ? "JOURNEY COMPLETE" : "CONTINUE THE JOURNEY"}</span><span aria-hidden="true">↓</span>
              </button>
            </article>
            <div className="stage-coordinate" aria-hidden="true">SCROLL PROGRESS / CONTENT IN MOTION</div>
          </section>

          <div className="journey-markers" aria-hidden="true">
            {beats.map((item, index) => <span id={item.id} className="journey-marker" key={item.id} style={{ top: `${(index / (beats.length - 1)) * 100}%` }} />)}
          </div>
        </main>

        <div className="progress-line" aria-hidden="true"><span style={{ transform: `scaleX(${progress})` }} /></div>
        <div className="scene-status" aria-hidden="true"><span className="scene-status__light" /> WORLD SYSTEMS ONLINE <span className="scene-status__separator">/</span> {chapters[activeChapter].eyebrow.toUpperCase()}</div>
      </div>
    </>
  );
}
