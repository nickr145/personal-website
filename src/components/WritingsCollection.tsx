import { TagCloud } from './TagCloud';
import { Tomes } from './Tomes';
import { writings } from '../data/writings';

interface WritingsCollectionProps {
  onOpenWriting: (slug: string) => void;
  onBack: () => void;
}

export function WritingsCollection({ onOpenWriting, onBack }: WritingsCollectionProps) {
  return (
    <main id="main" tabIndex={-1} className="layout-root">
      <div className="projects-collection-header">
        <button
          className="back-button"
          onClick={onBack}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          <span>Back</span>
        </button>
        <h1>All Writings</h1>
      </div>

      <div className="projects-collection-container">
        <Tomes className="writings-collection-list">
          {writings.map(writing => (
            <div key={writing.slug} className="writing-collection-row tome">
              <span className="writing-collection-date">{writing.date}</span>
              <div className="writing-collection-body">
                <a
              className="writing-collection-title"
              href={`/writings/${writing.slug}`}
              onClick={(e) => { if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); onOpenWriting(writing.slug); }}
            >
              {writing.title}
            </a>
                <p className="writing-collection-summary">{writing.summary}</p>
              </div>
              <TagCloud tags={writing.tags} className="writing-tags" />
            </div>
          ))}
        </Tomes>

        {writings.length === 0 && (
          <p style={{ fontFamily: 'Source Serif 4, serif', color: 'var(--ink-fade)', padding: '2rem 0', textAlign: 'center' }}>
            No writings yet.
          </p>
        )}
      </div>
    </main>
  );
}
