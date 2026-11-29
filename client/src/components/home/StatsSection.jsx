import {
  BriefcaseBusiness,
  Building2,
  Layers3,
  BookOpen,
} from "lucide-react";

import Alert from "../common/Alert";

export default function StatsSection({
  stats,
  loading,
  error,
}) {
  const items = [
    {
      label: "Job opportunities",
      value: stats?.jobs,
      icon: BriefcaseBusiness,
    },

    {
      label: "Companies to explore",
      value: stats?.companies,
      icon: Building2,
    },

    {
      label: "Career categories",
      value: stats?.categories,
      icon: Layers3,
    },

    {
      label: "Career resources",
      value: stats?.articles,
      icon: BookOpen,
    },
  ];

  if (error) {
    return (
      <section className="home-stats-section">
        <div className="container">
          <Alert type="warning">
            Platform statistics are temporarily
            unavailable.
          </Alert>
        </div>
      </section>
    );
  }

  return (
    <section
      className="home-stats-section"
      aria-label="Platform statistics"
      aria-busy={loading}
    >
      <div className="container home-stats-grid">
        {items.map(
          ({
            label,
            value,
            icon: Icon,
          }) => (
            <div
              key={label}
              className="home-stat"
            >
              <span className="home-stat-icon">
                <Icon size={25} />
              </span>

              <div>
                <strong>
                  {loading
                    ? "—"
                    : typeof value === "number"
                      ? value.toLocaleString("en-IN")
                      : "—"}
                </strong>

                <p>{label}</p>
              </div>
            </div>
          )
        )}
      </div>
    </section>
  );
}