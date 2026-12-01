import api from "./api";

const journalService = {
  async getArticles(params = {}, config = {}) {
    const response = await api.get("/articles", {
      ...config,
      params,
    });

    const data = response.data.data;

    return {
      articles: Array.isArray(data)
        ? data
        : data?.articles || [],

      pagination: data?.pagination || {},
    };
  },

  async getArticle(identifier, config = {}) {
    const response = await api.get(
      `/articles/${encodeURIComponent(identifier)}`,
      config
    );

    const data = response.data.data;

    return {
      article: data?.article || data,

      relatedArticles: Array.isArray(
        data?.relatedArticles
      )
        ? data.relatedArticles
        : [],
    };
  },

  async getCategories(config = {}) {
    const response = await api.get(
      "/articles/categories",
      config
    );

    const data = response.data.data;

    const categories = Array.isArray(data)
      ? data
      : data?.categories || [];

    return categories
      .map((item) => {
        if (typeof item === "string") {
          return item;
        }

        return item?.name || item?.category || "";
      })
      .filter(Boolean);
  },
};

export default journalService;