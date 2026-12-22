import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { Award, ShieldCheck, FileCheck2, CalendarDays, Clock, Search, ArrowRight, UserPlus } from "lucide-react";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import Reveal, { SplitHeadline } from "../components/common/Reveal";
import TiltCard from "../components/common/TiltCard";
import StatusBadge from "../components/common/StatusBadge";
import CertificateShowcase from "../components/common/CertificateShowcase";
import useFetch from "../hooks/useFetch";
import webinarService from "../features/webinars/webinarService";
import { ROUTES } from "../utils/constants";
import { formatDate, getWebinarStatus } from "../utils/helpers";

const TICKER = [
  { icon: CalendarDays, text: "Online webinar registration" },
  { icon: Award, text: "Certificates for every registered student" },
  { icon: ShieldCheck, text: "One ID, publicly verifiable" },
  { icon: FileCheck2, text: "No spreadsheets to chase" },
];

const STEPS = [
  { title: "Register with your email", body: "Pick a webinar and give us the name that should appear on your certificate. That is all the setup there is." },
  { title: "Complete your registration", body: "Choose a webinar and provide your details once. Your registration is saved for the selected session." },
  { title: "Receive a verifiable certificate", body: "Registered students receive a PDF with a unique ID. Employers and colleges can paste that ID on this site to confirm it is real." },
];

function Ticker() {
  const items = [...TICKER, ...TICKER];
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        {items.map((t, i) => <span className="chip" key={i}><t.icon size={16} /> {t.text}</span>)}
      </div>
    </div>
  );
}

function Steps() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 22 });
  return (
    <div className="steps" ref={ref}>
      <div className="steps-line"><motion.div style={{ scaleY }} /></div>
      {STEPS.map((s, i) => (
        <Reveal key={i} className="step" y={50}>
          <motion.span className="step-num" whileInView={{ scale: [0.6, 1.2, 1] }} viewport={{ once: true }} transition={{ duration: 0.6 }}>{i + 1}</motion.span>
          <TiltCard max={4}><h3>{s.title}</h3><p>{s.body}</p></TiltCard>
        </Reveal>
      ))}
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [certId, setCertId] = useState("");
  const { data: webinars, loading } = useFetch(() => webinarService.list(), [], { initial: [] });

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const heroFade = useTransform(scrollYProgress, [0, 0.9], [1, 0.2]);

  const sorted = [...webinars].sort((a, b) => {
    const rank = { open: 0, upcoming: 1, closed: 2 };
    return rank[getWebinarStatus(a)] - rank[getWebinarStatus(b)];
  });

  return (
    <>
      <section className="hero" ref={heroRef}>
        <div className="container inner">
          <motion.div style={{ y: heroY, opacity: heroFade }}>
            <SplitHeadline text="Register. Learn. Walk out certified." delay={0.15} />
            <motion.p className="lead" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
              Register for Cheran webinars online and receive a certificate by email, with an ID anyone can verify.
            </motion.p>
            <motion.div className="cta" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}>
              <Button as={Link} to={ROUTES.REGISTER} size="lg"><UserPlus size={19} /> Register for a webinar</Button>
              <Button as={Link} to={ROUTES.VERIFY} size="lg" variant="secondary">Verify a certificate</Button>
            </motion.div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4, duration: 1, ease: [0.16, 1, 0.3, 1] }}>
            <CertificateShowcase />
          </motion.div>
        </div>
      </section>

      <Ticker />

      <section className="section">
        <div className="container">
          <Reveal className="section-head">
            <h2>From registration to certificate in three moves</h2>
            <p>No sign-in sheets, no photo of a screen, no waiting on someone to send a list.</p>
          </Reveal>
          <Steps />
        </div>
      </section>

      <section className="section" id="webinars">
        <div className="container">
          <Reveal className="section-head">
            <h2>Webinars you can join</h2>
            <p>Upcoming webinar sessions are listed first.</p>
          </Reveal>
          {loading ? (
            <div className="grid-cards">{[0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 250 }} />)}</div>
          ) : sorted.length === 0 ? (
            <div className="card muted">No webinars are scheduled right now. Check back soon.</div>
          ) : (
            <div className="grid-cards">
              {sorted.map((w, i) => {
                const status = getWebinarStatus(w);
                return (
                  <Reveal key={w._id} delay={Math.min(i, 5) * 0.08}>
                    <TiltCard className="w-card">
                      <StatusBadge status={status} />
                      <h3>{w.title}</h3>
                      <p className="desc">{w.description || "Join this live webinar."}</p>
                      <div className="meta">
                        <span><CalendarDays size={15} /> {formatDate(w.date)}</span>
                        {w.startTime && <span><Clock size={15} /> {w.startTime}{w.endTime && ` – ${w.endTime}`}</span>}
                      </div>
                      <Button as={Link} to={`${ROUTES.REGISTER}?webinar=${w._id}`} size="sm" variant={status === "closed" ? "secondary" : "primary"}>
                        {status === "closed" ? "Registration" : "Register"} <ArrowRight size={16} />
                      </Button>
                    </TiltCard>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal>
            <div className="card verify-strip">
              <div>
                <h3>Holding a Cheran certificate?</h3>
                <p className="muted" style={{ marginTop: "0.4rem" }}>Paste its ID to confirm who earned it and for which webinar.</p>
              </div>
              <form className="verify-form" onSubmit={(e) => { e.preventDefault(); if (certId.trim()) navigate(`${ROUTES.VERIFY}/${encodeURIComponent(certId.trim())}`); }}>
                <Input label="Certificate ID" value={certId} onChange={(e) => setCertId(e.target.value)} />
                <Button type="submit"><Search size={18} /> Verify</Button>
              </form>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
