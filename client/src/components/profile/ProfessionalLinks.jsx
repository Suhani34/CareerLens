import { useState } from "react";

import {
  Link2,
  BriefcaseBusiness,
  GitBranch,
  Globe,
  ArrowUpRight,
} from "lucide-react";

import ProfileSection from "./ProfileSection";

import {
  validateLinks,
  isHttpUrl,
} from "../../utils/profileValidation";

const fields = [
  {
    name: "linkedin",
    label: "LinkedIn",
    icon: BriefcaseBusiness,
    placeholder:
      "https://www.linkedin.com/in/your-profile",
  },
  {
    name: "github",
    label: "GitHub",
    icon: GitBranch,
    placeholder:
      "https://github.com/your-username",
  },
  {
    name: "portfolio",
    label: "Portfolio",
    icon: Globe,
    placeholder:
      "https://your-portfolio.example",
  },
];

export default function ProfessionalLinks({
  profile,
  onUpdate,
  busy,
}) {
  const [editing, setEditing] =
    useState(false);

  const [draft, setDraft] =
    useState({});

  const [error, setError] =
    useState("");

  const save = async () => {
    const cleaned =
      Object.fromEntries(
        fields.map((field) => [
          field.name,

          String(
            draft[field.name] || ""
          ).trim(),
        ])
      );

    const validation =
      validateLinks(cleaned);

    if (validation) {
      setError(validation);
      return;
    }

    if (
      await onUpdate({
        links: cleaned,
      })
    ) {
      setEditing(false);
    }
  };

  return (
    <ProfileSection
      id="professional-links"
      title="Professional links"
      icon={Link2}
      description="Connect your professional profiles and portfolio."
      editing={editing}
      busy={busy}
      error={error}
      onEdit={() => {
        setDraft({
          ...profile.links,
        });

        setEditing(true);
        setError("");
      }}
      onCancel={() => {
        setEditing(false);
        setError("");
      }}
      onSave={save}
    >
      <div className="professional-links-list">
        {fields.map(
          ({
            name,
            label,
            icon: Icon,
            placeholder,
          }) => (
            <div
              key={name}
              className="professional-link-row"
            >
              <span className="profile-link-icon">
                <Icon size={21} />
              </span>

              <div>
                {editing ? (
                  <label className="profile-field">
                    <span>{label}</span>

                    <input
                      type="url"
                      value={draft[name] || ""}
                      disabled={busy}
                      maxLength={500}
                      placeholder={placeholder}
                      onChange={(event) =>
                        setDraft((previous) => ({
                          ...previous,

                          [name]:
                            event.target.value,
                        }))
                      }
                    />
                  </label>
                ) : (
                  <>
                    <strong>{label}</strong>

                    {profile.links[name] &&
                      isHttpUrl(
                        profile.links[name]
                      ) ? (
                        <a
                          href={
                            profile.links[name]
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="profile-external-link"
                        >
                          {profile.links[name]}

                          <ArrowUpRight size={14} />
                        </a>
                      ) : (
                        <p className="profile-empty-text">
                          Not added
                        </p>
                      )}
                  </>
                )}
              </div>
            </div>
          )
        )}
      </div>
    </ProfileSection>
  );
}