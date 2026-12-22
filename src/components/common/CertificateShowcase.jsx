import { motion } from "framer-motion";
import { BadgeCheck, Award } from "lucide-react";

/**
 * The hero's looping story: registration is completed, then a certificate
 * is generated and stamped with a seal.
 * One 8s timeline; each element only declares its own keyframes.
 */
const D = 8;
const loop = { duration: D, repeat: Infinity, ease: "easeInOut" };

export default function CertificateShowcase() {
  return (
    <div className="showcase" aria-hidden="true">
      <div className="orbit-ring" />

      {/* certificate */}
      <motion.div
        className="cert"
        initial={{ opacity: 0, y: 60, rotateX: 25, rotateZ: 6 }}
        animate={{
          opacity: [0, 0, 1, 1, 1, 0],
          y: [60, 60, 0, -8, 0, -30],
          rotateX: [25, 25, 0, 4, 0, -8],
          rotateZ: [6, 6, -3, -1, -3, -6],
        }}
        transition={{ ...loop, times: [0, 0.3, 0.42, 0.65, 0.88, 1] }}
      >
        <div className="c1">CERTIFICATE OF ATTENDANCE</div>
        <motion.div className="rule" animate={{ scaleX: [0, 0, 1, 1, 0] }} transition={{ ...loop, times: [0, 0.38, 0.5, 0.92, 1] }} />
        <div className="c2">Cheran Webinar</div>
        <motion.span
          className="c3"
          animate={{ clipPath: ["inset(0 100% 0 0)", "inset(0 100% 0 0)", "inset(0 0% 0 0)", "inset(0 0% 0 0)", "inset(0 100% 0 0)"] }}
          transition={{ ...loop, times: [0, 0.46, 0.62, 0.92, 1] }}
        >
          Priya Ramesh
        </motion.span>
        <motion.div className="rule s" animate={{ scaleX: [0, 0, 1, 1, 0] }} transition={{ ...loop, times: [0, 0.55, 0.66, 0.92, 1] }} />
        <motion.div className="rule s" style={{ width: "26%" }} animate={{ scaleX: [0, 0, 1, 1, 0] }} transition={{ ...loop, times: [0, 0.6, 0.7, 0.92, 1] }} />
        <motion.div
          className="seal"
          animate={{
            opacity: [0, 0, 1, 1, 1, 0],
            scale: [3, 3, 3, 1, 1, 1],
            rotate: [-40, -40, -40, -8, -8, -8],
          }}
          transition={{ ...loop, times: [0, 0.6, 0.62, 0.7, 0.9, 1] }}
        >
          <Award size={20} />
        </motion.div>
      </motion.div>

      {/* seal shock ring */}
      <motion.div
        className="burst"
        animate={{ scale: [0.4, 0.4, 0.4, 2.6], opacity: [0, 0, 0.9, 0] }}
        transition={{ ...loop, times: [0, 0.69, 0.7, 0.8] }}
      />

      {/* registration chip */}
      <motion.div
        className="chip-in"
        animate={{ opacity: [0, 0, 1, 1, 0], scale: [0.4, 0.4, 1.12, 1, 0.8], y: [14, 14, 0, 0, -10] }}
        transition={{ ...loop, times: [0, 0.3, 0.36, 0.86, 0.92] }}
      >
        <BadgeCheck size={17} /> Registered
      </motion.div>
    </div>
  );
}
