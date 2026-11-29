import { useRef, useState } from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  Bookmark,
  Search,
  RefreshCw,
  BriefcaseBusiness,
  Monitor,
} from "lucide-react";

import toast from "react-hot-toast";

import SavedJobCard from "../components/savedJobs/SavedJobCard";

import JobPagination from "../components/jobs/JobPagination";

import Loader from "../components/common/Loader";
import Alert from "../components/common/Alert";
import EmptyState from "../components/common/EmptyState";

import useCandidateCollection from "../hooks/useCandidateCollection";

import savedJobService from "../services/savedJobService";
import behaviorService from "../services/behaviorService";

import getErrorMessage from "../utils/getErrorMessage";

import {
  DASHBOARD_PAGE_SIZE,
} from "../utils/applicationConfig";

import {
  isJobClosed,
} from "../utils/detailFormatters";

import "../styles/recruitment.css";

export default function SavedJobsPage() {
  const navigate = useNavigate();

  const saved = useCandidateCollection("savedJobs");

  const applications =
    useCandidateCollection("applications");

  const [search, setSearch] = useState("");

  const [workMode, setWorkMode] = useState("");

  const [sort, setSort] = useState("newest");

  const [requestedPage, setRequestedPage] = useState(1);

  const [removingId, setRemovingId] = useState("");

  const removalLock = useRef(false);

  const applicationMap = new Map(
    applications.items.map((application) => [
      String(
        application.job?._id ||
        application.job ||
        ""
      ),
      application,
    ])
  );

  const items = saved.items;

  const availableCount = items.filter(
    (record) =>
      record.job &&
      typeof record.job === "object" &&
      !isJobClosed(record.job)
  ).length;

  const remoteCount = items.filter(
    (record) => record.job?.workMode === "Remote"
  ).length;

  const modes = [
    ...new Set(
      items
        .map((record) => record.job?.workMode)
        .filter(Boolean)
    ),
  ].sort();

  const keyword = search.trim().toLowerCase();

  const filtered = items
    .filter((record) => {
      const job = record.job;

      const searchable = [
        job?.title,
        job?.company?.name,
        job?.location,
        job?.category,
        ...(Array.isArray(job?.skills)
          ? job.skills
          : []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        (!keyword || searchable.includes(keyword)) &&
        (!workMode || job?.workMode === workMode)
      );
    })
    .sort((a, b) => {
      if (sort === "salary") {
        return (
          Number(b.job?.salary?.max || 0) -
          Number(a.job?.salary?.max || 0)
        );
      }

      if (sort === "title") {
        return String(a.job?.title || "").localeCompare(
          String(b.job?.title || "")
        );
      }

      const difference =
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0);

      return sort === "oldest"
        ? -difference
        : difference;
    });

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / DASHBOARD_PAGE_SIZE)
  );

  const page = Math.min(requestedPage, totalPages);

  const visible = filtered.slice(
    (page - 1) * DASHBOARD_PAGE_SIZE,
    page * DASHBOARD_PAGE_SIZE
  );

  const clearFilters = () => {
    setSearch("");
    setWorkMode("");
    setSort("newest");
    setRequestedPage(1);
  };

  const removeJob = async (jobId) => {
    if (!jobId || removalLock.current) return;

    removalLock.current = true;

    setRemovingId(String(jobId));

    const token = localStorage.getItem("careerlens_token");

    try {
      await savedJobService.removeJob(jobId);

      if (
        localStorage.getItem("careerlens_token") !== token
      ) {
        return;
      }

      toast.success("Job removed from saved opportunities");

      saved.reload();
    } catch (error) {
      if (
        localStorage.getItem("careerlens_token") === token
      ) {
        toast.error(
          getErrorMessage(
            error,
            "Unable to remove this saved job."
          )
        );
      }
    } finally {
      removalLock.current = false;
      setRemovingId("");
    }
  };

  const apply = (jobId) => {
    if (!jobId) return;

    if (applicationMap.has(String(jobId))) {
      navigate("/applications");
      return;
    }

    if (applications.loading || applications.error) {
      return;
    }

    void behaviorService.trackApplyIntent(jobId);

    navigate(`/apply/${encodeURIComponent(jobId)}`);
  };

  const statistics = [
    {
      label: "Saved opportunities",
      value: items.length,
      icon: Bookmark,
      color: "primary",
    },
    {
      label: "Available jobs",
      value: availableCount,
      icon: BriefcaseBusiness,
      color: "success",
    },
    {
      label: "Remote opportunities",
      value: remoteCount,
      icon: Monitor,
      color: "info",
    },
  ];

  return (
    <div className="recruitment-page">
      <section className="recruitment-hero">
        <div className="container">
          <span className="recruitment-eyebrow">
            YOUR PERSONAL SHORTLIST
          </span>

          <h1>Saved Opportunities</h1>

          <p>
            Organize interesting jobs and return
            whenever you are ready to apply.
          </p>
        </div>
      </section>

      <section className="recruitment-main">
        <div className="container">
          {saved.loading ? (
            <Loader message="Loading saved opportunities..." />
          ) : saved.error ? (
            <div className="recruitment-panel">
              <Alert type="error">{saved.error}</Alert>

              <button
                type="button"
                className="btn btn-primary btn-md"
                onClick={saved.reload}
              >
                <RefreshCw size={16} />
                Retry
              </button>
            </div>
          ) : (
            <>
              <div className="recruitment-statistics recruitment-statistics-three">
                {statistics.map(
                  ({ label, value, icon: Icon, color }) => (
                    <article
                      className="recruitment-stat-card"
                      key={label}
                    >
                      <span className={`recruitment-stat-icon stat-${color}`}>
                        <Icon size={22} />
                      </span>

                      <strong>{value}</strong>

                      <p>{label}</p>
                    </article>
                  )
                )}
              </div>

              {applications.error && (
                <div className="recruitment-warning-block">
                  <Alert type="warning">
                    Unable to check previous applications.
                    Direct Apply Now buttons are temporarily
                    disabled.
                  </Alert>

                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={applications.reload}
                  >
                    Retry Application Check
                  </button>
                </div>
              )}

              <div className="recruitment-dashboard-heading">
                <div>
                  <h2>Your saved jobs</h2>

                  <p>
                    {filtered.length} of {items.length} opportunities
                  </p>
                </div>

                <Link
                  to="/jobs"
                  className="btn btn-primary btn-sm"
                >
                  Find More Jobs
                </Link>
              </div>

              <div className="recruitment-toolbar">
                <label className="recruitment-search">
                  <Search size={19} />

                  <input
                    type="search"
                    aria-label="Search saved opportunities"
                    placeholder="Search title, company or skill..."
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setRequestedPage(1);
                    }}
                  />
                </label>

                <select
                  aria-label="Filter saved-job work mode"
                  value={workMode}
                  onChange={(event) => {
                    setWorkMode(event.target.value);
                    setRequestedPage(1);
                  }}
                >
                  <option value="">All work modes</option>

                  {modes.map((mode) => (
                    <option value={mode} key={mode}>
                      {mode}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Sort saved opportunities"
                  value={sort}
                  onChange={(event) => {
                    setSort(event.target.value);
                    setRequestedPage(1);
                  }}
                >
                  <option value="newest">Recently saved</option>
                  <option value="oldest">Oldest saved</option>
                  <option value="salary">Highest salary</option>
                  <option value="title">Job title A–Z</option>
                </select>

                <button
                  type="button"
                  className="recruitment-text-link"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              </div>

              {items.length === 0 ? (
                <EmptyState
                  icon={Bookmark}
                  title="Your shortlist is empty"
                  description="Bookmark opportunities from the Jobs page to build your personal shortlist."
                  action={
                    <Link
                      to="/jobs"
                      className="btn btn-primary btn-md"
                    >
                      Discover Jobs
                    </Link>
                  }
                />
              ) : visible.length === 0 ? (
                <EmptyState
                  icon={Search}
                  title="No matching saved jobs"
                  description="Try another keyword or work mode."
                  action={
                    <button
                      type="button"
                      className="btn btn-outline btn-md"
                      onClick={clearFilters}
                    >
                      Clear Filters
                    </button>
                  }
                />
              ) : (
                <>
                  <div className="saved-opportunities-grid">
                    {visible.map((record) => {
                      const jobId = String(
                        record.job?._id ||
                        record.job ||
                        ""
                      );

                      const application =
                        applicationMap.get(jobId);

                      return (
                        <SavedJobCard
                          key={record._id}
                          record={record}
                          applied={Boolean(application)}
                          applicationStatus={application?.status}
                          checkingApplications={
                            applications.loading ||
                            Boolean(applications.error)
                          }
                          removing={
                            Boolean(removingId)
                          }
                          onRemove={removeJob}
                          onApply={apply}
                        />
                      );
                    })}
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
              )}

              <p className="recruitment-hint recruitment-centered">
                Saving an opportunity does not
                automatically submit an application.
              </p>
            </>
          )}
        </div>
      </section>
    </div>
  );
}