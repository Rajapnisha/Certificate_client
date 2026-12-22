import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import fallbackLogoUrl from "../../assets/images/logo.png";
import signatureUrl from "../../assets/images/sign.png";

const OFFICIAL_LOGO_URL = "https://cherancolleges.org/assets/images/logo.jpg";
const NAVY = "#1a3b5c";
const BLUE = "#0d4a85";
const MID = "#22567f";
const GOLD = "#f0b929";
const BROWN = "#a97c50";

export const DEFAULT_CERTIFICATE_LAYOUT = {
  page: { width: 841.89, height: 595.28, orientation: "landscape" },
  frame: { x: 29, y: 29, width: 783.89, height: 537.28, lineWidth: 1.2 },
  college: {
    name: "CHERAN COLLEGE FOR WOMEN",
    affiliation: "(AFFILIATED TO BHARATHIAR UNIVERSITY, COIMBATORE)",
    address: "J.J NAGAR, ARASAMPALAYAM POST, TIRUPUR - 641 604. TAMIL NADU",
    contact: "04257 245511   principal@cwc.ac.in   www.cwc.ac.in",
    short: "Cheran College for Women",
    principal: "Dr. Senthil Vadivu Lakshmanan",
  },
  header: {
    logo: { x: 193, y: 48, width: 70, height: 70 },
    details: { x: 273, y: 49, width: 374 },
  },
  title: { certificateY: 156, participationY: 200, underlineY: 222, underlineHalfWidth: 64 },
  body: {
    x: 140,
    width: 561.89,
    nameLabelWidth: 136,
    nameY: 260,
    nameUnderlineX: 284,
    nameUnderlineWidth: 417.89,
    collegeY: 302,
    collegeLabelWidth: 34,
    collegeUnderlineX: 182,
    collegeUnderlineWidth: 262,
    registerLabelX: 456,
    registerLabelWidth: 72,
    registerUnderlineX: 536,
    registerUnderlineWidth: 165.89,
    statementX: 110,
    statementY: 348,
    statementWidth: 621.89,
    statementFontSize: 11,
    statementLineGap: 8,
  },
  signature: {
    x: 291.95,
    y: 438,
    width: 258,
    lineY: 496,
    nameY: 504,
    titleY: 521,
    image: { x: 350.95, y: 438, width: 140, height: 56 },
  },
  certificateId: { x: 490, y: 542, width: 215 },
  corners: { topRightWidth: 270, topRightHeight: 180, bottomLeftWidth: 300, bottomLeftHeight: 205 },
};

let cachedLayoutPromise = null;
function loadLayout() {
  if (!cachedLayoutPromise) {
    cachedLayoutPromise = fetch("/certificate-layout.json")
      .then((res) => (res.ok ? res.json() : DEFAULT_CERTIFICATE_LAYOUT))
      .catch(() => DEFAULT_CERTIFICATE_LAYOUT);
  }
  return cachedLayoutPromise;
}

export const normalizeCertificateValue = (value) => {
  const text = String(value || "").trim().replace(/\s+/g, " ");
  const normalized = text.toLowerCase();
  if (normalized === "cherran college of women") return "Cheran College for Women";
  if (normalized === "coding competion") return "Coding Competition";
  if (normalized === "computer science") return "Computer Science";
  return text;
};

const ordinal = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 100] || s[v] || s[0]);
};

export const formatCertificateDate = (d) => {
  if (!d) return "";
  const x = new Date(d);
  if (!Number.isFinite(x.getTime())) return "";
  const month = x.toLocaleString("en-GB", { month: "long" });
  return `${ordinal(x.getDate())} ${month} ${x.getFullYear()}`;
};

function FitSingleLine({ text, maxSize, minSize = 8, maxWidth, style, underlineY }) {
  const spanRef = useRef(null);
  const [fontSize, setFontSize] = useState(maxSize);

  useLayoutEffect(() => {
    const el = spanRef.current;
    if (!el) return;
    const fit = () => {
      const available = Math.max(0, maxWidth - 8);
      let size = maxSize;
      el.style.fontSize = `${size}px`;
      while (size > minSize && el.offsetWidth > available) {
        size -= 0.5;
        el.style.fontSize = `${size}px`;
      }
      setFontSize(size);
    };
    fit();
    let active = true;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => { if (active) fit(); });
    }
    return () => { active = false; };
  }, [text, maxSize, minSize, maxWidth]);

  const top = underlineY !== undefined ? underlineY - 5 - fontSize * 0.92 : undefined;

  return (
    <div
      style={{
        ...style,
        fontSize: `${fontSize}px`,
        ...(top !== undefined ? { top: `${top}px` } : {}),
        whiteSpace: "nowrap",
        overflow: "hidden",
      }}
    >
      <span ref={spanRef} style={{ display: "inline-block", whiteSpace: "nowrap", fontSize: `${fontSize}px` }}>
        {text}
      </span>
    </div>
  );
}

/**
 * Exact A4-landscape certificate renderer matching server/services/certificateService.js
 * and client/public/certificate-layout.json coordinate-for-coordinate at any size.
 */
export default function CertificateCanvas({
  student = {},
  webinar = {},
  certificateId = "",
  className = "",
  style,
  onClick,
  ariaLabel = "Certificate preview",
}) {
  const wrapRef = useRef(null);
  const stmtRef = useRef(null);
  const [layout, setLayout] = useState(DEFAULT_CERTIFICATE_LAYOUT);
  const [scale, setScale] = useState(0.5);
  const [logoSrc, setLogoSrc] = useState(OFFICIAL_LOGO_URL);

  useEffect(() => {
    let active = true;
    loadLayout().then((data) => {
      if (active && data?.page) setLayout(data);
    });
    return () => { active = false; };
  }, []);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => {
      // clientWidth ignores parent CSS transform: scale(...) animations (e.g. modal open spring)
      const width = el.clientWidth;
      if (width > 0) setScale(width / layout.page.width);
    };
    update();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [layout.page.width]);

  const W = layout.page.width;
  const H = layout.page.height;
  const collegeInfo = layout.college || DEFAULT_CERTIFICATE_LAYOUT.college;
  const body = layout.body;
  const signature = layout.signature;
  const logoBox = layout.header.logo;
  const hx = layout.header.details.x;
  const hw = layout.header.details.width;
  const hy = layout.header.details.y;
  const half = layout.title.underlineHalfWidth || 64;

  const displayName = [student.title, student.name].filter(Boolean).join(" ").trim() || "—";
  const displayCollege = normalizeCertificateValue(student.college?.trim()) || collegeInfo.short;
  const displayRegister = student.registerNumber?.trim() || "—";
  const eventTitle = normalizeCertificateValue(webinar?.participatedTitle || webinar?.title || "");
  const department = normalizeCertificateValue(student.department?.trim()) || "—";
  const dateText = formatCertificateDate(webinar?.date);
  const line2 = `of ${collegeInfo.short}, affiliated to Bharathiar University, on ${dateText}.`;

  // Dynamically shrink participation statement if long titles would approach the signature
  const [stmtFontSize, setStmtFontSize] = useState(body.statementFontSize || 11);
  useLayoutEffect(() => {
    const el = stmtRef.current;
    if (!el) return;
    const maxHeight = signature.image.y - 12 - body.statementY;
    let size = body.statementFontSize || 11;
    el.style.fontSize = `${size}px`;
    while (size > 8.5 && el.scrollHeight > maxHeight) {
      size -= 0.5;
      el.style.fontSize = `${size}px`;
    }
    setStmtFontSize(size);
  }, [eventTitle, department, line2, body.statementFontSize, body.statementY, signature.image.y]);

  const diagonalPaths = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => (
        <path
          key={i}
          d={`M ${W} ${410 + i * 2} C 805 ${445 + i * 2}, 745 ${520 + i * 2.2}, 690 ${H}`}
          fill="none"
          stroke="#111"
          strokeWidth="0.45"
        />
      )),
    [W, H]
  );

  const helvetica = '"Helvetica Neue", Helvetica, Arial, sans-serif';
  const times = '"Times New Roman", Times, Georgia, serif';

  return (
    <div
      ref={wrapRef}
      className={`cert-canvas-wrap ${className}`.trim()}
      style={{ aspectRatio: `${W} / ${H}`, ...style }}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={ariaLabel}
      onKeyDown={onClick ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(e); } } : undefined}
    >
      <div
        className="cert-canvas-stage"
        style={{
          width: `${W}px`,
          height: `${H}px`,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          fontFamily: helvetica,
        }}
      >
        {/* Background artwork matching PDFKit drawArt() path-for-path */}
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          style={{ position: "absolute", inset: 0, display: "block", pointerEvents: "none" }}
          aria-hidden="true"
        >
          <rect x="0" y="0" width={W} height={H} fill="#fff" />
          <rect
            x={layout.frame.x}
            y={layout.frame.y}
            width={layout.frame.width}
            height={layout.frame.height}
            fill="none"
            stroke={GOLD}
            strokeWidth={layout.frame.lineWidth}
          />

          {/* Top-right curved ribbons */}
          <path d={`M ${W} 0 L ${W - layout.corners.topRightWidth} 0 C ${W - 150} 55, ${W - 70} 105, ${W} ${layout.corners.topRightHeight} Z`} fill={NAVY} />
          <path d={`M ${W} 0 L ${W - 185} 0 C ${W - 115} 42, ${W - 48} 75, ${W} 128 Z`} fill={GOLD} />
          <path d={`M ${W} 0 L ${W - 145} 0 C ${W - 95} 48, ${W - 42} 92, ${W} 170 Z`} fill={BLUE} />

          {/* Bottom-left curved ribbons */}
          <path d={`M 0 ${H - layout.corners.bottomLeftHeight} C 55 470, 145 535, ${layout.corners.bottomLeftWidth} ${H} L 0 ${H} Z`} fill={NAVY} />
          <path d={`M 0 510 C 70 555, 155 575, 220 ${H} L 0 ${H} Z`} fill={MID} />
          <path d={`M 0 530 C 95 565, 190 590, 300 ${H} L 270 ${H} C 180 575, 75 550, 0 540 Z`} fill={GOLD} />

          {/* Bottom-right diagonal line accents */}
          {diagonalPaths}

          {/* Title underline */}
          <line
            x1={W / 2 - half}
            y1={layout.title.underlineY}
            x2={W / 2 + half}
            y2={layout.title.underlineY}
            stroke={BROWN}
            strokeWidth="1"
          />

          {/* Body underlines */}
          <line x1={body.nameUnderlineX} y1={body.nameY + 20} x2={body.nameUnderlineX + body.nameUnderlineWidth} y2={body.nameY + 20} stroke="#333" strokeWidth="1" />
          <line x1={body.collegeUnderlineX} y1={body.collegeY + 20} x2={body.collegeUnderlineX + body.collegeUnderlineWidth} y2={body.collegeY + 20} stroke="#333" strokeWidth="1" />
          <line x1={body.registerUnderlineX} y1={body.collegeY + 20} x2={body.registerUnderlineX + body.registerUnderlineWidth} y2={body.collegeY + 20} stroke="#333" strokeWidth="1" />

          {/* Signature line */}
          <line x1={signature.x} y1={signature.lineY} x2={signature.x + signature.width} y2={signature.lineY} stroke="#333" strokeWidth="1" />
        </svg>

        {/* Header Logo */}
        <div
          style={{
            position: "absolute",
            left: `${logoBox.x}px`,
            top: `${logoBox.y}px`,
            width: `${logoBox.width}px`,
            height: `${logoBox.height}px`,
            borderRadius: "50%",
            overflow: "hidden",
            border: `2px solid ${BLUE}`,
            background: "#fff",
            boxSizing: "border-box",
          }}
        >
          <img
            src={logoSrc}
            alt="Cheran College logo"
            onError={() => {
              if (logoSrc !== fallbackLogoUrl) setLogoSrc(fallbackLogoUrl);
            }}
            style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
            draggable={false}
          />
        </div>

        {/* Header College Details */}
        <FitSingleLine
          text={collegeInfo.name}
          maxSize={23}
          minSize={14}
          maxWidth={hw}
          style={{
            position: "absolute",
            left: `${hx}px`,
            top: `${hy - 2}px`,
            width: `${hw}px`,
            textAlign: "center",
            color: "#0b4f8a",
            fontWeight: 700,
            lineHeight: 1.15,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: `${hx}px`,
            top: `${hy + 29}px`,
            width: `${hw}px`,
            textAlign: "center",
            color: "#1a1a1a",
            fontSize: "9.5px",
            fontWeight: 700,
            lineHeight: 1.2,
            whiteSpace: "nowrap",
          }}
        >
          {collegeInfo.affiliation}
        </div>
        <div
          style={{
            position: "absolute",
            left: `${hx}px`,
            top: `${hy + 45}px`,
            width: `${hw}px`,
            textAlign: "center",
            color: "#1a1a1a",
            fontSize: "8.6px",
            lineHeight: 1.2,
            whiteSpace: "nowrap",
          }}
        >
          {collegeInfo.address}
        </div>
        <div
          style={{
            position: "absolute",
            left: `${hx}px`,
            top: `${hy + 58}px`,
            width: `${hw}px`,
            textAlign: "center",
            color: "#1a1a1a",
            fontSize: "8.6px",
            lineHeight: 1.2,
            whiteSpace: "pre",
            whiteSpaceCollapse: "preserve",
          }}
        >
          {collegeInfo.contact}
        </div>

        {/* Title */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: `${layout.title.certificateY - 4}px`,
            width: `${W}px`,
            textAlign: "center",
            color: BROWN,
            fontFamily: times,
            fontSize: "34px",
            letterSpacing: "5px",
            lineHeight: 1.1,
            paddingLeft: "5px",
          }}
        >
          CERTIFICATE
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: `${layout.title.participationY - 1}px`,
            width: `${W}px`,
            textAlign: "center",
            color: BROWN,
            fontFamily: times,
            fontWeight: 700,
            fontSize: "13.5px",
            letterSpacing: "4.5px",
            lineHeight: 1.1,
            paddingLeft: "4.5px",
          }}
        >
          OF PARTICIPATION
        </div>

        {/* Body Row 1: Name */}
        <div
          style={{
            position: "absolute",
            left: `${body.x}px`,
            top: `${body.nameY + 4}px`,
            width: `${body.nameLabelWidth}px`,
            textAlign: "right",
            color: "#222",
            fontSize: "11px",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
          }}
        >
          This is to certify that
        </div>
        <FitSingleLine
          text={displayName}
          maxSize={16}
          minSize={8}
          maxWidth={body.nameUnderlineWidth}
          underlineY={body.nameY + 20}
          style={{
            position: "absolute",
            left: `${body.nameUnderlineX}px`,
            width: `${body.nameUnderlineWidth}px`,
            textAlign: "center",
            color: "#111",
            fontWeight: 700,
            lineHeight: 1.05,
          }}
        />

        {/* Body Row 2: College & Register No. */}
        <div
          style={{
            position: "absolute",
            left: `${body.x}px`,
            top: `${body.collegeY + 4}px`,
            width: `${body.collegeLabelWidth}px`,
            textAlign: "right",
            color: "#222",
            fontSize: "11px",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
          }}
        >
          from
        </div>
        <FitSingleLine
          text={displayCollege}
          maxSize={11.5}
          minSize={8}
          maxWidth={body.collegeUnderlineWidth}
          underlineY={body.collegeY + 20}
          style={{
            position: "absolute",
            left: `${body.collegeUnderlineX}px`,
            width: `${body.collegeUnderlineWidth}px`,
            textAlign: "center",
            color: "#111",
            fontWeight: 700,
            lineHeight: 1.05,
          }}
        />

        <div
          style={{
            position: "absolute",
            left: `${body.registerLabelX}px`,
            top: `${body.collegeY + 4}px`,
            width: `${body.registerLabelWidth}px`,
            textAlign: "right",
            color: "#222",
            fontSize: "11px",
            lineHeight: 1.15,
            whiteSpace: "nowrap",
          }}
        >
          Register No.
        </div>
        <FitSingleLine
          text={displayRegister}
          maxSize={11.5}
          minSize={8}
          maxWidth={body.registerUnderlineWidth}
          underlineY={body.collegeY + 20}
          style={{
            position: "absolute",
            left: `${body.registerUnderlineX}px`,
            width: `${body.registerUnderlineWidth}px`,
            textAlign: "center",
            color: "#111",
            fontWeight: 700,
            lineHeight: 1.05,
          }}
        />

        {/* Body Statement (dynamic flow, never collides with signature) */}
        <div
          ref={stmtRef}
          style={{
            position: "absolute",
            left: `${body.statementX}px`,
            top: `${body.statementY - 1}px`,
            width: `${body.statementWidth}px`,
            textAlign: "center",
            color: "#222",
            fontSize: `${stmtFontSize}px`,
            lineHeight: 1.4,
          }}
        >
          <div>
            has participated in the{" "}
            <strong style={{ color: "#0b4f8a", fontWeight: 700 }}>"{eventTitle}"</strong>{" "}
            organised by the Department of {department}
          </div>
          <div style={{ marginTop: `${body.statementLineGap || 8}px` }}>{line2}</div>
        </div>

        {/* Signature block */}
        <img
          src={signatureUrl}
          alt="Principal signature"
          draggable={false}
          style={{
            position: "absolute",
            left: `${signature.image.x}px`,
            top: `${signature.image.y}px`,
            width: `${signature.image.width}px`,
            height: `${signature.image.height}px`,
            objectFit: "contain",
            objectPosition: "center bottom",
            display: "block",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: `${signature.x - 25}px`,
            top: `${signature.nameY - 1}px`,
            width: `${signature.width + 50}px`,
            textAlign: "center",
            color: "#111",
            fontSize: "10.5px",
            fontWeight: 700,
            lineHeight: 1.2,
            whiteSpace: "nowrap",
          }}
        >
          {collegeInfo.principal}, Ph.D
        </div>
        <div
          style={{
            position: "absolute",
            left: `${signature.x - 25}px`,
            top: `${signature.titleY - 1}px`,
            width: `${signature.width + 50}px`,
            textAlign: "center",
            color: "#444",
            fontSize: "9.5px",
            lineHeight: 1.2,
            whiteSpace: "nowrap",
          }}
        >
          Principal
        </div>

        {/* Certificate ID */}
        {certificateId && (
          <div
            style={{
              position: "absolute",
              left: `${layout.certificateId.x}px`,
              top: `${layout.certificateId.y - 1}px`,
              width: `${layout.certificateId.width}px`,
              textAlign: "right",
              color: "#555",
              fontSize: "8px",
              fontWeight: 700,
              lineHeight: 1.2,
              whiteSpace: "nowrap",
            }}
          >
            Certificate ID: {certificateId}
          </div>
        )}
      </div>
    </div>
  );
}
