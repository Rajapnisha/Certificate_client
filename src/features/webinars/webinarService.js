import api from "../../services/api";

const webinarService = {
  list: async () => (await api.get("/webinars")).data,
  create: async (payload) => (await api.post("/webinars", payload)).data,
  update: async (webinarId, payload) => (await api.put(`/webinars/${webinarId}`, payload)).data,
};

export default webinarService;
