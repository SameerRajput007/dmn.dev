import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import WorldScene from "../WorldScene.jsx";
import "./Uncharted.css";

import { armadaStart } from "../scene/hiddenJourney/armadaFlight.js";

const stop = 0.76;

export default function Uncharted({ mobile, motionOn, onClose, surface, onReveal, historyExit }) {
  const dialogRef = useRef(null);
  const handoff = useRef(null);
  const viewportRef = useRef(null);
  const runwayRef = useRef(null);
  const frameRef = useRef(0);
  const exitTimer = useRef(0);
  const exitStarted = useRef(false);
  const [status, setStatus] = useState("loading");
  const [prepared, setPrepared] = useState(false);
  const [position, setPosition] = useState(0);
  const [leaving, setLeaving] = useState(false);

  const resolved = status !== "loading";
  useLayoutEffect(() => {
    if (!resolved) return;
    const dialog = dialogRef.current;
    dialog.showModal();
    onReveal(true);
    if (dialog.dataset.motion === "off") handoff.current?.settle();
    return () => dialog.close();
  }, [resolved, onReveal]);

  useEffect(() => () => {
    cancelAnimationFrame(frameRef.current);
    clearTimeout(exitTimer.current);
  }, []);

  const readPosition = () => {
    if (frameRef.current) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      const distance = runwayRef.current.offsetHeight - viewportRef.current.clientHeight;
      setPosition(distance > 0 ? Math.min(1, Math.max(0, viewportRef.current.scrollTop / distance)) : 0);
    });
  };

  const seek = (next) => {
    const distance = runwayRef.current.offsetHeight - viewportRef.current.clientHeight;
    viewportRef.current.scrollTo({ top: next * distance, behavior: "instant" });
    setPosition(next);
  };

  const leave = useCallback((complete) => {
    if (exitStarted.current) {
      if (complete) {
        clearTimeout(exitTimer.current);
        complete();
      }
      return;
    }
    const finish = complete || onClose;
    if (!motionOn || !resolved) {
      finish();
      return;
    }
    exitStarted.current = true;
    handoff.current?.restore();
    setLeaving(true);
    exitTimer.current = setTimeout(finish, 240);
  }, [motionOn, onClose, resolved]);

  useLayoutEffect(() => {
    if (!resolved) return;
    const transition = { leave, leaving: () => exitStarted.current };
    historyExit.current = transition;
    return () => { if (historyExit.current === transition) historyExit.current = null; };
  }, [historyExit, leave, resolved]);

  const updateStatus = useCallback((next) => {
    setStatus(next);
    if (next === "ready") setPrepared(true);
  }, []);

  const ready = status === "ready";
  const [armadaStill, setArmadaStill] = useState(false);
  const travel = motionOn ? position : armadaStill ? 1 : stop;
  const chapterPosition = position / armadaStart;
  return (
    <dialog ref={dialogRef} className="uncharted" data-motion={motionOn ? "on" : "off"}
      data-leaving={leaving || undefined} data-preparing={!resolved || undefined} aria-label="The Uncharted"
      onAnimationEnd={(event) => {
        if (event.target === dialogRef.current && event.animationName === "uncharted-arrive") handoff.current?.settle();
      }}
      onCancel={(event) => { event.preventDefault(); leave(); }}>
      <div className="uncharted-viewport" ref={viewportRef} onScroll={readPosition}
        data-travel={prepared && motionOn || undefined}>
        <div ref={runwayRef} className="uncharted-runway">
          <div className="uncharted-stage">
            <WorldScene mobile={mobile} progress={travel} motionOn={motionOn}
              passageOnly surface={surface} handoff={handoff} onPassageStatus={updateStatus} />
            <div className="uncharted-shade" aria-hidden="true" />
          </div>
        </div>
      </div>
      <div className="uncharted-encounter" />
      <header className="uncharted-header">
        <button type="button" autoFocus className="uncharted-control" onClick={() => leave()}><span aria-hidden="true">←</span><span>Return to portfolio</span></button>
      </header>
      {status !== "loading" && (
        <div className="uncharted-copy" data-intro={position < 0.1 || undefined}>
          <h1>The Uncharted</h1>
          {status === "fallback" ? <p>The live passage is unavailable on this device.</p> :
            !motionOn ? <>
              <p>{armadaStill ? "The Armada" : "Inside the nebula"}</p>
              <button type="button" className="uncharted-control" onClick={() => setArmadaStill(!armadaStill)}>
                {armadaStill ? "View the nebula" : "View the Armada"}
              </button>
            </> :
              position > 0.97 ? <button type="button" className="uncharted-control" onClick={() => leave()}>Finish passage <span aria-hidden="true">↗</span></button> :
                <p>{chapterPosition < 0.1 ? "Scroll to follow the signal" : chapterPosition < 0.33 ? "Cloud passage" : chapterPosition < 0.64 ? "Adrian flyby" : position < armadaStart ? "Nebula passage" : position < 0.84 ? "Beyond the nebula" : "The Armada"}</p>}
        </div>
      )}
      {ready && motionOn && (
        <label className="uncharted-guide">
          <span>Passage progress</span>
          <input type="range" min="0" max="1000" value={Math.round(position * 1000)}
            onChange={(event) => seek(Number(event.target.value) / 1000)} />
        </label>
      )}
    </dialog>
  );
}
