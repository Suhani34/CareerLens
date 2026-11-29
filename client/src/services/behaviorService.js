import api from "./api";

const behaviorService = {
  async track(eventType, payload = {}) {
    // Do not track anonymous users in MongoDB
    const token = localStorage.getItem(
      "careerlens_token"
    );

    if (!token) {
      return null;
    }

    try {
      const response = await api.post(
        "/behavior/events",
        {
          ...payload,
          eventType,
        }
      );

      return response.data.data;
    } catch (error) {
      // Analytics errors should not stop navigation
      if (import.meta.env.DEV) {
        console.warn(
          "Behavior tracking failed:",
          error.response?.status ||
            error.code ||
            "Unknown error"
        );
      }

      return null;
    }
  },

  async trackSearch(metadata) {
    return this.track("JOB_SEARCH", {
      metadata,
    });
  },

  async trackCategory(category) {
    return this.track("CATEGORY_VIEW", {
      metadata: {
        category,
      },
    });
  },

  async trackSkill(skills) {
    return this.track("SKILL_VIEW", {
      metadata: {
        skills,
      },
    });
  },

  async trackJobView(jobId) {
    return this.track("JOB_VIEW", {
      jobId,
    });
  },

  async trackCompanyView(companyId) {
    return this.track("COMPANY_VIEW", {
      companyId,
    });
  },

  async trackApplyIntent(jobId) {
    return this.track("APPLY_INTENT", {
      jobId,
    });
  },

  async getSummary(config = {}) {
    const response = await api.get(
      "/behavior/summary",
      config
    );

    return response.data.data;
  },

  async getHistory(params = {}, config = {}) {
    const response = await api.get(
      "/behavior/events",
      {
        ...config,
        params,
      }
    );

    return response.data.data;
  },

  async clearHistory() {
    const response = await api.delete(
      "/behavior/events"
    );

    return response.data.data;
  },
};

export default behaviorService;