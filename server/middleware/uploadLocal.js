const local = require("./uploadLocal");

const cloud = require(
  "../services/documentStorage"
);

const {
  ApiError,
} = require("../utils/api");

function usingGridFS() {
  const mode =
    process.env.DOCUMENT_STORAGE || "local";

  if (!["local", "gridfs"].includes(mode)) {
    throw new ApiError(
      500,
      "Invalid document storage configuration"
    );
  }

  return mode === "gridfs";
}

async function storePdf(...args) {
  if (usingGridFS()) {
    return cloud.storePdf(...args);
  }

  return local.storePdf(...args);
}

async function removeStoredPdf(filename) {
  if (cloud.isGridFilename(filename)) {
    return cloud.removeStoredPdf(filename);
  }

  return local.removeStoredPdf(filename);
}

function sendPrivatePdf(
  res,
  document,
  next,
  options = {}
) {
  if (
    cloud.isGridFilename(document?.filename)
  ) {
    return cloud.sendPrivatePdf(
      res,
      document,
      next,
      options
    );
  }

  return local.sendPrivatePdf(
    res,
    document,
    next
  );
}

module.exports = {
  ...local,

  storePdf,

  removeStoredPdf,

  sendPrivatePdf,
};