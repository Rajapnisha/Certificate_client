import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Clock, CalendarDays, AlertCircle, Save } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Modal from "../../components/common/Modal";
import Loader from "../../components/common/Loader";
import TiltCard from "../../components/common/TiltCard";
import useFetch from "../../hooks/useFetch";
import WebinarForm from "./WebinarForm";
import webinarService from "./webinarService";
import { formatDate } from "../../utils/helpers";

export default function WebinarList() {
  const { data: webinars, loading, error, refetch } = useFetch(() => webinarService.list(), [], { initial: [] });
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [savingId, setSavingId] = useState("");

  const startEdit = (webinar) => setEditing({
    _id: webinar._id,
    title: webinar.title || "",
    participatedTitle: webinar.participatedTitle || "",
    description: webinar.description || "",
    date: webinar.date ? new Date(webinar.date).toISOString().slice(0, 10) : "",
    startTime: webinar.startTime || "",
    endTime: webinar.endTime || "",
  });
  const setField = (key) => (event) => setEditing((value) => ({ ...value, [key]: event.target.value }));
  const saveEdit = async () => {
    setSavingId(editing._id);
    try {
      await webinarService.update(editing._id, editing);
      toast.success("Webinar updated");
      setEditing(null);
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update webinar");
    } finally {
      setSavingId("");
    }
  };

  return (
    <>
      <div className="page-head">
        <div><h1>Webinars</h1><p>Create sessions and manage registrations.</p></div>
        <Button onClick={() => setCreating(true)}><Plus size={18} /> New webinar</Button>
      </div>

      {error && <div className="alert error"><AlertCircle size={18} /> {error}</div>}
      {loading ? <Loader /> : webinars.length === 0 ? (
        <div className="card empty"><CalendarDays size={40} /><p>No webinars yet. Create the first one.</p></div>
      ) : (
        <div className="grid-cards">
          {webinars.map((w, i) => (
            <motion.div key={w._id} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07, type: "spring", stiffness: 120, damping: 16 }}>
              <TiltCard className="w-card">
                {editing?._id === w._id ? (
                  <div className="form-grid">
                    <Input label="Title" value={editing.title} onChange={setField("title")} />
                    <Input label="Participated title" value={editing.participatedTitle} onChange={setField("participatedTitle")} />
                    <Input as="textarea" label="Description" value={editing.description} onChange={setField("description")} />
                    <Input label="Date" type="date" value={editing.date} onChange={setField("date")} />
                    <div className="form-grid two">
                      <Input label="Start" type="time" value={editing.startTime} onChange={setField("startTime")} />
                      <Input label="End" type="time" value={editing.endTime} onChange={setField("endTime")} />
                    </div>
                    <div style={{ display: "flex", gap: ".5rem" }}>
                      <Button size="sm" loading={savingId === w._id} onClick={saveEdit}><Save size={14} /> Save</Button>
                      <Button size="sm" variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h3>{w.title}</h3>
                    {w.participatedTitle && <p className="cell-sub"><strong>Participated:</strong> {w.participatedTitle}</p>}
                    <p className="desc">{w.description || "No description"}</p>
                    <div className="meta">
                      <span><CalendarDays size={15} /> {formatDate(w.date)}</span>
                      {w.startTime && <span><Clock size={15} /> {w.startTime}{w.endTime && ` – ${w.endTime}`}</span>}
                    </div>
                    <Button size="sm" variant="secondary" onClick={() => startEdit(w)}>Edit</Button>
                  </>
                )}
              </TiltCard>
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={creating} onClose={() => setCreating(false)} title="New webinar" size="lg">
        <WebinarForm onCreated={() => { setCreating(false); toast.success("Webinar created"); refetch(); }} />
      </Modal>
    </>
  );
}
