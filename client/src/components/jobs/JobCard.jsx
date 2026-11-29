import { Link } from "react-router-dom";

import {
  Bookmark,
  BookmarkCheck,
  MapPin,
  BriefcaseBusiness,
  ArrowUpRight,
  Clock3,
  Flame,
  Star,
  LoaderCircle,
} from "lucide-react";

import CompanyLogo from "../companies/CompanyLogo";

import {
  formatSalary,
  formatExperience,
  formatPostedDate,
  truncateText,
  buildJobsUrl,
} from "../../utils/formatters";

import behaviorService from "../../services/behaviorService";

export default function JobCard({
  job,
  saved = false,
  saving = false,
  bookmarkDisabled = false,
  onToggleSave,
}) {
  const skills = Array.isArray(job.skills)
    ? job.skills
    : [];

  const company = job.company;

  const jobUrl = `/jobs/${encodeURIComponent(
    job.slug || job._id
  )}`;

  const visibleSkills = skills.slice(0, 4);

  return (
    <article className="job-card">
      <div className="job-card-top">
        <CompanyLogo company={company} />

        <div className="job-card-heading">
          <Link
            to={jobUrl}
            className="job-card-title"
          >
            {job.title}
          </Link>

          {company?.slug || company?._id ? (
            <Link
              to={`/companies/${encodeURIComponent(
                company.slug || company._id
              )}`}
              className="job-card-company"
            >
              {company.name}
            </Link>
          ) : (
            <span className="job-card-company">
              {company?.name ||
                "Company information"}
            </span>
          )}
        </div>

        {onToggleSave && (
          <button
            type="button"
            className={`job-bookmark ${
              saved ? "job-bookmark-saved" : ""
            }`}
            aria-label={
              saved
                ? `Remove ${job.title} from saved jobs`
                : `Save ${job.title}`
            }
            aria-pressed={saved}
            disabled={saving || bookmarkDisabled}
            onClick={() =>
              onToggleSave(job._id)
            }
          >
            {saving ? (
              <LoaderCircle
                size={19}
                className="spin"
              />
            ) : saved ? (
              <BookmarkCheck size={19} />
            ) : (
              <Bookmark size={19} />
            )}
          </button>
        )}
      </div>

      <div className="job-card-badges">
        {job.jobType && (
          <span className="job-badge">
            {job.jobType}
          </span>
        )}

        {job.workMode && (
          <span className="job-badge job-badge-mode">
            {job.workMode}
          </span>
        )}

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
      </div>

      <div className="job-card-meta">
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

      <p className="job-card-description">
        {truncateText(
          job.description ||
            "Explore this opportunity to learn more about the role and its requirements.",
          125
        )}
      </p>

      <div className="job-card-skills">
        {visibleSkills.map((skill, index) => (
          <Link
            key={`${skill}-${index}`}
            to={buildJobsUrl({
              skills: skill,
            })}
            className="job-skill"
            onClick={() => {
              void behaviorService.trackSkill(
                [skill]
              );
            }}
          >
            {skill}
          </Link>
        ))}

        {skills.length > visibleSkills.length && (
          <span className="job-skill-more">
            +{skills.length - visibleSkills.length}
          </span>
        )}
      </div>

      <div className="job-card-footer">
        <div className="job-card-salary">
          <span>Annual salary</span>

          <strong>
            {formatSalary(job.salary)}
          </strong>
        </div>

        <Link
          to={jobUrl}
          className="job-details-link"
        >
          View Details
          <ArrowUpRight size={16} />
        </Link>
      </div>

      <div className="job-posted-time">
        <Clock3 size={13} />

        {formatPostedDate(
          job.postedAt || job.createdAt
        )}
      </div>
    </article>
  );
}