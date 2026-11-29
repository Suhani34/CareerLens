export function unwrapRecord(data, key) {
  if (!data || typeof data !== "object") {
    return null;
  }

  const record = data[key] ?? data;

  if (
    !record ||
    typeof record !== "object" ||
    Array.isArray(record)
  ) {
    return null;
  }

  return record._id || record.id
    ? record
    : null;
}

export function unwrapCollection(data, keys = []) {
  if (Array.isArray(data)) {
    return data;
  }

  for (const key of keys) {
    if (Array.isArray(data?.[key])) {
      return data[key];
    }
  }

  return [];
}

export function toTextList(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") {
          return item.trim();
        }

        if (item && typeof item === "object") {
          return String(
            item.description ??
              item.title ??
              item.name ??
              item.label ??
              ""
          ).trim();
        }

        return "";
      })
      .filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(/\r?\n/)
      .map((item) =>
        item.replace(/^\s*[-•]\s*/, "").trim()
      )
      .filter(Boolean);
  }

  return [];
}

export function getRecordId(record) {
  return String(
    record?._id ?? record?.id ?? ""
  );
}

export function getDeadline(job) {
  return (
    job?.applicationDeadline ??
    job?.deadline ??
    job?.closingDate ??
    job?.expiresAt ??
    null
  );
}

export function isJobClosed(job) {
  const status = String(
    job?.status || ""
  ).toLowerCase();

  if (
    ["closed", "expired", "inactive", "draft", "archived"]
      .includes(status)
  ) {
    return true;
  }

  if (job?.isActive === false) {
    return true;
  }

  const deadline = getDeadline(job);

  if (!deadline) return false;

  const timestamp = new Date(deadline).getTime();

  return (
    Number.isFinite(timestamp) &&
    timestamp < Date.now()
  );
}

export function formatCompanySize(value) {
  if (value === null || value === undefined || value === "") {
    return "Not specified";
  }

  if (typeof value === "number") {
    return `${value.toLocaleString("en-IN")} employees`;
  }

  return String(value);
}

export function safeWebsite(value) {
  if (!value || typeof value !== "string") {
    return "";
  }

  try {
    const url = new URL(value);

    return ["https:", "http:"].includes(url.protocol)
      ? url.href
      : "";
  } catch {
    return "";
  }
}

export function formatHeadquarters(company) {
  const value =
    company?.headquarters ??
    company?.location;

  if (typeof value === "string") {
    return value;
  }

  if (value && typeof value === "object") {
    return [
      value.city,
      value.state,
      value.country,
    ]
      .filter(Boolean)
      .join(", ");
  }

  return "";
}

export function normalizeCompany(company) {
  if (!company) return null;

  return {
    ...company,

    _id: getRecordId(company),

    headquarters:
      formatHeadquarters(company),

    description:
      company.description ??
      company.about ??
      company.overview ??
      "",

    size:
      company.size ??
      company.companySize ??
      company.employeeCount ??
      "",

    founded:
      company.founded ??
      company.foundedYear ??
      company.establishedYear ??
      "",

    culture: toTextList(
      company.culture ??
      company.workCulture
    ),

    benefits: toTextList(
      company.benefits ??
      company.perks
    ),

    website: safeWebsite(
      company.website ??
      company.websiteUrl
    ),
  };
}

export function normalizeJob(job) {
  if (!job) return null;

  const company =
    job.company &&
    typeof job.company === "object"
      ? normalizeCompany(job.company)
      : null;

  const recruiter =
    job.recruiter &&
    typeof job.recruiter === "object"
      ? job.recruiter
      : job.recruiterInfo &&
          typeof job.recruiterInfo === "object"
        ? job.recruiterInfo
        : job.recruiterName ||
            job.recruiterEmail
          ? {
              name: job.recruiterName,
              email: job.recruiterEmail,
              designation:
                job.recruiterDesignation,
            }
          : null;

  return {
    ...job,

    _id: getRecordId(job),

    company,

    description:
      job.description ??
      job.aboutRole ??
      "",

    responsibilities: toTextList(
      job.responsibilities
    ),

    requirements: toTextList(
      job.requirements
    ),

    qualifications: toTextList(
      job.qualifications ??
      job.education
    ),

    preferredQualifications: toTextList(
      job.preferredQualifications ??
      job.preferredRequirements
    ),

    skills: toTextList(
      job.skills ??
      job.requiredSkills
    ),

    benefits: toTextList(
      job.benefits ??
      job.perks
    ),

    recruiter,

    applicationDeadline:
      getDeadline(job),
  };
}