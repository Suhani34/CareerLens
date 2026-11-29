const Job = require("../models/Job");
const Application = require("../models/Application");
const SavedJob = require("../models/SavedJob");
const BehaviorEvent = require("../models/BehaviorEvent");

const {
  normalizeText,
  normalizeSkill,
  uniqueValues,
  decayedWeight,
  scoreJob,
  round,
} = require("./intelligenceScoring");

const HISTORY_DAYS = 180;
const MAX_EVENTS = 10000;
const MAX_JOBS = 1000;
const MAX_RECOMMENDATIONS = 30;

const EVENT_WEIGHTS = {
  JOB_SEARCH: 2,
  CATEGORY_VIEW: 3,
  SKILL_VIEW: 3,
  COMPANY_VIEW: 3,
  JOB_VIEW: 4,
  SAVE_JOB: 6,
  UNSAVE_JOB: 0,
  APPLY_INTENT: 8,
  APPLICATION_SUBMITTED: 10,
};

function createInterests() {
  return {
    categories: new Map(),
    skills: new Map(),
    locations: new Map(),
    workModes: new Map(),
    companies: new Map(),
  };
}

function addInterest(
  map,
  value,
  points,
  normalizer = normalizeText
) {
  const key = normalizer(value);

  if (!key || points <= 0) return;

  const current = map.get(key) || {
    name: value.trim(),
    points: 0,
  };

  current.points += points;

  map.set(key, current);
}

function rankInterests(map, limit = 10) {
  const items = [...map.values()]
    .filter((item) => item.points > 0)
    .sort((a, b) => b.points - a.points);

  const total = items.reduce(
    (sum, item) => sum + item.points,
    0
  );

  return items.slice(0, limit).map((item) => ({
    name: item.name,

    points: round(item.points, 2),

    percentage:
      total > 0
        ? round(item.points / total * 100)
        : 0,
  }));
}

function asId(value) {
  return value?._id
    ? String(value._id)
    : value
      ? String(value)
      : "";
}

function analyzeBehavior(events, now) {
  const interests = createInterests();

  const eventCounts = new Map();
  const dailyCounts = new Map();

  let totalPoints = 0;
  let recognizedEvents = 0;

  const latestBookmarkAction = new Map();

  for (const event of events) {
    const type = event.eventType;
    const jobId = asId(event.job);

    if (
      jobId &&
      ["SAVE_JOB", "UNSAVE_JOB"].includes(type) &&
      !latestBookmarkAction.has(jobId)
    ) {
      latestBookmarkAction.set(jobId, type);
    }
  }

  for (const event of events) {
    const eventType = event.eventType;

    if (!Object.hasOwn(EVENT_WEIGHTS, eventType)) {
      continue;
    }

    recognizedEvents += 1;

    const summary = eventCounts.get(eventType) || {
      eventType,
      count: 0,
      points: 0,
    };

    summary.count += 1;

    const date = new Date(event.createdAt);

    if (Number.isFinite(date.getTime())) {
      const key = date.toISOString().slice(0, 10);

      dailyCounts.set(
        key,
        (dailyCounts.get(key) || 0) + 1
      );
    }

    const job =
      event.job &&
      typeof event.job === "object"
        ? event.job
        : {};

    const metadata = event.metadata || {};

    let weight = EVENT_WEIGHTS[eventType];

    if (
      eventType === "SAVE_JOB" &&
      latestBookmarkAction.get(asId(event.job)) ===
        "UNSAVE_JOB"
    ) {
      weight = 0;
    }

    const points = decayedWeight(
      weight,
      event.createdAt,
      now
    );

    summary.points += points;
    totalPoints += points;

    eventCounts.set(eventType, summary);

    if (points <= 0) continue;

    addInterest(
      interests.categories,
      metadata.category || job.category,
      points
    );

    addInterest(
      interests.locations,
      metadata.location || job.location,
      points
    );

    addInterest(
      interests.workModes,
      metadata.workMode || job.workMode,
      points
    );

    const companyId = asId(
      event.company || job.company
    );

    if (companyId) {
      addInterest(
        interests.companies,
        companyId,
        points
      );
    }

    const skills = [
      ...(Array.isArray(metadata.skills)
        ? metadata.skills
        : []),

      ...(Array.isArray(job.skills)
        ? job.skills
        : []),
    ];

    const uniqueSkills = uniqueValues(
      skills,
      normalizeSkill
    );

    const skillWeight =
      uniqueSkills.size > 0
        ? points / uniqueSkills.size
        : 0;

    for (const label of uniqueSkills.values()) {
      addInterest(
        interests.skills,
        label,
        skillWeight,
        normalizeSkill
      );
    }
  }

  const activity = [];

  for (let offset = 13; offset >= 0; offset--) {
    const date = new Date(now);

    date.setUTCDate(
      date.getUTCDate() - offset
    );

    const key = date.toISOString().slice(0, 10);

    activity.push({
      date: key,
      count: dailyCounts.get(key) || 0,
    });
  }

  return {
    interests,

    totalEvents: recognizedEvents,

    totalPoints: round(totalPoints, 2),

    eventTypes: [...eventCounts.values()]
      .map((item) => ({
        ...item,
        points: round(item.points, 2),
      }))
      .sort((a, b) => b.count - a.count),

    activity,

    categories: rankInterests(
      interests.categories
    ),

    skills: rankInterests(
      interests.skills
    ),

    locations: rankInterests(
      interests.locations
    ),

    workModes: rankInterests(
      interests.workModes
    ),
  };
}

function buildSkillGaps(recommendations) {
  const gaps = new Map();

  for (const recommendation of recommendations) {
    for (const skill of recommendation.missingSkills) {
      const key = normalizeSkill(skill);

      const item = gaps.get(key) || {
        skill,
        opportunityCount: 0,
      };

      item.opportunityCount += 1;

      gaps.set(key, item);
    }
  }

  return [...gaps.values()]
    .sort(
      (a, b) =>
        b.opportunityCount - a.opportunityCount ||
        a.skill.localeCompare(b.skill)
    )
    .slice(0, 12);
}

function buildSalaryInsights(
  recommendations,
  expectedSalary
) {
  const jobs = recommendations
    .map((item) => item.job)
    .filter((job) => {
      const salary = job.salary;

      return (
        salary?.currency === "INR" &&
        salary?.period === "year" &&
        Number.isFinite(salary.min) &&
        Number.isFinite(salary.max) &&
        salary.min >= 0 &&
        salary.max >= salary.min &&
        salary.max > 0
      );
    });

  if (!jobs.length) {
    return {
      available: false,
      expectedSalary,
      sampleSize: 0,
    };
  }

  const averageMinimum = Math.round(
    jobs.reduce(
      (total, job) => total + job.salary.min,
      0
    ) / jobs.length
  );

  const averageMaximum = Math.round(
    jobs.reduce(
      (total, job) => total + job.salary.max,
      0
    ) / jobs.length
  );

  const meetsExpectation =
    expectedSalary > 0
      ? jobs.filter(
          (job) =>
            job.salary.max >= expectedSalary
        ).length
      : null;

  return {
    available: true,

    expectedSalary,

    averageMinimum,
    averageMaximum,

    sampleSize: jobs.length,

    meetsExpectation,

    percentageMeetingExpectation:
      meetsExpectation === null
        ? null
        : round(
            meetsExpectation / jobs.length * 100
          ),
  };
}

function buildInsights(
  candidate,
  recommendations,
  behavior,
  skillGaps
) {
  const insights = [];

  if (!(candidate.skills || []).length) {
    insights.push({
      type: "profile",
      title: "Build your professional skill profile",
      description:
        "Add your genuine technical skills to receive more relevant job recommendations.",
      to: "/profile",
    });
  }

  if (!(candidate.preferences?.categories || []).length) {
    insights.push({
      type: "preferences",
      title: "Define your preferred career categories",
      description:
        "Select the professional domains you are interested in pursuing.",
      to: "/profile",
    });
  }

  if (!behavior.totalEvents) {
    insights.push({
      type: "discovery",
      title: "Explore your career interests",
      description:
        "Browse and save relevant opportunities to develop your personalized career insights.",
      to: "/jobs",
    });
  }

  if (behavior.categories.length) {
    const top = behavior.categories[0];

    insights.push({
      type: "interest",
      title: `Strongest observed interest: ${top.name}`,
      description:
        `${top.name} has the highest recorded category-interest weight in your recent activity.`,
      to: `/jobs?category=${encodeURIComponent(top.name)}`,
    });
  }

  if (skillGaps.length) {
    insights.push({
      type: "skill",
      title: `Consider developing ${skillGaps[0].skill}`,
      description:
        `This skill appears in ${skillGaps[0].opportunityCount} of your analyzed recommendations and is not currently listed in your profile.`,
      to: "/profile",
    });
  }

  if (
    recommendations.length &&
    recommendations[0].score !== null
  ) {
    const top = recommendations[0];

    insights.push({
      type: "opportunity",
      title: `Explore ${top.job.title}`,
      description:
        "This role has the highest calculated compatibility among the opportunities analyzed.",
      to: `/jobs/${top.job.slug || top.job._id}`,
    });
  }

  if (!recommendations.length) {
    insights.push({
      type: "discovery",
      title: "Explore additional opportunities",
      description:
        "There are no remaining eligible recommendations in the current analyzed job collection.",
      to: "/jobs",
    });
  }

  return insights.slice(0, 6);
}

async function getCareerIntelligence(candidate) {
  const now = new Date();

  const cutoff = new Date(
    now.getTime() -
      HISTORY_DAYS * 86400000
  );

  const candidateId = candidate._id;

  const [
    events,
    appliedJobs,
    savedJobs,
    availableJobs,
  ] = await Promise.all([
    BehaviorEvent.find({
      candidate: candidateId,

      createdAt: {
        $gte: cutoff,
        $lte: now,
      },
    })
      .sort({ createdAt: -1, _id: -1 })
      .limit(MAX_EVENTS + 1)
      .populate(
        "job",
        "category skills location workMode company"
      )
      .lean(),

    Application.distinct("job", {
      candidate: candidateId,
    }),

    SavedJob.distinct("job", {
      candidate: candidateId,
    }),

    Job.find({
      status: "Active",

      $or: [
        { deadline: { $gte: now } },
        { deadline: null },
      ],
    })
      .sort({ postedAt: -1, _id: -1 })
      .limit(MAX_JOBS + 1)
      .select(
        "title slug company category industry location workMode jobType experience salary skills description postedAt deadline status featured trending views"
      )
      .populate(
        "company",
        "name slug logo brandColor industry headquarters"
      )
      .lean(),
  ]);

  const behavior = analyzeBehavior(
    events.slice(0, MAX_EVENTS),
    now
  );

  const appliedIds = new Set(
    appliedJobs.map(String)
  );

  const savedIds = new Set(
    savedJobs.map(String)
  );

  const eligibleJobs = availableJobs
    .slice(0, MAX_JOBS)
    .filter(
      (job) =>
        job.company &&
        !appliedIds.has(String(job._id))
    );

  const ranked = eligibleJobs.map((job) => ({
    job,

    ...scoreJob(
      candidate,
      job,
      behavior.interests
    ),

    saved: savedIds.has(String(job._id)),
  }));

  ranked.sort((a, b) => {
    const difference =
      (b.score ?? -1) -
      (a.score ?? -1);

    if (difference !== 0) {
      return difference;
    }

    if (b.activeWeight !== a.activeWeight) {
      return b.activeWeight - a.activeWeight;
    }

    return (
      new Date(b.job.postedAt || 0) -
      new Date(a.job.postedAt || 0)
    );
  });

  const recommendations = ranked.slice(
    0,
    MAX_RECOMMENDATIONS
  );

  const skillGaps = buildSkillGaps(
    recommendations.slice(0, 15)
  );

  const expectedSalary = Number(
    candidate.preferences?.expectedSalary || 0
  );

  const salary = buildSalaryInsights(
    recommendations,
    expectedSalary
  );

  const hasBehavior = Object.values(
    behavior.interests
  ).some((map) => map.size > 0);

  const preferences = candidate.preferences || {};

  const hasProfile = Boolean(
    candidate.skills?.length ||
    preferences.categories?.length ||
    preferences.locations?.length ||
    preferences.workModes?.length ||
    expectedSalary > 0
  );

  const mode =
    hasProfile && hasBehavior
      ? "hybrid"
      : hasProfile
        ? "content"
        : hasBehavior
          ? "behavior"
          : "general";

  return {
    generatedAt: now.toISOString(),

    mode,

    scope: {
      historyDays: HISTORY_DAYS,

      activityDays: 14,

      eventLimit: MAX_EVENTS,

      jobLimit: MAX_JOBS,

      eventsTruncated:
        events.length > MAX_EVENTS,

      jobsTruncated:
        availableJobs.length > MAX_JOBS,

      gapSampleSize:
        Math.min(15, recommendations.length),
    },

    profile: {
      skillCount: uniqueValues(
        candidate.skills,
        normalizeSkill
      ).size,

      skills: [
        ...uniqueValues(
          candidate.skills,
          normalizeSkill
        ).values(),
      ],

      preferences: {
        categories:
          preferences.categories || [],

        locations:
          preferences.locations || [],

        workModes:
          preferences.workModes || [],

        expectedSalary,
      },
    },

    stats: {
      availableJobsAnalyzed:
        Math.min(
          MAX_JOBS,
          availableJobs.length
        ),

      eligibleJobs: eligibleJobs.length,

      recommendationCount:
        recommendations.length,

      bestScore:
        recommendations[0]?.score ?? null,

      totalEvents: behavior.totalEvents,

      totalPoints: behavior.totalPoints,

      savedJobs: savedIds.size,

      appliedJobs: appliedIds.size,
    },

    behavior: {
      categories: behavior.categories,

      skills: behavior.skills,

      locations: behavior.locations,

      workModes: behavior.workModes,

      eventTypes: behavior.eventTypes,

      activity: behavior.activity,
    },

    recommendations,

    skillGaps,

    salary,

    insights: buildInsights(
      candidate,
      recommendations,
      behavior,
      skillGaps
    ),
  };
}

module.exports = {
  getCareerIntelligence,
  analyzeBehavior,
  buildSkillGaps,
};