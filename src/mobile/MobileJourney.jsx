import { Fragment, memo, useEffect, useRef, useState } from 'react';
import WorldScene from '../WorldScene.jsx';
import SectionLabel from '../components/SectionLabel.jsx';
import OtisPortrait from '../components/otis/OtisPortrait.jsx';

// Original desktop timeline windows, in their original order. A single world
// renderer scrubs these windows; no isolated model previews or fixed poses.
const encounters = {
  arrival: [{ planet: 'arrival', title: 'Arrival / trajectory gates', start: 0, end: .045 }],
  services: [{ planet: 'inkfall', title: '01 / Inkfall', start: .09, end: .20 }],
  skills: [{ planet: 'debris', title: 'Asteroid passage', start: .20, end: .24 }, { planet: 'spacecraft', title: 'Particle flight', start: .24, end: .34 }],
  projects: [{ planet: 'station', title: 'Orbital station', start: .37, end: .42 }, { planet: 'aetheris', title: '02 / Aetheris', start: .42, end: .49 }],
  'project-02': [{ planet: 'fighter', title: 'Fighter approach', start: .50, end: .56 }],
  'project-03': [{ planet: 'moonfall', title: '03 / Moonfall', start: .57, end: .63 }],
  'interaction-lab': [{ planet: 'astronaut', title: 'Extravehicular explorer', start: .64, end: .70 }, { planet: 'horizon', title: '04 / Event Horizon', start: .70, end: .77 }],
  resume: [{ planet: 'arcadia', title: '05 / Arcadia', start: .77, end: .83 }],
  contact: [{ planet: 'equinox', title: '06 / Equinox', start: .83, end: .89 }],
  notes: [{ planet: 'portrait', title: 'Final approach / portrait assembly', start: .89, end: 1 }],
};
const explorable = new Set(['inkfall','aetheris','moonfall','horizon','arcadia','equinox']);
function Encounter({ planet, title, start, end, onExplore }) {
  return <figure className="mobile-encounter mobile-world-runway" data-planet={planet} data-start={start} data-end={end}>
    <figcaption><span>{title}</span>{explorable.has(planet) && <button type="button" onClick={e => onExplore(planet, e.currentTarget)}>Explore {planet === 'horizon' ? 'Event Horizon' : planet} ↗</button>}</figcaption>
  </figure>;
}
function MobileJourney({ beats, motionOn, enabled, onExplore, onPosition }) {
  const host = useRef(null);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let frame = 0;
    const nodes = [...host.current.querySelectorAll('[data-mobile-beat]')];
    const runways = [...host.current.querySelectorAll('[data-start]')];
    let tops = [], ranges = [], maxScroll = 1;
    const update = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const threshold = scrollY + innerHeight * .5;
        let index = 0;
        while (index + 1 < tops.length && tops[index + 1] < threshold) index++;
        onPosition(index, Math.min(1, Math.max(0, scrollY / maxScroll)));
        let p = 0;
        for (const range of ranges) {
          if (threshold < range.top) break;
          p = range.start + (range.end - range.start) * Math.max(0, Math.min(1, (threshold - range.top) / range.height));
          if (threshold < range.top + range.height) break;
        }
        setProgress(p);
      });
    };
    const measure = () => {
      tops = nodes.map(el => el.getBoundingClientRect().top + scrollY);
      ranges = runways.map(el => ({ top: el.getBoundingClientRect().top + scrollY, height: Math.max(1, el.offsetHeight), start: Number(el.dataset.start), end: Number(el.dataset.end) }));
      maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      update();
    };
    const observer = new ResizeObserver(measure); observer.observe(host.current);
    measure(); window.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', measure);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener('scroll', update); window.removeEventListener('resize', measure); };
  }, [onPosition, motionOn]);
  return <main id="main" ref={host} className="mobile-journey mobile-shared-world">
    {enabled && motionOn && <WorldScene progress={progress} motionOn mobile />}
    {beats.map((beat, index) => <Fragment key={beat.id}>
      {motionOn && encounters[beat.id]?.map((encounter, i) => <Encounter key={`${beat.id}-${i}`} {...encounter} onExplore={onExplore} />)}
      {!motionOn && encounters[beat.id]?.filter(e => explorable.has(e.planet)).map(e => <button className="mobile-static-explore" key={e.planet} onClick={event => onExplore(e.planet,event.currentTarget)}>Explore {e.title} ↗</button>)}
      <section id={beat.id} className="mobile-chapter" data-mobile-beat={index} aria-labelledby={`mobile-title-${beat.id}`}>
        <SectionLabel number={beat.number}>{beat.eyebrow}</SectionLabel>
        {index === 0 ? <h1 id={`mobile-title-${beat.id}`}>{beat.headline}</h1> : <h2 id={`mobile-title-${beat.id}`}>{beat.headline}</h2>}
        <div className="stage-copy__body">{beat.content}</div>
        {beat.id === 'about' && <aside aria-label="Meet Otis"><OtisPortrait mobile reducedMotion={!motionOn} /></aside>}
      </section>
    </Fragment>)}
  </main>;
}
export default memo(MobileJourney);
