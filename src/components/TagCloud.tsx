// Tags are ordered by importance in the data; earlier tags render larger.
// `max` keeps the cloud short on the home page (the full list lives on the All Projects page).
export function TagCloud({ tags, className = '', max }: { tags: string[]; className?: string; max?: number }) {
  const shown = max ? tags.slice(0, max) : tags;
  const n = shown.length;
  const xl = Math.max(2, Math.round(n * 0.15));
  const lg = xl + Math.max(2, Math.round(n * 0.3));
  return (
    <div className={`tag-cloud ${className}`.trim()}>
      {shown.map((tag, i) => (
        <span key={tag} className={`cloud-tag cloud-tag--${i < xl ? 'xl' : i < lg ? 'lg' : 'sm'}`}>
          {tag}
        </span>
      ))}
    </div>
  );
}
