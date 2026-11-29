import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import {
  Search,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import JobCard from "../components/jobs/JobCard";
import PageHeader from "../components/common/PageHeader";
import Alert from "../components/common/Alert";
import Loader from "../components/common/Loader";
import EmptyState from "../components/common/EmptyState";
import Button from "../components/common/Button";

import jobService from "../services/jobService";
import useSavedJobs from "../hooks/useSavedJobs";

import getErrorMessage from "../utils/getErrorMessage";

const supportedFilters = [
  "search",
  "category",
  "location",
  "workMode",
  "jobType",
  "skills",
  "company",
  "industry",
  "featured",
  "trending",
  "experience",
  "experienceLevel",
  "salaryMin",
  "salaryMax",
  "sort",
  "page",
];

export default function JobsPage() {
  const [searchParams, setSearchParams] =
    useSearchParams();

  const queryKey = searchParams.toString();

  const bookmarks = useSavedJobs();

  const [revision, setRevision] = useState(0);

  const requestKey =
    `${queryKey}|${revision}`;

  const [result, setResult] = useState({
    key: null,
    jobs: [],
    pagination: null,
    error: "",
  });

  const loading =
    result.key !== requestKey;

  const jobs = loading
    ? []
    : result.jobs;

  const pagination = loading
    ? null
    : result.pagination;

  const error = loading
    ? ""
    : result.error;

  useEffect(() => {
    const controller = new AbortController();

    const query = new URLSearchParams(queryKey);

    const params = {
      limit: 12,
    };

    for (const key of supportedFilters) {
      const value = query.get(key);

      if (value !== null && value !== "") {
        params[key] = value;
      }
    }

    const loadJobs = async () => {
      try {
        const response =
          await jobService.getJobs(
            params,
            {
              signal: controller.signal,
            }
          );

        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,

            jobs: response.jobs || [],

            pagination: response.pagination,

            error: "",
          });
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            jobs: [],
            pagination: null,

            error: getErrorMessage(
              requestError,
              "Unable to load jobs."
            ),
          });
        }
      }
    };

    loadJobs();

    return () => controller.abort();
  }, [queryKey, requestKey]);

  const activeFilters = [
    ...searchParams.entries(),
  ].filter(
    ([key, value]) =>
      supportedFilters.includes(key) &&
      !["page", "sort"].includes(key) &&
      value !== ""
  );

  const changePage = (page) => {
    const next = new URLSearchParams(
      searchParams
    );

    next.set("page", String(page));

    setSearchParams(next);

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  };

  return (
    <>
      <PageHeader
        eyebrow="DISCOVER YOUR NEXT OPPORTUNITY"
        title="Find Jobs"
        description="Explore career opportunities that match your professional interests."
      />

      <section className="section">
        <div className="container">
          <div className="results-toolbar">
            <div>
              <h2>
                {loading
                  ? "Finding opportunities..."
                  : error
                    ? "Job search"
                    : `${pagination?.total ?? 0} opportunities found`}
              </h2>

              {activeFilters.length > 0 && (
                <div className="results-filter-list">
                  {activeFilters.map(
                    ([key, value], index) => (
                      <span
                        className="job-skill"
                        key={`${key}-${index}`}
                      >
                        {key}: {value}
                      </span>
                    )
                  )}
                </div>
              )}
            </div>

            <div className="results-actions">
              <Link
                to="/"
                className="btn btn-outline btn-sm"
              >
                <Search size={16} />
                New Search
              </Link>

              {searchParams.size > 0 && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setSearchParams({})
                  }
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </div>

          {bookmarks.error && (
            <div className="results-bookmark-error">
              <Alert type="warning">
                {bookmarks.error}
              </Alert>

              <Button
                variant="outline"
                size="sm"
                onClick={bookmarks.reloadSavedJobs}
              >
                Retry saved jobs
              </Button>
            </div>
          )}

          {loading ? (
            <Loader message="Searching available jobs..." />
          ) : error ? (
            <div>
              <Alert type="error">
                {error}
              </Alert>

              <div className="inline-actions">
                <Button
                  icon={RefreshCw}
                  onClick={() =>
                    setRevision(
                      (previous) => previous + 1
                    )
                  }
                >
                  Retry
                </Button>
              </div>
            </div>
          ) : jobs.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No jobs match your search"
              description="Try a different keyword, location or career category."
              action={
                <Link
                  to="/jobs"
                  className="btn btn-primary btn-md"
                >
                  View All Jobs
                </Link>
              }
            />
          ) : (
            <div className="home-jobs-grid">
              {jobs.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  saved={bookmarks.isSaved(job._id)}
                  saving={bookmarks.isPending(job._id)}
                  bookmarkDisabled={
                    bookmarks.loading ||
                    Boolean(bookmarks.error)
                  }
                  onToggleSave={bookmarks.toggleSavedJob}
                />
              ))}
            </div>
          )}

          {!loading &&
            !error &&
            pagination?.total > 0 &&
            pagination.totalPages > 1 && (
              <div className="results-pagination">
                <Button
                  variant="outline"
                  icon={ArrowLeft}
                  disabled={
                    !pagination.hasPreviousPage
                  }
                  onClick={() =>
                    changePage(
                      pagination.page - 1
                    )
                  }
                >
                  Previous
                </Button>

                <span>
                  Page {pagination.page} of{" "}
                  {pagination.totalPages}
                </span>

                <Button
                  variant="outline"
                  icon={ArrowRight}
                  disabled={
                    !pagination.hasNextPage
                  }
                  onClick={() =>
                    changePage(
                      pagination.page + 1
                    )
                  }
                >
                  Next
                </Button>
              </div>
            )}
        </div>
      </section>
    </>
  );
}