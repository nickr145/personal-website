import profilePicture from '../data/images/profilePicture.jpg';

const NOW = new Date();
const TODAY = NOW.toLocaleDateString('en-GB', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});
// Issue number = day of the year, so every day is a fresh edition.
const ISSUE_NO = Math.floor((NOW.getTime() - new Date(NOW.getFullYear(), 0, 0).getTime()) / 86400000);

export function FrontPage() {
  return (
    <div className="front-page">
      <header className="masthead">
        {/* Each letter drifts on its own delay, like a moving photograph; the label keeps it one name for screen readers. */}
        <h1 className="nameplate" aria-label="Nicholas Rebello">
          {[...'Nicholas Rebello'].map((ch, i) => (
            <span key={i} className="name-ch" aria-hidden="true" style={`--i:${i}`}>
              {ch === ' ' ? ' ' : ch}
            </span>
          ))}
        </h1>
        <p className="motto">&ldquo;All the code that&rsquo;s fit to ship&rdquo;</p>
        <div className="datebar">
          <span>{TODAY}</span>
          <span>Vol. {NOW.getFullYear()} &middot; No. {ISSUE_NO}</span>
          <span>Mississauga, Ontario &middot; Canada</span>
        </div>
      </header>

      <section className="lead" aria-labelledby="lead-h">
        <header>
          <span className="kicker">Front Page &middot; Special Report</span>
          <h2 id="lead-h">Turning complex ideas into useful systems that solve real problems</h2>
          <p className="deck">
            Waterloo graduate builds practical, intelligent software across AI, fintech and mobile, say sources close to the repository
          </p>
          <p className="byline">By Nicholas Rebello, Software Engineer</p>
        </header>
        <div className="lead-grid">
          <div className="story j">
            <p>
              Nicholas Rebello, a Computer Science and Business Administration graduate of the University of Waterloo
              and Wilfrid Laurier University, is a software engineer with a taste for technology that is practical,
              intelligent and easy to use.
            </p>
            <p>
              His interests run to AI, machine learning, fintech and software engineering. Across internships,
              hackathons and personal projects he has built full-stack apps, mobile features, data-driven tools and
              AI-powered products, from a Java analytics router to an on-device news sentiment engine.
            </p>
            <p>
              He spent three co-op terms at CIBC working on iOS and application development. Enquiries are welcome;
              see &ldquo;Contact&rdquo;.
            </p>
          </div>
          <figure>
            <div className="frame">
              <img src={profilePicture} alt="Nicholas Rebello" />
            </div>
            <figcaption>The author, photographed in Ontario. The photograph moves, as is customary.</figcaption>
          </figure>
        </div>
      </section>
    </div>
  );
}
