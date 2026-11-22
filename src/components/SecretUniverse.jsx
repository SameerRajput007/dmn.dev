import { useEffect, useRef } from "react";

export default function SecretUniverse({ onClose, motionOn = true }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;
    let frame = 0, active = true, width = 0, height = 0;
    const stars = Array.from({ length: 220 }, () => ({ x: Math.random(), y: Math.random(), size: .4 + Math.random() * 1.5, speed: .1 + Math.random() * .6 }));
    const start = performance.now();
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width; height = rect.height;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const draw = (time) => {
      if (!active) return;
      const t = motionOn ? (time - start) / 1000 : 0;
      ctx.fillStyle = "#02020b";
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 7; i++) {
        const x = width * (.5 + Math.sin(i * 2.8 + t * .06) * .24);
        const y = height * (.5 + Math.cos(i * 1.9 + t * .04) * .2);
        const radius = Math.max(width, height) * (.24 + i * .06);
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, i % 2 ? "rgba(65,95,230,.22)" : "rgba(170,50,210,.23)");
        gradient.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = gradient;
        ctx.fillRect(x-radius, y-radius, radius*2, radius*2);
      }
      for (const star of stars) {
        const x = ((star.x + t * star.speed * .006) % 1) * width;
        ctx.fillStyle = "rgba(225,235,255,.75)";
        ctx.beginPath(); ctx.arc(x, star.y * height, star.size, 0, Math.PI*2); ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };
    resize(); frame = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => { active = false; cancelAnimationFrame(frame); window.removeEventListener("resize", resize); };
  }, [motionOn]);
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const escape = (event) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", escape);
    return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", escape); };
  }, [onClose]);
  return <section role="dialog" aria-modal="true" aria-label="The Uncharted hidden universe" style={{ position:"fixed",inset:0,zIndex:9999,background:"#02020b",color:"#fff" }}>
    <canvas ref={canvasRef} aria-hidden="true" style={{width:"100%",height:"100%",display:"block"}} />
    <div style={{position:"absolute",top:"8%",left:"8%",pointerEvents:"none",letterSpacing:".3em",fontSize:12}}>THE UNCHARTED / HIDDEN SPACE</div>
    <button type="button" autoFocus onClick={onClose} style={{position:"absolute",right:24,bottom:24,padding:"12px 18px",border:"1px solid #999",background:"#101022",color:"white",borderRadius:28,cursor:"pointer"}}>RETURN TO ORBIT ↗</button>
  </section>;
}
