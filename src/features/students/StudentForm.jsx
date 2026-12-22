import { useState } from "react";
import { AlertCircle, GraduationCap, Hash, Building2, Mail, User } from "lucide-react";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import studentService from "./studentService";
import { errorMessage } from "../../utils/helpers";

const EMPTY = { title: "", name: "", email: "", college: "", department: "", className: "", registerNumber: "" };

/** Public registration form: creates / updates the student and registers them for a webinar. */
export default function StudentForm({ webinars = [], webinarId, onWebinarChange, onSuccess }) {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await studentService.register({ ...form, webinarId });
      onSuccess?.(data, webinars.find((w) => w._id === webinarId));
      setForm(EMPTY);
    } catch (err) {
      setError(errorMessage(err, "Registration failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="form-grid">
      {error && <div className="alert error"><AlertCircle size={18} style={{ flex: "none", marginTop: 2 }} /> {error}</div>}

      <Input as="select" label="Webinar" required value={webinarId || ""} onChange={(e) => onWebinarChange?.(e.target.value)}>
        <option value="" disabled>Choose a webinar…</option>
        {webinars.map((w) => <option key={w._id} value={w._id} style={{ color: "#000" }}>{w.title}</option>)}
      </Input>
      {webinarId && (
        <Input
          label="Participated title"
          value={webinars.find((webinar) => webinar._id === webinarId)?.participatedTitle || ""}
          readOnly
        />
      )}
      <div className="form-grid two">
        <Input as="select" label="Title" value={form.title} onChange={set("title")}>
          <option value="">Select title</option>
          <option value="Mr.">Mr.</option>
          <option value="Ms.">Ms.</option>
          <option value="Mrs.">Mrs.</option>
        </Input>
        <Input label="Full name (as on certificate)" required maxLength={120} icon={User} value={form.name} onChange={set("name")} />
      </div>
      <Input label="Class / Course" value={form.className} onChange={set("className")} />
      <Input label="Email address" type="email" required icon={Mail} value={form.email} onChange={set("email")} />
      <div className="form-grid two">
        <Input label="College" icon={Building2} value={form.college} onChange={set("college")} />
        <Input label="Department" icon={GraduationCap} value={form.department} onChange={set("department")} />
      </div>
      <Input label="Register number" icon={Hash} value={form.registerNumber} onChange={set("registerNumber")} />
      <Button type="submit" size="lg" block loading={loading} disabled={!webinarId}>Register for webinar</Button>
    </form>
  );
}
