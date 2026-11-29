import api from "./api";

// Match these two values to the existing
// Phase 3 upload route and Multer field.
const RESUME_UPLOAD_ENDPOINT =
  "/profile/resume";

const RESUME_UPLOAD_FIELD =
  "resume";

function mapEntryToApi(kind, entry) {
  const result = { ...entry };

  if (kind === "experience") {
    // A current position has no end date.
    if (result.current) {
      result.endDate = null;
    }
  }

  return result;
}

function prepareProfilePatch(values) {
  const payload = {
    ...values,
  };

  for (
    const kind of [
      "education",
      "experience",
      "projects",
    ]
  ) {
    if (Array.isArray(payload[kind])) {
      payload[kind] = payload[kind].map(
        (entry) =>
          mapEntryToApi(kind, entry)
      );
    }
  }

  return payload;
}

const profileService = {
  async getProfile(config = {}) {
    const response = await api.get(
      "/profile",
      config
    );

    return response.data.data;
  },

  async updateProfile(values, config = {}) {
    const response = await api.put(
      "/profile",
      prepareProfilePatch(values),
      config
    );

    return response.data.data;
  },

  async uploadResume(file) {
    const formData = new FormData();

    formData.append(
      RESUME_UPLOAD_FIELD,
      file
    );

    const response = await api.post(
      RESUME_UPLOAD_ENDPOINT,
      formData,
      {
        timeout: 60000,

        headers: {
          "Content-Type": undefined,
        },
      }
    );

    return response.data.data;
  },

  async getResumeBlob(
    download = false,
    config = {}
  ) {
    const response = await api.get(
      "/profile/resume/file",
      {
        ...config,

        params: {
          download,
        },

        responseType: "blob",
      }
    );

    if (
      !response.data ||
      response.data.type !== "application/pdf"
    ) {
      throw new Error(
        "The server did not return a valid PDF document."
      );
    }

    return response.data;
  },
};

export default profileService;