import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Mail, ShieldCheck, AlertCircle } from "lucide-react";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import useAuth from "../../hooks/useAuth";
import { ROUTES } from "../../utils/constants";

export default function Login() {
  const { login, loading, error, resetError, isAuthenticated } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [shake, setShake] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || ROUTES.ADMIN;

  useEffect(() => () => resetError(), [resetError]);
  useEffect(() => { if (error) setShake((s) => s + 1); }, [error]);

  if (isAuthenticated) return <Navigate to={from} replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (await login(form)) navigate(from, { replace: true });
  };
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="center-page">
      <motion.div
        className="card auth-card"
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 140, damping: 18 }}
      >
        <motion.div
          className="icon-orb gold"
          animate={{ rotate: [0, -8, 8, 0] }}
          transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
        >
          <ShieldCheck size={38} />
        </motion.div>
        <h1 style={{ textAlign: "center" }}>Admin sign in</h1>
        <p className="muted" style={{ textAlign: "center", margin: "0.5rem 0 1.6rem" }}>
          Manage webinars, registrations and certificates.
        </p>

        <motion.form
          onSubmit={submit}
          className="form-grid"
          key={shake}
          animate={shake ? { x: [0, -12, 12, -8, 8, 0] } : {}}
          transition={{ duration: 0.45 }}
        >
          {error && (
            <motion.div className="alert error" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
              <AlertCircle size={18} style={{ flex: "none", marginTop: 2 }} /> {error}
            </motion.div>
          )}
          <Input label="Email" type="email" required autoComplete="username" icon={Mail} value={form.email} onChange={set("email")} />
          <div style={{ position: "relative" }}>
            <Input label="Password" type={show ? "text" : "password"} required autoComplete="current-password" value={form.password} onChange={set("password")} />
            <button
              type="button"
              className="icon-btn"
              style={{ position: "absolute", right: 8, top: 8, background: "none", transform: "none" }}
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <Button type="submit" size="lg" block loading={loading}>Sign in</Button>
          <Link to={ROUTES.ADMIN_REGISTER} className="muted" style={{ textAlign: "center" }}>
            Admin register
          </Link>
        </motion.form>
      </motion.div>
    </div>
  );
}
