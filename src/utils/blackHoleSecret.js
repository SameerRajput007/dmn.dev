/**
 * Secret black-hole entrance interaction controller.
 * Opt-in: attach only to the existing black-hole hit target.
 * No DOM mutations or visual redesign; host renders the glimpse/transition.
 */
export function attachBlackHoleSecret(target, {
  onGlimpse = () => {},
  onEnter = () => {},
  scrollThreshold = 0.45,
  scrollTolerance = 0.09,
  glimpseCooldownMs = 9000,
  doubleTapMs = 350,
  getProgress = () => 0,
} = {}) {
  if (!target) throw new Error("Black-hole target is required");
  let disposed = false;
  let hovering = false;
  let lastGlimpse = -Infinity;
  let lastTouch = -Infinity;
  let entered = false;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const onPointerEnter = (e) => { if (e.pointerType !== "touch") { hovering = true; onScroll(); } };
  const onPointerLeave = () => { hovering = false; };
  const onScroll = () => {
    if (disposed || entered || !hovering || reducedMotion.matches) return;
    const progress = getProgress();
    if (!Number.isFinite(progress) || Math.abs(progress - scrollThreshold) > scrollTolerance) return;
    const now = performance.now();
    if (now - lastGlimpse < glimpseCooldownMs) return;
    lastGlimpse = now;
    onGlimpse({ durationMs: 480 });
  };
  const enter = () => {
    if (entered || disposed) return;
    entered = true;
    onEnter({ reducedMotion: reducedMotion.matches });
  };
  const onDoubleClick = (e) => { if (e.detail >= 2) enter(); };
  const onTouchEnd = (e) => {
    if (e.changedTouches.length !== 1) return;
    const now = performance.now();
    if (now - lastTouch <= doubleTapMs) { e.preventDefault(); enter(); }
    lastTouch = now;
  };
  const onKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); enter(); }
  };
  target.addEventListener("pointerenter", onPointerEnter);
  target.addEventListener("pointerleave", onPointerLeave);
  target.addEventListener("dblclick", onDoubleClick);
  target.addEventListener("touchend", onTouchEnd, { passive: false });
  target.addEventListener("keydown", onKeyDown);
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => {
    disposed = true;
    target.removeEventListener("pointerenter", onPointerEnter);
    target.removeEventListener("pointerleave", onPointerLeave);
    target.removeEventListener("dblclick", onDoubleClick);
    target.removeEventListener("touchend", onTouchEnd);
    target.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("scroll", onScroll);
  };
}
