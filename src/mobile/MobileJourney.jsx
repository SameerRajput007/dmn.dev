import { Fragment, useEffect, useRef, useState } from 'react';
import MobilePlanetScene from './MobilePlanetScene.jsx';
import SectionLabel from '../components/SectionLabel.jsx';
import OtisPortrait from '../components/otis/OtisPortrait.jsx';

const encounters = {
  services: [{ planet: 'inkfall', title: '01 / Inkfall' }],
  skills: [{ planet: 'spacecraft', title: 'Particle flight' }],
  projects: [{ planet: 'station', title: 'Orbital station' }, { planet: 'aetheris', title: '02 / Aetheris' }],
  'project-02': [{ planet: 'fighter', title: 'Fighter approach' }],
  'project-03': [{ planet: 'moonfall', title: '03 / Moonfall' }],
  'interaction-lab': [{ planet: 'astronaut', title: 'Extravehicular explorer' }, { planet: 'horizon', title: '04 / Event Horizon' }],
  resume: [{ planet: 'arcadia', title: '05 / Arcadia' }],
  contact: [{ planet: 'equinox', title: '06 / Equinox' }],
};
function Encounter({ planet, title, motionOn, theme, enabled, onExplore }) {
  const host = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: .05 });
    observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  return <figure ref={host} className="mobile-encounter" data-planet={planet}>
    <MobilePlanetScene planet={planet} motionOn={motionOn} theme={theme} visible={enabled && visible} />
    <figcaption><span>{title}</span>{!['spacecraft', 'fighter', 'station', 'astronaut'].includes(planet) && <button type="button" onClick={e => onExplore(planet, e.currentTarget)}>Explore {planet === 'horizon' ? 'Event Horizon' : planet} ↗</button>}</figcaption>
  </figure>;
}
export default function MobileJourney({ beats, motionOn, theme, enabled, onExplore, onPosition }) {
  const host = useRef(null);
  useEffect(() => {
    let frame;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const nodes = [...host.current.querySelectorAll('[data-mobile-beat]')];
        const index = Math.max(0, nodes.findLastIndex(el => el.getBoundingClientRect().top < innerHeight * .45));
        const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
        onPosition(index, Math.min(1, Math.max(0, scrollY / max)));
      });
    };
    update(); window.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [onPosition]);
  return <main id="main" ref={host} className="mobile-journey">
    {beats.map((beat, index) => <Fragment key={beat.id}>
      {encounters[beat.id]?.map((encounter, i) => <Encounter key={`${beat.id}-${i}`} {...encounter} motionOn={motionOn} theme={theme} enabled={enabled} onExplore={onExplore} />)}
      <section id={beat.id} className="mobile-chapter" data-mobile-beat={index} aria-labelledby={`mobile-title-${beat.id}`}>
        <SectionLabel number={beat.number}>{beat.eyebrow}</SectionLabel>
        {index === 0 ? <h1 id={`mobile-title-${beat.id}`}>{beat.headline}</h1> : <h2 id={`mobile-title-${beat.id}`}>{beat.headline}</h2>}
        <div className="stage-copy__body">{beat.content}</div>
        {beat.id === 'about' && <aside aria-label="Meet Otis"><OtisPortrait mobile reducedMotion={!motionOn} /></aside>}
      </section>
    </Fragment>)}
  </main>;
}
