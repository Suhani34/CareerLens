import { useState } from "react";

import { Link } from "react-router-dom";

import {
  BriefcaseBusiness,
  Clock3,
  CheckCircle2,
  Archive,
  Search,
  RefreshCw,
} from "lucide-react";

import ApplicationCard from "../components/applications/ApplicationCard";
import ApplicationDetails from "../components/applications/ApplicationDetails";

import JobPagination from "../components/jobs/JobPagination";

import Loader from "../components/common/Loader";
import Alert from "../components/common/Alert";
import EmptyState from "../components/common/EmptyState";

import useCandidateCollection from "../hooks/useCandidateCollection";

import {
  APPLICATION_STATUSES,
  ACTIVE_STATUSES,
  DASHBOARD_PAGE_SIZE,
  getApplicationJob,
  getApplicationCompany,
} from "../utils/applicationConfig";

import "../styles/recruitment.css";

export default function ApplicationsPage() {
  const {
    items,
    loading,
    error,
    reload,
  } = useCandidateCollection("applications");

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("");

  const [sort, setSort] = useState("newest");

  const [requestedPage, setRequestedPage] = useState(1);

  const [selectedId, setSelectedId] = useState(null);

  const inProgress = items.filter(
    (item) => ACTIVE_STATUSES.includes(item.status)
  ).length;

  const accepted = items.filter(
    (item) => item.status === "Accepted"
  ).length;

  const other = items.length - inProgress - accepted;

  const statistics = [
    {
      label: "Total applications",
      value: items.length,
      icon: BriefcaseBusiness,
      color: "primary",
    },
    {
      label: "In progress",
      value: inProgress,
      icon: Clock3,
      color: "info",
    },
    {
      label: "Accepted",
      value: accepted,
      icon: CheckCircle2,
      color: "success",
    },
    {
      label: "Other outcomes",
      value: other,
      icon: Archive,
      color: "muted",
    },
  ];

  const keyword = search.trim().toLowerCase();

  const filtered = items
    .filter((application) => {
      const job = getApplicationJob(application);

      const company = getApplicationCompany(application);

      const searchable = [
        job?.title,
        company?.name,
        job?.location,
        application.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return (
        (!keyword || searchable.includes(keyword)) &&
        (!status || application.status === status)
      );
    })
    .sort((a, b) => {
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
    setStatus("");
    setSort("newest");
    setRequestedPage(1);
  };

  return (
    <div className="recruitment-page">
      <section className="recruitment-hero">
        <div className="container">
          <span className="recruitment-eyebrow">
            YOUR CAREER JOURNEY
          </span>

          <h1>My Applications</h1>

          <p>
            Manage submitted applications,
            review documents and track your progress.
          </p>
        </div>
      </section>

      <section className="recruitment-main">
        <div className="container">
          {loading ? (
            <Loader message="Loading your applications..." />
          ) : error ? (
            <div className="recruitment-panel">
              <Alert type="error">{error}</Alert>

              <button
                type="button"
                className="btn btn-primary btn-md"
                onClick={reload}
              >
                <RefreshCw size={17} />
                Retry
              </button>
            </div>
          ) : (
            <>
              <div className="recruitment-statistics">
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

              <div className="recruitment-dashboard-heading">
                <div>
                  <h2>Your application activity</h2>

                  <p>
                    {filtered.length} of {items.length} applications
                  </p>
                </div>

                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={reload}
                >
                  <RefreshCw size={15} />
                  Refresh
                </button>
              </div>

              <div className="recruitment-toolbar">
                <label className="recruitment-search">
                  <Search size={19} />

                  <input
                    type="search"
                    aria-label="Search applications"
                    placeholder="Search job or company..."
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setRequestedPage(1);
                    }}
                  />
                </label>

                <select
                  aria-label="Filter application status"
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value);
                    setRequestedPage(1);
                  }}
                >
                  <option value="">All statuses</option>

                  {APPLICATION_STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Sort applications"
                  value={sort}
                  onChange={(event) => {
                    setSort(event.target.value);
                    setRequestedPage(1);
                  }}
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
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
                  icon={BriefcaseBusiness}
                  title="No applications yet"
                  description="Discover opportunities and submit your first CareerLens application."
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
                  title="No matching applications"
                  description="Try another keyword or application status."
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
                  <div className="application-dashboard-grid">
                    {visible.map((application) => (
                      <ApplicationCard
                        key={application._id}
                        application={application}
                        onView={setSelectedId}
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
              )}

              <p className="recruitment-hint recruitment-centered">
                Application statuses reflect recorded
                recruitment activity in the CareerLens
                academic simulation.
              </p>
            </>
          )}

          {selectedId && (
            <ApplicationDetails
              key={selectedId}
              applicationId={selectedId}
              onClose={() => setSelectedId(null)}
              onChanged={reload}
            />
          )}
        </div>
      </section>
    </div>
  );
}