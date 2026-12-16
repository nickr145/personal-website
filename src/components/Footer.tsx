interface FooterProps {
  onInkTrigger: () => void;
}

export function Footer({ onInkTrigger }: FooterProps) {
  return (
    <footer id="contact" className="np-section contact">
      <div className="section-head">
        <h2>
          Get In <button className="touch-egg" onClick={onInkTrigger}>Touch</button>
        </h2>
        <p>Available for opportunities &amp; inquiries</p>
      </div>
      <div className="decree">
        <p>
          Hiring a developer? Have a problem worth solving? Wish to report a bug in this very newspaper?
          Reach the author directly.
        </p>
        <ul className="contact-list">
          <li><b>Email</b> <a href="mailto:nicholas.rebello@gmail.com">nicholas.rebello@gmail.com</a></li>
          <li><b>GitHub</b> <a href="https://github.com/nickr145" target="_blank" rel="noopener noreferrer">github.com/nickr145</a></li>
          <li><b>LinkedIn</b> <a href="https://linkedin.com/in/nicholas-rebello-82609112b/" target="_blank" rel="noopener noreferrer">nicholas-rebello</a></li>
        </ul>
      </div>
      <p className="foot">Printed by the Gazette Press &middot; &copy; {new Date().getFullYear()} Nicholas Rebello</p>
      <p className="footer-egg-hint" aria-hidden="true">↑ ↑ ↓ ↓ ← → ← → B A</p>
      <p className="footer-mobile-hint" aria-hidden="true">on mobile? try tapping "Touch" :3</p>
    </footer>
  );
}
