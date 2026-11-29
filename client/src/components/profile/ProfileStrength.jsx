import {
  Gauge,
  CheckCircle2,
  Circle,
} from "lucide-react";

import ProfileSection from "./ProfileSection";

import {
  getProfileCompletion,
} from "../../utils/profileConfig";

export default function ProfileStrength({
  profile,
}) {
  const {
    score,
    checks,
    remaining,
  } = getProfileCompletion(profile);

  const status =
    score === 100
      ? "Profile complete"
      : score >= 75
        ? "Looking good"
        : score >= 40
          ? "Keep building"
          : "Getting started";

  return (
    <ProfileSection
      title="Profile strength"
      icon={Gauge}
    >
      <div className="profile-strength-content">
        <div
          className="profile-strength-ring"
          style={{
            "--completion":
              `${score}%`,
          }}
          role="img"
          aria-label={`Profile ${score} percent complete`}
        >
          <div>
            <strong>{score}%</strong>
            <span>Completed</span>
          </div>
        </div>

        <h3>{status}</h3>

        <p>
          {remaining.length === 0
            ? "All profile-completion requirements have been met."
            : `${remaining.length} profile ${
                remaining.length === 1
                  ? "section needs"
                  : "sections need"
              } your attention.`}
        </p>
      </div>

      <div className="profile-completion-checks">
        {checks.map((check) => (
          <a
            key={check.label}
            href={`#${check.target}`}
            className={
              check.complete
                ? "completion-check completed"
                : "completion-check"
            }
          >
            {check.complete
              ? <CheckCircle2 size={16} />
              : <Circle size={16} />}

            <span>{check.label}</span>
          </a>
        ))}
      </div>

      <p className="profile-field-hint">
        Profile completion measures supplied
        information, not employability or
        hiring probability.
      </p>
    </ProfileSection>
  );
}