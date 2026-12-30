import profilePicture from '../data/images/profilePicture.jpg';
import { Nameplate } from './Nameplate';
import { NOW, TODAY, ISSUE_NO } from '../data/edition';

export function FrontPage() {
  return (
    <div className="front-page">
      <header className="masthead">
        <Nameplate />
        <p className="motto">&ldquo;All the code that&rsquo;s fit to ship&rdquo;</p>
        <div className="datebar">
          <span>{TODAY}</span>
          <span>Vol. {NOW.getFullYear()} &middot; No. {ISSUE_NO}</span>
          <span>Mississauga, Ontario &middot; Canada</span>
        </div>
      </header>

      <section className="lead" aria-label="Introduction">
        <header>
          <p className="deck">
            Waterloo &times; Wilfrid Laurier alumni building practical, intelligent software across AI, fintech, healthcare, and mobile
          </p>
        </header>
        <div className="lead-grid">
          <div className="story j">
            <p>
              I am a Computer Science and Business Administration graduate of the University of Waterloo and
              Wilfrid Laurier University, and a software engineer with a taste for technology that is practical,
              intelligent and easy to use.
            </p>
            <p>
              My interests run to AI, machine learning, fintech and software engineering. Across internships,
              hackathons and personal projects I have built full-stack apps, mobile features, data-driven tools and
              AI-powered products, from a Java analytics router to an on-device news sentiment engine.
            </p>
            <p>
              I spent three co-op terms at CIBC working on iOS and application development. Enquiries are welcome;
              see <a href="#contact">Contact</a>.
            </p>
          </div>
          <figure>
            <div className="frame">
              <img src={profilePicture} alt="Nicholas Rebello" />
            </div>
            <figcaption>Me on the E5 bridge at Waterloo, 2025</figcaption>
          </figure>
        </div>
      </section>
    </div>
  );
}
