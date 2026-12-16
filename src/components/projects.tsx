import { Book, chunk } from "./Book";
import { projects, formatProjectDate } from '../data/projects';
import { splitTitle, summaryFor } from '../data/projectSummaries';

function spaNavigate(path: string) {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

const PER_PAGE = 4;

export function Projects() {
  return (
    <Book
      noun="Projects"
      pages={chunk(projects, PER_PAGE).map(group => (
        <div className="projects-grid">
          {group.map((p) => {
            const { name, subtitle } = splitTitle(p.title);
            const paragraphs = p.description?.trim().split(/\n{2,}/) ?? [];
            return (
              <article key={p.title} className="proj">
                {p.image && (
                  <div className="thumb">
                    <img src={p.image} alt="" loading="lazy" decoding="async" />
                  </div>
                )}
                <div>
                  <span className="kicker">{formatProjectDate(p.date)}</span>
                  <h3>{name}</h3>
                  {subtitle && <p className="sub">{subtitle}</p>}
                  <p className="j">{summaryFor(p.title, p.description)}</p>
                  {p.tags.length > 0 && <p className="tagline">{p.tags.slice(0, 4).join(', ')}</p>}
                  <div className="proj-links">
                    {p.repo && (
                      <a className="src" href={p.repo} target="_blank" rel="noopener noreferrer">
                        GitHub<span className="sr-only"> for {name}</span>
                      </a>
                    )}
                    {p.link && (
                      <a className="src" href={p.link} target="_blank" rel="noopener noreferrer">
                        Website<span className="sr-only"> for {name}</span>
                      </a>
                    )}
                    {p.writingSlug && (
                      <a
                        className="src"
                        href={`/writings/${p.writingSlug}`}
                        onClick={(e) => { if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); spaNavigate(`/writings/${p.writingSlug}`); }}
                      >
                        Writing<span className="sr-only"> for {name}</span>
                      </a>
                    )}
                  </div>
                  {paragraphs.length > 0 && (
                    <details className="more">
                      <summary>Full write-up<span className="sr-only"> for {name}</span></summary>
                      {paragraphs.map((para, i) => <p key={i}>{para.trim()}</p>)}
                    </details>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ))}
    />
  );
}
