import { useState } from "react";

import {
  FileText,
} from "lucide-react";

import ProfileSection from "./ProfileSection";

const MAX_LENGTH = 1000;

export default function ProfessionalSummary({
  profile,
  onUpdate,
  busy,
}) {
  const [editing, setEditing] =
    useState(false);

  const [draft, setDraft] =
    useState("");

  const [error, setError] =
    useState("");

  const save = async () => {
    const bio = draft.trim();

    if (bio.length > MAX_LENGTH) {
      setError(
        "Summary cannot exceed 1000 characters."
      );

      return;
    }

    if (await onUpdate({ bio })) {
      setEditing(false);
    }
  };

  return (
    <ProfileSection
      id="professional-summary"
      title="Professional summary"
      icon={FileText}
      description="Introduce yourself and your career goals."
      editing={editing}
      busy={busy}
      error={error}
      onEdit={() => {
        setDraft(profile.bio || "");
        setError("");
        setEditing(true);
      }}
      onCancel={() => {
        setEditing(false);
        setError("");
      }}
      onSave={save}
    >
      {editing ? (
        <label className="profile-field">
          <span>Your professional summary</span>

          <textarea
            rows={6}
            maxLength={MAX_LENGTH}
            value={draft}
            disabled={busy}
            placeholder="Describe your technical background, interests and professional goals..."
            onChange={(event) =>
              setDraft(event.target.value)
            }
          />

          <small>
            {draft.length}/{MAX_LENGTH} characters
          </small>
        </label>
      ) : (
        <p className="profile-preserved-text">
          {profile.bio ||
            "You have not added a professional summary yet."}
        </p>
      )}
    </ProfileSection>
  );
}