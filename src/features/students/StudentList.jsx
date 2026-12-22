import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Search, Users, AlertCircle, Save } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Loader from "../../components/common/Loader";
import useFetch from "../../hooks/useFetch";
import studentService from "./studentService";
import webinarService from "../webinars/webinarService";
import { downloadCSV, formatDateTime } from "../../utils/helpers";

export default function StudentList() {
  const [webinarId, setWebinarId] = useState("");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [savingId, setSavingId] = useState("");

  const { data: webinars } = useFetch(() => webinarService.list(), [], { initial: [] });
  const { data: regs, loading, error, refetch } = useFetch(() => studentService.registrations(webinarId), [webinarId], { initial: [] });
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (regs || []).filter((r) => r.student && (!q || [r.student.name, r.student.email, r.student.college, r.student.registerNumber].join(" ").toLowerCase().includes(q)));
  }, [regs, query]);

  const exportCsv = () =>
    downloadCSV("registrations.csv", [
      ["Name", "Email", "College", "Department", "Register No", "Webinar", "Registered"],
      ...rows.map((r) => [r.student.name, r.student.email, r.student.college, r.student.department, r.student.registerNumber, r.webinar?.title, r.createdAt]),
    ]);

  const startEdit = (registration) =>
    setEditing({
      studentId: registration.student._id,
      title: registration.student.title || "",
      name: registration.student.name || "",
      college: registration.student.college || "",
      department: registration.student.department || "",
      registerNumber: registration.student.registerNumber || "",
      className: registration.student.className || "",
    });

  const setField = (key) => (event) =>
    setEditing((value) => ({ ...value, [key]: event.target.value }));

  const saveEdit = async () => {
    setSavingId(editing.studentId);
    try {
      await studentService.update(editing.studentId, editing);
      toast.success("Student updated");
      setEditing(null);
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update student");
    } finally {
      setSavingId("");
    }
  };

  return (
    <>
      <div className="page-head">
        <div><h1>Students</h1><p>{rows.length} registration{rows.length === 1 ? "" : "s"} shown.</p></div>
        <div className="toolbar">
          <Input as="select" label="Webinar" value={webinarId} onChange={(e) => setWebinarId(e.target.value)}>
            <option value="">All webinars</option>
            {webinars.map((w) => <option key={w._id} value={w._id} style={{ color: "#000" }}>{w.title}</option>)}
          </Input>
          <Input label="Search" icon={Search} value={query} onChange={(e) => setQuery(e.target.value)} />
          <Button variant="secondary" onClick={exportCsv} disabled={!rows.length}><Download size={16} /> CSV</Button>
        </div>
      </div>

      {error && <div className="alert error" style={{ marginBottom: "1rem" }}><AlertCircle size={18} /> {error}</div>}
      {loading ? <Loader /> : rows.length === 0 ? (
        <div className="card empty"><Users size={40} /><p>No students found.</p></div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Student</th><th>College</th><th>Department</th><th>Reg. no</th><th>Class</th><th>Webinar</th><th>Registered</th><th></th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial>
                {rows.map((r, i) => (
                  <motion.tr key={r._id} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 14) * 0.035 }}>
                    {editing?.studentId === r.student._id ? (
                      <>
                        <td>
                          <Input as="select" label="Title" value={editing.title} onChange={setField("title")}>
                            <option value="">—</option>
                            <option value="Mr.">Mr.</option>
                            <option value="Ms.">Ms.</option>
                            <option value="Mrs.">Mrs.</option>
                          </Input>
                          <Input label="Name" value={editing.name} onChange={setField("name")} />
                        </td>
                        <td><Input label="College" value={editing.college} onChange={setField("college")} /></td>
                        <td><Input label="Department" value={editing.department} onChange={setField("department")} /></td>
                        <td><Input label="Reg. no" value={editing.registerNumber} onChange={setField("registerNumber")} /></td>
                        <td><Input label="Class" value={editing.className} onChange={setField("className")} /></td>
                      </>
                    ) : (
                      <>
                        <td><div className="cell-main">{[r.student.title, r.student.name].filter(Boolean).join(" ")}</div><div className="cell-sub">{r.student.email}</div></td>
                        <td>{r.student.college || "—"}</td>
                        <td>{r.student.department || "—"}</td>
                        <td>{r.student.registerNumber || "—"}</td>
                        <td>{r.student.className || "—"}</td>
                      </>
                    )}
                    <td>{r.webinar?.title}</td>
                    <td className="cell-sub">{formatDateTime(r.createdAt)}</td>
                    <td>
                      {editing?.studentId === r.student._id ? (
                        <div style={{ display: "flex", gap: ".4rem" }}>
                          <Button size="sm" loading={savingId === r.student._id} onClick={saveEdit}><Save size={14} /> Save</Button>
                          <Button size="sm" variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
                        </div>
                      ) : (
                        <Button size="sm" variant="secondary" onClick={() => startEdit(r)}>Edit</Button>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
