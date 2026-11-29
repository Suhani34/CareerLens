import api from "./api";

const intelligenceService = {
  async getIntelligence(config = {}) {
    const response = await api.get(
      "/profile/intelligence",
      {
        ...config,
        timeout: 30000,
      }
    );

    return response.data.data;
  },

  async clearBehaviorHistory() {
    const response = await api.delete(
      "/behavior/events"
    );

    return response.data.data;
  },
};

export default intelligenceService;