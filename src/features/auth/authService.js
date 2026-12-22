import api from "../../services/api";

const authService = {
  async login({ email, password }) {
    const { data } = await api.post("/auth/login", { email, password });
    return data; // { token, admin }
  },
  async register({ name, email, password, registrationPassword }) {
    const { data } = await api.post("/auth/register", { name, email, password, registrationPassword });
    return data;
  },
};

export default authService;
