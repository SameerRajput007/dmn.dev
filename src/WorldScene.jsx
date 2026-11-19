import { nebulaStart, nebulaEnd } from "./scene/nebula/journeyWindow.js";
import { useEffect, useRef } from "react";

export default function WorldScene({ progress, motionOn, mobile = false }) {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const renderRef = useRef(null);
  const stateRef = useRef({ progress, motionOn });
  const pointerRef = useRef({ x: 0, y: 0 });
  const displayedProgress = useRef(progress);

  useEffect(() => {
    stateRef.current = { progress, motionOn };
    if (!motionOn) {
      displayedProgress.current = progress;
      sceneRef.current?.draw(progress, { x: 0, y: 0 }, 0, true);
    }
    renderRef.current?.();
  }, [progress, motionOn]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let scene;
    let frame = 0;
    let visible = true;
    let disposed = false;
    let lastTime = 0;
    let lastMobileDraw = -Infinity;

    const failToPoster = () => {
      canvas.parentElement?.classList.add("scene-failed");
    };

    const resize = () => {
      if (!scene || !canvas.parentElement) return;
      scene.resize(window.innerWidth, window.innerHeight);
      scene.draw(displayedProgress.current, stateRef.current.motionOn ? pointerRef.current : { x: 0, y: 0 }, stateRef.current.motionOn ? performance.now() / 1000 : 0, !stateRef.current.motionOn);
    };

    const render = (now) => {
      frame = 0;
      if (disposed || !visible || document.hidden || !scene) return;
      const { progress: target, motionOn: moving } = stateRef.current;
      if (mobile && moving && now - lastMobileDraw < 32) { frame = requestAnimationFrame(render); return; }
      lastMobileDraw = now;
      const dt = lastTime ? Math.min(0.05, Math.max(0, (now - lastTime) / 1000)) : 1 / 60;
      lastTime = now;
      const current = displayedProgress.current;
      const next = moving && Math.abs(target - current) < 0.12
        ? current + (target - current) * (1 - Math.exp(-dt * 14))
        : target;
      displayedProgress.current = Math.abs(next - target) < 0.00005 ? target : next;
      scene.draw(displayedProgress.current, moving ? pointerRef.current : { x: 0, y: 0 }, moving ? now / 1000 : 0, !moving);
      // Keep the original background planets animated whenever motion is enabled.
      if (moving) frame = requestAnimationFrame(render);
    };

    const requestRender = () => {
      if (!frame && !disposed && visible && !document.hidden) frame = requestAnimationFrame(render);
    };

    renderRef.current = requestRender;

    const handlePointerMove = (event) => {
      if (event.pointerType === "touch" || !stateRef.current.motionOn) return;
      const bounds = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: ((event.clientX - bounds.left) / Math.max(bounds.width, 1) - 0.5) * 2,
        y: -(((event.clientY - bounds.top) / Math.max(bounds.height, 1) - 0.5) * 2),
      };
      requestRender();
    };

    const handleContextLost = (event) => {
      event.preventDefault();
      failToPoster();
    };

    const handleContextRestored = () => {
      if (!scene) return;
      canvas.parentElement?.classList.remove("scene-failed");
      requestRender();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) requestRender();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    observer.observe(canvas.parentElement);

    canvas.addEventListener("webglcontextlost", handleContextLost, false);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);
    canvas.parentElement.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", requestRender);

    import("./scene/createJourneyScene.js")
      .then(({ createJourneyScene }) => {
        if (disposed) return;
        try {
          scene = createJourneyScene(canvas, failToPoster, { mobile, requestRender });
          sceneRef.current = scene;
          resize();
          requestRender();
        } catch {
          failToPoster();
        }
      })
      .catch(failToPoster);

    return () => {
      disposed = true;
      renderRef.current = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
      canvas.parentElement?.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", requestRender);
      scene?.dispose();
      sceneRef.current = null;
    };
  }, [mobile]);

  const showNebula = progress > nebulaStart && progress < nebulaEnd;
  return (
    <>
      <div className="world-scene" data-nebula={showNebula ? "" : undefined} aria-hidden="true">
        <img className="world-scene__fallback" src="/images/portrait-front.png" alt="" />
        <canvas ref={canvasRef} />
      </div>
      {showNebula && (
        <a className="nebula-detail-credit" href="https://www.eso.org/public/images/eso0926a/" target="_blank" rel="noreferrer">
          Dust detail: ESO · adapted
        </a>
      )}
    </>
  );
}
