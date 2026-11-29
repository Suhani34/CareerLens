import { Link } from "react-router-dom";

import {
  ArrowRight,
  MapPin,
  BriefcaseBusiness,
  Monitor,
  Clock3,
  Bookmark,
  BookmarkCheck,
  LoaderCircle,
  Star,
  Flame,
} from "lucide-react";

import CompanyLogo from "../companies/CompanyLogo";

import {
  formatPostedDate,
  formatExperience,
} from "../../utils/formatters";

export default function JobDetailsHeader({
  job,
  saved,
  saving,
  bookmarkDisabled,
  closed,
  onSave,
  onApply,
}) {
  const company = job.company;

  const companyIdentifier =
    company?.slug || company?._id;

  return (
    <section className="job-detail-hero">
      <div className="container">
        <nav
          className="detail-breadcrumbs"
          aria-label="Breadcrumb"
        >
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/jobs">Find Jobs</Link>
          <span>/</span>

          <span aria-current="page">
            {job.title}
          </span>
        </nav>

        <div className="job-detail-header">
          <CompanyLogo
            company={company}
            size="lg"
          />

          <div className="job-detail-heading">
            <div className="detail-status-tags">
              {job.featured && (
                <span className="job-badge job-badge-featured">
                  <Star size={12} />
                  Featured
                </span>
              )}

              {job.trending && (
                <span className="job-badge job-badge-trending">
                  <Flame size={12} />
                  Trending
                </span>
              )}

              {closed && (
                <span className="detail-closed-tag">
                  Applications closed
                </span>
              )}
            </div>

            <h1>{job.title}</h1>

            {companyIdentifier ? (
              <Link
                to={`/companies/${encodeURIComponent(
                  companyIdentifier
                )}`}
                className="detail-company-link"
              >
                {company.name}
              </Link>
            ) : (
              <p className="detail-company-link">
                {company?.name ||
                  "Company information unavailable"}
              </p>
            )}

            <div className="detail-header-meta">
              {job.location && (
                <span>
                  <MapPin size={16} />
                  {job.location}
                </span>
              )}

              {job.jobType && (
                <span>
                  <BriefcaseBusiness size={16} />
                  {job.jobType}
                </span>
              )}

              {job.workMode && (
                <span>
                  <Monitor size={16} />
                  {job.workMode}
                </span>
              )}

              <span>
                <Clock3 size={16} />
                {formatExperience(job.experience)}
              </span>
            </div>

            <p className="detail-posted">
              Posted {formatPostedDate(
                job.postedAt || job.createdAt
              ).toLowerCase()}
            </p>
          </div>

          <div className="detail-header-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              disabled={closed}
              onClick={onApply}
            >
              {closed
                ? "Applications Closed"
                : "Apply Now"}

              {!closed && (
                <ArrowRight size={18} />
              )}
            </button>

            <button
              type="button"
              className={`btn btn-outline btn-lg detail-save-button ${
                saved ? "detail-is-saved" : ""
              }`}
              disabled={saving || bookmarkDisabled}
              aria-pressed={saved}
              onClick={onSave}
            >
              {saving ? (
                <LoaderCircle
                  size={18}
                  className="spin"
                />
              ) : saved ? (
                <BookmarkCheck size={18} />
              ) : (
                <Bookmark size={18} />
              )}

              {saved ? "Saved" : "Save Job"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}