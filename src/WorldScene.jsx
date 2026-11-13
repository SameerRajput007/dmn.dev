import { useEffect, useRef } from "react";

export default function WorldScene({ progress, motionOn }) {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const renderRef = useRef(null);
  const stateRef = useRef({ progress, motionOn });
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    stateRef.current = { progress, motionOn };
    if (motionOn) renderRef.current?.();
    sceneRef.current?.draw(progress, motionOn ? pointerRef.current : { x: 0, y: 0 }, motionOn ? performance.now() / 1000 : 0, !motionOn);
  }, [progress, motionOn]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let scene;
    let frame = 0;
    let visible = true;
    let disposed = false;

    const failToPoster = () => {
      canvas.parentElement?.classList.add("scene-failed");
    };

    const resize = () => {
      if (!scene || !canvas.parentElement) return;
      scene.resize(window.innerWidth, window.innerHeight);
      scene.draw(stateRef.current.progress, stateRef.current.motionOn ? pointerRef.current : { x: 0, y: 0 }, stateRef.current.motionOn ? performance.now() / 1000 : 0, !stateRef.current.motionOn);
    };

    const render = (now) => {
      frame = 0;
      if (disposed || !visible || document.hidden || !scene) return;
      const { progress: target, motionOn: moving } = stateRef.current;
      scene.draw(target, moving ? pointerRef.current : { x: 0, y: 0 }, moving ? now / 1000 : 0, !moving);
      // The ship is scroll-scrubbed; only the closing avatar needs an idle loop.
      if (moving && target > 0.9) frame = requestAnimationFrame(render);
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
    canvas.parentElement.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", requestRender);

    import("./scene/createJourneyScene.js")
      .then(({ createJourneyScene }) => {
        if (disposed) return;
        try {
          scene = createJourneyScene(canvas, failToPoster);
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
      canvas.parentElement?.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", requestRender);
      scene?.dispose();
      sceneRef.current = null;
    };
  }, []);

  return (
    <div className="world-scene" aria-hidden="true">
      <img className="world-scene__fallback" src="/images/portrait-front.png" alt="" />
      <canvas ref={canvasRef} />
    </div>
  );
}
