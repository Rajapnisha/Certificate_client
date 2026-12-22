import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Download, ExternalLink, X } from "lucide-react";
import { Link } from "react-router-dom";
import CertificateCanvas from "./CertificateCanvas";
import { ROUTES } from "../../utils/constants";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function CertificateFullViewModal({
  open,
  onClose,
  student,
  webinar,
  certificateId,
  onPrev,
  onNext,
  positionLabel,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
      if (e.key === "ArrowLeft" && onPrev) onPrev();
      if (e.key === "ArrowRight" && onNext) onNext();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose, onPrev, onNext]);

  const studentDisplay = [student?.title, student?.name].filter(Boolean).join(" ").trim() || "Certificate Preview";
  const downloadUrl = certificateId ? `${API_BASE}/certificates/download/${encodeURIComponent(certificateId)}` : "";

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-scrim cert-full-scrim"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Full view certificate for ${studentDisplay}`}
            className="cert-full-modal"
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
          >
            <div className="cert-full-head">
              <div style={{ minWidth: 0 }}>
                <div className="cert-full-title">{studentDisplay}</div>
                <div className="cert-full-sub">
                  {certificateId ? (
                    <>
                      <span>{certificateId}</span>
                      {positionLabel && <span> · {positionLabel}</span>}
                    </>
                  ) : (
                    <span>Sample preview</span>
                  )}
                </div>
              </div>

              <div className="cert-full-actions">
                {onPrev && (
                  <button type="button" className="icon-btn" onClick={onPrev} aria-label="Previous certificate" title="Previous">
                    <ChevronLeft size={18} />
                  </button>
                )}
                {onNext && (
                  <button type="button" className="icon-btn" onClick={onNext} aria-label="Next certificate" title="Next">
                    <ChevronRight size={18} />
                  </button>
                )}
                {certificateId && (
                  <>
                    <Link
                      to={`${ROUTES.VERIFY}/${encodeURIComponent(certificateId)}`}
                      className="btn btn-secondary btn-sm"
                      onClick={onClose}
                    >
                      <ExternalLink size={14} /> Verify
                    </Link>
                    <a
                      href={downloadUrl}
                      className="btn btn-sm"
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Download size={14} /> Download PDF
                    </a>
                  </>
                )}
                <button type="button" className="icon-btn" onClick={onClose} aria-label="Close full view" title="Close (Esc)">
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="cert-full-stage">
              <CertificateCanvas
                student={student}
                webinar={webinar}
                certificateId={certificateId}
                className="cert-full-canvas"
                ariaLabel={`Certificate for ${studentDisplay}`}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
