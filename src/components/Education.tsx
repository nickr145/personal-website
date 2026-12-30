import { educationEntries } from '../data/education';
import { courses } from '../data/courses';
import { Inkwell } from './Inkwell';

export function Education() {
  return (
    <div className="education-list">
      {educationEntries.map((entry, i) => (
        <article key={i} className="education-article">
          <div className="education-period">{entry.period}</div>

          <div className="education-content">
            <h3 className="education-degree">{entry.degree}</h3>
            <div className="education-institution">{entry.institution}</div>

            <Inkwell sr={`at ${entry.institution}`} open="Show courses" close="Close courses" farewell="Mischief managed.">
              {(w) => (
                <ul className="course-list">
                  {courses.filter((c) => c.school === entry.school).map((c) => (
                    <li key={c.code}>
                      <b>{w(c.code)}</b>
                      <span><em>{w(c.title)}</em> <small>{w(c.note)}</small></span>
                    </li>
                  ))}
                </ul>
              )}
            </Inkwell>
          </div>
        </article>
      ))}
    </div>
  );
}
