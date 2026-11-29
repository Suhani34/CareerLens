import { Link } from "react-router-dom";

import {
  GraduationCap,
  ArrowUpRight,
} from "lucide-react";

export default function SkillGapPanel({
  gaps,
  profile,
  sampleSize,
}) {
  const skills = profile.skills || [];

  return (
    <section className="intel-panel">
      <div className="intel-section-heading intel-heading-row">
        <div>
          <h2>Skill gap analysis</h2>

          <p>
            Compare your recorded skills with
            the top {sampleSize} recommended opportunities.
          </p>
        </div>

        <GraduationCap
          size={25}
          className="intel-purple-icon"
        />
      </div>

      <div className="intel-profile-skills">
        <h3>Your recorded technical skills</h3>

        {skills.length ? (
          <div className="intel-skill-tags">
            {skills.map((skill) => (
              <span
                key={skill}
                className="intel-skill-matched"
              >
                {skill}
              </span>
            ))}
          </div>
        ) : (
          <p className="intel-muted">
            You have not added technical skills
            to your profile yet.
          </p>
        )}
      </div>

      <div className="intel-gap-list">
        <h3>Suggested development priorities</h3>

        {skills.length === 0 ? (
          <p className="intel-muted">
            Add your skills first so CareerLens
            can identify meaningful differences.
          </p>
        ) : !gaps.length ? (
          <p className="intel-muted">
            No skill gaps were identified in the
            assessed recommendation sample.
            Some opportunities may not have
            assessable skill requirements.
          </p>
        ) : (
          gaps.map((item, index) => {
            const percentage = sampleSize
              ? Math.round(
                  item.opportunityCount /
                  sampleSize * 100
                )
              : 0;

            return (
              <div
                key={item.skill}
                className="intel-gap-item"
              >
                <span className="intel-gap-rank">
                  {index + 1}
                </span>

                <div className="intel-gap-content">
                  <div>
                    <strong>{item.skill}</strong>

                    <span>
                      {item.opportunityCount} roles
                    </span>
                  </div>

                  <div className="intel-progress intel-gap-progress">
                    <span
                      style={{
                        width: `${percentage}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <p className="intel-hint">
        These suggestions describe skills missing from
        your recorded profile. They do not represent
        an independent competency assessment.
      </p>

      <Link
        to="/profile"
        className="btn btn-outline btn-md"
      >
        Update Professional Skills
        <ArrowUpRight size={16} />
      </Link>
    </section>
  );
}