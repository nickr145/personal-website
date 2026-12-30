import { Tomes } from './Tomes';

interface FooterProps {
  onEggTrigger: () => void;
}

export function Footer({ onEggTrigger }: FooterProps) {
  return (
    <footer id="contact" className="np-section contact">
      <div className="section-head">
        <h2>
          Get In <button className="touch-egg" onClick={onEggTrigger}>Touch</button>
        </h2>
        <p>Available for opportunities &amp; inquiries</p>
      </div>
      <Tomes className="decree" item=".letter">
        <p>
          Hiring a developer? Have a problem worth solving? Wish to report a bug in this very newspaper?
          Reach me directly.
        </p>
        <ul className="contact-list">
          <li className="letter"><span className="seal" aria-hidden="true">@</span><b>Email</b> <a href="mailto:nicholas.rebello@gmail.com">nicholas.rebello@gmail.com</a></li>
          <li className="letter"><span className="seal" aria-hidden="true">&lt;/&gt;</span><b>GitHub</b> <a href="https://github.com/nickr145" target="_blank" rel="noopener noreferrer">github.com/nickr145</a></li>
          <li className="letter"><span className="seal" aria-hidden="true">in</span><b>LinkedIn</b> <a href="https://linkedin.com/in/nicholas-rebello-82609112b/" target="_blank" rel="noopener noreferrer">nicholas-rebello</a></li>
        </ul>
      </Tomes>
      <p className="foot">Printed by the Gazette Press &middot; &copy; {new Date().getFullYear()} Nicholas Rebello</p>
      <p className="footer-egg-hint" aria-hidden="true">↑ ↑ ↓ ↓ ← → ← → B A</p>
      <p className="footer-mobile-hint" aria-hidden="true">on mobile? try tapping "Touch" :3</p>
    </footer>
  );
}
