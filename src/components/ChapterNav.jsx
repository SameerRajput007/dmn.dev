export default function ChapterNav({ chapters, active, onSelect }) {
  return (
    <nav className="chapter-nav" aria-label="Journey chapters">
      <span className="chapter-nav__caption">JOURNEY</span>
      <ol>
        {chapters.map((chapter, index) => (
          <li key={chapter.id}>
            <a
              href={`#${chapter.id}`}
              aria-label={`Chapter ${chapter.number}: ${chapter.name}`}
              aria-current={active === index ? "step" : undefined}
              className={active === index ? "is-active" : ""}
              onClick={(event) => { event.preventDefault(); onSelect(index); }}
            >
              <span className="chapter-nav__dot" />
              <span className="chapter-nav__label">{chapter.name}</span>
            </a>
          </li>
        ))}
      </ol>
      <span className="chapter-nav__count">{String(active + 1).padStart(2, "0")} <i>/</i> {String(chapters.length).padStart(2, "0")}</span>
    </nav>
  );
}
