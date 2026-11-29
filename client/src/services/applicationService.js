import api from "./api";

const applicationService = {
  async getApplications(params = {}, config = {}) {
    const response = await api.get("/applications", {
      ...config,
      params,
    });

    return response.data.data;
  },

  async getApplication(id, config = {}) {
    const response = await api.get(
      `/applications/${encodeURIComponent(id)}`,
      config
    );

    return response.data.data;
  },

  async checkApplication(jobId, config = {}) {
    const response = await api.get(
      `/applications/job/${encodeURIComponent(jobId)}`,
      config
    );

    return response.data.data;
  },

  async submitApplication(values, documents = []) {
    const formData = new FormData();

    for (const [key, value] of Object.entries(values)) {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    }

    for (const file of documents) {
      formData.append("documents", file);
    }

    const response = await api.post(
      "/applications",
      formData,
      {
        timeout: 60000,
      }
    );

    return response.data.data;
  },

  async withdrawApplication(id) {
    const response = await api.patch(
      `/applications/${encodeURIComponent(id)}/withdraw`
    );

    return response.data.data;
  },

  async getApplicationResume(id, config = {}) {
    const response = await api.get(
      `/applications/${encodeURIComponent(id)}/resume`,
      {
        ...config,
        responseType: "blob",
      }
    );

    return response.data;
  },

  async getApplicationDocument(id, index, config = {}) {
    const response = await api.get(
      `/applications/${encodeURIComponent(id)}/documents/${index}`,
      {
        ...config,
        responseType: "blob",
      }
    );

    return response.data;
  },
};

export default applicationService;