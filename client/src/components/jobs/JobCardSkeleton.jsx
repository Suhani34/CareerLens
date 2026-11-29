export default function JobCardSkeleton() {
  return (
    <div
      className="job-card job-card-skeleton"
      aria-hidden="true"
    >
      <div className="skeleton-card-top">
        <div className="skeleton skeleton-logo" />

        <div className="skeleton-title-group">
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-subtitle" />
        </div>

        <div className="skeleton skeleton-bookmark" />
      </div>

      <div className="skeleton-badges">
        <div className="skeleton skeleton-badge" />
        <div className="skeleton skeleton-badge" />
        <div className="skeleton skeleton-badge" />
      </div>

      <div className="skeleton skeleton-line" />

      <div className="skeleton-description">
        <div className="skeleton skeleton-line" />
        <div className="skeleton skeleton-line" />
        <div className="skeleton skeleton-line-short" />
      </div>

      <div className="skeleton-badges">
        <div className="skeleton skeleton-skill" />
        <div className="skeleton skeleton-skill" />
        <div className="skeleton skeleton-skill" />
      </div>

      <div className="skeleton-card-footer">
        <div className="skeleton skeleton-salary" />
        <div className="skeleton skeleton-action" />
      </div>
    </div>
  );
}