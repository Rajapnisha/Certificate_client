import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search, Award, ShieldX } from "lucide-react";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import certificateService from "./certificateService";
import { ROUTES } from "../../utils/constants";
import { formatDate } from "../../utils/helpers";

export default function VerifyCertificate() {
  const { certificateId } = useParams();
  const navigate = useNavigate();
  const [id, setId] = useState(certificateId || "");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const run = async (value) => {
    const clean = value.trim();
    if (!clean) return;
    setLoading(true);
    setResult(null);
    try {
      setResult(await certificateService.verify(clean));
    } catch (err) {
      setResult(err.response?.data || { valid: false, message: "Could not reach the server" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (certificateId) run(certificateId); /* eslint-disable-next-line */ }, [certificateId]);

  const submit = (e) => {
    e.preventDefault();
    const clean = id.trim();
    if (clean === certificateId) run(clean);
    else navigate(`${ROUTES.VERIFY}/${encodeURIComponent(clean)}`);
  };

  return (
    <div className="center-page">
      <motion.div className="card auth-card status-page" style={{ width: "min(560px,100%)" }} initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }}>
        <div className="icon-orb gold"><Award size={38} /></div>
        <h1>Verify a certificate</h1>
        <p>Paste the certificate ID printed on the PDF.</p>
        <form onSubmit={submit} className="verify-form" style={{ maxWidth: "none" }}>
          <Input label="Certificate ID (CHERAN-XXXXXXXXXX)" value={id} onChange={(e) => setId(e.target.value)} required />
          <Button type="submit" loading={loading}><Search size={18} /> Verify</Button>
        </form>

        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              key={result.certificateId || result.message}
              className={`verify-result ${result.valid ? "valid" : ""}`}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              {result.valid ? (
                <>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.8rem" }}>
                    <motion.div className="seal" initial={{ scale: 3, rotate: -50, opacity: 0 }} animate={{ scale: 1, rotate: -8, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 14 }}>
                      <Award size={24} />
                    </motion.div>
                    <div>
                      <strong style={{ color: "var(--mint)", fontSize: "1.2rem" }}>Valid certificate</strong>
                      <div className="muted" style={{ fontSize: "0.85rem" }}>Issued by Cheran Webinars</div>
                    </div>
                  </div>
                  <dl>
                    <dt>Awarded to</dt><dd>{result.studentName}</dd>
                    <dt>Webinar</dt><dd>{result.webinarTitle}</dd>
                    <dt>Date</dt><dd>{formatDate(result.webinarDate)}</dd>
                    <dt>ID</dt><dd>{result.certificateId}</dd>
                  </dl>
                </>
              ) : (
                <div style={{ display: "flex", gap: "0.8rem", alignItems: "center", color: "var(--coral)" }}>
                  <ShieldX size={30} />
                  <div><strong>Not found</strong><div className="muted" style={{ fontSize: "0.9rem" }}>{result.message || "No certificate matches this ID."}</div></div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
