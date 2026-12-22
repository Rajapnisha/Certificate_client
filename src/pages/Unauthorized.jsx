import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import Button from "../components/common/Button";
import { ROUTES } from "../utils/constants";

export default function Unauthorized() {
  return (
    <div className="center-page">
      <motion.div className="card auth-card status-page" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}>
        <motion.div className="icon-orb bad" animate={{ rotate: [0, -10, 10, -6, 6, 0] }} transition={{ duration: 1.2, delay: 0.4 }}>
          <Lock size={38} />
        </motion.div>
        <h1>Admins only</h1>
        <p>Your account does not have permission to open this page.</p>
        <div style={{ display: "flex", gap: "0.7rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Button as={Link} to={ROUTES.HOME}>Go home</Button>
          <Button as={Link} to={ROUTES.LOGIN} variant="secondary">Sign in again</Button>
        </div>
      </motion.div>
    </div>
  );
}
