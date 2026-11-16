// Mobile-only clock: retain fractional frame time instead of resetting the budget
// to each RAF timestamp (which turns a 30fps budget into uneven 20fps on 60Hz).
export function createMobileFrameLoop(draw, { fps = 30, requestFrame = requestAnimationFrame, cancelFrame = cancelAnimationFrame } = {}) {
  const interval = 1000 / fps;
  let frame = 0, active = false, moving = true, dirty = true, disposed = false;
  let last = -Infinity, lastTick = 0, elapsed = 0, settling = false;
  const schedule = () => { if (active && !disposed && !frame) frame = requestFrame(tick); };
  function tick(now) {
    frame = 0;
    if (!active || disposed) return;
    if (dirty || now - last >= interval - .5) {
      const delta = lastTick ? Math.min(.1, Math.max(0, (now - lastTick) / 1000)) : 0;
      lastTick = now;
      if (moving) elapsed += delta;
      last = Number.isFinite(last) && !dirty ? last + Math.max(1, Math.floor((now - last + .5) / interval)) * interval : now;
      dirty = false;
      settling = !!draw({ now, delta, elapsed });
    }
    if (moving || settling || dirty) schedule();
  }
  return {
    invalidate() { dirty = true; schedule(); },
    setMotion(value) { if (moving === value) return; moving = value; dirty = true; schedule(); },
    setActive(value) {
      if (active === value) return;
      active = value;
      if (active) { last = -Infinity; lastTick = 0; dirty = true; schedule(); }
      else { cancelFrame(frame); frame = 0; }
    },
    dispose() { disposed = true; cancelFrame(frame); frame = 0; },
  };
}

// Bound retained orbital contexts. Active scenes are never evicted mid-frame.
export function createSceneRetention(maxIdle = 2) {
  const entries = new Map();
  const trim = () => {
    const idle = [...entries].filter(([, e]) => !e.active);
    while (idle.length > maxIdle) {
      const [key, entry] = idle.shift(); entries.delete(key); entry.dispose();
    }
  };
  return {
    add(key, dispose) { entries.set(key, { active: true, dispose }); },
    setActive(key, active) { const entry = entries.get(key); if (!entry) return; entries.delete(key); entries.set(key, { ...entry, active }); trim(); },
    remove(key) { const entry = entries.get(key); entries.delete(key); entry?.dispose(); },
  };
}
