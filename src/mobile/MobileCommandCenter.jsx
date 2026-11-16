import { Suspense, lazy, memo, useCallback, useEffect, useRef, useState } from 'react';
import { areas, sectors } from '../exploration/CommandCenter.jsx';
const Globe = lazy(() => import('./MobileGlobe.jsx'));
const MobileOpticalCamera = lazy(() => import('./MobileOpticalCamera.jsx'));

const CardRail = memo(function CardRail({ label, names, selected, onSelect }) {
  return <div className="mobile-card-rail" role="group" aria-label={label}>
    {names.map((name, i) => <button type="button" key={name} aria-pressed={selected === i} onClick={() => onSelect(i)}><small>{String(i + 1).padStart(2, '0')}</small><strong>{name}</strong></button>)}
  </div>;
});
export default function MobileCommandCenter({ planet, onClose, motionOn, theme, onThemeChange, cameraView, onCameraView }) {
  const names = areas[planet] || areas.aetheris;
  const [area, setArea] = useState(null), [sector, setSector] = useState(0), [camera, setCamera] = useState(0);
  const [touchLook, setTouchLook] = useState(false);
  const fullscreen = cameraView;
  const setFullscreen = onCameraView;
  const selectRegion = useCallback(i => { setArea(i); setSector(0); setCamera(0); }, []);
  const selectSector = useCallback(i => { setSector(i); setCamera(0); }, []);
  const host = useRef(null), returnButton = useRef(null), fullscreenTrigger = useRef(null);
  const viewport = useRef(null), [visible, setVisible] = useState(false);
  useEffect(() => { returnButton.current?.focus(); }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: .05 });
    observer.observe(viewport.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (fullscreen) host.current.querySelector('.mobile-optical .mobile-fullscreen-toggle')?.focus();
    else fullscreenTrigger.current?.focus({ preventScroll: true });
  }, [fullscreen]);
  const key = e => {
    if (e.key === 'Escape') { e.preventDefault(); if (fullscreen) setFullscreen(false); else onClose(); }
    if (e.key !== 'Tab') return;
    const nodes = [...host.current.querySelectorAll('button:not([disabled]),input,[tabindex="0"]')].filter(el => !el.closest('[inert]') && el.getClientRects().length);
    const first = nodes[0], last = nodes.at(-1);
    if (e.shiftKey && (document.activeElement === first || !nodes.includes(document.activeElement))) { e.preventDefault(); last?.focus(); }
    if (!e.shiftKey && (document.activeElement === last || !nodes.includes(document.activeElement))) { e.preventDefault(); first?.focus(); }
  };
  const move = key => { viewport.current.querySelector('[role="group"]')?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); };
  return <section className={`cc mobile-command cc-${planet}`} ref={host} role="dialog" aria-modal="true" aria-label="Planetary command center" data-motion={motionOn ? 'on' : 'off'} onKeyDown={key}>
    <header className="cc-header" inert={fullscreen}><div><small>DMN // PLANETARY COMMAND</small><h2>{planet.toUpperCase()}</h2></div><div className="mobile-command-actions"><button ref={returnButton} onClick={onClose}>Return to orbit ↗</button><button aria-label={`Switch command to ${theme === "dark" ? "light" : "dark"} theme`} onClick={onThemeChange}>{theme === "dark" ? "Light theme ☼" : "Dark theme ◐"}</button></div></header>
    <div className="mobile-command-intro" inert={fullscreen}>
      <div className="mobile-globe"><Suspense fallback={null}><Globe mobile theme={theme} planet={planet} count={names.length} area={area} onArea={selectRegion} motionOn={motionOn} /></Suspense></div>
      <p className="mobile-region-label" aria-live="polite">{area === null ? 'Select a region below to begin' : names[area]}</p>
      <dl className="mobile-metrics"><div><dt>Regions</dt><dd>{names.length}</dd></div><div><dt>Sectors</dt><dd>{names.length * 4}</dd></div><div><dt>Cameras</dt><dd>{names.length * 8}</dd></div></dl>
      <p>Simulated geography · Swipe cards horizontally. Scroll vertically to explore.</p>
    </div>
    <section className="mobile-command-stage" inert={fullscreen} aria-labelledby="mobile-region-title"><h3 id="mobile-region-title">01 / Region</h3><CardRail label="Geographical regions" names={names} selected={area} onSelect={selectRegion} /></section>
    <section className="mobile-command-stage" inert={fullscreen} aria-labelledby="mobile-sector-title"><h3 id="mobile-sector-title">02 / Sector</h3>{area === null ? <p>Choose a region to unlock its sectors.</p> : <CardRail label="Survey sectors" names={sectors} selected={sector} onSelect={selectSector} />}</section>
    <section className={`mobile-command-stage mobile-optical${fullscreen ? ' is-fullscreen' : ''}`} aria-labelledby="mobile-optical-title">
      <h3 id="mobile-optical-title">03 / Optical Monitoring</h3>
      {area === null ? <p>Select a region to establish optical access.</p> : <>
        <p aria-live="polite">{names[area]} / {sectors[sector]}</p>
        <div className="mobile-camera-switch" role="group" aria-label="Camera selection">{[0, 1].map(c => <button key={c} aria-pressed={camera === c} onClick={() => setCamera(c)}>Camera {String(area * 8 + sector * 2 + c + 1).padStart(2, '0')}</button>)}</div>
      </>}
      <div className="mobile-camera-viewport" ref={viewport}>
        {area !== null && <Suspense fallback={null}><MobileOpticalCamera active={visible || fullscreen} planet={planet} area={area} sector={sector} camera={camera} motionOn={motionOn} mobile theme={theme} touchLook={touchLook} /></Suspense>}
      </div>
      {area !== null && <>
        <div className="mobile-camera-tools"><button aria-label="Look left" onClick={() => move('ArrowLeft')}>←</button><button aria-label="Look up" onClick={() => move('ArrowUp')}>↑</button><button aria-label="Look down" onClick={() => move('ArrowDown')}>↓</button><button aria-label="Look right" onClick={() => move('ArrowRight')}>→</button><button aria-label="Zoom in" onClick={() => move('+')}>+</button><button aria-label="Zoom out" onClick={() => move('-')}>−</button></div>
        <label className="mobile-look-toggle"><input type="checkbox" checked={touchLook} onChange={e => setTouchLook(e.target.checked)} />360° touch look</label>
        <p>{touchLook ? 'Drag in any direction to look. Turn off touch look to scroll over the camera.' : 'Swipe horizontally to look; swipe vertically to scroll. Use arrows to look up or down.'}</p>
        <button className="mobile-fullscreen-toggle" onClick={e => { if (!fullscreen) fullscreenTrigger.current = e.currentTarget; setFullscreen(!fullscreen); }}>{fullscreen ? 'Back to command ↙' : 'Expand camera ↗'}</button>
      </>}
    </section>
  </section>;
}
