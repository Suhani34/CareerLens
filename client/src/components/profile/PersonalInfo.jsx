import { useState } from "react";

import {
  UserRound,
} from "lucide-react";

import ProfileSection from "./ProfileSection";

import {
  validatePersonalInfo,
} from "../../utils/profileValidation";

const fields = [
  {
    name: "name",
    label: "Full name",
    maxLength: 100,
  },
  {
    name: "phone",
    label: "Phone number",
    type: "tel",
    maxLength: 25,
  },
  {
    name: "location",
    label: "Current location",
    maxLength: 100,
  },
  {
    name: "headline",
    label: "Professional headline",
    maxLength: 120,
    wide: true,
    placeholder: "Aspiring Full Stack Developer",
  },
];

export default function PersonalInfo({
  profile,
  onUpdate,
  busy,
}) {
  const getValues = () => ({
    name: profile.name || "",
    phone: profile.phone || "",
    location: profile.location || "",
    headline: profile.headline || "",
  });

  const [editing, setEditing] =
    useState(false);

  const [draft, setDraft] =
    useState(getValues);

  const [error, setError] =
    useState("");

  const startEditing = () => {
    setDraft(getValues());
    setError("");
    setEditing(true);
  };

  const save = async () => {
    const cleaned = Object.fromEntries(
      Object.entries(draft).map(
        ([key, value]) => [
          key,
          value.trim(),
        ]
      )
    );

    const validation =
      validatePersonalInfo(cleaned);

    if (validation) {
      setError(validation);
      return;
    }

    setError("");

    if (await onUpdate(cleaned)) {
      setEditing(false);
    }
  };

  return (
    <ProfileSection
      id="personal-information"
      title="Personal information"
      icon={UserRound}
      description="Manage your basic professional details."
      editing={editing}
      busy={busy}
      error={error}
      onEdit={startEditing}
      onCancel={() => {
        setEditing(false);
        setError("");
      }}
      onSave={save}
    >
      <div className="profile-field-grid">
        {fields.map((field) => (
          <label
            key={field.name}
            className={`profile-field ${
              field.wide
                ? "profile-field-wide"
                : ""
            }`}
          >
            <span>{field.label}</span>

            {editing ? (
              <input
                type={field.type || "text"}
                value={draft[field.name]}
                maxLength={field.maxLength}
                placeholder={field.placeholder}
                disabled={busy}
                onChange={(event) => {
                  setDraft((previous) => ({
                    ...previous,

                    [field.name]:
                      event.target.value,
                  }));

                  setError("");
                }}
              />
            ) : (
              <strong>
                {profile[field.name] ||
                  "Not provided"}
              </strong>
            )}
          </label>
        ))}

        <div className="profile-field profile-field-wide">
          <span>Registered email</span>

          <strong>{profile.email}</strong>

          <small>
            Your account email cannot be
            changed from this profile section.
          </small>
        </div>
      </div>
    </ProfileSection>
  );
}