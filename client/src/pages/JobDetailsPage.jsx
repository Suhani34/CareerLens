import {
  useParams,
  useNavigate,
  useLocation,
  Link,
} from "react-router-dom";

import {
  BriefcaseBusiness,
  SearchX,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";

import toast from "react-hot-toast";

// Job details components
import JobDetailsHeader from "../components/jobs/JobDetailsHeader";
import JobDescription from "../components/jobs/JobDescription";
import JobOverview from "../components/jobs/JobOverview";
import RecruiterCard from "../components/jobs/RecruiterCard";
import JobCompanyCard from "../components/jobs/JobCompanyCard";
import SimilarJobs from "../components/jobs/SimilarJobs";

// Common components
import Alert from "../components/common/Alert";
import Loader from "../components/common/Loader";
import Button from "../components/common/Button";
import EmptyState from "../components/common/EmptyState";

// Custom hooks
import useAuth from "../hooks/useAuth";
import useJobDetails from "../hooks/useJobDetails";
import useSavedJobs from "../hooks/useSavedJobs";
import useViewTracking from "../hooks/useViewTracking";

// Services and utilities
import behaviorService from "../services/behaviorService";

import {
  isJobClosed,
} from "../utils/detailFormatters";

export default function JobDetailsPage() {
  const { slug } = useParams();

  const navigate = useNavigate();

  const location = useLocation();

  const {
    isAuthenticated,
    loading: authLoading,
  } = useAuth();

  const details = useJobDetails(slug);

  const bookmarks = useSavedJobs();

  const {
    job,
    similarJobs,
    similarError,
    loading,
    error,
    notFound,
    retry,
  } = details;

  useViewTracking(
    "job",
    job?._id
  );

  const closed = job
    ? isJobClosed(job)
    : true;

  const handleApply = () => {
    if (
      !job ||
      closed ||
      authLoading
    ) {
      return;
    }

    if (!isAuthenticated) {
      toast(
        "Sign in to continue your application."
      );

      navigate("/login", {
        state: {
          from:
            location.pathname +
            location.search +
            location.hash,
        },
      });

      return;
    }

    void behaviorService.trackApplyIntent(
      job._id
    );

    navigate(
      `/apply/${encodeURIComponent(job._id)}`
    );
  };

  const handleSave = () => {
    if (job) {
      void bookmarks.toggleSavedJob(
        job._id
      );
    }
  };

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <Loader message="Loading job details..." />
        </div>
      </section>
    );
  }

  if (error || !job) {
    return (
      <section className="section">
        <div className="container">
          {notFound ? (
            <EmptyState
              icon={SearchX}
              title="Opportunity unavailable"
              description="This job may have expired, been removed or does not exist."
              action={
                <Link
                  to="/jobs"
                  className="btn btn-primary btn-md"
                >
                  <ArrowLeft size={17} />
                  Explore Jobs
                </Link>
              }
            />
          ) : (
            <div className="detail-error-state">
              <Alert type="error">
                {error ||
                  "Unable to retrieve this job."}
              </Alert>

              <Button
                icon={RefreshCw}
                onClick={retry}
              >
                Retry
              </Button>

              <Link
                to="/jobs"
                className="btn btn-outline btn-md"
              >
                Back to Jobs
              </Link>
            </div>
          )}
        </div>
      </section>
    );
  }

  const saved = bookmarks.isSaved(job._id);

  const saving = bookmarks.isPending(job._id);

  const bookmarkDisabled =
    bookmarks.loading ||
    Boolean(bookmarks.error);

  const actionProps = {
    job,
    closed,
    saved,
    saving,
    bookmarkDisabled,
    onSave: handleSave,
    onApply: handleApply,
  };

  return (
    <div className="job-details-page">
      <JobDetailsHeader
        {...actionProps}
      />

      <section className="job-details-main">
        <div className="container">
          {closed && (
            <div className="detail-notice">
              <Alert type="warning">
                Applications for this role
                are currently closed.
              </Alert>
            </div>
          )}

          {bookmarks.error && (
            <div className="detail-notice">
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

          <div className="job-details-grid">
            <div className="job-details-content">
              <JobDescription job={job} />

              <div className="job-detail-bottom-action">
                <BriefcaseBusiness size={28} />

                <div>
                  <h3>
                    Interested in this opportunity?
                  </h3>

                  <p>
                    Continue to the CareerLens
                    application process.
                  </p>
                </div>

                <button
                  type="button"
                  className="btn btn-primary btn-md"
                  disabled={closed || authLoading}
                  onClick={handleApply}
                >
                  {closed
                    ? "Applications Closed"
                    : "Apply Now"}
                </button>
              </div>
            </div>

            <aside className="job-details-sidebar">
              <JobOverview
                {...actionProps}
              />

              <RecruiterCard
                recruiter={job.recruiter}
              />

              <JobCompanyCard
                company={job.company}
              />
            </aside>
          </div>
        </div>
      </section>

      <SimilarJobs
        jobs={similarJobs}
        category={job.category}
        error={similarError}
        bookmarks={bookmarks}
      />
    </div>
  );
}