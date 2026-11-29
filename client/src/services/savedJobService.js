import api from "./api";

const savedJobService = {
  async getSavedJobs(params = {}, config = {}) {
    const response = await api.get(
      "/saved-jobs",
      {
        ...config,
        params,
      }
    );

    return response.data.data;
  },

  async getSavedIds(config = {}) {
    const response = await api.get(
      "/saved-jobs/ids",
      config
    );

    return response.data.data;
  },

  async saveJob(jobId) {
    const response = await api.post(
      "/saved-jobs",
      {
        jobId,
      }
    );

    return response.data;
  },

  async removeJob(jobId) {
    const response = await api.delete(
      `/saved-jobs/${encodeURIComponent(jobId)}`
    );

    return response.data;
  },
};

export default savedJobService;