const formatLakh = (amount) =>
  Number((amount / 100000).toFixed(2))
    .toLocaleString("en-IN");

// Format annual salary for Indian job listings
export function formatSalary(salary) {
  if (
    !salary ||
    salary.min === null ||
    salary.min === undefined ||
    salary.max === null ||
    salary.max === undefined
  ) {
    return "Salary not disclosed";
  }

  const min = Number(salary.min);
  const max = Number(salary.max);

  if (
    !Number.isFinite(min) ||
    !Number.isFinite(max) ||
    min < 0 ||
    max < min ||
    max === 0
  ) {
    return "Salary not disclosed";
  }

  if (min === max) {
    return `₹${formatLakh(min)} LPA`;
  }

  return `₹${formatLakh(min)}–${formatLakh(max)} LPA`;
}

// Format dates into readable relative text
export function formatPostedDate(value) {
  if (!value) return "Recently posted";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Recently posted";
  }

  const difference = Math.max(
    0,
    Date.now() - date.getTime()
  );

  const days = Math.floor(
    difference / 86400000
  );

  if (days === 0) return "Today";
  if (days === 1) return "1 day ago";
  if (days < 7) return `${days} days ago`;

  if (days < 30) {
    const weeks = Math.floor(days / 7);

    return `${weeks} week${weeks > 1 ? "s" : ""} ago`;
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Format a normal calendar date
export function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Convert experience ranges into readable labels
export function formatExperience(experience) {
  if (!experience) {
    return "Experience not specified";
  }

  const { min, max, level } = experience;

  if (
    typeof min !== "number" ||
    typeof max !== "number"
  ) {
    return level || "Experience not specified";
  }

  if (min === 0 && max === 0) {
    return "Fresher";
  }

  if (min === max) {
    return `${min} yr${min === 1 ? "" : "s"}`;
  }

  return `${min}–${max} yrs`;
}

// Generate company initials
export function getInitials(name = "") {
  return String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase() || "CL";
}

// Limit long card descriptions
export function truncateText(value, limit = 120) {
  const text = String(value || "").trim();

  if (text.length <= limit) {
    return text;
  }

  return `${text.slice(0, limit).trimEnd()}…`;
}

// Convert search parameters into a URL
export function buildJobsUrl(params = {}) {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ""
    ) {
      searchParams.set(
        key,
        String(value).trim()
      );
    }
  }

  const query = searchParams.toString();

  return query ? `/jobs?${query}` : "/jobs";
}