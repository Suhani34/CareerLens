import { useState } from "react";

import { Link } from "react-router-dom";

import {
  Bookmark,
  BookmarkCheck,
  MapPin,
  ArrowUpRight,
  ChevronDown,
  CheckCircle2,
} from "lucide-react";

import CompanyLogo from "../companies/CompanyLogo";

import {
  formatSalary,
} from "../../utils/formatters";

const FACTOR_LABELS = {
  skills: "Technical skills",
  behavior: "Behavioral interests",
  category: "Career preferences",
  locationMode: "Location and work mode",
  salary: "Expected salary",
};

export default function RecommendationCard({
  recommendation,
  saved,
  saving,
  bookmarkDisabled,
  onToggleSave,
}) {
  const [expanded, setExpanded] = useState(false);

  const {
    job,
    score,
    activeWeight,
    matchedSkills,
    missingSkills,
    reasons,
    breakdown,
  } = recommendation;

  const personalized = score !== null;

  return (
    <article className="intel-recommendation">
      <div className="intel-job-top">
        <CompanyLogo company={job.company} />

        <div className="intel-job-identity">
          <h3>
            <Link
              to={`/jobs/${job.slug || job._id}`}
            >
              {job.title}
            </Link>
          </h3>

          <p>{job.company?.name}</p>
        </div>

        <button
          type="button"
          className={`intel-bookmark ${saved ? "intel-bookmarked" : ""}`}
          aria-label={
            saved
              ? "Remove saved job"
              : "Save job"
          }
          aria-pressed={saved}
          disabled={saving || bookmarkDisabled}
          onClick={() => onToggleSave(job._id)}
        >
          {saved ? (
            <BookmarkCheck size={21} />
          ) : (
            <Bookmark size={21} />
          )}
        </button>
      </div>

      <div className="intel-job-meta">
        <span>
          <MapPin size={14} />
          {job.location || "Location unspecified"}
        </span>

        {job.workMode && <span>{job.workMode}</span>}

        {job.jobType && <span>{job.jobType}</span>}
      </div>

      <div className="intel-job-salary">
        {formatSalary(job.salary)}
      </div>

      <div className="intel-match-box">
        <div className="intel-match-heading">
          <span>
            {personalized
              ? "Career compatibility"
              : "General discovery"}
          </span>

          <strong>
            {personalized ? `${score}%` : "New"}
          </strong>
        </div>

        {personalized ? (
          <>
            <div
              className="intel-progress"
              role="progressbar"
              aria-label="Job compatibility"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={score}
            >
              <span
                style={{ width: `${score}%` }}
              />
            </div>

            <small>
              Scoring-data coverage: {activeWeight}/100
            </small>
          </>
        ) : (
          <small>
            Add profile information to receive
            personalized compatibility scores.
          </small>
        )}
      </div>

      {matchedSkills.length > 0 && (
        <div className="intel-skill-group">
          <h4>Matched skills</h4>

          <div className="intel-skill-tags">
            {matchedSkills.slice(0, 6).map((skill) => (
              <span
                key={skill}
                className="intel-skill-matched"
              >
                {skill}
              </span>
            ))}

            {matchedSkills.length > 6 && (
              <span>
                +{matchedSkills.length - 6} more
              </span>
            )}
          </div>
        </div>
      )}

      {missingSkills.length > 0 && (
        <div className="intel-skill-group">
          <h4>Skills to explore</h4>

          <div className="intel-skill-tags">
            {missingSkills.slice(0, 5).map((skill) => (
              <span
                key={skill}
                className="intel-skill-missing"
              >
                {skill}
              </span>
            ))}

            {missingSkills.length > 5 && (
              <span>
                +{missingSkills.length - 5} more
              </span>
            )}
          </div>
        </div>
      )}

      <div className="intel-reasons">
        {reasons.slice(0, expanded ? reasons.length : 2)
          .map((reason) => (
            <p key={reason}>
              <CheckCircle2 size={15} />
              <span>{reason}</span>
            </p>
          ))}
      </div>

      <button
        type="button"
        className="intel-explanation-toggle"
        aria-expanded={expanded}
        onClick={() =>
          setExpanded((previous) => !previous)
        }
      >
        {expanded
          ? "Hide compatibility breakdown"
          : "How was this calculated?"}

        <ChevronDown
          size={17}
          className={expanded ? "intel-rotated" : ""}
        />
      </button>

      {expanded && (
        <div className="intel-breakdown">
          {breakdown.map((item) => (
            <div key={item.factor}>
              <span>
                {FACTOR_LABELS[item.factor]}
              </span>

              <strong>
                {item.available
                  ? `${item.compatibility}%`
                  : "Not assessed"}
              </strong>
            </div>
          ))}

          <p>
            Available factors are normalized.
            Compatibility is not a hiring probability.
          </p>
        </div>
      )}

      <Link
        className="btn btn-primary btn-md intel-view-job"
        to={`/jobs/${job.slug || job._id}`}
      >
        View Opportunity
        <ArrowUpRight size={17} />
      </Link>
    </article>
  );
}