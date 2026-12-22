import { useState } from "react";
import { useOutlet } from "react-router-dom";
import { Menu } from "lucide-react";
import Sidebar from "./Sidebar";
import { BRAND } from "../../utils/constants";

export default function DashboardLayout() {
  const [open, setOpen] = useState(false);
  const outlet = useOutlet();

  return (
    <div className="dash">
      <Sidebar open={open} onNavigate={() => setOpen(false)} />
      {open && <div className="sidebar-scrim" onClick={() => setOpen(false)} />}
      <main className="dash-main">
        <div className="dash-top">
          <strong style={{ fontFamily: "var(--font-display)", fontSize: "1.2rem" }}>{BRAND}</strong>
          <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={18} /></button>
        </div>
        <div>{outlet}</div>
      </main>
    </div>
  );
}
