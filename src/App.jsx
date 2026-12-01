import MissionControl from "./components/MissionControl.jsx";
import { Component, lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import useMobile from "./mobile/useMobile.js";
import WorldScene, { loadPassageScene } from "./WorldScene.jsx";
import "./exploration/exploration.css";
const HorizonExplorer = lazy(() => import("./exploration/HorizonExplorer.jsx"));
const PlanetExplorer = lazy(() => import("./exploration/CommandCenter.jsx"));
const Uncharted = lazy(() => import("./uncharted/Uncharted.jsx"));
import GalacticEye from "./components/GalacticEye.jsx";
import ChapterNav from "./components/ChapterNav.jsx";
import ContactForm from "./components/ContactForm.jsx";
import TaskManagerDemo from "./components/TaskManagerDemo.jsx";
import VisualLab from "./components/VisualLab.jsx";
import OtisPortrait from "./components/otis/OtisPortrait.jsx";
import { chapters, profile, projects, services, skills } from "./content/portfolio.js";

// Physical scroll distance is weighted toward active scene transitions.
// Keep scene progress intact so spacecraft choreography and content cues stay aligned.
const scrollStops = [
  [0, 0], [0.015, 2], [0.040, 5], [0.045, 5.5], [0.09, 6.5], [0.17, 9.5],
  [0.20, 10.25], [0.24, 11.85], [0.25, 12.1],
  [0.34, 16.1], [0.37, 16.76666667], [0.42, 18.47777778],
  [0.43, 18.7], [0.52, 22.7], [0.61, 25.7],
  [0.70, 29.7], [0.78, 31.7], [0.88, 35.7], [0.91, 36.7],
  [0.985, 39.7], [1, 40.7],
];
const scrollUnits = scrollStops.at(-1)[1];
function mapScroll(value, inverse = false) {
  const from = inverse ? 0 : 1;
  const to = inverse ? 1 : 0;
  const input = inverse ? value : value * scrollUnits;
  const index = scrollStops.findIndex((stop, i) => i > 0 && input <= stop[from]);
  if (index < 0) return 1;
  const a = scrollStops[index - 1], b = scrollStops[index];
  const t = Math.max(0, Math.min(1, (input - a[from]) / (b[from] - a[from])));
  const result = a[to] + (b[to] - a[to]) * t;
  return inverse ? result / scrollUnits : result;
}

function Arrow({ diagonal = false }) {
  return <span aria-hidden="true" className="arrow">{diagonal ? "↗" : "↓"}</span>;
}

function ProjectDetails({ project }) {
  return (
    <div className="stage-project">
      
      <p className="stage-project__description">{project.description}</p>
      <ul className="tag-list" aria-label={`Observation topics for ${project.title}`}>
        {project.stack.map((item) => <li key={item}>{item}</li>)}
      </ul>
      {project.demo === "task-manager" && <TaskManagerDemo />}
      {project.number === "03" && <VisualLab />}
      {project.href && <a className="text-link" href={project.href} target="_blank" rel="noreferrer">{project.linkLabel} <Arrow diagonal /></a>}
      {!project.href && <span className="project-status">RECORD ACTIVE</span>}
    </div>
  );
}

function EncounterHUD({progress, beat, motion}) {
  const p = Math.max(0, Math.min(1, progress));
  const world = p > .83 && p < .89 ? "EQUINOX" : p > .77 && p <= .83 ? "ARCADIA" : p > .69 && p <= .77 ? "EVENT HORIZON" : p > .57 && p < .63 ? "MOONFALL" : p > .425 && p < .485 ? "AETHERIS" : p > .10 && p < .20 ? "INKFALL" : null;
  const kind = world === "EVENT HORIZON" ? "gravity" : world ? "orbit" : beat.id === "about" ? "dock" : "route";
  const title = world || (kind === "dock" ? "RENDEZVOUS" : beat.id === "arrival" ? "DEPARTURE" : beat.headline.replace("\n"," ").replace(/\.$/,"").toUpperCase());
  const phase = Math.round(p * 100);
  return <section className={`encounter-hud hud-${kind}${motion ? " hud-motion" : ""}`} key={title} aria-label={title}>
    <style>{`
      .encounter-hud{font-family:ui-monospace,monospace;display:grid;gap:12px;max-width:100%;color:inherit}
      .hud-kicker,.hud-meta{display:flex;justify-content:space-between;gap:12px;font-size:10px;letter-spacing:.15em;text-transform:uppercase}
      .hud-title{font-family:system-ui,sans-serif;font-size:clamp(26px,4.4vw,68px);font-weight:750;line-height:.88;letter-spacing:-.065em;overflow-wrap:anywhere;margin:0}
      .hud-diagram{width:100%;max-height:150px;overflow:visible}
      .hud-diagram path,.hud-diagram line,.hud-diagram circle,.hud-diagram ellipse,.hud-diagram rect{vector-effect:non-scaling-stroke}
      .hud-readout{display:grid;grid-template-columns:1fr 1fr;gap:12px;border-top:1px solid currentColor;padding-top:10px}
      .hud-readout strong{display:block;font-size:clamp(22px,3vw,42px);font-weight:400;line-height:1}
      .hud-readout small,.hud-record summary{font-size:10px;letter-spacing:.12em}
      .hud-record{margin-top:12px}.hud-record summary{cursor:pointer;padding:8px 0}
      .hud-gravity .hud-title{letter-spacing:-.045em}.hud-gravity .hud-diagram{max-height:110px}
      .hud-dock .hud-title{font-weight:350;letter-spacing:-.04em}
      .hud-motion .hud-title{animation:hud-reveal .65s cubic-bezier(.2,.8,.2,1) both}
      .hud-motion .hud-diagram{animation:hud-reveal .85s .12s both}
      @keyframes hud-reveal{from{opacity:0;transform:translateY(12px);clip-path:inset(0 0 100% 0)}to{opacity:1;transform:translateY(0);clip-path:inset(0)}}
      @media(prefers-reduced-motion:reduce){.hud-motion .hud-title,.hud-motion .hud-diagram{animation:none}}
      @media(max-width:767px){.hud-diagram{max-height:85px}.encounter-hud{gap:8px}.hud-title{font-size:clamp(24px,7vw,42px)}}
    `}</style>
    <div className="hud-kicker"><span>EXPEDITION / {beat.number}</span><span>SIMULATION</span></div>
    <div className="hud-title">{title}</div>
    <svg className="hud-diagram" viewBox="0 0 320 112" fill="none" stroke="currentColor" strokeWidth=".8" aria-hidden="true">
      {kind === "dock" ? <><rect x="136" y="27" width="48" height="58"/><path d="M160 8V104M70 56H250M105 36H136M184 36H215M105 76H136M184 76H215"/><rect x="70" y="32" width="35" height="48"/><rect x="215" y="32" width="35" height="48"/><path d="M12 12H45V28M308 100H275V84" strokeDasharray="3 4"/><circle cx="160" cy="56" r="17"/></> : kind === "orbit" ? <><circle cx="160" cy="56" r="36"/><ellipse cx="160" cy="56" rx="105" ry="24" transform="rotate(-18 160 56)" strokeDasharray="4 4"/><path d="M160 8V104M35 56H285" opacity=".35"/><circle cx="254" cy="29" r="4" fill="currentColor"/><path d="M254 29L280 10H310"/>{Array.from({length:24},(_,i)=><line key={i} x1={12+i*5} x2={12+i*5} y1="105" y2={105-((i*17)%22+4)} opacity=".65"/>)}</> : kind === "gravity" ? <>{Array.from({length:9},(_,i)=><path key={i} d={`M10 ${12+i*11} Q105 ${12+i*11} 160 ${56+(i-4)*3} T310 ${12+i*11}`} opacity=".55"/>)}<circle cx="160" cy="56" r="27" fill="none" strokeWidth="2"/><circle cx="160" cy="56" r="39" strokeDasharray="2 5"/></> : <><path d="M10 85L70 85 120 30 205 65 310 15" strokeDasharray="4 5"/>{[[10,85],[70,85],[120,30],[205,65],[310,15]].map(([x,y])=><circle key={x} cx={x} cy={y} r="4"/>)}<path d="M10 105H310" opacity=".4"/><path d={`M10 105H${10+300*p}`} strokeWidth="3"/></>}
    </svg>
    <div className="hud-meta"><span>{kind === "dock" ? "DOCKING GEOMETRY" : kind === "orbit" ? "ILLUSTRATIVE ORBIT / SPECTRUM" : kind === "gravity" ? "ILLUSTRATIVE SPACETIME GRID" : "EXPEDITION ROUTE"}</span><span>FIG. {beat.number}</span></div>
    <div className="hud-readout"><div><small>ROUTE COMPLETION</small><strong>{String(phase).padStart(2,"0")}%</strong></div><div><small>{kind === "gravity" ? "OBSERVATION" : "FLIGHT PHASE"}</small><strong>{kind === "gravity" ? "LENS" : kind === "dock" ? "DOCK" : kind === "orbit" ? "SCAN" : "NAV"}</strong></div></div>
  </section>;
}

function makeBeats(openPlanet) {
  const projectBeats = projects.map((project, index) => ({
    id: index === 0 ? "projects" : `project-${project.number}`,
    nav: 3,
    number: `0${index + 5}`,
    eyebrow: project.type,
    headline: project.title,
    signal: "OBSERVATION RECORD",
    content: <ProjectDetails project={project} />,
  }));

  return [
    {
      id: "arrival", nav: 0, number: "01", eyebrow: "MISSION LOG / DEPARTURE · FICTION",
      headline: "Deep Space Expedition",
      signal: `${profile.role}  ·  ${profile.focus}`,
      content: <><p className="stage-lead">Departure confirmed. Our course leads beyond the familiar stars.</p><p className="stage-note">REAL SCIENCE / DISTANT STARLIGHT REVEALS THE PAST</p></>,
    },
    {
      id: "about", nav: 1, number: "02", eyebrow: "MISSION LOG / FIRST CONTACT · FICTION",
      headline: "Orbital\noperations.",
      signal: "ORBITAL OPERATIONS · SIMULATION",
      content: <>
        <p className="stage-lead">Station beacon acquired. Otis is tracking our approach.</p>
        <p>REAL SCIENCE / Space stations in orbit experience microgravity because they are in continuous free fall.</p>

      </>,
    },
    {
      id: "services", nav: 1, number: "03", eyebrow: "MISSION LOG / INKFALL · FICTION",
      headline: "Flight\nsystems.",
      signal: "FLIGHT SYSTEMS",
      content: <>
        <p className="stage-lead">Inkfall ahead. Instruments ready for the orbital pass.</p>
        <div className="stage-service-list">{services.map((service) => <article key={service.number}><span>{service.number}</span><div><h3>{service.title}</h3><p>{service.text}</p></div></article>)}</div>
      </>,
    },
    {
      id: "skills", nav: 2, number: "04", eyebrow: "SCIENCE BRIEFING / SPACEFLIGHT",
      headline: "Principles of\nspaceflight.",
      signal: "TOOLS / CAPABILITIES",
      content: <>
        <p className="stage-lead">Cruise phase. Monitoring the forces that shape our trajectory.</p>
        <div className="stage-skill-list">{skills.map((skill, index) => <div className="stage-skill" key={skill.name}><span>{String(index + 1).padStart(2, "0")}</span><strong>{skill.name}</strong><small>{skill.note}</small></div>)}</div>
        <p className="stage-note">REAL SCIENCE / FUNDAMENTAL PRINCIPLES</p>
      </>,
    },
    ...projectBeats,
    {
      id: "interaction-lab", nav: 3, number: "09", eyebrow: "SCIENCE BRIEFING / GRAVITY",
      headline: "Event\nHorizon.",
      signal: "SCENE ENGINEERING",
      content: <><p className="stage-lead">Background starlight is bending. We are approaching a region of extreme gravity.</p><p>Near a black hole, gravitational lensing can distort background stars. Clocks deeper in a gravitational field run slower relative to distant clocks.</p><p>An event horizon is a boundary beyond which signals cannot escape to distant observers.</p></>,
    },
    {
      id: "resume", nav: 4, number: "10", eyebrow: "MISSION LOG / ORBITAL RECORD · FICTION",
      headline: "Orbital\nrecords.",
      signal: "DOCUMENT / SOURCE PROFILE",
      content: <>
        <p className="stage-lead">Orbital survey complete. Select a world to examine its observation record.</p>
        <div className="stage-actions"><a className="button button--outline" href="?world=arcadia" onClick={(event) => openPlanet(event, "arcadia")}>Arcadia observations <Arrow diagonal /></a><a className="text-link" href="?world=equinox" onClick={(event) => openPlanet(event, "equinox")}>Equinox monitoring <Arrow diagonal /></a></div>
      </>,
    },
    {
      id: "contact", nav: 5, number: "11", eyebrow: "MISSION LOG / COMMUNICATIONS · FICTION",
      headline: "Open a\nchannel.",
      signal: "DIRECT MESSAGE",
      content: <><p className="stage-lead">Communications channel available. Send feedback to the expedition creator.</p><ContactForm /></>,
    },
    {
      id: "notes", nav: 5, number: "12", eyebrow: "EXPEDITION / FIELD NOTES",
      headline: "Keep the signal\nclear.",
      signal: "Questions  ·  answers  ·  ways to connect",
      content: <>
        <div className="stage-faq-list"><details><summary>Does this site store contact messages?<span aria-hidden="true">＋</span></summary><p>No. The contact form prepares an email in your mail application rather than sending or storing messages on a server.</p></details><details><summary>Where are task manager entries saved?<span aria-hidden="true">＋</span></summary><p>Tasks are saved locally in the browser, not in an online account.</p></details></div>
        <div className="stage-footer"><a className="wordmark" href="#arrival"><span className="wordmark__mark" aria-hidden="true">d<span>.</span></span><span className="wordmark__name">dmn.dev</span></a><a className="text-link" href={`mailto:${profile.email}`}>{profile.email} <Arrow diagonal /></a></div>
      </>,
    },
  ];
}

function readNavigation() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("experience") === "uncharted") return { uncharted: true };
  const planet = params.get("world");
  if (!["inkfall", "aetheris", "moonfall", "arcadia", "equinox", "horizon"].includes(planet)) return {};
  return { planet, camera: planet !== "horizon" && params.get("view") === "camera" };
}

function PassageFailure({ onClose }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} className="passage-failure" aria-label="Signal unavailable"
      onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <p>The signal is unavailable.</p>
      <button type="button" autoFocus onClick={onClose}>Return to journey</button>
    </dialog>
  );
}

class PassageBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed
      ? <PassageFailure onClose={this.props.onClose} />
      : this.props.children;
  }
}

export default function App() {
  useLayoutEffect(() => {
    // Commit-time handoff: the opaque React entrance exists before removing HTML cover.
    document.getElementById("startup-entrance")?.remove();
  }, []);
  const beats = useMemo(() => makeBeats((event, planet) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const url = new URL(window.location.href);
    url.searchParams.set("world", planet);
    window.history.pushState({ ...window.history.state, dmnOwned: true, dmnNavigation: { planet } }, "", url);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }), []);
  const mobile = useMobile();
  // DMN_SESSION_NAVIGATION
  const [entered, setEntered] = useState(() => {
    const { planet, uncharted } = readNavigation();
    try {
      return Boolean(planet || uncharted)
        || sessionStorage.getItem("dmn-entered") === "1"
        || sessionStorage.getItem("dmn-returning") === "1";
    } catch {
      return Boolean(planet || uncharted);
    }
  });

  useEffect(() => {
    if (!entered) return;

    try {
      sessionStorage.setItem("dmn-entered", "1");
    } catch { /* Continue when browser storage is unavailable. */ }
  }, [entered]);

  useEffect(() => {
    if (!entered || readNavigation().uncharted) return;
    // Focus only after the portfolio is committed and visible.
    const frame = requestAnimationFrame(() => document.querySelector(".topbar .wordmark")?.focus());
    return () => cancelAnimationFrame(frame);
  }, [entered]);
  const [navigation, setNavigation] = useState(readNavigation);
  const exploring = navigation.planet || false;
  const { uncharted } = navigation;
  const [portfolioVisited, setPortfolioVisited] = useState(!uncharted);
  const signalRef = useRef(null);
  const sharedSurface = useRef(null);
  const historyExit = useRef(null);
  const [passageKey, setPassageKey] = useState(0);
  const portfolioMobile = useRef(mobile);
  const [passageRevealed, setPassageRevealed] = useState(false);
  const portfolioY = useRef(0);
  const navigate = (next, replace = false) => {
    const url = new URL(window.location.href);
    if (next.uncharted) url.searchParams.set("experience", "uncharted");
    else url.searchParams.delete("experience");
    if (next.planet) url.searchParams.set("world", next.planet);
    else url.searchParams.delete("world");
    if (next.camera) url.searchParams.set("view", "camera");
    else url.searchParams.delete("view");
    const state = { ...window.history.state, dmnNavigation: next, dmnOwned: !replace };
    if (replace) window.history.replaceState(state, "", url);
    else window.history.pushState(state, "", url);
    setNavigation(next);
  };
  const openUncharted = (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (uncharted) closeUncharted();
    else navigate({ uncharted: true });
  };
  const closeUncharted = () => {
    if (window.history.state?.dmnOwned && window.history.state?.dmnNavigation?.uncharted) window.history.back();
    else navigate({}, true);
  };
  useLayoutEffect(() => {
    if (!uncharted) {
      setPortfolioVisited(true);
      setPassageRevealed(false);
      return;
    }
    portfolioY.current = window.scrollY;
    const overflow = document.body.style.overflow;
    const restoration = window.history.scrollRestoration;
    document.body.style.overflow = "hidden";
    window.history.scrollRestoration = "manual";
    return () => {
      document.body.style.overflow = overflow;
      window.history.scrollRestoration = restoration;
      window.scrollTo({ top: portfolioY.current, behavior: "instant" });
      requestAnimationFrame(() => {
        if (!readNavigation().uncharted) signalRef.current?.focus({ preventScroll: true });
      });
    };
  }, [uncharted]);

  useEffect(() => {
    if (!uncharted) return;
    void loadPassageScene().catch(() => {});
    const cancelPreparation = (event) => {
      if (event.key === "Escape" && !event.defaultPrevented && !document.querySelector(".uncharted[open], .passage-failure[open]")) {
        event.preventDefault();
        closeUncharted();
      }
    };
    window.addEventListener("keydown", cancelPreparation);
    return () => window.removeEventListener("keydown", cancelPreparation);
  }, [uncharted]);

  const setExploring = (planet) => {
    if (planet) navigate({ planet });
    else if (window.history.state?.dmnOwned) window.history.back();
    else navigate({}, true);
  };
  const setCameraView = (camera) => {
    if (camera) navigate({ planet: exploring, camera: true });
    else if (window.history.state?.dmnOwned) window.history.back();
    else navigate({ planet: exploring }, true);
  };
  useEffect(() => {
    const onPop = () => {
      const next = readNavigation();
      if (!uncharted || !historyExit.current) {
        setNavigation(next);
      } else if (next.uncharted) {
        // Forward can arrive before the outgoing fade has finished.
        if (historyExit.current.leaving()) {
          setPassageRevealed(false);
          setPassageKey((key) => key + 1);
        }
        setNavigation(next);
      } else {
        historyExit.current.leave(() => setNavigation(readNavigation()));
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [uncharted]);
  const exploreButton = useRef(null);
  useEffect(() => {
    if (!exploring) return;
    const previous = document.body.style.overflow;
    const y = window.scrollY;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; window.scrollTo(0,y); requestAnimationFrame(()=>exploreButton.current?.focus({preventScroll:true})); };
  }, [exploring]);
  useEffect(() => {
    if (entered) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);
    return () => { document.body.style.overflow = previous; };
  }, [entered]);
  const [scrollProgress, setScrollProgress] = useState(0);
  const progress = mapScroll(scrollProgress);
  const activeBeat = Math.round(progress * (beats.length - 1));
  const activeChapter = beats[activeBeat].nav;
  const chapterPositions = useMemo(() => chapters.map((_, index) =>
    mapScroll(beats.findIndex((item) => item.nav === index) / (beats.length - 1), true)), [beats]);
  const [motionOn, setMotionOn] = useState(true);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem("dmn-scroll-theme") === "dark" ? "dark" : "light"; }
    catch { return "light"; }
  });
  const [reducedPreference, setReducedPreference] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const journeyRef = useRef(null);

  useLayoutEffect(() => {
    if (!entered || exploring || uncharted) return;

    let frame = 0;

    try {
      if (sessionStorage.getItem("dmn-returning") !== "1") {
        return;
      }

      const saved = Number(
        sessionStorage.getItem("dmn-portfolio-scroll") || 0
      );

      sessionStorage.removeItem("dmn-returning");

      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          window.scrollTo({
            top: saved,
            behavior: "instant"
          });
        });
      });

    } catch { /* Continue when browser storage is unavailable. */ }

    return () => cancelAnimationFrame(frame);

  }, [entered, exploring, uncharted]);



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
    if (uncharted) return;
    const element = journeyRef.current;
    if (!element) return;
    let frame = 0;
    let top = 0;
    let maxScroll = 1;
    const update = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setScrollProgress(Math.min(1, Math.max(0, (window.scrollY - top) / maxScroll)));
      });
    };
    const measure = () => {
      top = element.offsetTop;
      maxScroll = Math.max(1, element.offsetHeight - window.innerHeight);
      update();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
    };
  }, [uncharted]);

  const goToBeat = (id) => {
    const index = beats.findIndex((beat) => beat.id === id);
    const element = journeyRef.current;
    if (index < 0 || !element) return;
    const top = element.offsetTop + (element.offsetHeight - window.innerHeight) * mapScroll(index === 0 ? 0.041 : index / (beats.length - 1), true);
    window.scrollTo({ top, behavior: motionOn && !reducedPreference ? "smooth" : "auto" });
  };

  const goToChapter = (chapterIndex) => {
    const target = beats.find((beat) => beat.nav === chapterIndex);
    if (target) goToBeat(target.id);
  };

  // ASTROPHAGE_OPENING_V1
  const openingCinematic =
    motionOn && !reducedPreference && progress < 0.040;

  if (!uncharted) portfolioMobile.current = mobile;

  const beat = beats[activeBeat];
  const nextBeat = beats[Math.min(beats.length - 1, activeBeat + 1)];

  return (
    <>
      {!entered && <GalacticEye onEnter={() => { window.history.replaceState({ ...window.history.state, dmnNavigation: {}, dmnOwned: false }, "", window.location.href); window.scrollTo(0, 0); setEntered(true); }} />}
      <div style={{ opacity: entered ? 1 : 0, transitionProperty: "none" }} data-entrance-pending={!entered ? "" : undefined} inert={!entered || exploring || passageRevealed} aria-hidden={!entered || exploring || passageRevealed ? true : undefined}>
      <a className="skip-link" href="#arrival">Skip to content</a>
      <div className="site-shell" data-motion={motionOn && !reducedPreference ? "on" : "off"}>
        <header className="topbar">
          <div className="topbar__identity">
            <a className="wordmark" href="#arrival" aria-label="d. dmn.dev, back to the beginning" onClick={(event) => { event.preventDefault(); goToBeat("arrival"); }}>
              <span className="wordmark__mark" aria-hidden="true">d<span>.</span></span><span className="wordmark__name">dmn.dev</span>
            </a>
            <a className="topbar__signal" href="?experience=uncharted" ref={signalRef}
              aria-label="Follow the unidentified signal" data-preparing={uncharted && !passageRevealed || undefined} onClick={openUncharted}><span aria-hidden="true" /></a>
          </div>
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

        <ChapterNav chapters={chapters} active={activeChapter} progress={scrollProgress} positions={chapterPositions} onSelect={goToChapter} />

        {<main id="main" ref={journeyRef} className="journey" style={{ "--beat-count": (scrollUnits + 1) / 1.25 }}>
          <section className="journey-stage" aria-label="dmn.dev deep space expedition">
            {portfolioVisited && <WorldScene mobile={portfolioMobile.current} progress={progress}
              surface={sharedSurface} motionOn={motionOn && !reducedPreference && !exploring} />}
            {entered && progress > .69 && progress < .77 && <button ref={exploreButton} className="planet-hotspot horizon-hotspot" style={{left:"var(--horizon-x, 0%)",top:"var(--horizon-y, 0%)",transform:"translate(-14.65%,-85.35%)",animation:"none",opacity:"var(--horizon-alpha, 0)"}} onClick={()=>setExploring("horizon")}>04 / EVENT HORIZON · EXPLORE ↗</button>}
            {entered && ((progress > .10 && progress < .20) || (progress > .425 && progress < .485) || (progress > .57 && progress < .63) || (progress > .77 && progress < .83) || (progress > .83 && progress < .89)) && <button ref={exploreButton} className="planet-hotspot" onClick={()=>setExploring(progress > .83 ? "equinox" : progress > .77 ? "arcadia" : progress > .57 ? "moonfall" : progress < .20 ? "inkfall" : "aetheris")}>{progress > .83 ? "06 / EQUINOX" : progress > .77 ? "05 / ARCADIA" : progress > .57 ? "03 / MOONFALL" : progress < .20 ? "01 / INKFALL" : "02 / AETHERIS"} · EXPLORE WORLD ↗</button>}
            <div className="scene-vignette" aria-hidden="true" />
            <article hidden={openingCinematic} style={openingCinematic ? { display: "none" } : undefined} className="stage-copy" key={beat.id} data-beat-id={beat.id} aria-labelledby={`beat-title-${beat.id}`}>
              <h1 id={`beat-title-${beat.id}`} className="sr-only">{beat.headline.replace("\n", " ")}</h1>
              <EncounterHUD progress={progress} beat={beat} motion={motionOn && !reducedPreference} />
              {["projects","project-02","project-03","project-04","resume","contact","notes"].includes(beat.id) && <details className="hud-record"><summary>OPEN MISSION RECORD ↗</summary><div className="stage-copy__body">{beat.content}</div></details>}
              <button className="stage-continue" type="button" onClick={() => goToBeat(nextBeat.id)} aria-label={activeBeat === beats.length - 1 ? "Journey complete" : `Continue the journey to ${nextBeat.eyebrow}`} disabled={activeBeat === beats.length - 1}>
                <span>{activeBeat === beats.length - 1 ? "JOURNEY COMPLETE" : "CONTINUE THE JOURNEY"}</span><span aria-hidden="true">↓</span>
              </button>
            </article>
            {!openingCinematic && beat.id === "about" && <aside className="stage-otis-panel" aria-label="Meet Otis"><OtisPortrait mobile={mobile} reducedMotion={!motionOn || reducedPreference} paused={uncharted} /></aside>}
            <div className="stage-coordinate" aria-hidden="true">SCROLL PROGRESS / CONTENT IN MOTION</div>
          </section>

          <div className="journey-markers" aria-hidden="true">
            {beats.map((item, index) => <span id={item.id} className="journey-marker" key={item.id} style={{ top: `${mapScroll(index / (beats.length - 1), true) * scrollUnits / (scrollUnits + 1) * 100}%` }} />)}
          </div>
        </main>}

        {entered && !exploring && <MissionControl onNavigate={setExploring} />}
        <div className="progress-line" aria-hidden="true"><span style={{ transform: `scaleX(${scrollProgress})` }} /></div>
        <div className="scene-status" aria-hidden="true"><span className="scene-status__light" /> WORLD SYSTEMS ONLINE <span className="scene-status__separator">/</span> {chapters[activeChapter].eyebrow.toUpperCase()}</div>
      </div>
      </div>
      {uncharted && <PassageBoundary key={passageKey} onClose={closeUncharted}>
        <Suspense fallback={null}>
          <Uncharted mobile={mobile} motionOn={motionOn && !reducedPreference} onClose={closeUncharted}
            surface={portfolioVisited ? sharedSurface : undefined} onReveal={setPassageRevealed} historyExit={historyExit} />
        </Suspense>
      </PassageBoundary>}
      {exploring && <Suspense fallback={<section className="planet-explorer" role="dialog" aria-label="Loading planet"><header>ENTERING {exploring.toUpperCase()}… <button onClick={()=>setExploring(false)}>RETURN TO ORBIT</button></header></section>}>{exploring === "horizon" ? <HorizonExplorer mobile={mobile} motionOn={motionOn && !reducedPreference} onClose={()=>setExploring(false)} /> : <PlanetExplorer cameraView={Boolean(navigation.camera)} onCameraView={setCameraView} planet={exploring} theme={theme} onThemeChange={() => setTheme(v => v === "dark" ? "light" : "dark")} motionOn={motionOn && !reducedPreference} onClose={()=>setExploring(false)} />}</Suspense>}
    </>
  );
}
