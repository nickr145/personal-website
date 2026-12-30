import type { ComponentChildren } from 'preact';

interface SectionHeadProps {
  title: string;
  /** Italic line set opposite the title. */
  tagline: string;
  /** Optional button, such as "View all". */
  action?: ComponentChildren;
}

export function SectionHead({ title, tagline, action }: SectionHeadProps) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      <p>{tagline}</p>
      {action}
    </div>
  );
}
