export const PAGE_SIZE = 12;

export const SORT_OPTIONS = [
  {
    value: "newest",
    label: "Newest first",
  },
  {
    value: "oldest",
    label: "Oldest first",
  },
  {
    value: "salary_high",
    label: "Highest salary",
  },
  {
    value: "salary_low",
    label: "Lowest salary",
  },
  {
    value: "popular",
    label: "Most popular",
  },
];

export const FILTER_FIELDS = [
  "search",
  "location",
  "category",
  "experience",
  "experienceLevel",
  "salaryMin",
  "salaryMax",
  "jobType",
  "skills",
  "industry",
  "workMode",
  "company",
  "featured",
  "trending",
];

export const SIDEBAR_FIELDS = [
  "category",
  "experience",
  "experienceLevel",
  "salaryMin",
  "salaryMax",
  "jobType",
  "skills",
  "industry",
  "workMode",
];

export const QUERY_FIELDS = [
  ...FILTER_FIELDS,
  "sort",
  "page",
];

export const FILTER_LABELS = {
  search: "Keyword",
  location: "Location",
  category: "Category",
  experience: "Experience",
  experienceLevel: "Experience level",
  salaryMin: "Minimum salary",
  salaryMax: "Maximum salary",
  jobType: "Job type",
  skills: "Skills",
  industry: "Industry",
  workMode: "Work mode",
  company: "Company",
  featured: "Featured jobs",
  trending: "Trending jobs",
};

export function normalizeOptions(values) {
  if (!Array.isArray(values)) return [];

  const options = values
    .map((item) => {
      if (
        typeof item === "string" ||
        typeof item === "number"
      ) {
        return {
          value: String(item),
          label: String(item),
          count: null,
        };
      }

      if (!item || typeof item !== "object") {
        return null;
      }

      const value =
        item.value ??
        item.name ??
        item.label ??
        item._id;

      if (
        value === undefined ||
        value === null ||
        typeof value === "object"
      ) {
        return null;
      }

      return {
        value: String(value),

        label: String(
          item.label ??
            item.name ??
            value
        ),

        count:
          typeof item.count === "number"
            ? item.count
            : null,
      };
    })
    .filter(Boolean)
    .filter((item) => item.value.trim());

  return [
    ...new Map(
      options.map((item) => [
        item.value,
        item,
      ])
    ).values(),
  ];
}

export function parseSkills(value = "") {
  return [
    ...new Set(
      String(value)
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    ),
  ];
}

export function serializeSkills(skills = []) {
  return [
    ...new Set(
      skills.map((skill) => skill.trim())
        .filter(Boolean)
    ),
  ].join(",");
}

export function readQuery(searchParams) {
  const query = {};

  for (const field of QUERY_FIELDS) {
    const value = searchParams.get(field);

    if (value !== null && value.trim()) {
      query[field] = value.trim();
    }
  }

  return query;
}

export function createQuery(values = {}) {
  const params = new URLSearchParams();

  for (const key of QUERY_FIELDS) {
    const value = values[key];

    if (
      value === undefined ||
      value === null ||
      String(value).trim() === ""
    ) {
      continue;
    }

    // Omit default values for cleaner URLs
    if (
      key === "page" &&
      String(value) === "1"
    ) {
      continue;
    }

    if (
      key === "sort" &&
      value === "newest"
    ) {
      continue;
    }

    params.set(key, String(value));
  }

  return params;
}

export function getPage(value) {
  const number = Number(value);

  return Number.isSafeInteger(number) &&
    number > 0
    ? number
    : 1;
}

export function getActiveFilters(query) {
  const filters = [];

  for (const key of FILTER_FIELDS) {
    const value = query[key];

    if (
      value === undefined ||
      value === null ||
      value === ""
    ) {
      continue;
    }

    if (key === "skills") {
      for (const skill of parseSkills(value)) {
        filters.push({
          id: `skill:${skill}`,
          key,
          value: skill,
          label: skill,
        });
      }

      continue;
    }

    if (
      key === "featured" ||
      key === "trending"
    ) {
      if (String(value) === "true") {
        filters.push({
          id: key,
          key,
          value,
          label: FILTER_LABELS[key],
        });
      }

      continue;
    }

    let label = value;

    if (key === "salaryMin") {
      label = `Min. ₹${formatLPA(value)} LPA`;
    } else if (key === "salaryMax") {
      label = `Max. ₹${formatLPA(value)} LPA`;
    } else if (key === "experience") {
      label = `${value} years experience`;
    } else if (key === "search") {
      label = `"${value}"`;
    }

    filters.push({
      id: key,
      key,
      value,
      label,
    });
  }

  return filters;
}

export function getSidebarFilterCount(query) {
  return getActiveFilters(query)
    .filter((item) =>
      SIDEBAR_FIELDS.includes(item.key)
    ).length;
}

export function formatLPA(amount) {
  const number = Number(amount);

  if (!Number.isFinite(number)) {
    return "0";
  }

  return Number(
    (number / 100000).toFixed(2)
  ).toLocaleString("en-IN");
}

export function getBehaviorMetadata(query) {
  const metadata = {};

  if (query.search) {
    metadata.searchQuery = query.search;
  }

  const fields = [
    "category",
    "location",
    "workMode",
    "jobType",
    "industry",
    "experienceLevel",
  ];

  for (const field of fields) {
    if (query[field]) {
      metadata[field] = query[field];
    }
  }

  if (query.skills) {
    metadata.skills = parseSkills(
      query.skills
    );
  }

  for (
    const field of [
      "salaryMin",
      "salaryMax",
      "experience",
    ]
  ) {
    if (
      query[field] !== undefined &&
      query[field] !== ""
    ) {
      const number = Number(query[field]);

      if (Number.isFinite(number)) {
        metadata[field] = number;
      }
    }
  }

  return metadata;
}