import { TagCloud } from './TagCloud';
import { Tomes } from './Tomes';
import { writings } from '../data/writings';

interface WritingsSectionProps {
  onOpenWriting: (slug: string) => void;
}

export function WritingsSection({ onOpenWriting }: WritingsSectionProps) {
  const featured = writings.filter(w => w.featured);

  return (
    <Tomes className="writings-list">
      {featured.map(writing => (
        <div key={writing.slug} className="writing-row tome">
          <span className="writing-row-date">{writing.date}</span>
          <div className="writing-row-body">
            <a
              className="writing-row-title"
              href={`/writings/${writing.slug}`}
              onClick={(e) => { if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); onOpenWriting(writing.slug); }}
            >
              {writing.title}
            </a>
            <p className="writing-row-summary">{writing.summary}</p>
          </div>
          <TagCloud tags={writing.tags} className="writing-tags" />
        </div>
      ))}
    </Tomes>
  );
}
