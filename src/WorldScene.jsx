import { useEffect, useRef } from "react";

// Copy immediately after rendering. The WebGL drawing buffer is not preserved
// across frames, and the still is needed only while the same canvas moves.
function holdFrame(canvas, host) {
  const still = document.createElement("canvas");
  still.setAttribute("aria-hidden", "true");
  still.width = canvas.width;
  still.height = canvas.height;
  still.getContext("2d")?.drawImage(canvas, 0, 0);
  host.append(still);
  return still;
}

export const loadPassageScene = () => import("./scene/createPassageScene.js");

export default function WorldScene({ progress, motionOn, mobile = false, passageOnly = false, onPassageStatus, surface, handoff }) {
  const hostRef = useRef(null);
  const renderRef = useRef(null);
  const stateRef = useRef({ progress, motionOn });
  const pointerRef = useRef({ x: 0, y: 0 });
  const displayedProgress = useRef(progress);

  useEffect(() => {
    stateRef.current = { progress, motionOn };
    renderRef.current?.();
  }, [progress, motionOn]);

  useEffect(() => {
    const host = hostRef.current;
    const sharesPortfolio = passageOnly && Boolean(surface);
    let canvas = sharesPortfolio ? null : document.createElement("canvas");
    if (canvas) host.append(canvas);
    host.classList.remove("scene-failed");

    let resolveOwner;
    const owner = !passageOnly && surface
      ? { ready: new Promise((resolve) => { resolveOwner = resolve; }) }
      : null;
    if (owner) surface.current = owner;

    let scene;
    let frame = 0;
    let visible = true;
    let disposed = false;
    let lastTime = 0;
    let mobileDeadline = -Infinity;
    let animationTime;
    let contextLost = false;
    let densityReady = !passageOnly;
    let painted = false;
    let warmed = false;
    let sharedOwner;
    let borrowed = false;
    let returning = false;
    let release;
    const pointer = { x: 0, y: 0 };
    onPassageStatus?.("loading");
    const noPointer = { x: 0, y: 0 };

    const resetFrameClock = () => {
      lastTime = 0;
      mobileDeadline = -Infinity;
    };

    const failToPoster = () => {
      if (disposed) return;
      host.classList.add("scene-failed");
      onPassageStatus?.("fallback");
    };

    const resize = () => {
      if (!scene || borrowed || returning || (sharesPortfolio && !release)) return;
      const size = passageOnly ? host : null;
      scene.resize(size?.clientWidth ?? window.innerWidth, size?.clientHeight ?? window.innerHeight);
      requestRender();
    };

    const render = (now, repeat = true) => {
      frame = 0;
      if (disposed || borrowed || returning || (sharesPortfolio && !release) || !densityReady || !visible || document.hidden || contextLost || !scene) return;
      const { progress: target, motionOn: moving } = stateRef.current;
      if (mobile && moving) {
        const interval = 1000 / 30;
        if (repeat && now < mobileDeadline - 0.75) {
          frame = requestAnimationFrame(render);
          return;
        }
        mobileDeadline = Number.isFinite(mobileDeadline)
          ? mobileDeadline + interval * (1 + Math.max(0, Math.floor((now - mobileDeadline) / interval)))
          : now + interval;
      }

      const frameMs = moving && lastTime ? now - lastTime : 0;
      const dt = frameMs ? Math.min(0.05, frameMs / 1000) : 1 / 60;
      lastTime = moving ? now : 0;
      if (animationTime === undefined) animationTime = now / 1000;
      if (moving && frameMs) animationTime += dt;
      const current = displayedProgress.current;
      const smooth = moving && (passageOnly || Math.abs(target - current) < 0.12);
      const next = smooth ? current + (target - current) * (1 - Math.exp(-dt * 14)) : target;
      if (!scene.inspectionActive) displayedProgress.current = Math.abs(next - target) < 0.00005 ? target : next;
      let view = moving ? pointerRef.current : noPointer;
      if (passageOnly && moving && !scene.inspectionActive) {
        const blend = 1 - Math.exp(-dt * 18);
        pointer.x += (view.x - pointer.x) * blend;
        pointer.y += (view.y - pointer.y) * blend;
        view = pointer;
      }
      if (passageOnly && !warmed) {
        scene.warm();
        warmed = true;
      }
      scene.draw(displayedProgress.current, view,
        moving ? animationTime : 0, !moving, frameMs);
      if (passageOnly && !painted) {
        painted = true;
        onPassageStatus?.("ready");
      }
      if (moving && repeat && !frame) frame = requestAnimationFrame(render);
    };

    const requestRender = () => {
      if (!frame && !disposed && !borrowed && !returning && (!sharesPortfolio || release) && densityReady && visible && !document.hidden && !contextLost) frame = requestAnimationFrame(render);
    };

    renderRef.current = requestRender;

    const handlePointerMove = (event) => {
      if (!canvas || borrowed || returning || event.pointerType === "touch" || !stateRef.current.motionOn) return;
      const bounds = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: ((event.clientX - bounds.left) / Math.max(bounds.width, 1) - 0.5) * 2,
        y: -(((event.clientY - bounds.top) / Math.max(bounds.height, 1) - 0.5) * 2),
      };
      requestRender();
    };

    const handleContextLost = (event) => {
      event.preventDefault();
      contextLost = true;
      scene?.closeInspector?.();
      stopRendering();
      failToPoster();
    };

    const handleContextRestored = () => {
      if (!scene) return;
      contextLost = false;
      host.classList.remove("scene-failed");
      if (passageOnly) {
        painted = false;
        warmed = false;
        if (densityReady) activatePassage();
      } else requestRender();
    };

    const stopRendering = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      resetFrameClock();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) stopRendering();
      else if (passageOnly && densityReady && !painted) activatePassage();
      else requestRender();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) requestRender();
      else stopRendering();
    });
    observer.observe(host);

    const pointerSurface = passageOnly ? host.closest(".uncharted-stage") : host;
    pointerSurface?.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("resize", resize);
    const stageObserver = passageOnly ? new ResizeObserver(resize) : null;
    stageObserver?.observe(host);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const restore = () => {
      if (returning || !release) return;
      // Draw and hold the last passage frame before the live canvas goes back.
      stopRendering();
      if (painted && !contextLost) {
        render(performance.now(), false);
        holdFrame(canvas, host);
      }
      returning = true;
      release.restore();
      release = null;
    };
    const transition = { restore, settle: () => release?.dropStill() };
    if (handoff) handoff.current = transition;

    const activatePassage = () => {
      if (document.hidden || returning) return;
      if (scene.renderer.getContext().isContextLost()) {
        contextLost = true;
        failToPoster();
        return;
      }
      if (sharedOwner && !release) release = sharedOwner.borrow(host);
      if (sharedOwner && !release) {
        failToPoster();
        return;
      }
      resize();
    };

    const loadScene = passageOnly
      ? loadPassageScene().then(({ createPassageScene }) => createPassageScene)
      : import("./scene/createJourneyScene.js").then(({ createJourneyScene }) => createJourneyScene);
    const rendererOwner = sharesPortfolio ? surface.current?.ready : null;
    Promise.all([loadScene, rendererOwner]).then(([createScene, shared]) => {
      if (disposed) return;
      if (sharesPortfolio && !shared) {
        failToPoster();
        return;
      }
      sharedOwner = shared;
      canvas ??= shared.canvas;
      canvas.addEventListener("webglcontextlost", handleContextLost, false);
      canvas.addEventListener("webglcontextrestored", handleContextRestored, false);
      scene = createScene(canvas, failToPoster, {
        mobile, requestRender,
        sharedRenderer: shared?.renderer,
        controls: passageOnly ? host.closest("dialog").querySelector(".uncharted-encounter") : undefined,
        onPassageReady: passageOnly ? (ready) => {
          if (!ready) {
            failToPoster();
            return;
          }
          densityReady = true;
          activatePassage();
        } : undefined,
      });
      if (owner) resolveOwner({
        canvas, renderer: scene.renderer,
        borrow(destination) {
          if (disposed || borrowed) return undefined;
          stopRendering();
          if (!contextLost) render(performance.now(), false);
          const still = holdFrame(canvas, host);
          borrowed = true;
          destination.append(canvas);
          const giveBack = () => {
            if (disposed) return;
            host.append(canvas);
            still.remove();
            borrowed = false;
            resize();
            stopRendering();
            render(performance.now(), false);
            requestRender();
          };
          return { restore: giveBack, dropStill: () => still.remove() };
        },
      });
      if (passageOnly) scene.prepare();
      else resize();
    }).catch(() => {
      resolveOwner?.(null);
      failToPoster();
    });

    return () => {
      disposed = true;
      renderRef.current = null;
      if (handoff?.current === transition) handoff.current = null;
      resolveOwner?.(null);
      if (owner && surface.current === owner) surface.current = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      stageObserver?.disconnect();
      canvas?.removeEventListener("webglcontextlost", handleContextLost);
      canvas?.removeEventListener("webglcontextrestored", handleContextRestored);
      pointerSurface?.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      release?.restore();
      scene?.dispose();
      if (!sharesPortfolio) {
        scene?.renderer.forceContextLoss();
        canvas?.remove();
      }
    };
  }, [mobile, passageOnly, onPassageStatus, surface, handoff]);

  const showNebula = passageOnly && progress >= 0.64;
  return (
    <>
      <div ref={hostRef} className="world-scene" data-nebula={showNebula ? "" : undefined} aria-hidden="true">
        {!passageOnly && <img className="world-scene__fallback" src="/images/portrait-front.png" alt="" />}
      </div>
      {passageOnly && (
        <a className="nebula-detail-credit" href="https://www.eso.org/public/images/eso0926a/" target="_blank" rel="noreferrer">
          Dust detail: ESO · adapted
        </a>
      )}
    </>
  );
}
