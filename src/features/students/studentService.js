import api from "../../services/api";

const studentService = {
  register: async (payload) => (await api.post("/students/register", payload)).data,
  registrations: async (webinarId) =>
    (await api.get("/students", { params: webinarId ? { webinarId } : {} })).data,
  update: async (studentId, payload) => (await api.put(`/students/${studentId}`, payload)).data,
};

export default studentService;
