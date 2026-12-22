import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, ShieldCheck, UserPlus, AlertCircle } from "lucide-react";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import authService from "./authService";
import { ROUTES } from "../../utils/constants";

export default function AdminRegistration() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", registrationPassword: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showRegistrationPassword, setShowRegistrationPassword] = useState(false);

  const set = (key) => (event) => setForm((value) => ({ ...value, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await authService.register(form);
      navigate(ROUTES.LOGIN, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Could not create admin account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="center-page">
      <div className="card auth-card">
        <div className="icon-orb gold"><ShieldCheck size={38} /></div>
        <h1 style={{ textAlign: "center" }}>Create admin account</h1>
        <p className="muted" style={{ textAlign: "center", margin: "0.5rem 0 1.6rem" }}>
          Register a protected administrator for this certificate system.
        </p>
        <form onSubmit={submit} className="form-grid">
          {error && <div className="alert error"><AlertCircle size={18} /> {error}</div>}
          <Input label="Name" required value={form.name} onChange={set("name")} />
          <Input label="Email" type="email" required autoComplete="username" value={form.email} onChange={set("email")} />
          <div style={{ position: "relative" }}>
            <Input label="Admin password" type={showPassword ? "text" : "password"} required minLength={8} autoComplete="new-password" value={form.password} onChange={set("password")} />
            <button type="button" className="icon-btn" style={{ position: "absolute", right: 8, top: 8, background: "none", transform: "none" }} onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <div style={{ position: "relative" }}>
            <Input label="Admin registration password" type={showRegistrationPassword ? "text" : "password"} required autoComplete="off" value={form.registrationPassword} onChange={set("registrationPassword")} />
            <button type="button" className="icon-btn" style={{ position: "absolute", right: 8, top: 8, background: "none", transform: "none" }} onClick={() => setShowRegistrationPassword((value) => !value)} aria-label={showRegistrationPassword ? "Hide password" : "Show password"}>
              {showRegistrationPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <Button type="submit" size="lg" block loading={loading}><UserPlus size={18} /> Create account</Button>
          <Link to={ROUTES.LOGIN} className="muted" style={{ textAlign: "center" }}>Back to admin sign in</Link>
        </form>
      </div>
    </div>
  );
}
