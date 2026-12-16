import { Link } from "react-router";

const Footer = () => (
  <footer>
    <div className="brand inverse">
      <span className="brand-mark">極</span>
      <span>
        <strong>KIHON</strong>
        <small>droga do egzaminu</small>
      </span>
    </div>
    <div className="footer-copy">
      <p>
        Ucz się świadomie. Trenuj wytrwale. <strong>Osu.</strong>
      </p>
      <p className="footer-ownership">© 2026 Adrian Wzorek.</p>
    </div>
    <div className="footer-links">
      <Link to="/kontakt">Zgłoś pomysł lub poprawkę</Link>
    </div>
  </footer>
);

export default Footer;
