import {
  useRef,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  Sparkles,
  Target,
  Activity,
  BriefcaseBusiness,
  Code2,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Search,
  ArrowRight,
} from "lucide-react";

import toast from "react-hot-toast";

import Loader from "../components/common/Loader";
import Alert from "../components/common/Alert";
import EmptyState from "../components/common/EmptyState";

import JobPagination from "../components/jobs/JobPagination";

import IntelligenceCharts from "../components/intelligence/IntelligenceCharts";

import RecommendationCard from "../components/intelligence/RecommendationCard";

import SkillGapPanel from "../components/intelligence/SkillGapPanel";

import IntelligenceInsights from "../components/intelligence/IntelligenceInsights";

import useAuth from "../hooks/useAuth";

import useSavedJobs from "../hooks/useSavedJobs";

import useCareerIntelligence from "../hooks/useCareerIntelligence";

import intelligenceService from "../services/intelligenceService";

import "../styles/intelligence.css";

const PAGE_SIZE = 6;

const MODE_LABELS = {
  hybrid: "Hybrid personalization",
  content: "Profile-based personalization",
  behavior: "Behavior-based personalization",
  general: "General discovery",
};

const TABS = [
  ["recommendations", "Recommended Jobs"],
  ["analytics", "Career Analytics"],
  ["skills", "Skill Gap Analysis"],
  ["insights", "Career Insights"],
];

function DashboardWorkspace({ data }) {
  const [tab, setTab] = useState("recommendations");

  const [search, setSearch] = useState("");

  const [minimumScore, setMinimumScore] =
    useState("0");

  const [workMode, setWorkMode] = useState("");

  const [sort, setSort] = useState("match");

  const [requestedPage, setRequestedPage] =
    useState(1);

  const savedJobs = useSavedJobs();

  const recommendations =
    data.recommendations || [];

  const keyword =
    search.trim().toLowerCase();

  const modes = [
    ...new Set(
      recommendations
        .map((item) => item.job.workMode)
        .filter(Boolean)
    ),
  ].sort();

  const filtered = recommendations
    .filter((item) => {
      const job = item.job;

      const text = [
        job.title,
        job.category,
        job.location,
        job.company?.name,
        ...(job.skills || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesScore =
        Number(minimumScore) === 0 ||
        (
          item.score !== null &&
          item.score >= Number(minimumScore)
        );

      return (
        (!keyword || text.includes(keyword)) &&
        matchesScore &&
        (!workMode || job.workMode === workMode)
      );
    })
    .sort((a, b) => {
      if (sort === "salary") {
        return (
          Number(b.job.salary?.max || 0) -
          Number(a.job.salary?.max || 0)
        );
      }

      if (sort === "newest") {
        return (
          new Date(b.job.postedAt || 0) -
          new Date(a.job.postedAt || 0)
        );
      }

      return (
        (b.score ?? -1) -
        (a.score ?? -1) ||
        b.activeWeight - a.activeWeight
      );
    });

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE)
  );

  const page = Math.min(
    requestedPage,
    totalPages
  );

  const visible = filtered.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const clearFilters = () => {
    setSearch("");
    setMinimumScore("0");
    setWorkMode("");
    setSort("match");
    setRequestedPage(1);
  };

  return (
    <>
      <nav
        className="intel-tabs"
        aria-label="Career intelligence sections"
      >
        {TABS.map(([value, label]) => (
          <button
            type="button"
            key={value}
            className={
              tab === value
                ? "intel-tab-active"
                : ""
            }
            aria-pressed={tab === value}
            onClick={() => setTab(value)}
          >
            {label}
          </button>
        ))}
      </nav>

      {tab === "recommendations" && (
        <section>
          <div className="intel-dashboard-heading">
            <div>
              <h2>Recommended for you</h2>

              <p>
                {filtered.length} of{" "}
                {recommendations.length} suggested
                opportunities
              </p>
            </div>

            <Link
              to="/jobs"
              className="btn btn-outline btn-sm"
            >
              Browse All Jobs
              <ArrowRight size={15} />
            </Link>
          </div>

          {savedJobs.error && (
            <div className="intel-error-block">
              <Alert type="warning">
                Unable to load your saved-job status.
                Bookmark controls are temporarily disabled.
              </Alert>

              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={savedJobs.reloadSavedJobs}
              >
                Retry Bookmarks
              </button>
            </div>
          )}

          <div className="intel-filter-bar">
            <label className="intel-search-field">
              <Search size={18} />

              <input
                type="search"
                aria-label="Search recommendations"
                placeholder="Search job, company or skill..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setRequestedPage(1);
                }}
              />
            </label>

            <select
              aria-label="Minimum compatibility"
              value={minimumScore}
              onChange={(event) => {
                setMinimumScore(event.target.value);
                setRequestedPage(1);
              }}
            >
              <option value="0">All matches</option>
              <option value="50">50% or higher</option>
              <option value="70">70% or higher</option>
              <option value="85">85% or higher</option>
            </select>

            <select
              aria-label="Work mode"
              value={workMode}
              onChange={(event) => {
                setWorkMode(event.target.value);
                setRequestedPage(1);
              }}
            >
              <option value="">
                All work modes
              </option>

              {modes.map((mode) => (
                <option
                  key={mode}
                  value={mode}
                >
                  {mode}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort recommendations"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value);
                setRequestedPage(1);
              }}
            >
              <option value="match">
                Best compatibility
              </option>

              <option value="salary">
                Highest salary
              </option>

              <option value="newest">
                Newest opportunities
              </option>
            </select>

            <button
              type="button"
              className="intel-text-link"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          </div>

          {data.mode === "general" && (
            <div className="intel-discovery-notice">
              <Sparkles size={23} />

              <div>
                <strong>
                  Personalize your career discovery
                </strong>

                <p>
                  Add skills and career preferences
                  or explore opportunities to develop
                  personalized recommendations.
                </p>

                <Link
                  to="/profile"
                  className="intel-text-link"
                >
                  Complete Your Profile
                </Link>
              </div>
            </div>
          )}

          {visible.length ? (
            <>
              <div className="intel-recommendations-grid">
                {visible.map((item) => (
                  <RecommendationCard
                    key={item.job._id}
                    recommendation={item}
                    saved={
                      savedJobs.loading ||
                      savedJobs.error
                        ? item.saved
                        : savedJobs.isSaved(item.job._id)
                    }
                    saving={
                      savedJobs.isPending(item.job._id)
                    }
                    bookmarkDisabled={
                      savedJobs.loading ||
                      Boolean(savedJobs.error)
                    }
                    onToggleSave={
                      savedJobs.toggleSavedJob
                    }
                  />
                ))}
              </div>

              <JobPagination
                page={page}
                totalPages={totalPages}
                onChange={(nextPage) => {
                  setRequestedPage(nextPage);

                  window.scrollTo({
                    top: 0,
                    behavior: "instant",
                  });
                }}
              />
            </>
          ) : (
            <EmptyState
              icon={Search}
              title="No matching recommendations"
              description="Try adjusting your filters or explore more available jobs."
              action={
                <button
                  type="button"
                  className="btn btn-primary btn-md"
                  onClick={clearFilters}
                >
                  Clear Filters
                </button>
              }
            />
          )}
        </section>
      )}

      {tab === "analytics" && (
        <IntelligenceCharts
          behavior={data.behavior}
        />
      )}

      {tab === "skills" && (
        <SkillGapPanel
          gaps={data.skillGaps}
          profile={data.profile}
          sampleSize={data.scope.gapSampleSize}
        />
      )}

      {tab === "insights" && (
        <IntelligenceInsights
          insights={data.insights}
          salary={data.salary}
          preferences={data.profile.preferences}
        />
      )}
    </>
  );
}

export default function AIDashboardPage() {
  const { user } = useAuth();

  const {
    data,
    loading,
    error,
    reload,
  } = useCareerIntelligence();

  const [clearing, setClearing] = useState(false);

  const clearLock = useRef(false);

  const clearHistory = async () => {
    if (clearLock.current) return;

    const confirmed = window.confirm(
      "Clear your recorded career behavior history? Your profile, saved jobs and submitted applications will remain unchanged."
    );

    if (!confirmed) return;

    clearLock.current = true;
    setClearing(true);

    const token = localStorage.getItem(
      "careerlens_token"
    );

    try {
      await intelligenceService.clearBehaviorHistory();

      if (
        localStorage.getItem("careerlens_token") !== token
      ) {
        return;
      }

      toast.success(
        "Career behavior history cleared"
      );

      reload();
    } catch (error) {
      if (
        localStorage.getItem("careerlens_token") === token
      ) {
        toast.error(
          error.response?.data?.message ||
          "Unable to clear behavior history."
        );
      }
    } finally {
      clearLock.current = false;
      setClearing(false);
    }
  };

  const statistics = data
    ? [
        {
          label: "Best compatibility",

          value:
            data.stats.bestScore === null
              ? "—"
              : `${data.stats.bestScore}%`,

          icon: Target,

          description:
            "Highest assessed opportunity",
        },
        {
          label: "Profile skills",

          value: data.profile.skillCount,

          icon: Code2,

          description:
            "Recorded technical skills",
        },
        {
          label: "Career interactions",

          value: data.stats.totalEvents,

          icon: Activity,

          description:
            `Last ${data.scope.historyDays} days`,
        },
        {
          label: "Recommendations",

          value: data.stats.recommendationCount,

          icon: BriefcaseBusiness,

          description:
            "Suggested active opportunities",
        },
      ]
    : [];

  return (
    <div className="intel-page">
      <section className="intel-hero">
        <div className="container">
          <div className="intel-hero-content">
            <div className="intel-eyebrow">
              <Sparkles size={17} />
              PERSONALIZED CAREER INTELLIGENCE
            </div>

            <h1>
              Discover where your potential fits.
            </h1>

            <p>
              Explore opportunities aligned with
              your skills, career preferences and
              recorded professional interests.
            </p>

            {data && (
              <div className="intel-mode-label">
                <Sparkles size={15} />

                {MODE_LABELS[data.mode] ||
                  "Career intelligence"}
              </div>
            )}

            <div className="intel-hero-actions">
              <button
                type="button"
                className="intel-refresh-button"
                disabled={loading || clearing}
                onClick={reload}
              >
                <RefreshCw size={17} />

                {loading
                  ? "Analyzing..."
                  : "Refresh Intelligence"}
              </button>

              <Link
                to="/profile"
                className="intel-profile-link"
              >
                Manage My Profile
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="intel-main">
        <div className="container">
          {loading ? (
            <Loader message="Analyzing your career information..." />
          ) : error || !data ? (
            <section className="intel-panel">
              <Alert type="error">
                {error ||
                  "Career intelligence is unavailable."}
              </Alert>

              <button
                type="button"
                className="btn btn-primary btn-md"
                onClick={reload}
              >
                <RefreshCw size={17} />
                Retry Analysis
              </button>
            </section>
          ) : (
            <>
              <div className="intel-welcome">
                <div>
                  <h2>Your career overview</h2>

                  <p>
                    Personalized insights for{" "}
                    {user?.name || "your candidate account"}.
                  </p>
                </div>

                <span>
                  Updated{" "}
                  {new Date(
                    data.generatedAt
                  ).toLocaleString("en-IN")}
                </span>
              </div>

              <div className="intel-stats-grid">
                {statistics.map(
                  ({
                    label,
                    value,
                    icon: Icon,
                    description,
                  }) => (
                    <article
                      key={label}
                      className="intel-stat-card"
                    >
                      <span className="intel-stat-icon">
                        <Icon size={23} />
                      </span>

                      <span className="intel-stat-label">
                        {label}
                      </span>

                      <strong>{value}</strong>

                      <small>{description}</small>
                    </article>
                  )
                )}
              </div>

              {(data.scope.eventsTruncated ||
                data.scope.jobsTruncated) && (
                <div className="intel-error-block">
                  <Alert type="warning">
                    This report uses a limited recent
                    sample of your available data.
                    Some older events or jobs were
                    excluded from analysis.
                  </Alert>
                </div>
              )}

              <DashboardWorkspace
                key={`${user?._id || user?.id}:${data.generatedAt}`}
                data={data}
              />

              <section className="intel-panel intel-privacy-panel">
                <div className="intel-privacy-content">
                  <span className="intel-action-icon">
                    <ShieldCheck size={25} />
                  </span>

                  <div>
                    <h2>Privacy and personalization</h2>

                    <p>
                      Your intelligence report is generated
                      from your own candidate profile and
                      recorded CareerLens interactions.
                    </p>

                    <p>
                      You can clear your behavior history
                      without deleting your professional
                      profile, saved jobs or applications.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="intel-clear-button"
                  disabled={clearing}
                  onClick={clearHistory}
                >
                  <Trash2 size={16} />

                  {clearing
                    ? "Clearing history..."
                    : "Clear Behavior History"}
                </button>
              </section>

              <p className="intel-footer-note">
                CareerLens provides explainable,
                rule-based career recommendations.
                Compatibility scores are not
                employment probabilities or
                guarantees of eligibility.
              </p>
            </>
          )}
        </div>
      </section>
    </div>
  );
}