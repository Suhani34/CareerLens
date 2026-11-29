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

// Protect all profile routes
router.use(protect);

// Retrieve candidate profile
router.get("/", getProfile);

// Update candidate profile
router.put("/", updateProfile);

// Upload or replace resume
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

// Phase 8 secure resume preview and download
router.get(
  "/resume/file",
  getResumeFile
);

// Remove resume from candidate profile
router.delete(
  "/resume",
  deleteResume
);

module.exports = router;