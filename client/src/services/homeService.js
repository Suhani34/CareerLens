import api from "./api";

import jobService from "./jobService";
import companyService from "./companyService";
import articleService from "./articleService";

const homeService = {
  async getStats(config = {}) {
    const response = await api.get(
      "/stats",
      config
    );

    return response.data.data;
  },

  async getHomeData(config = {}) {
    const requests = [
      ["stats", this.getStats(config)],

      ["filters", jobService.getFilters(config)],

      [
        "featuredJobs",
        jobService.getFeaturedJobs(6, config),
      ],

      [
        "trendingJobs",
        jobService.getTrendingJobs(4, config),
      ],

      [
        "companies",
        companyService.getFeaturedCompanies(
          6,
          config
        ),
      ],

      [
        "articles",
        articleService.getFeaturedArticles(
          3,
          config
        ),
      ],
    ];

    const results = await Promise.allSettled(
      requests.map((request) => request[1])
    );

    const data = {
      stats: null,
      filters: null,
      featuredJobs: [],
      trendingJobs: [],
      companies: [],
      articles: [],
    };

    const errors = {};

    results.forEach((result, index) => {
      const key = requests[index][0];

      if (result.status === "fulfilled") {
        data[key] = result.value;
      } else {
        errors[key] =
          "This section could not be loaded.";
      }
    });

    return {
      ...data,
      errors,
    };
  },
};

export default homeService;