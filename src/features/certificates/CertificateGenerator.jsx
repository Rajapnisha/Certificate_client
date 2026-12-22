import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, MessageCircle, Check, AlertCircle, Maximize2, Download } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import CertificateCanvas, { normalizeCertificateValue } from "../../components/common/CertificateCanvas";
import certificateService from "./certificateService";
import { errorMessage } from "../../utils/helpers";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const extractStudentFromCertificate = (certificate) =>
  certificate
    ? {
        title: certificate.student?.title || certificate.studentTitle || "",
        name: certificate.studentName || certificate.student?.name || "",
        className: certificate.className || certificate.student?.className || "",
        college: normalizeCertificateValue(certificate.college || certificate.student?.college || ""),
        department: normalizeCertificateValue(certificate.department || certificate.student?.department || ""),
        registerNumber: certificate.registerNumber || certificate.student?.registerNumber || "",
      }
    : { title: "", name: "", className: "", college: "", department: "", registerNumber: "" };

/** Two-step control panel: generate certificate records, then open WhatsApp Web to attach the PDFs. */
export default function CertificateGenerator({
  webinar,
  certCount,
  onDone,
  certificates = [],
  onOpenFullView,
}) {
  const [selectedCertId, setSelectedCertId] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [certificateSearch, setCertificateSearch] = useState("");
  const selectedCertificate =
    certificates.find((certificate) => certificate._id === selectedCertId) || certificates[0] || null;
  const previewStudent = extractStudentFromCertificate(selectedCertificate);
  const [busy, setBusy] = useState("");
  const [generated, setGenerated] = useState(null);
  const [sent, setSent] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setSelectedCertId(certificates[0]?._id || "");
  }, [webinar?._id, certificates]);

  const run = async (kind) => {
    if (!webinar?._id) {
      setError("Create and select a webinar before generating certificates");
      return;
    }
    setBusy(kind);
    setError("");
    try {
      if (kind === "generate") {
        const r = await certificateService.generate(webinar._id);
        setGenerated(r.count);
        if (r.count === 0) {
          toast.error("No registered students found for this webinar");
        } else {
          toast.success(`${r.count} certificate${r.count === 1 ? "" : "s"} ready`);
        }
      } else {
        const message = [
          "Cheran Webinar Certificate",
          `Webinar: ${webinar.participatedTitle || webinar.title}`,
          `Certificates: ${certCount || certificates.length}`,
          "Please attach the generated PDF certificates.",
        ].join("\n");
        window.open(`https://wa.me/917708444389?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
        setSent({ ok: certCount || certificates.length, failed: 0 });
        toast.success("WhatsApp Web opened for +91 77084 44389");
      }
      onDone?.();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy("");
    }
  };

  const hasCerts = generated !== null || certCount > 0;
  const openPreview = () => {
    onOpenFullView?.(selectedCertificate || {
      student: previewStudent,
      certificateId: "",
      _isSample: true,
    });
  };

  return (
    <div className="gen-grid">
      <div className="card">
        <h3>Issue certificates</h3>
        {error && (
          <div className="alert error" style={{ marginBottom: "1rem" }}>
            <AlertCircle size={18} /> {error}
          </div>
        )}
        <div className="gen-steps">
          <motion.div className={`gen-step ${generated !== null ? "done" : ""}`} layout>
            <div style={{ display: "flex", gap: "0.9rem", alignItems: "center" }}>
              <span className="num">{generated !== null ? <Check size={18} /> : 1}</span>
              <div>
                <div className="tt">Generate IDs</div>
                <div className="ss">
                  {generated !== null
                    ? `${generated} student certificates ready`
                    : "Creates a certificate ID for every registered student"}
                </div>
              </div>
            </div>
            <Button size="sm" loading={busy === "generate"} onClick={() => run("generate")}>
              <Sparkles size={15} /> Generate
            </Button>
          </motion.div>

          <motion.div className={`gen-step ${sent ? "done" : ""}`} layout style={{ opacity: hasCerts ? 1 : 0.5 }}>
            <div style={{ display: "flex", gap: "0.9rem", alignItems: "center" }}>
              <span className="num">{sent ? <Check size={18} /> : 2}</span>
              <div>
                <div className="tt">WhatsApp PDFs</div>
                <div className="ss">
                  {sent ? "WhatsApp Web opened" : "Opens WhatsApp Web for manual PDF attachment"}
                </div>
              </div>
            </div>
            <Button size="sm" variant="secondary" disabled={!hasCerts} loading={busy === "send"} onClick={() => run("send")}>
              <MessageCircle size={15} /> Open WhatsApp
            </Button>
          </motion.div>
        </div>
        <p className="muted" style={{ fontSize: "0.85rem", marginTop: "1rem" }}>
          Re-running is safe: each student keeps one certificate ID. Sending again retries every certificate.
        </p>
      </div>

      <div className="certificate-preview-wrap">
        <div className="cert-preview-head">
          <div className="certificate-preview-label" style={{ marginBottom: 0 }}>
            Certificate preview
          </div>
          <div className="cert-preview-head-actions">
            {selectedCertificate?.certificateId && (
              <a
                className="btn btn-secondary btn-sm"
                href={`${API_BASE}/certificates/download/${encodeURIComponent(selectedCertificate.certificateId)}`}
                target="_blank"
                rel="noreferrer"
              >
                <Download size={14} /> PDF
              </a>
            )}
            <button type="button" className="btn btn-secondary btn-sm" onClick={openPreview}>
              <Maximize2 size={14} /> Full view
            </button>
          </div>
        </div>

        {certificates.length > 0 && (
          <div className="form-grid two" style={{ marginBottom: ".8rem" }}>
            <Input
              label="Search student name"
              value={studentSearch}
              onChange={(event) => {
                setStudentSearch(event.target.value);
                const query = event.target.value.trim().toLowerCase();
                if (!query) {
                  setSelectedCertId(certificates[0]?._id || "");
                  return;
                }
                const match = certificates.find((certificate) =>
                  `${certificate.studentTitle || certificate.student?.title || ""} ${certificate.studentName || certificate.student?.name || ""}`
                    .toLowerCase()
                    .includes(query)
                );
                if (match?._id) setSelectedCertId(match._id);
              }}
              placeholder="Type student name"
            />
            <Input
              label="Search certificate ID"
              value={certificateSearch}
              onChange={(event) => {
                setCertificateSearch(event.target.value);
                const query = event.target.value.trim().toLowerCase();
                if (!query) {
                  setSelectedCertId(certificates[0]?._id || "");
                  return;
                }
                const match = certificates.find((certificate) =>
                  certificate.certificateId?.toLowerCase().includes(query)
                );
                if (match?._id) setSelectedCertId(match._id);
              }}
              placeholder="Type certificate ID"
            />
          </div>
        )}

        <div className="cert-canvas-frame">
          <CertificateCanvas
            student={previewStudent}
            webinar={webinar}
            certificateId={selectedCertificate?.certificateId || ""}
            onClick={openPreview}
            ariaLabel="Open full view certificate preview"
          />
          <button
            type="button"
            className="cert-canvas-expand-hint"
            onClick={openPreview}
            aria-label="Open full view"
          >
            <Maximize2 size={14} /> Full view
          </button>
        </div>
      </div>
    </div>
  );
}
