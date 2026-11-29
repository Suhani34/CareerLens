import { Link } from "react-router-dom";

import {
  BookmarkCheck,
  MapPin,
  BriefcaseBusiness,
  ArrowRight,
} from "lucide-react";

import CompanyLogo from "../companies/CompanyLogo";

import {
  formatSalary,
  formatExperience,
  formatDate,
} from "../../utils/formatters";

import {
  isJobClosed,
} from "../../utils/detailFormatters";

export default function SavedJobCard({
  record,
  applied,
  applicationStatus,
  checkingApplications,
  removing,
  onRemove,
  onApply,
}) {
  const job =
    record.job && typeof record.job === "object"
      ? record.job
      : null;

  const jobId =
    job?._id ||
    (
      typeof record.job === "string"
        ? record.job
        : ""
    );

  const company =
    job?.company &&
    typeof job.company === "object"
      ? job.company
      : null;

  const closed = !job || isJobClosed(job);

  return (
    <article className="saved-opportunity-card">
      <div className="saved-opportunity-top">
        <CompanyLogo company={company} />

        <div className="application-card-identity">
          <h3>
            {job?._id ? (
              <Link to={`/jobs/${job.slug || job._id}`}>
                {job.title}
              </Link>
            ) : (
              "Opportunity unavailable"
            )}
          </h3>

          <p>{company?.name || "Company unavailable"}</p>
        </div>

        <button
          type="button"
          className="saved-remove-button"
          aria-label="Remove saved job"
          title="Remove saved job"
          disabled={removing || !jobId}
          onClick={() => onRemove(jobId)}
        >
          <BookmarkCheck size={22} />
        </button>
      </div>

      {job && (
        <>
          <div className="saved-opportunity-tags">
            {job.jobType && <span>{job.jobType}</span>}
            {job.workMode && <span>{job.workMode}</span>}
            {closed && (
              <span className="saved-unavailable-tag">
                Closed
              </span>
            )}
          </div>

          <div className="application-card-meta">
            {job.location && (
              <span>
                <MapPin size={15} />
                {job.location}
              </span>
            )}

            <span>
              <BriefcaseBusiness size={15} />
              {formatExperience(job.experience)}
            </span>
          </div>

          <p className="saved-opportunity-description">
            {job.description
              ? String(job.description).slice(0, 150) +
                (job.description.length > 150 ? "..." : "")
              : "Explore the job details for more information."}
          </p>

          <div className="saved-opportunity-salary">
            {formatSalary(job.salary)}
          </div>
        </>
      )}

      {applied && (
        <p className="saved-applied-note">
          Application status: {applicationStatus || "Submitted"}
        </p>
      )}

      {!jobId && (
        <p className="recruitment-muted">
          This bookmark no longer contains a usable job
          reference.
        </p>
      )}

      <div className="saved-opportunity-footer">
        <small>
          Saved {formatDate(record.createdAt)}
        </small>

        <div className="saved-opportunity-actions">
          {job?._id && (
            <Link
              to={`/jobs/${job.slug || job._id}`}
              className="btn btn-outline btn-sm"
            >
              View Details
            </Link>
          )}

          {applied ? (
            <Link
              to="/applications"
              className="btn btn-primary btn-sm"
            >
              Track Application
            </Link>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={
                closed ||
                removing ||
                checkingApplications
              }
              onClick={() => onApply(jobId)}
            >
              {closed
                ? "Unavailable"
                : "Apply Now"}

              {!closed && <ArrowRight size={15} />}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}