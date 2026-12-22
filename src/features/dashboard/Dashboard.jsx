import { motion } from "framer-motion";
import { CalendarDays, Users, Award, AlertCircle } from "lucide-react";
import CountUp from "../../components/common/CountUp";
import TiltCard from "../../components/common/TiltCard";
import StatusBadge from "../../components/common/StatusBadge";
import useFetch from "../../hooks/useFetch";
import dashboardService from "./dashboardService";
import { getWebinarStatus } from "../../utils/helpers";

const pct = (a, b) => (b ? Math.min(100, Math.round((a / b) * 100)) : 0);
const sumCertificates = (rows) => rows.reduce((total, row) => total + row.certificates, 0);

export default function Dashboard() {
  const { data, loading, error } = useFetch(() => dashboardService.overview(), []);

  const cards = data && [
    { label: "Webinars", value: data.totals.webinars, icon: CalendarDays },
    { label: "Registrations", value: data.totals.registered, icon: Users },
    { label: "Certificates issued", value: data.totals.certificates, icon: Award },
  ];

  return (
    <>
      <div className="page-head">
        <div><h1>Overview</h1><p>Registrations and certificate delivery across every webinar.</p></div>
      </div>

      {error && <div className="alert error" style={{ marginBottom: "1rem" }}><AlertCircle size={18} /> {error}</div>}

      <div className="stats">
        {loading
          ? Array.from({ length: 4 }, (_, i) => <div key={i} className="skeleton" style={{ height: 150 }} />)
          : cards?.map((c, i) => (
              <motion.div key={c.label} initial={{ opacity: 0, y: 30, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: i * 0.08, type: "spring", stiffness: 140, damping: 16 }}>
                <TiltCard className="stat" max={7}>
                  <div className="ico"><c.icon size={20} /></div>
                  <div className="val"><CountUp value={c.value} /></div>
                  <div className="lbl">{c.label}</div>
                </TiltCard>
              </motion.div>
            ))}
      </div>

      {data && (
        <div className="two-col">
          <div className="card">
            <h3>Webinar performance</h3>
            {data.rows.length === 0 && <p className="muted">No webinars yet. Create one from the Webinars page.</p>}
            {data.rows.map((r, i) => (
              <div className="bar-row" key={r.webinar._id}>
                <div className="top">
                  <span className="name">{r.webinar.title}</span>
                  <StatusBadge status={getWebinarStatus(r.webinar)} />
                </div>
                <div className="cell-sub">{r.registered} registered</div>
                <div className="cell-sub">Certificates {r.certificates}</div>
                <div className="bar-track" style={{ height: 6 }}>
                  <motion.div className="bar-fill mint" initial={{ scaleX: 0 }} animate={{ scaleX: pct(r.sent, r.certificates) / 100 }} transition={{ duration: 1.2, delay: 0.5 + i * 0.12, ease: [0.16, 1, 0.3, 1] }} />
                </div>
              </div>
            ))}
          </div>

          <div className="card">
            <h3>Certificate delivery</h3>
            <p className="muted">{sumCertificates(data.rows)} certificates issued across all webinars.</p>
          </div>
        </div>
      )}
    </>
  );
}
