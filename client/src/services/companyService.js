import api from "./api";

const companyService = {
  async getCompanies(params = {}, config = {}) {
    const response = await api.get("/companies", {
      ...config,
      params,
    });

    return response.data.data;
  },

  async getFeaturedCompanies(
    limit = 6,
    config = {}
  ) {
    const response = await api.get(
      "/companies",
      {
        ...config,

        params: {
          featured: true,
          limit,
        },
      }
    );

    return response.data.data.companies;
  },

  async getCompanyDetails(
    identifier,
    config = {}
  ) {
    const response = await api.get(
      `/companies/${encodeURIComponent(identifier)}`,
      config
    );

    return response.data.data;
  },
};

export default companyService;