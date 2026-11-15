export default function ChapterNav({ chapters, active, progress = 0, positions = [], onSelect }) {
  // Map real chapter boundaries onto a balanced visual rail.
  const stops = chapters.map((_, index) => index === 0 ? 0 : (index + 0.35) / (chapters.length - 1 + 0.35));
  const boundaries = chapters.map((_, index) => index === 0 ? 0 : Math.max(0, (positions[index] ?? index / (chapters.length - 1)) - (positions[1] ?? 0) / 2));
  let railProgress = stops[stops.length - 1] ?? 0;
  for (let index = 1; index < boundaries.length; index++) {
    if (progress < boundaries[index]) {
      const fraction = (progress - boundaries[index - 1]) / Math.max(0.000001, boundaries[index] - boundaries[index - 1]);
      railProgress = stops[index - 1] + (stops[index] - stops[index - 1]) * Math.max(0, Math.min(1, fraction));
      break;
    }
  }
  const distance = (progress * 1000000).toFixed(3);
  return (
    <nav className="chapter-nav journey-rail" aria-label="Journey chapters">
      <span className="chapter-nav__caption">JOURNEY</span>
      <ol style={{ "--rail-progress": railProgress }}>
        {chapters.map((chapter, index) => (
          <li key={chapter.id} style={{ "--stop": stops[index] * 100 + "%" }}>
            <a href={`#${chapter.id}`}
              aria-label={`${active === index ? `${index + 1} ` : ""}${chapter.name}`}
              aria-current={active === index ? "step" : undefined}
              className={active === index ? "is-active" : index < active ? "is-passed" : ""}
              onClick={(event) => { event.preventDefault(); onSelect(index); }}>
              <span className="chapter-nav__dot" aria-hidden="true"><span>{active === index ? index + 1 : ""}</span></span>
              <span className="chapter-nav__label">{chapter.name}</span>
            </a>
          </li>
        ))}
      </ol>
      <span className="journey-rail__distance" aria-hidden="true"><strong>{distance}</strong><small>LIGHTYEARS / SIM.</small></span>
    </nav>
  );
}
