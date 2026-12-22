import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Award, AlertCircle, Download, ExternalLink, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import Input from "../../components/common/Input";
import Loader from "../../components/common/Loader";
import CertificateFullViewModal from "../../components/common/CertificateFullViewModal";
import useFetch from "../../hooks/useFetch";
import CertificateGenerator, { extractStudentFromCertificate } from "./CertificateGenerator";
import certificateService from "./certificateService";
import webinarService from "../webinars/webinarService";
import { ROUTES } from "../../utils/constants";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function CertificateList() {
  const [webinarId, setWebinarId] = useState("");
  const [viewingCert, setViewingCert] = useState(null);
  const { data: webinars, loading: loadingW } = useFetch(() => webinarService.list(), [], { initial: [] });
  const { data: certs, loading, error, refetch } = useFetch(() => certificateService.list(webinarId), [webinarId], { skip: !webinarId, initial: [] });

  useEffect(() => {
    if (!webinarId && webinars.length) setWebinarId(webinars[0]._id);
  }, [webinars, webinarId]);

  const webinar = webinars.find((w) => w._id === webinarId);
  const viewingIndex =
    viewingCert && !viewingCert._isSample
      ? certs.findIndex((c) => c._id === viewingCert._id)
      : -1;
  const viewingStudent = viewingCert?._isSample
    ? viewingCert.student
    : extractStudentFromCertificate(viewingCert);

  const canNavigateList = viewingIndex >= 0 && certs.length > 1;
  const handlePrev = canNavigateList
    ? () => setViewingCert(certs[(viewingIndex - 1 + certs.length) % certs.length])
    : undefined;
  const handleNext = canNavigateList
    ? () => setViewingCert(certs[(viewingIndex + 1) % certs.length])
    : undefined;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Certificates</h1>
          <p>Generate IDs for registered students and open WhatsApp Web to attach PDFs.</p>
        </div>
        <div className="toolbar">
          <Input as="select" label="Webinar" value={webinarId} onChange={(e) => setWebinarId(e.target.value)}>
            {webinars.map((w) => (
              <option key={w._id} value={w._id} style={{ color: "#000" }}>
                {w.title}
              </option>
            ))}
          </Input>
        </div>
      </div>

      {loadingW && <Loader />}
      {webinar ? (
        <>
          <CertificateGenerator
            key={webinar._id}
            webinar={webinar}
            certCount={certs?.length || 0}
            certificates={certs}
            onDone={refetch}
            onOpenFullView={(cert) => setViewingCert(cert)}
          />
          {error && (
            <div className="alert error" style={{ marginBottom: "1rem" }}>
              <AlertCircle size={18} /> {error}
            </div>
          )}
          {loading ? (
            <Loader />
          ) : certs.length === 0 ? (
            <div className="card empty">
              <Award size={40} />
              <p>No certificates yet for this webinar.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Certificate ID</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {certs.map((c, i) => (
                    <motion.tr
                      key={c._id}
                      initial={{ opacity: 0, x: -24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: Math.min(i, 14) * 0.035 }}
                    >
                      <td>
                        <div className="cell-main">{c.studentName || c.student?.name}</div>
                        <div className="cell-sub">{c.student?.email}</div>
                      </td>
                      <td>
                        <Link
                          to={`${ROUTES.VERIFY}/${c.certificateId}`}
                          className="gold"
                          style={{ display: "inline-flex", gap: "0.4rem", alignItems: "center" }}
                        >
                          {c.certificateId} <ExternalLink size={13} />
                        </Link>
                      </td>
                      <td>
                        <div className="cert-table-actions">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setViewingCert(c)}
                          >
                            <Eye size={14} /> Full view
                          </button>
                          <a
                            className="btn btn-sm"
                            href={`${API_BASE}/certificates/download/${encodeURIComponent(c.certificateId)}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <Download size={14} /> Download PDF
                          </a>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        !loadingW && (
          <CertificateGenerator
            webinar={null}
            certCount={0}
            onOpenFullView={(cert) => setViewingCert(cert)}
          />
        )
      )}

      <CertificateFullViewModal
        open={Boolean(viewingCert)}
        onClose={() => setViewingCert(null)}
        student={viewingStudent}
        webinar={webinar}
        certificateId={viewingCert?.certificateId || ""}
        onPrev={handlePrev}
        onNext={handleNext}
        positionLabel={canNavigateList ? `${viewingIndex + 1} of ${certs.length}` : ""}
      />
    </>
  );
}
