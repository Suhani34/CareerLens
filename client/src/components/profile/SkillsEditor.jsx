import { useState } from "react";

import {
  Code2,
  Plus,
  X,
} from "lucide-react";

import ProfileSection from "./ProfileSection";

import {
  splitTags,
  uniqueText,
} from "../../utils/profileConfig";

export default function SkillsEditor({
  profile,
  onUpdate,
  busy,
}) {
  const [editing, setEditing] =
    useState(false);

  const [skills, setSkills] =
    useState([]);

  const [keyword, setKeyword] =
    useState("");

  const [error, setError] =
    useState("");

  const getNextSkills = () =>
    uniqueText([
      ...skills,
      ...splitTags(keyword),
    ]);

  const validateSkills = (values) => {
    if (values.length > 50) {
      return "You can add at most 50 skills.";
    }

    if (
      values.some(
        (skill) => skill.length > 80
      )
    ) {
      return "Individual skills cannot exceed 80 characters.";
    }

    return "";
  };

  const addSkills = () => {
    const next = getNextSkills();

    const validation =
      validateSkills(next);

    if (validation) {
      setError(validation);
      return;
    }

    setSkills(next);
    setKeyword("");
    setError("");
  };

  const save = async () => {
    const next = getNextSkills();

    const validation =
      validateSkills(next);

    if (validation) {
      setError(validation);
      return;
    }

    if (
      await onUpdate({
        skills: next,
      })
    ) {
      setEditing(false);
    }
  };

  const visibleSkills = editing
    ? skills
    : profile.skills;

  return (
    <ProfileSection
      id="technical-skills"
      title="Technical skills"
      icon={Code2}
      description="Highlight your technical and professional abilities."
      editing={editing}
      busy={busy}
      error={error}
      onEdit={() => {
        setSkills([...profile.skills]);
        setKeyword("");
        setError("");
        setEditing(true);
      }}
      onCancel={() => {
        setEditing(false);
        setError("");
      }}
      onSave={save}
    >
      {editing && (
        <div className="profile-skill-input">
          <input
            aria-label="Add technical skills"
            value={keyword}
            disabled={busy}
            maxLength={500}
            placeholder="e.g. React, Python, Git"
            onChange={(event) =>
              setKeyword(event.target.value)
            }
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addSkills();
              }
            }}
          />

          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={busy || !keyword.trim()}
            onClick={addSkills}
          >
            <Plus size={16} />
            Add
          </button>
        </div>
      )}

      {visibleSkills.length ? (
        <div className="profile-skill-tags">
          {visibleSkills.map((skill) => (
            <span
              className="profile-skill-tag"
              key={skill}
            >
              {skill}

              {editing && (
                <button
                  type="button"
                  aria-label={`Remove ${skill}`}
                  disabled={busy}
                  onClick={() =>
                    setSkills((previous) =>
                      previous.filter(
                        (item) =>
                          item !== skill
                      )
                    )
                  }
                >
                  <X size={14} />
                </button>
              )}
            </span>
          ))}
        </div>
      ) : (
        <p className="profile-empty-text">
          No technical skills added yet.
        </p>
      )}

      {editing && (
        <p className="profile-field-hint">
          Add skills individually or separate
          multiple skills with commas.
        </p>
      )}
    </ProfileSection>
  );
}