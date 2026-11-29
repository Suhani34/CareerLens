import {
  useEffect,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  SearchX,
  RefreshCw,
  Info,
  BriefcaseBusiness,
} from "lucide-react";

// Advanced job search components
import JobSearchHero from "../components/jobs/JobSearchHero";
import JobFilters from "../components/jobs/JobFilters";
import MobileFilterDrawer from "../components/jobs/MobileFilterDrawer";
import ActiveFilters from "../components/jobs/ActiveFilters";
import JobResultsToolbar from "../components/jobs/JobResultsToolbar";
import JobPagination from "../components/jobs/JobPagination";
import JobCardSkeleton from "../components/jobs/JobCardSkeleton";

// Existing reusable components
import JobCard from "../components/jobs/JobCard";
import Alert from "../components/common/Alert";
import Button from "../components/common/Button";
import EmptyState from "../components/common/EmptyState";

// Custom hooks
import useJobSearch from "../hooks/useJobSearch";
import useJobFilters from "../hooks/useJobFilters";
import useSavedJobs from "../hooks/useSavedJobs";

// Utilities
import {
  PAGE_SIZE,
  getActiveFilters,
} from "../utils/jobSearchConfig";

function getInitialView() {
  try {
    return localStorage.getItem(
      "careerlens_jobs_view"
    ) === "list"
      ? "list"
      : "grid";
  } catch {
    return "grid";
  }
}

export default function JobsPage() {
  const search = useJobSearch();

  const filterData = useJobFilters();

  const bookmarks = useSavedJobs();

  const [mobileFiltersOpen, setMobileFiltersOpen] =
    useState(false);

  const [view, setView] =
    useState(getInitialView);

  const {
    query,
    queryKey,
    jobs,
    page,
    sort,
    pagination,
    loading,
    error,
  } = search;

  const total = pagination?.total ?? 0;

  const currentPage =
    pagination?.page ?? page;

  const totalPages =
    pagination?.totalPages ??
    Math.ceil(total / PAGE_SIZE);

  const firstResult =
    total > 0 && jobs.length > 0
      ? (currentPage - 1) * PAGE_SIZE + 1
      : 0;

  const lastResult =
    firstResult > 0
      ? firstResult + jobs.length - 1
      : 0;

  const filterCount =
    getActiveFilters(query).length;

  const changeView = (nextView) => {
    setView(nextView);

    try {
      localStorage.setItem(
        "careerlens_jobs_view",
        nextView
      );
    } catch {
      // The view still works without storage.
    }
  };

  // Close the mobile dialog when switching
  // to a desktop-sized viewport.
  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(min-width: 961px)"
    );

    const handleResize = (event) => {
      if (event.matches) {
        setMobileFiltersOpen(false);
      }
    };

    mediaQuery.addEventListener(
      "change",
      handleResize
    );

    return () => {
      mediaQuery.removeEventListener(
        "change",
        handleResize
      );
    };
  }, []);

  return (
    <div className="advanced-jobs-page">
      {/* Search hero */}
      <JobSearchHero
        key={`${query.search || ""}|${query.location || ""}`}
        initialSearch={query.search || ""}
        initialLocation={query.location || ""}
        locations={
          filterData.options.locations
        }
        onSearch={search.submitSearch}
      />

      <section className="jobs-discovery-section">
        <div className="container">
          {/* Breadcrumb navigation */}
          <nav
            className="jobs-breadcrumbs"
            aria-label="Breadcrumb"
          >
            <Link to="/">Home</Link>

            <span aria-hidden="true">/</span>

            <span aria-current="page">
              Find Jobs
            </span>
          </nav>

          <div className="jobs-discovery-grid">
            {/* Desktop filters */}
            <aside
              className="desktop-job-filters"
              aria-label="Job filters"
            >
              <JobFilters
                key={queryKey}
                query={query}
                options={filterData.options}
                loading={filterData.loading}
                error={filterData.error}
                onRetry={filterData.reload}
                onApply={search.applyFilters}
              />

              <div className="filter-help-card">
                <div>
                  <Info size={19} />

                  <strong>
                    Search smarter
                  </strong>
                </div>

                <p>
                  Combine career categories,
                  technical skills and work-mode
                  preferences to discover
                  relevant opportunities.
                </p>

                <Link to="/ai-dashboard">
                  Explore AI career insights
                </Link>
              </div>
            </aside>

            {/* Search results */}
            <div
              className="jobs-results-column"
              aria-busy={loading}
            >
              <JobResultsToolbar
                total={total}
                loading={loading}
                error={error}
                sort={sort}
                onSort={search.changeSort}
                view={view}
                onViewChange={changeView}
                filterCount={filterCount}
                onOpenFilters={() =>
                  setMobileFiltersOpen(true)
                }
                firstResult={firstResult}
                lastResult={lastResult}
              />

              <ActiveFilters
                query={query}
                onRemove={search.removeFilter}
                onClear={search.clearAll}
              />

              {bookmarks.error && (
                <div className="jobs-bookmark-error">
                  <Alert type="warning">
                    {bookmarks.error}
                  </Alert>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={
                      bookmarks.reloadSavedJobs
                    }
                  >
                    Retry saved jobs
                  </Button>
                </div>
              )}

              {/* Loading state */}
              {loading ? (
                <div
                  role="status"
                  aria-label="Loading job opportunities"
                >
                  <span className="sr-only">
                    Loading job opportunities
                  </span>

                  <div
                    className={`advanced-job-results ${
                      view === "list"
                        ? "jobs-list-view"
                        : "jobs-grid-view"
                    }`}
                  >
                    {Array.from(
                      { length: 6 },
                      (_, index) => (
                        <JobCardSkeleton
                          key={index}
                        />
                      )
                    )}
                  </div>
                </div>
              ) : error ? (
                /* Request error */
                <div className="jobs-error-state">
                  <Alert type="error">
                    {error}
                  </Alert>

                  <Button
                    icon={RefreshCw}
                    onClick={search.retry}
                  >
                    Retry Search
                  </Button>
                </div>
              ) : jobs.length === 0 ? (
                /* Empty results */
                <EmptyState
                  icon={SearchX}
                  title={
                    total > 0
                      ? "This page has no results"
                      : "No matching opportunities"
                  }
                  description={
                    total > 0
                      ? "Try returning to the first page of your search."
                      : "Try changing your search keyword, location, salary preferences or selected skills."
                  }
                  action={
                    <div className="jobs-empty-actions">
                      {total > 0 && page > 1 ? (
                        <Button
                          onClick={() =>
                            search.changePage(1)
                          }
                        >
                          Return to First Page
                        </Button>
                      ) : (
                        <Button
                          onClick={search.clearAll}
                        >
                          Clear All Filters
                        </Button>
                      )}

                      <Link
                        to="/"
                        className="btn btn-outline btn-md"
                      >
                        Back to Homepage
                      </Link>
                    </div>
                  }
                />
              ) : (
                /* Actual job cards */
                <>
                  <div
                    className={`advanced-job-results ${
                      view === "list"
                        ? "jobs-list-view"
                        : "jobs-grid-view"
                    }`}
                  >
                    {jobs.map((job) => (
                      <JobCard
                        key={job._id}
                        job={job}
                        saved={bookmarks.isSaved(
                          job._id
                        )}
                        saving={bookmarks.isPending(
                          job._id
                        )}
                        bookmarkDisabled={
                          bookmarks.loading ||
                          Boolean(bookmarks.error)
                        }
                        onToggleSave={
                          bookmarks.toggleSavedJob
                        }
                      />
                    ))}
                  </div>

                  <JobPagination
                    page={currentPage}
                    totalPages={totalPages}
                    onChange={search.changePage}
                    loading={loading}
                  />

                  <div className="jobs-results-note">
                    <BriefcaseBusiness size={16} />

                    <p>
                      CareerLens job listings are
                      fictional opportunities for
                      academic demonstration.
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Responsive mobile filter dialog */}
      <MobileFilterDrawer
        key={queryKey}
        open={mobileFiltersOpen}
        onClose={() =>
          setMobileFiltersOpen(false)
        }
        onApply={search.applyFilters}
        query={query}
        options={filterData.options}
        loading={filterData.loading}
        error={filterData.error}
        onRetry={filterData.reload}
      />
    </div>
  );
}