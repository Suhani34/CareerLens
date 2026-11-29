export const APPLICATION_STATUSES = [
  "Submitted",
  "Under Review",
  "Shortlisted",
  "Interview",
  "Accepted",
  "Rejected",
  "Withdrawn",
];

export const ACTIVE_STATUSES = [
  "Submitted",
  "Under Review",
  "Shortlisted",
  "Interview",
];

export const NOTICE_PERIODS = [
  "Immediately",
  "15 days",
  "30 days",
  "60 days",
  "90 days",
  "Negotiable",
];

export const MAX_DOCUMENT_SIZE = 5 * 1024 * 1024;

export const MAX_SUPPORTING_DOCUMENTS = 3;

export const DASHBOARD_PAGE_SIZE = 6;

export const EMPTY_APPLICATION = {
  fullName: "",
  email: "",
  phone: "",
  experienceYears: "0",
  expectedSalary: "",
  noticePeriod: "Immediately",
  coverLetter: "",
};

export function createApplicationDraft(profile) {
  return {
    ...EMPTY_APPLICATION,

    fullName: profile?.name || "",

    email: profile?.email || "",

    phone: profile?.phone || "",

    expectedSalary:
      profile?.preferences?.expectedSalary > 0
        ? String(
            profile.preferences.expectedSalary / 100000
          )
        : "",
  };
}

export function validateApplication(values) {
  const name = values.fullName.trim();
  const email = values.email.trim();
  const phone = values.phone.trim();

  if (name.length < 2 || name.length > 100) {
    return "Enter a valid full name of 2–100 characters.";
  }

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254
  ) {
    return "Enter a valid email address.";
  }

  if (
    !/^[+\d\s().-]{7,25}$/.test(phone) ||
    phone.replace(/\D/g, "").length < 7
  ) {
    return "Enter a valid phone number.";
  }

  const experience = Number(values.experienceYears);

  if (
    values.experienceYears === "" ||
    !Number.isFinite(experience) ||
    experience < 0 ||
    experience > 50
  ) {
    return "Experience must be between 0 and 50 years.";
  }

  const salary = Number(values.expectedSalary);

  if (
    values.expectedSalary !== "" &&
    (
      !Number.isFinite(salary) ||
      salary < 0 ||
      salary > 1000
    )
  ) {
    return "Enter a valid expected salary between 0 and 1000 LPA.";
  }

  if (!NOTICE_PERIODS.includes(values.noticePeriod)) {
    return "Select your notice period.";
  }

  if (values.coverLetter.length > 2000) {
    return "Cover letter cannot exceed 2000 characters.";
  }

  return "";
}

export async function validatePdf(file) {
  if (!file) {
    return "Select a PDF file.";
  }

  if (
    !file.name.toLowerCase().endsWith(".pdf") ||
    (file.type && file.type !== "application/pdf")
  ) {
    return "Only PDF files are supported.";
  }

  if (file.size === 0) {
    return "Empty files are not supported.";
  }

  if (file.size > MAX_DOCUMENT_SIZE) {
    return "Each PDF must be 5 MB or smaller.";
  }

  try {
    const signature = await file.slice(0, 5).text();

    if (signature !== "%PDF-") {
      return "The selected file is not a valid PDF.";
    }
  } catch {
    return "Unable to read the selected file.";
  }

  return "";
}

export function prepareApplication(jobId, values) {
  return {
    jobId,

    fullName: values.fullName.trim(),

    email: values.email.trim().toLowerCase(),

    phone: values.phone.trim(),

    experienceYears: Number(values.experienceYears),

    expectedSalary:
      values.expectedSalary === ""
        ? 0
        : Math.round(
            Number(values.expectedSalary) * 100000
          ),

    noticePeriod: values.noticePeriod,

    coverLetter: values.coverLetter.trim(),
  };
}

export function hasApplicationResume(resume) {
  return Boolean(
    resume?.filename ||
    resume?.fileName ||
    resume?.storedName ||
    resume?.path ||
    resume?.filePath
  );
}

export function documentName(document) {
  return (
    document?.originalName ||
    document?.originalname ||
    document?.originalFilename ||
    "Document.pdf"
  );
}

export function getApplicationJob(application) {
  const job = application?.job;

  return job && typeof job === "object"
    ? job
    : null;
}

export function getApplicationCompany(application) {
  const company =
    getApplicationJob(application)?.company;

  return company && typeof company === "object"
    ? company
    : null;
}

export function formatAnnualSalary(value) {
  const salary = Number(value);

  if (!Number.isFinite(salary) || salary <= 0) {
    return "Not specified";
  }

  return `₹${Number(
    (salary / 100000).toFixed(2)
  )} LPA`;
}

export function canWithdraw(status) {
  return ACTIVE_STATUSES.includes(status);
}

export function getStatusClass(status) {
  return {
    Submitted: "submitted",
    "Under Review": "review",
    Shortlisted: "shortlisted",
    Interview: "interview",
    Accepted: "accepted",
    Rejected: "rejected",
    Withdrawn: "withdrawn",
  }[status] || "unknown";
}