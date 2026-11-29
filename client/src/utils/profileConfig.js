export const MAX_RESUME_SIZE =
  5 * 1024 * 1024;

export const EMPTY_PROFILE = {
  name: "",
  email: "",
  phone: "",
  headline: "",
  location: "",
  bio: "",
  skills: [],
  education: [],
  experience: [],
  projects: [],
  links: {
    linkedin: "",
    github: "",
    portfolio: "",
  },
  preferences: {
    categories: [],
    locations: [],
    workModes: [],
    expectedSalary: 0,
  },
  resume: null,
};

export const EDUCATION_FIELDS = [
  {
    name: "institution",
    label: "Institution",
    required: true,
    maxLength: 150,
    placeholder: "University or college",
  },
  {
    name: "degree",
    label: "Degree",
    required: true,
    maxLength: 100,
    placeholder: "Bachelor of Technology",
  },
  {
    name: "fieldOfStudy",
    label: "Field of study",
    maxLength: 100,
    placeholder: "Computer Science",
  },
  {
    name: "startYear",
    label: "Start year",
    type: "number",
  },
  {
    name: "endYear",
    label: "Graduation year",
    type: "number",
  },
  {
    name: "grade",
    label: "Grade / CGPA",
    maxLength: 30,
    placeholder: "8.5 CGPA",
  },
];

export const EXPERIENCE_FIELDS = [
  {
    name: "company",
    label: "Organization",
    required: true,
    maxLength: 150,
    placeholder: "Company name",
  },
  {
    name: "title",
    label: "Job title",
    required: true,
    maxLength: 120,
    placeholder: "Software Developer Intern",
  },
  {
    name: "location",
    label: "Location",
    maxLength: 100,
    placeholder: "Bengaluru / Remote",
  },
  {
    name: "startDate",
    label: "Start date",
    type: "date",
  },
  {
    name: "endDate",
    label: "End date",
    type: "date",
  },
  {
    name: "current",
    label: "I currently work here",
    type: "checkbox",
    wide: true,
  },
  {
    name: "description",
    label: "Responsibilities and achievements",
    type: "textarea",
    maxLength: 1500,
    wide: true,
  },
];

export const PROJECT_FIELDS = [
  {
    name: "title",
    label: "Project title",
    required: true,
    maxLength: 120,
    placeholder: "CareerLens",
    wide: true,
  },
  {
    name: "description",
    label: "Project description",
    type: "textarea",
    maxLength: 1500,
    wide: true,
  },
  {
    name: "technologies",
    label: "Technologies used",
    type: "tags",
    placeholder: "React, Express, MongoDB",
    wide: true,
  },
  {
    name: "url",
    label: "Project or repository URL",
    type: "url",
    maxLength: 500,
    placeholder: "https://github.com/...",
    wide: true,
  },
];

function asArray(value) {
  return Array.isArray(value)
    ? value
    : [];
}

export function normalizeProfile(data) {
  const user =
    data?.user ??
    data?.profile ??
    data;

  if (!user || typeof user !== "object") {
    throw new Error(
      "The API did not return a valid profile."
    );
  }

  return {
    ...EMPTY_PROFILE,
    ...user,

    skills: asArray(user.skills),

    education: asArray(user.education),

    experience: asArray(user.experience),

    projects: asArray(user.projects),

    links: {
      ...EMPTY_PROFILE.links,
      ...user.links,
    },

    preferences: {
      ...EMPTY_PROFILE.preferences,
      ...user.preferences,

      categories: asArray(
        user.preferences?.categories
      ),

      locations: asArray(
        user.preferences?.locations
      ),

      workModes: asArray(
        user.preferences?.workModes
      ),
    },

    resume: user.resume || null,
  };
}

export function hasResume(resume) {
  return Boolean(
    resume?.filename ||
    resume?.fileName ||
    resume?.storedName ||
    resume?.path ||
    resume?.filePath ||
    resume?.originalName ||
    resume?.originalFilename ||
    resume?.originalname
  );
}

export function getResumeName(resume) {
  return (
    resume?.originalName ||
    resume?.originalFilename ||
    resume?.originalname ||
    "CareerLens-Resume.pdf"
  );
}

export function formatFileSize(bytes) {
  const size = Number(bytes);

  if (!Number.isFinite(size) || size <= 0) {
    return "Size unavailable";
  }

  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(
    size / (1024 * 1024)
  ).toFixed(2)} MB`;
}

export function uniqueText(values) {
  const result = new Map();

  for (const item of values || []) {
    const value = String(item).trim();

    if (value) {
      result.set(
        value.toLowerCase(),
        value
      );
    }
  }

  return [...result.values()];
}

export function splitTags(value) {
  return uniqueText(
    String(value || "").split(",")
  );
}

export function getProfileCompletion(profile) {
  const checks = [
    {
      label: "Personal information",
      target: "personal-information",
      weight: 15,
      complete: Boolean(
        profile.name?.trim() &&
        profile.phone?.trim() &&
        profile.location?.trim()
      ),
    },
    {
      label: "Professional headline",
      target: "personal-information",
      weight: 10,
      complete: Boolean(
        profile.headline?.trim()
      ),
    },
    {
      label: "Professional summary",
      target: "professional-summary",
      weight: 10,
      complete: Boolean(
        profile.bio?.trim().length >= 30
      ),
    },
    {
      label: "Technical skills",
      target: "technical-skills",
      weight: 15,
      complete: profile.skills.length >= 3,
    },
    {
      label: "Education",
      target: "education",
      weight: 15,
      complete: profile.education.some(
        (entry) =>
          entry.institution &&
          entry.degree
      ),
    },
    {
      label: "Experience or projects",
      target: "projects",
      weight: 10,
      complete: Boolean(
        profile.experience.length ||
        profile.projects.length
      ),
    },
    {
      label: "Professional links",
      target: "professional-links",
      weight: 5,
      complete: Boolean(
        profile.links.linkedin ||
        profile.links.github ||
        profile.links.portfolio
      ),
    },
    {
      label: "Career preferences",
      target: "career-preferences",
      weight: 10,
      complete: Boolean(
        profile.preferences.categories.length &&
        profile.preferences.locations.length &&
        profile.preferences.workModes.length
      ),
    },
    {
      label: "Resume uploaded",
      target: "resume-manager",
      weight: 10,
      complete: hasResume(
        profile.resume
      ),
    },
  ];

  const score = checks.reduce(
    (total, check) =>
      total +
      (
        check.complete
          ? check.weight
          : 0
      ),
    0
  );

  return {
    score,
    checks,
    remaining: checks.filter(
      (check) => !check.complete
    ),
  };
}