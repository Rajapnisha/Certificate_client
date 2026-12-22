import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, BadgeCheck, PartyPopper } from "lucide-react";
import StudentForm from "../students/StudentForm";
import webinarService from "../webinars/webinarService";
import Button from "../../components/common/Button";
import Loader from "../../components/common/Loader";
import Confetti from "../../components/common/Confetti";
import useFetch from "../../hooks/useFetch";
import { ROUTES } from "../../utils/constants";
import { formatDate } from "../../utils/helpers";

const PERKS = [
  { icon: Mail, text: "Use the email you will check in with. It is how we find you." },
  { icon: BadgeCheck, text: "Your certificate arrives by email with an ID anyone can verify." },
];

/** Student-facing registration page (the API has no admin sign-up, so "Register" is for webinars). */
export default function Register() {
  const [params] = useSearchParams();
  const [webinarId, setWebinarId] = useState(params.get("webinar") || "");
  const [done, setDone] = useState(null);
  const { data: webinars, loading } = useFetch(() => webinarService.list(), [], { initial: [] });

  return (
    <div className="center-page">
      <Confetti fire={done?.at} />
      <motion.div
        className="card auth-card wide"
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 110, damping: 18 }}
      >
        <div className="auth-aside">
          <div>
            <h2>Save your seat.</h2>
            <p style={{ marginTop: "0.8rem", color: "var(--mist)", opacity: 0.85 }}>One short form now, zero paperwork later.</p>
            <ul>
              {PERKS.map((p, i) => (
                <motion.li key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.15 }}>
                  <p.icon size={20} /> <span>{p.text}</span>
                </motion.li>
              ))}
            </ul>
          </div>
          <Link to={ROUTES.VERIFY} className="muted">Already have a certificate? Verify it</Link>
        </div>

        <div className="auth-form">
          <AnimatePresence mode="wait">
            {done ? (
              <motion.div key="done" className="status-page" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} style={{ paddingTop: "2rem" }}>
                <motion.div className="icon-orb ok" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", delay: 0.15 }}>
                  <PartyPopper size={40} />
                </motion.div>
                <h1>You're in, {done.student.name.split(" ")[0]}!</h1>
                <p>
                  Registered for <strong>{done.webinar?.title}</strong>
                  {done.webinar && <> on {formatDate(done.webinar.date)}</>}.
                </p>
                <Button variant="secondary" onClick={() => setDone(null)}>Register another student</Button>
              </motion.div>
            ) : (
              <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <h1 style={{ fontSize: "2rem", marginBottom: "1.3rem" }}>Webinar registration</h1>
                {loading ? <Loader text="Loading webinars" /> : (
                  <StudentForm
                    webinars={webinars}
                    webinarId={webinarId}
                    onWebinarChange={setWebinarId}
                    onSuccess={(data, webinar) => setDone({ student: data.student, webinar, at: Date.now() })}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
