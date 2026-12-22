import api from "../../services/api";

/** The API has no stats endpoint, so the overview is assembled from the existing ones. */
const dashboardService = {
  async overview() {
    const [webinarsResult, registrationsResult] = await Promise.allSettled([
      api.get("/webinars").then((r) => r.data),
      api.get("/students").then((r) => r.data),
    ]);
    const webinars = webinarsResult.status === "fulfilled" ? webinarsResult.value : [];
    const registrations = registrationsResult.status === "fulfilled" ? registrationsResult.value : [];

    const rows = await Promise.all(
      webinars.map(async (webinar) => {
        const certificates = await api
          .get(`/certificates/${webinar._id}`)
          .then((r) => r.data)
          .catch(() => []);
        return {
          webinar,
          registered: registrations.filter((r) => r.webinar?._id === webinar._id).length,
          certificates: certificates.length,
        };
      })
    );

    const sum = (k) => rows.reduce((a, r) => a + r[k], 0);
    return {
      totals: {
        webinars: webinars.length,
        registered: registrations.length,
        certificates: sum("certificates"),
      },
      rows,
    };
  },
};

export default dashboardService;
