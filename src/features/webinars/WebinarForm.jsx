import { useState } from "react";
import { AlertCircle } from "lucide-react";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import webinarService from "./webinarService";
import { errorMessage, toInputDateTime } from "../../utils/helpers";

const initial = () => ({
  title: "", participatedTitle: "", description: "", date: toInputDateTime().slice(0, 10), startTime: "", endTime: "",
});

export default function WebinarForm({ onCreated }) {
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      onCreated?.(await webinarService.create(form));
    } catch (err) {
      setError(errorMessage(err, "Could not create webinar"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="form-grid">
      {error && <div className="alert error"><AlertCircle size={18} /> {error}</div>}
      <Input label="Title" required value={form.title} onChange={set("title")} />
      <Input label="Participated title" value={form.participatedTitle} onChange={set("participatedTitle")} placeholder="Example: YEAR-END SPORTS GAMES" />
      <Input as="textarea" label="Description" value={form.description} onChange={set("description")} />
      <div className="form-grid two">
        <Input label="Date" type="date" required value={form.date} onChange={set("date")} />
        <div className="form-grid two" style={{ gap: "0.6rem" }}>
          <Input label="Start" type="time" value={form.startTime} onChange={set("startTime")} />
          <Input label="End" type="time" value={form.endTime} onChange={set("endTime")} />
        </div>
      </div>
      <Button type="submit" size="lg" block loading={loading}>Create webinar</Button>
    </form>
  );
}
