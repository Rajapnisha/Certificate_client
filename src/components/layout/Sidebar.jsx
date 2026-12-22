import { NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { LayoutDashboard, CalendarDays, Users, Award, LogOut, Home } from "lucide-react";
import logo from "../../assets/images/logo.png";
import Button from "../common/Button";
import useAuth from "../../hooks/useAuth";
import { BRAND, ROUTES } from "../../utils/constants";
import { cn } from "../../utils/helpers";

const ITEMS = [
  { to: ROUTES.ADMIN, label: "Overview", icon: LayoutDashboard, end: true },
  { to: ROUTES.ADMIN_WEBINARS, label: "Webinars", icon: CalendarDays },
  { to: ROUTES.ADMIN_STUDENTS, label: "Students", icon: Users },
  { to: ROUTES.ADMIN_CERTIFICATES, label: "Certificates", icon: Award },
];

export default function Sidebar({ open, onNavigate }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <aside className={cn("sidebar", open && "open")}>
      <div className="brand"><img src={logo} alt="" />{BRAND}</div>

      <nav className="side-nav">
        {ITEMS.map((it, i) => (
          <motion.div key={it.to} initial={{ x: -24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 + i * 0.07 }}>
            <NavLink to={it.to} end={it.end} onClick={onNavigate} className={({ isActive }) => cn("side-link", isActive && "active")}>
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="side-pill" className="pill" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
                  <it.icon size={19} /> {it.label}
                </>
              )}
            </NavLink>
          </motion.div>
        ))}
      </nav>

      <div className="side-bottom">
        <NavLink to={ROUTES.HOME} className="side-link"><Home size={19} /> Public site</NavLink>
        <div className="admin-chip muted" title={admin?.email}>{admin?.email}</div>
        <Button variant="secondary" size="sm" block magnetic={false} onClick={() => { logout(); navigate(ROUTES.LOGIN); }}>
          <LogOut size={16} /> Sign out
        </Button>
      </div>
    </aside>
  );
}
