import api from "./api";

const articleService = {
  async getArticles(params = {}, config = {}) {
    const response = await api.get("/articles", {
      ...config,
      params,
    });

    return response.data.data;
  },

  async getFeaturedArticles(
    limit = 3,
    config = {}
  ) {
    const response = await api.get(
      "/articles",
      {
        ...config,

        params: {
          featured: true,
          limit,
        },
      }
    );

    return response.data.data.articles;
  },

  async getCategories(config = {}) {
    const response = await api.get(
      "/articles/categories",
      config
    );

    return response.data.data;
  },

  async getArticleDetails(
    identifier,
    config = {}
  ) {
    const response = await api.get(
      `/articles/${encodeURIComponent(identifier)}`,
      config
    );

    return response.data.data;
  },
};

export default articleService;