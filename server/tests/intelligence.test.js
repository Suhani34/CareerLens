const test = require("node:test");
const assert = require("node:assert/strict");

const {
  WEIGHTS,
  normalizeSkill,
  compareSkills,
  calculateSalaryFit,
  decayedWeight,
  scoreJob,
} = require("../services/intelligenceScoring");

function emptyInterests() {
  return {
    categories: new Map(),
    skills: new Map(),
    locations: new Map(),
    workModes: new Map(),
    companies: new Map(),
  };
}

const job = {
  title: "Frontend Developer",
  category: "Software Development",
  skills: [
    "React",
    "JavaScript",
    "Docker",
  ],
  location: "Bengaluru",
  workMode: "Remote",
  salary: {
    min: 400000,
    max: 800000,
    currency: "INR",
    period: "year",
  },
};

test("All recommendation weights total 100", () => {
  const total = Object.values(WEIGHTS)
    .reduce((sum, value) => sum + value, 0);

  assert.equal(total, 100);
});

test("Skill aliases are normalized", () => {
  assert.equal(
    normalizeSkill(" JS "),
    "javascript"
  );

  assert.equal(
    normalizeSkill("ReactJS"),
    "react"
  );

  assert.equal(
    normalizeSkill("CPP"),
    "c++"
  );
});

test("Matching is case-insensitive", () => {
  const result = compareSkills(
    ["react", "JAVASCRIPT"],
    ["React", "JavaScript"]
  );

  assert.equal(result.ratio, 1);
});

test("Duplicate skills are not counted twice", () => {
  const result = compareSkills(
    ["React", "react", "ReactJS"],
    ["React", "ReactJS"]
  );

  assert.equal(result.total, 1);
  assert.equal(result.matched.length, 1);
});

test("Skill gaps are identified correctly", () => {
  const result = compareSkills(
    ["React", "JS"],
    ["React", "JavaScript", "Docker"]
  );

  assert.equal(result.matched.length, 2);

  assert.deepEqual(
    result.missing,
    ["Docker"]
  );
});

test("Missing candidate skills are unavailable evidence", () => {
  const result = compareSkills(
    [],
    ["React"]
  );

  assert.equal(result.available, false);
});

test("A job meeting expected salary receives full salary fit", () => {
  assert.equal(
    calculateSalaryFit(600000, job.salary),
    1
  );
});

test("Lower advertised salary receives partial salary fit", () => {
  assert.equal(
    calculateSalaryFit(1000000, job.salary),
    0.8
  );
});

test("Unspecified expected salary is excluded", () => {
  assert.equal(
    calculateSalaryFit(0, job.salary),
    null
  );
});

test("Different currencies are not compared", () => {
  assert.equal(
    calculateSalaryFit(600000, {
      ...job.salary,
      currency: "USD",
    }),
    null
  );
});

test("Thirty-day-old events receive half weight", () => {
  const now = new Date("2026-06-30T00:00:00Z");

  const eventDate = new Date(
    now.getTime() - 30 * 86400000
  );

  assert.equal(
    decayedWeight(10, eventDate, now),
    5
  );
});

test("Invalid timestamps contribute zero", () => {
  assert.equal(
    decayedWeight(10, "invalid"),
    0
  );
});

test("Cold start does not generate an invented score", () => {
  const result = scoreJob(
    {
      skills: [],
      preferences: {},
    },
    job,
    emptyInterests()
  );

  assert.equal(result.score, null);
  assert.equal(result.activeWeight, 0);
});

test("Skill-only matching normalizes available weights", () => {
  const result = scoreJob(
    {
      skills: [
        "React",
        "JavaScript",
        "Docker",
      ],
    },
    job,
    emptyInterests()
  );

  assert.equal(result.score, 100);
  assert.equal(result.activeWeight, 45);
});

test("Different skills produce a lower score", () => {
  const result = scoreJob(
    {
      skills: ["Python"],
    },
    job,
    emptyInterests()
  );

  assert.equal(result.score, 0);
});

test("All available matching factors produce 100", () => {
  const interests = emptyInterests();

  interests.categories.set(
    "software development",
    {
      name: "Software Development",
      points: 10,
    }
  );

  const result = scoreJob(
    {
      skills: job.skills,

      preferences: {
        categories: ["Software Development"],
        locations: ["Bengaluru"],
        workModes: ["Remote"],
        expectedSalary: 600000,
      },
    },
    job,
    interests
  );

  assert.equal(result.score, 100);
  assert.equal(result.activeWeight, 100);
});

test("Unmatched explicit category reduces score", () => {
  const result = scoreJob(
    {
      skills: job.skills,

      preferences: {
        categories: ["Cybersecurity"],
      },
    },
    job,
    emptyInterests()
  );

  assert.equal(result.score, 75);
});

test("A mismatching location and matching mode average correctly", () => {
  const result = scoreJob(
    {
      preferences: {
        locations: ["Mumbai"],
        workModes: ["Remote"],
      },
    },
    job,
    emptyInterests()
  );

  assert.equal(result.score, 50);
  assert.equal(result.activeWeight, 10);
});

test("Behavior-only personalization is supported", () => {
  const interests = emptyInterests();

  interests.categories.set(
    "software development",
    {
      name: "Software Development",
      points: 20,
    }
  );

  const result = scoreJob(
    {
      skills: [],
      preferences: {},
    },
    job,
    interests
  );

  assert.equal(result.score, 100);
  assert.equal(result.activeWeight, 25);
});

test("Mixed scoring factors are calculated accurately", () => {
  const result = scoreJob(
    {
      skills: ["React", "JavaScript"],

      preferences: {
        categories: ["Software Development"],
        expectedSalary: 600000,
      },
    },
    job,
    emptyInterests()
  );

  assert.equal(result.activeWeight, 65);

  assert.equal(
    result.score,
    Math.round(
      (30 + 15 + 5) / 65 * 100
    )
  );
});