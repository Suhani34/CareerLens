const express = require("express");

const {
  rateLimit,
} = require("express-rate-limit");

const {
  getProfile,
  updateProfile,
  saveResume,
  getResume,
  deleteResume,
} = require("../controllers/profileController");

const {
  getResumeFile,
} = require("../controllers/resumeAccessController");

const {
  getIntelligence,
} = require("../controllers/intelligenceController");

const {
  protect,
} = require("../middleware/auth");

const {
  uploadResume,
} = require("../middleware/upload");

const router = express.Router();

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many document uploads",
  },
});

const intelligenceLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,

  keyGenerator: (req) =>
    String(req.user._id),

  message: {
    success: false,
    message:
      "Too many intelligence requests. Please try again shortly.",
  },
});

// All profile endpoints require authentication.
router.use(protect);

// Candidate profile
router.get("/", getProfile);
router.put("/", updateProfile);

// Career intelligence
router.get(
  "/intelligence",
  intelligenceLimiter,
  getIntelligence
);

// Resume upload
router.post(
  "/resume",
  uploadLimiter,
  uploadResume,
  saveResume
);

// Original Phase 3 resume retrieval
router.get(
  "/resume",
  getResume
);

// Phase 8 secure preview and download
router.get(
  "/resume/file",
  getResumeFile
);

// Remove profile resume reference
router.delete(
  "/resume",
  deleteResume
);

module.exports = router;