const {
  asyncHandler,
  ApiError,
} = require("../utils/api");

const {
  isGridFilename,
  sendPrivatePdf,
} = require("../services/documentStorage");

const {
  getResumeFile: getLocalResumeFile,
} = require("./resumeAccessLocalController");

const getResumeFile = asyncHandler(
  async (req, res, next) => {
    if (!req.user?._id) {
      throw new ApiError(
        401,
        "Authentication required"
      );
    }

    const resume = req.user.resume;

    if (!resume?.filename) {
      throw new ApiError(
        404,
        "No resume has been uploaded"
      );
    }

    if (isGridFilename(resume.filename)) {
      return sendPrivatePdf(
        res,
        resume,
        next,
        {
          inline:
            req.query.download !== "true",
        }
      );
    }

    return getLocalResumeFile(
      req,
      res,
      next
    );
  }
);

module.exports = {
  getResumeFile,
};