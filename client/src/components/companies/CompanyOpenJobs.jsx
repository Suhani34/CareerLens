import {
  BriefcaseBusiness,
  RefreshCw,
} from "lucide-react";

import JobCard from "../jobs/JobCard";
import JobPagination from "../jobs/JobPagination";
import JobCardSkeleton from "../jobs/JobCardSkeleton";

import SectionHeading from "../home/SectionHeading";

import Alert from "../common/Alert";
import EmptyState from "../common/EmptyState";
import Button from "../common/Button";

import {
  buildJobsUrl,
} from "../../utils/formatters";

export default function CompanyOpenJobs({
  company,
  jobs = [],
  pagination,
  loading,
  error,
  onRetry,
  onPageChange,
  bookmarks,
}) {
  const total =
    pagination?.total;

  return (
    <section
      id="company-open-jobs"
      className="company-open-jobs-section"
    >
      <SectionHeading
        eyebrow="JOIN THE ORGANIZATION"
        title={
          typeof total === "number"
            ? `Open opportunities (${total})`
            : "Open opportunities"
        }
        description={`Explore career opportunities at ${company.name}.`}
        actionLabel={
          company.slug
            ? "View all company jobs"
            : undefined
        }
        actionTo={
          company.slug
            ? buildJobsUrl({
                company: company.slug,
              })
            : undefined
        }
      />

      {loading ? (
        <div
          className="company-vacancies-grid"
          aria-busy="true"
          aria-label="Loading company jobs"
        >
          {[1, 2, 3].map((item) => (
            <JobCardSkeleton key={item} />
          ))}
        </div>
      ) : error ? (
        <div className="detail-error-state">
          <Alert type="error">
            {error}
          </Alert>

          <Button
            icon={RefreshCw}
            onClick={onRetry}
          >
            Retry Opportunities
          </Button>
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={BriefcaseBusiness}
          title="No opportunities on this page"
          description={
            total > 0
              ? "Return to the first page to explore available positions."
              : "This company currently has no active vacancies in the CareerLens database."
          }
          action={
            total > 0 ? (
              <Button
                onClick={() =>
                  onPageChange(1)
                }
              >
                Return to First Page
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="company-vacancies-grid">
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
            page={pagination?.page || 1}
            totalPages={
              pagination?.totalPages || 1
            }
            onChange={onPageChange}
          />
        </>
      )}
    </section>
  );
}