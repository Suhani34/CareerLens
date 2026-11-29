import { Link } from "react-router-dom";

import {
  Lightbulb,
  ArrowUpRight,
  Target,
  GraduationCap,
  Compass,
  UserRound,
  Wallet,
} from "lucide-react";

const ICONS = {
  profile: UserRound,
  preferences: Target,
  discovery: Compass,
  interest: Lightbulb,
  skill: GraduationCap,
  opportunity: Target,
};

function formatLpa(value) {
  const amount = Number(value || 0);

  return amount > 0
    ? `₹${Number((amount / 100000).toFixed(2))} LPA`
    : "Not specified";
}

export default function IntelligenceInsights({
  insights,
  salary,
  preferences,
}) {
  return (
    <div className="intel-insights-grid">
      <section className="intel-panel">
        <div className="intel-section-heading intel-heading-row">
          <div>
            <h2>Compensation intelligence</h2>

            <p>
              Compare your expectation with
              recommended job listings.
            </p>
          </div>

          <Wallet
            size={24}
            className="intel-purple-icon"
          />
        </div>

        <div className="intel-salary-feature">
          <span>Your annual expectation</span>

          <strong>
            {formatLpa(salary.expectedSalary)}
          </strong>
        </div>

        {salary.available ? (
          <>
            <div className="intel-salary-grid">
              <div>
                <span>Average advertised minimum</span>

                <strong>
                  {formatLpa(salary.averageMinimum)}
                </strong>
              </div>

              <div>
                <span>Average advertised maximum</span>

                <strong>
                  {formatLpa(salary.averageMaximum)}
                </strong>
              </div>
            </div>

            {salary.percentageMeetingExpectation !== null && (
              <div className="intel-salary-fit">
                <div>
                  <span>Roles meeting expectation</span>

                  <strong>
                    {salary.percentageMeetingExpectation}%
                  </strong>
                </div>

                <div className="intel-progress">
                  <span
                    style={{
                      width:
                        `${salary.percentageMeetingExpectation}%`,
                    }}
                  />
                </div>

                <p>
                  {salary.meetsExpectation} of{" "}
                  {salary.sampleSize} assessed roles
                  advertise a maximum salary meeting
                  your expectation.
                </p>
              </div>
            )}

            <p className="intel-hint">
              Based on {salary.sampleSize} recommended
              listings with annual INR salary data.
              This is not an external market salary
              survey or a guaranteed offer.
            </p>
          </>
        ) : (
          <p className="intel-muted">
            Insufficient salary information is
            available in the current recommendations.
          </p>
        )}

        <Link
          to="/profile"
          className="intel-text-link"
        >
          Update Salary Preference
          <ArrowUpRight size={15} />
        </Link>
      </section>

      <section className="intel-panel">
        <div className="intel-section-heading">
          <h2>Your career preferences</h2>

          <p>
            Explicit preferences taken directly
            from your professional profile.
          </p>
        </div>

        {[
          ["Preferred categories", preferences.categories],
          ["Preferred locations", preferences.locations],
          ["Preferred work modes", preferences.workModes],
        ].map(([label, values]) => (
          <div
            key={label}
            className="intel-preference-group"
          >
            <h3>{label}</h3>

            {values?.length ? (
              <div className="intel-skill-tags">
                {values.map((value) => (
                  <span key={value}>{value}</span>
                ))}
              </div>
            ) : (
              <p className="intel-muted">
                No preference specified.
              </p>
            )}
          </div>
        ))}

        <Link
          to="/profile"
          className="btn btn-outline btn-md"
        >
          Manage Career Preferences
        </Link>
      </section>

      <section className="intel-panel intel-insights-wide">
        <div className="intel-section-heading">
          <h2>Recommended next steps</h2>

          <p>
            Actionable suggestions generated
            from your current career information.
          </p>
        </div>

        <div className="intel-action-grid">
          {insights.map((item, index) => {
            const Icon =
              ICONS[item.type] || Lightbulb;

            return (
              <article
                className="intel-action-card"
                key={`${item.type}-${index}`}
              >
                <span className="intel-action-icon">
                  <Icon size={21} />
                </span>

                <div>
                  <h3>{item.title}</h3>

                  <p>{item.description}</p>

                  <Link
                    to={item.to}
                    className="intel-text-link"
                  >
                    Explore
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}