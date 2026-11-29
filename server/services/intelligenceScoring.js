const WEIGHTS = Object.freeze({
  skills: 45,
  behavior: 25,
  category: 15,
  locationMode: 10,
  salary: 5,
});

const SKILL_ALIASES = {
  js: "javascript",
  ts: "typescript",
  reactjs: "react",
  "react.js": "react",
  nodejs: "node.js",
  node: "node.js",
  expressjs: "express",
  "express.js": "express",
  mongo: "mongodb",
  postgres: "postgresql",
  k8s: "kubernetes",
  cpp: "c++",
  csharp: "c#",
  "amazon web services": "aws",
  "google cloud platform": "gcp",
};

function normalizeText(value) {
  return typeof value === "string"
    ? value
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ")
    : "";
}

function normalizeSkill(value) {
  const normalized = normalizeText(value);

  return SKILL_ALIASES[normalized] || normalized;
}

function uniqueValues(values, normalizer = normalizeText) {
  const result = new Map();

  for (const value of Array.isArray(values) ? values : []) {
    const key = normalizer(value);

    if (key && !result.has(key)) {
      result.set(key, value.trim());
    }
  }

  return result;
}

function round(value, digits = 1) {
  const multiplier = 10 ** digits;

  return Math.round(value * multiplier) / multiplier;
}

function clamp(value) {
  return Math.max(0, Math.min(1, value));
}

function compareSkills(candidateSkills, jobSkills) {
  const candidate = uniqueValues(
    candidateSkills,
    normalizeSkill
  );

  const required = uniqueValues(
    jobSkills,
    normalizeSkill
  );

  const matched = [];
  const missing = [];

  for (const [key, label] of required) {
    if (candidate.has(key)) {
      matched.push(label);
    } else {
      missing.push(label);
    }
  }

  return {
    matched,
    missing,
    total: required.size,

    available:
      candidate.size > 0 &&
      required.size > 0,

    ratio:
      required.size > 0
        ? matched.length / required.size
        : null,
  };
}

function preferenceMatch(preferences, value) {
  const values = uniqueValues(preferences);

  const target = normalizeText(value);

  if (!values.size || !target) {
    return null;
  }

  return values.has(target) ? 1 : 0;
}

function calculateSalaryFit(expected, salary) {
  const target = Number(expected || 0);
  const maximum = Number(salary?.max || 0);

  if (
    !Number.isFinite(target) ||
    !Number.isFinite(maximum) ||
    target <= 0 ||
    maximum <= 0
  ) {
    return null;
  }

  if (
    salary?.currency &&
    salary.currency !== "INR"
  ) {
    return null;
  }

  if (
    salary?.period &&
    salary.period !== "year"
  ) {
    return null;
  }

  return clamp(maximum / target);
}

function decayedWeight(weight, createdAt, now = new Date()) {
  const date = new Date(createdAt);
  const timestamp = date.getTime();

  if (!Number.isFinite(timestamp)) {
    return 0;
  }

  const ageInDays = Math.max(
    0,
    (new Date(now).getTime() - timestamp) /
      86400000
  );

  const safeWeight = Math.max(
    0,
    Math.min(10, Number(weight) || 0)
  );

  return safeWeight * Math.pow(
    0.5,
    ageInDays / 30
  );
}

function relativeInterest(map, value, normalizer = normalizeText) {
  if (!(map instanceof Map) || map.size === 0) {
    return null;
  }

  const key = normalizer(value);

  if (!key) {
    return null;
  }

  let highest = 0;

  for (const item of map.values()) {
    highest = Math.max(highest, item.points);
  }

  if (highest <= 0) {
    return null;
  }

  const points = map.get(key)?.points || 0;

  return clamp(points / highest);
}

function averageAvailable(values) {
  const available = values.filter(
    (value) =>
      typeof value === "number" &&
      Number.isFinite(value)
  );

  if (available.length === 0) {
    return null;
  }

  return available.reduce(
    (total, value) => total + value,
    0
  ) / available.length;
}

function calculateBehaviorFit(job, interests) {
  const skillSignals = [
    ...uniqueValues(
      job.skills,
      normalizeSkill
    ).keys(),
  ].map((skill) =>
    relativeInterest(
      interests.skills,
      skill,
      normalizeSkill
    )
  );

  const companyId = job.company?._id
    ? String(job.company._id)
    : String(job.company || "");

  return averageAvailable([
    relativeInterest(
      interests.categories,
      job.category
    ),

    relativeInterest(
      interests.companies,
      companyId
    ),

    relativeInterest(
      interests.locations,
      job.location
    ),

    relativeInterest(
      interests.workModes,
      job.workMode
    ),

    averageAvailable(skillSignals),
  ]);
}

function scoreJob(candidate, job, interests) {
  const preferences = candidate.preferences || {};

  const skillComparison = compareSkills(
    candidate.skills,
    job.skills
  );

  const locationFit = preferenceMatch(
    preferences.locations,
    job.location
  );

  const workModeFit = preferenceMatch(
    preferences.workModes,
    job.workMode
  );

  const scores = {
    skills: skillComparison.available
      ? skillComparison.ratio
      : null,

    behavior: calculateBehaviorFit(
      job,
      interests
    ),

    category: preferenceMatch(
      preferences.categories,
      job.category
    ),

    locationMode: averageAvailable([
      locationFit,
      workModeFit,
    ]),

    salary: calculateSalaryFit(
      preferences.expectedSalary,
      job.salary
    ),
  };

  let totalPoints = 0;
  let activeWeight = 0;

  const breakdown = [];

  for (const [factor, weight] of Object.entries(WEIGHTS)) {
    const ratio = scores[factor];

    if (ratio !== null) {
      totalPoints += ratio * weight;
      activeWeight += weight;
    }

    breakdown.push({
      factor,
      weight,

      available: ratio !== null,

      compatibility:
        ratio === null
          ? null
          : round(ratio * 100),

      points:
        ratio === null
          ? null
          : round(ratio * weight, 2),
    });
  }

  const score = activeWeight
    ? Math.round(totalPoints / activeWeight * 100)
    : null;

  const reasons = [];

  if (
    skillComparison.available &&
    skillComparison.matched.length > 0
  ) {
    reasons.push(
      `Matches ${skillComparison.matched.length} of ${skillComparison.total} listed skills.`
    );
  }

  if (scores.category === 1) {
    reasons.push(
      "Belongs to one of your preferred career categories."
    );
  }

  if (scores.behavior !== null && scores.behavior >= 0.5) {
    reasons.push(
      "Aligns with your recorded career interests."
    );
  }

  if (locationFit === 1) {
    reasons.push("Matches your preferred location.");
  }

  if (workModeFit === 1) {
    reasons.push("Matches your preferred work mode.");
  }

  if (scores.salary === 1) {
    reasons.push(
      "Advertised maximum salary meets your expectation."
    );
  }

  if (score === null) {
    reasons.push(
      "Recent opportunity shown while your career profile develops."
    );
  }

  if (reasons.length === 0) {
    reasons.push(
      "Explore the requirements to assess suitability."
    );
  }

  return {
    score,
    activeWeight,
    breakdown,

    matchedSkills:
      skillComparison.available
        ? skillComparison.matched
        : [],

    missingSkills:
      skillComparison.available
        ? skillComparison.missing
        : [],

    skillCoverage:
      skillComparison.available
        ? round(skillComparison.ratio * 100)
        : null,

    reasons,
  };
}

module.exports = {
  WEIGHTS,
  normalizeText,
  normalizeSkill,
  uniqueValues,
  compareSkills,
  preferenceMatch,
  calculateSalaryFit,
  decayedWeight,
  relativeInterest,
  scoreJob,
  round,
};