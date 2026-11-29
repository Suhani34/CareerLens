import {
  Wallet,
  MapPin,
  BriefcaseBusiness,
  Monitor,
  GraduationCap,
  Layers3,
  CalendarDays,
  CalendarClock,
  UsersRound,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  LoaderCircle,
} from "lucide-react";

import DetailSection from "../common/DetailSection";

import {
  formatSalary,
  formatExperience,
  formatDate,
} from "../../utils/formatters";

export default function JobOverview({
  job,
  closed,
  saved,
  saving,
  bookmarkDisabled,
  onSave,
  onApply,
}) {
  const items = [
    {
      label: "Location",
      value: job.location,
      icon: MapPin,
    },
    {
      label: "Employment type",
      value: job.jobType,
      icon: BriefcaseBusiness,
    },
    {
      label: "Work mode",
      value: job.workMode,
      icon: Monitor,
    },
    {
      label: "Experience",
      value: formatExperience(
        job.experience
      ),
      icon: GraduationCap,
    },
    {
      label: "Career category",
      value: job.category,
      icon: Layers3,
    },
    {
      label: "Posted on",
      value: formatDate(
        job.postedAt || job.createdAt
      ),
      icon: CalendarDays,
    },
    {
      label: "Application deadline",
      value: formatDate(
        job.applicationDeadline
      ),
      icon: CalendarClock,
    },
    {
      label: "Open positions",
      value:
        job.openings ??
        job.vacancies ??
        job.positions,
      icon: UsersRound,
    },
  ];

  return (
    <DetailSection
      title="Job overview"
      icon={BriefcaseBusiness}
      className="job-overview-panel"
    >
      <div className="job-compensation">
        <span>
          <Wallet size={17} />
          Annual compensation
        </span>

        <strong>
          {formatSalary(job.salary)}
        </strong>

        <p>
          Compensation information
          provided in the job listing.
        </p>
      </div>

      <div className="job-overview-items">
        {items.map(
          ({ label, value, icon: Icon }) => (
            <div
              className="job-overview-item"
              key={label}
            >
              <span className="overview-item-icon">
                <Icon size={18} />
              </span>

              <div>
                <span>{label}</span>

                <strong>
                  {value !== undefined &&
                  value !== null &&
                  value !== ""
                    ? String(value)
                    : "Not specified"}
                </strong>
              </div>
            </div>
          )
        )}
      </div>

      <div className="job-overview-actions">
        <button
          type="button"
          className="btn btn-primary btn-lg btn-full"
          disabled={closed}
          onClick={onApply}
        >
          {closed
            ? "Applications Closed"
            : "Apply for this Job"}

          {!closed && (
            <ArrowRight size={18} />
          )}
        </button>

        <button
          type="button"
          className="btn btn-outline btn-md btn-full"
          disabled={saving || bookmarkDisabled}
          aria-pressed={saved}
          onClick={onSave}
        >
          {saving ? (
            <LoaderCircle
              size={17}
              className="spin"
            />
          ) : saved ? (
            <BookmarkCheck size={17} />
          ) : (
            <Bookmark size={17} />
          )}

          {saved
            ? "Remove from Saved"
            : "Save Opportunity"}
        </button>
      </div>

      <p className="job-overview-note">
        CareerLens applications are part of
        an academic recruitment simulation.
      </p>
    </DetailSection>
  );
}