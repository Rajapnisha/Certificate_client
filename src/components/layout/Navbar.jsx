import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Menu, X, LayoutDashboard, LogIn } from "lucide-react";
import logo from "../../assets/images/logo.png";
import Button from "../common/Button";
import useAuth from "../../hooks/useAuth";
import { BRAND, ROUTES } from "../../utils/constants";
import { cn } from "../../utils/helpers";

const LINKS = [
  { to: ROUTES.HOME, label: "Home", end: true },
  { to: ROUTES.REGISTER, label: "Register" },
  { to: ROUTES.VERIFY, label: "Verify certificate" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  const { pathname } = useLocation();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 16);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  return (
    <motion.header
      className={cn("navbar", scrolled && "scrolled")}
      initial={{ y: -90, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 120, damping: 18 }}
    >
      <div className="container inner">
        <Link to={ROUTES.HOME} className="brand">
          <motion.img src={logo} alt="" whileHover={{ rotate: 360 }} transition={{ duration: 0.8 }} />
          {BRAND}
        </Link>

        <nav className={cn("nav-links", open && "open")}>
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => cn("nav-link", isActive && "active")}>
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="nav-pill" className="pill" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
                  {l.label}
                </>
              )}
            </NavLink>
          ))}
          {isAuthenticated ? (
            <Button as={Link} to={ROUTES.ADMIN} size="sm" magnetic={false}><LayoutDashboard size={16} /> Dashboard</Button>
          ) : (
            <Button as={Link} to={ROUTES.LOGIN} size="sm" variant="secondary" magnetic={false}><LogIn size={16} /> Admin login</Button>
          )}
        </nav>

        <button className="nav-toggle" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </motion.header>
  );
}
