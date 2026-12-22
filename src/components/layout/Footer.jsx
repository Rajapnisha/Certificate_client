import { Link } from "react-router-dom";
import { BRAND, ROUTES } from "../../utils/constants";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container inner">
        <span>© {new Date().getFullYear()} {BRAND}. Certificates carry a verifiable ID.</span>
        <nav aria-label="Footer" style={{ display: "flex", gap: "1.2rem", flexWrap: "wrap", justifyContent: "flex-end" }}>
          <Link to={ROUTES.REGISTER}>Register</Link>
          <Link to={ROUTES.VERIFY}>Verify</Link>
          <Link to={ROUTES.ADMIN_LOGIN}>Admin login</Link>
        </nav>
      </div>
    </footer>
  );
}
