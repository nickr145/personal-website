import { skillCategories } from '../data/skills';

export function Skills() {
  return (
    <dl className="skills">
      {skillCategories.map((cat) => (
        <div key={cat.category}>
          <dt>{cat.category}</dt>
          <dd>{cat.items.join(', ')}</dd>
        </div>
      ))}
    </dl>
  );
}
