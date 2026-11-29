const mongoose = require("mongoose");

const crypto = require("crypto");

const { Readable } = require("stream");

const { pipeline } = require("stream/promises");

const {
  ApiError,
} = require("../utils/api");

const BUCKET_NAME = "careerlensDocuments";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

function getBucket() {
  if (
    mongoose.connection.readyState !== 1 ||
    !mongoose.connection.db
  ) {
    throw new ApiError(
      503,
      "Document storage is temporarily unavailable"
    );
  }

  return new mongoose.mongo.GridFSBucket(
    mongoose.connection.db,
    {
      bucketName: BUCKET_NAME,
    }
  );
}

function validatePdf(file) {
  if (!file || !Buffer.isBuffer(file.buffer)) {
    throw new ApiError(
      400,
      "A PDF file is required"
    );
  }

  if (
    file.buffer.length === 0 ||
    file.buffer.length > MAX_FILE_SIZE
  ) {
    throw new ApiError(
      400,
      "PDF files must be between 1 byte and 5 MB"
    );
  }

  if (
    file.mimetype !== "application/pdf" ||
    !String(file.originalname || "")
      .toLowerCase()
      .endsWith(".pdf")
  ) {
    throw new ApiError(
      400,
      "Only PDF files are supported"
    );
  }

  if (
    file.buffer
      .subarray(0, 5)
      .toString("ascii") !== "%PDF-"
  ) {
    throw new ApiError(
      400,
      "Invalid PDF file"
    );
  }
}

function safeFilename(value) {
  return (
    String(value || "Document.pdf")
      .split(/[\\/]/)
      .pop()
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(0, 150) ||
    "Document.pdf"
  );
}

function isGridFilename(filename) {
  return (
    typeof filename === "string" &&
    /^gridfs_[a-f0-9]{32}\.pdf$/.test(
      filename
    )
  );
}

async function storePdf(file) {
  validatePdf(file);

  const bucket = getBucket();

  const filename =
    `gridfs_${crypto.randomUUID().replace(/-/g, "")}.pdf`;

  const originalName = safeFilename(
    file.originalname
  );

  const upload = bucket.openUploadStream(
    filename,
    {
      metadata: {
        originalName,

        mimetype: "application/pdf",
      },
    }
  );

  try {
    await pipeline(
      Readable.from([file.buffer]),
      upload
    );
  } catch (error) {
    // Clean up a failed upload when possible.
    try {
      await bucket.delete(upload.id);
    } catch {
      // Preserve the original storage error.
    }

    throw error;
  }

  return {
    filename,

    originalName,

    mimetype: "application/pdf",

    size: file.buffer.length,

    uploadedAt: new Date(),
  };
}

async function findStoredFile(filename) {
  if (!isGridFilename(filename)) {
    return null;
  }

  const bucket = getBucket();

  const records = await bucket
    .find({ filename })
    .limit(1)
    .toArray();

  return records[0] || null;
}

async function removeStoredPdf(filename) {
  const record = await findStoredFile(
    filename
  );

  if (record) {
    await getBucket().delete(record._id);
  }
}

async function sendPrivatePdf(
  res,
  document,
  next,
  options = {}
) {
  try {
    if (!document?.filename) {
      throw new ApiError(
        404,
        "Document not found"
      );
    }

    const record = await findStoredFile(
      document.filename
    );

    if (!record) {
      throw new ApiError(
        404,
        "Stored document is unavailable"
      );
    }

    const originalName = safeFilename(
      document.originalName ||
      record.metadata?.originalName
    );

    const disposition =
      options.inline === true
        ? "inline"
        : "attachment";

    res.set({
      "Content-Type": "application/pdf",

      "Content-Length": String(record.length),

      "Content-Disposition":
        `${disposition}; filename="${originalName}"`,

      "Cache-Control": "private, no-store",

      "X-Content-Type-Options": "nosniff",

      "Cross-Origin-Resource-Policy": "same-site",
    });

    const stream = getBucket()
      .openDownloadStream(record._id);

    stream.once("error", (error) => {
      if (res.headersSent) {
        res.destroy(error);
      } else {
        res.removeHeader("Content-Length");
        res.removeHeader("Content-Disposition");
        next(error);
      }
    });

    res.once("close", () => {
      if (!stream.destroyed) {
        stream.destroy();
      }
    });

    stream.pipe(res);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  isGridFilename,

  storePdf,

  removeStoredPdf,

  sendPrivatePdf,
};