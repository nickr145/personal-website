import { useState } from 'preact/hooks';
import { projects, formatProjectDate } from '../data/projects';

function spaNavigate(path: string) {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

interface ProjectsCollectionProps {
  onBack: () => void;
}

export function ProjectsCollection({ onBack }: ProjectsCollectionProps) {
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [showAllTags, setShowAllTags] = useState(false);

  // Case-insensitive: "Python" and "python" are one filter. Most-used tags come first.
  const counts = new Map<string, { label: string; n: number }>();
  projects.forEach(p => new Set(p.tags.map(t => t.toLowerCase())).forEach(key => {
    const label = p.tags.find(t => t.toLowerCase() === key)!;
    const prev = counts.get(key);
    counts.set(key, { label: prev?.label ?? label, n: (prev?.n ?? 0) + 1 });
  }));
  const allTags = [...counts.entries()]
    .sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0]))
    .map(([key, v]) => ({ key, label: v.label }));
  const TOP_TAGS = 12;
  // Keep the active filter visible even when it sits outside the collapsed top list.
  const visibleTags = showAllTags
    ? allTags
    : allTags.filter((t, i) => i < TOP_TAGS || t.key === activeTag);
  const filtered = activeTag
    ? projects.filter(p => p.tags.some(t => t.toLowerCase() === activeTag))
    : projects;

  return (
    <main id="main" tabIndex={-1} className="layout-root">
      <div className="projects-collection-header">
        <button
          className="back-button"
          onClick={onBack}
          aria-label="Go back"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" xmlns="http://www.w3.org/2000/svg">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          <span>Back</span>
        </button>
        <h1>All Projects</h1>
      </div>

      <div className="projects-collection-container">
        <div className="tag-filter-row">
          <span className="tag-filter-label">Filter:</span>
          <button
            className={`tag-filter-btn${!activeTag ? ' active' : ''}`}
            onClick={() => setActiveTag(null)}
          >
            All
          </button>
          {visibleTags.map(tag => (
            <button
              key={tag.key}
              className={`tag-filter-btn${activeTag === tag.key ? ' active' : ''}`}
              aria-pressed={activeTag === tag.key}
              onClick={() => setActiveTag(t => t === tag.key ? null : tag.key)}
            >
              {tag.label}
            </button>
          ))}
          <button
            className="tag-filter-btn tag-filter-more"
            aria-expanded={showAllTags}
            onClick={() => setShowAllTags(s => !s)}
          >
            {showAllTags ? 'Show fewer' : `More (${allTags.length - TOP_TAGS})`}
          </button>
        </div>

        <table className="projects-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Project</th>
              <th>Built with</th>
              <th>Link</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((project, idx) => (
              <tr key={idx}>
                <td className="year-cell">{formatProjectDate(project.date)}</td>
                <td className="project-name-cell">{project.title}</td>
                <td className="tags-cell">
                  <div className="tags-container">
                    {[...new Set(project.tags.map(t => t.toLowerCase()))].map(key => (
                      <span key={key} className="tag">{project.tags.find(t => t.toLowerCase() === key)}</span>
                    ))}
                  </div>
                </td>
                <td className="link-cell">
                  {project.repo && (
                    <a
                      href={project.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-icon"
                      aria-label={`View ${project.title} repository`}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" xmlns="http://www.w3.org/2000/svg">
                        <path d="M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  )}
                  {project.writingSlug && (
                    <button
                      className="link-icon"
                      onClick={() => spaNavigate(`/writings/${project.writingSlug}`)}
                      aria-label={`Read writing for ${project.title}`}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 20h9" />
                        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                      </svg>
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <p style={{ fontFamily: 'Source Serif 4, serif', color: 'var(--ink-fade)', padding: '2rem 0', textAlign: 'center' }}>
            No projects match that tag.
          </p>
        )}
      </div>
    </main>
  );
}
