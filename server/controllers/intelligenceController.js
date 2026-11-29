const {
  asyncHandler,
  sendSuccess,
} = require("../utils/api");

const {
  getCareerIntelligence,
} = require("../services/intelligenceService");

const getIntelligence = asyncHandler(
  async (req, res) => {
    const result =
      await getCareerIntelligence(req.user);

    res.set(
      "Cache-Control",
      "private, no-store"
    );

    return sendSuccess(
      res,
      result,
      "Career intelligence generated successfully"
    );
  }
);

module.exports = {
  getIntelligence,
};