import { experiences } from '../data/experiences';
import { Inkwell } from './Inkwell';

export function Experiences() {
  return (
    <ol className="timeline">
      {experiences.map((exp, i) => {
        const bullets = exp.description
          .split('\n')
          .map(l => l.replace(/^[-–]\s*/, '').trim())
          .filter(Boolean);

        return (
          <li key={i} className="tl-item">
            <span className="kicker tl-date">{exp.startDate} to {exp.endDate}</span>
            <div className="tl-body">
              <div className="tl-row">
                <div className={exp.logoDark ? 'tl-logo tl-logo--dark' : 'tl-logo'} style={exp.logoBg ? { background: exp.logoBg } : undefined}>
                  {exp.image
                    ? <img src={exp.image} alt={`${exp.company} logo`} loading="lazy" decoding="async" />
                    : <span>{exp.company}</span>}
                </div>
                <div>
                  <h3>{exp.role}</h3>
                  <p className="where">{exp.company}</p>
                  <p className="j">{exp.summary}</p>
                </div>
              </div>
              <Inkwell sr={`for ${exp.role} at ${exp.company}`} farewell="Mischief managed.">
                {(w) => (
                  <>
                    <ul>
                      {bullets.map((b, j) => <li key={j}><span>{w('•')}</span><span>{w(b)}</span></li>)}
                    </ul>
                    {exp.skills.length > 0 && <p className="tagline">{w(exp.skills.slice(0, 6).join(', '))}</p>}
                  </>
                )}
              </Inkwell>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
