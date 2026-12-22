import api from "../../services/api";

const certificateService = {
  list: async (webinarId) => (await api.get(`/certificates/${webinarId}`)).data,
  generate: async (webinarId) => (await api.post(`/certificates/generate/${webinarId}`)).data,
  verify: async (certificateId) => (await api.get(`/certificates/verify/${encodeURIComponent(certificateId)}`)).data,
};

export default certificateService;
