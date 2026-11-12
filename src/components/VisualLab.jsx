import { useState } from "react";

const effects = [
  ["particles", "Particles", "A scattered field of light around the portrait."],
  ["dither", "1-bit", "A high-contrast, poster-like treatment."],
  ["crt", "CRT", "Scan lines and a soft screen glow."],
  ["datamosh", "Datamosh", "A deliberately fragmented signal."],
  ["flashlight", "Flashlight", "A focused pool of light reveals the image."],
];
const views = ["Portrait", "Anatomy", "Exploded", "Blueprint", "X-ray", "Cutaway", "360°"];

export default function VisualLab() {
  const [effect, setEffect] = useState("particles");
  const [view, setView] = useState("Portrait");
  const [paused, setPaused] = useState(false);
  const activeEffect = effects.find(([id]) => id === effect);

  return (
    <div className={`visual-lab visual-lab--${effect}${paused ? " is-paused" : ""}`}>
      <div className="visual-lab__image-wrap">
        <img src="/images/portrait-front.png" alt="Portrait used in a visual interface study" />
        <div className="visual-lab__particles" aria-hidden="true">✳ · · ✦ · ✳ · · ✧ · ✦ · · ✳</div>
        <span className="visual-lab__view">VIEW / {view.toUpperCase()}</span>
      </div>
      <div className="visual-lab__controls">
        <div className="visual-lab__control-head"><span>EFFECT / {activeEffect[1].toUpperCase()}</span><button type="button" onClick={() => setPaused((value) => !value)}>{paused ? "Resume motion" : "Pause motion"}</button></div>
        <div className="visual-lab__options" role="group" aria-label="Portrait effect">
          {effects.map(([id, label]) => <button key={id} type="button" aria-pressed={effect === id} onClick={() => setEffect(id)}>{label}</button>)}
        </div>
        <div className="visual-lab__options visual-lab__options--views" role="group" aria-label="Portrait view">
          {views.map((item) => <button key={item} type="button" aria-pressed={view === item} onClick={() => setView(item)}>{item}</button>)}
        </div>
        <p>{activeEffect[2]} A 2D portrait explored through interface treatments; layered and rotation views are visual experiments, not a reconstructed 3D scan.</p>
      </div>
    </div>
  );
}
