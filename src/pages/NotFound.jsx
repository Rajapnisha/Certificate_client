import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Button from "../components/common/Button";
import { ROUTES } from "../utils/constants";

export default function NotFound() {
  return (
    <div className="center-page">
      <motion.div className="status-page" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 120 }}>
        <motion.div className="big-code" animate={{ y: [0, -14, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>404</motion.div>
        <h1>This page wandered off</h1>
        <p>The link may be old, or the address mistyped.</p>
        <Button as={Link} to={ROUTES.HOME}>Back to home</Button>
      </motion.div>
    </div>
  );
}
