import { experiences } from '../data/experiences';

export function Experiences() {
  return (
    <div className="briefs">
      {experiences.map((exp, i) => {
        const bullets = exp.description
          .split('\n')
          .map(l => l.replace(/^[-–]\s*/, '').trim())
          .filter(Boolean);

        return (
          <article key={i} className="brief">
            <span className="kicker">{exp.startDate} to {exp.endDate}</span>
            <h3>{exp.role}</h3>
            <p className="where">{exp.company}</p>
            <p className="j">{exp.summary}</p>
            <details className="more">
              <summary>Full details<span className="sr-only"> for {exp.role} at {exp.company}</span></summary>
              <ul>
                {bullets.map((b, j) => <li key={j}>{b}</li>)}
              </ul>
              {exp.skills.length > 0 && <p className="tagline">{exp.skills.slice(0, 6).join(', ')}</p>}
            </details>
          </article>
        );
      })}
    </div>
  );
}
