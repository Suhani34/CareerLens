import api from "./api";

const jobService = {
  async getJobs(params = {}, config = {}) {
    const response = await api.get("/jobs", {
      ...config,
      params,
    });

    return response.data.data;
  },

  async getFilters(config = {}) {
    const response = await api.get(
      "/jobs/filters",
      config
    );

    return response.data.data;
  },

  async getFeaturedJobs(limit = 6, config = {}) {
    const response = await api.get("/jobs", {
      ...config,

      params: {
        featured: true,
        limit,
        sort: "newest",
      },
    });

    return response.data.data.jobs;
  },

  async getTrendingJobs(limit = 4, config = {}) {
    const response = await api.get("/jobs", {
      ...config,

      params: {
        trending: true,
        limit,
        sort: "popular",
      },
    });

    return response.data.data.jobs;
  },

  async getJobDetails(identifier, config = {}) {
    const response = await api.get(
      `/jobs/${encodeURIComponent(identifier)}`,
      config
    );

    return response.data.data;
  },

  async getSimilarJobs(identifier, config = {}) {
    const response = await api.get(
      `/jobs/${encodeURIComponent(identifier)}/similar`,
      config
    );

    return response.data.data;
  },
};

export default jobService;