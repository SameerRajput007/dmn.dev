import { useEffect, useRef, useState } from "react";
import "./SecretUniverse.css";

const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };

export default function SecretUniverse({ onClose, motionOn = true }) {
  const canvasRef = useRef(null);
  const [arrived, setArrived] = useState(!motionOn);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!ctx) return;
    let raf = 0, active = true, w = 0, h = 0, ratio = 1;
    const start = performance.now();
    const duration = motionOn ? 6100 : 0;
    const stars = Array.from({ length: 320 }, (_, i) => {
      const a = i * 2.399963229728653;
      const r = Math.sqrt((i + .5) / 320);
      return { x: Math.cos(a) * r, y: Math.sin(a) * r, depth: .2 + ((i * 97) % 311) / 311, size: .4 + ((i * 13) % 17) / 17 };
    });
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width; h = rect.height;
      ratio = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(w * ratio));
      canvas.height = Math.max(1, Math.round(h * ratio));
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const paint = (now) => {
      if (!active) return;
      const elapsed = now - start;
      const p = duration ? clamp(elapsed / duration) : 1;
      const approach = smooth(p / .52);
      const crossing = smooth((p - .43) / .24);
      const reveal = smooth((p - .64) / .36);
      const cx = w * .5, cy = h * .5;
      const scale = Math.max(w, h);
      ctx.fillStyle = "#010107";
      ctx.fillRect(0, 0, w, h);

      // The nebula is painted beneath the horizon so it emerges without a scene cut.
      if (reveal > 0) {
        for (let i = 0; i < 8; i++) {
          const x = cx + Math.sin(i * 2.73 + now * .000018) * w * .27;
          const y = cy + Math.cos(i * 1.83 + now * .000014) * h * .24;
          const radius = scale * (.22 + i * .055);
          const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
          g.addColorStop(0, i % 2 ? `rgba(64,103,230,${.20 * reveal})` : `rgba(174,56,208,${.22 * reveal})`);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(x-radius, y-radius, radius*2, radius*2);
        }
      }

      // Perspective expansion and tangential bending evoke a falling camera.
      const velocity = 1 + approach * 13;
      for (const s of stars) {
        const z = ((s.depth + elapsed * .000035 * velocity) % 1);
        const magnification = .14 + Math.pow(z, 2.6) * 2.4;
        const r = Math.hypot(s.x, s.y);
        const bend = 1 + (1 - crossing) * approach * .22 / Math.max(.18, r);
        const x = cx + s.x * w * magnification * bend;
        const y = cy + s.y * h * magnification * bend;
        if (x < 0 || x > w || y < 0 || y > h) continue;
        ctx.globalAlpha = (.25 + z * .65) * (1 - crossing * .97) + reveal * .55;
        ctx.strokeStyle = "#c5d6ff";
        ctx.lineWidth = Math.max(.5, s.size * z);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + s.x * velocity * (1 - crossing) * 2.5, y + s.y * velocity * (1 - crossing) * 2.5);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (crossing < 1) {
        const radius = scale * (.055 + approach * .87);
        const glow = ctx.createRadialGradient(cx, cy, radius * .65, cx, cy, radius * 1.35);
        glow.addColorStop(0, "rgba(0,0,0,0)");
        glow.addColorStop(.64, `rgba(238,164,114,${.32 * (1-crossing)})`);
        glow.addColorStop(.79, `rgba(105,132,255,${.26 * (1-crossing)})`);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
        ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fillStyle = "#000005"; ctx.fill();
        ctx.strokeStyle = `rgba(235,189,151,${.65 * (1-crossing)})`;
        ctx.lineWidth = Math.max(1, 3 * (1 - crossing));
        ctx.stroke();
      }
      if (p >= 1 && !arrived) setArrived(true);
      raf = requestAnimationFrame(paint);
    };
    resize();
    raf = requestAnimationFrame(paint);
    window.addEventListener("resize", resize);
    return () => { active = false; cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [motionOn]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const escape = (event) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", escape);
    return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", escape); };
  }, [onClose]);

  return <section className="secret-universe" role="dialog" aria-modal="true" aria-label="The Uncharted hidden universe">
    <canvas ref={canvasRef} aria-hidden="true" className="secret-universe__canvas" />
    <div className="secret-universe__label" data-arrived={arrived}>THE UNCHARTED / HIDDEN SPACE</div>
    <button className="secret-universe__return" type="button" onClick={onClose}>RETURN TO ORBIT ↗</button>
  </section>;
}
