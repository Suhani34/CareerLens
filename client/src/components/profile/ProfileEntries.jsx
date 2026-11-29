import { useState } from "react";

import {
  Pencil,
  Trash2,
  CalendarDays,
  ArrowUpRight,
} from "lucide-react";

import ProfileSection from "./ProfileSection";

import {
  splitTags,
} from "../../utils/profileConfig";

import {
  validateEntry,
  isHttpUrl,
} from "../../utils/profileValidation";

function createDraft(fields, entry = {}) {
  const result = {};

  for (const field of fields) {
    const value = entry[field.name];

    if (field.type === "checkbox") {
      result[field.name] = Boolean(value);
    } else if (field.type === "date") {
      result[field.name] = value
        ? String(value).slice(0, 10)
        : "";
    } else if (field.type === "tags") {
      result[field.name] =
        Array.isArray(value)
          ? value.join(", ")
          : String(value || "");
    } else {
      result[field.name] =
        value == null
          ? ""
          : String(value);
    }
  }

  return result;
}

function cleanEntry(
  fields,
  draft,
  original,
  kind
) {
  const result = {
    ...original,
  };

  for (const field of fields) {
    const value = draft[field.name];

    if (field.type === "checkbox") {
      result[field.name] = Boolean(value);

    } else if (field.type === "number") {
      result[field.name] =
        value === ""
          ? null
          : Number(value);

    } else if (field.type === "date") {
      result[field.name] =
        value || null;

    } else if (field.type === "tags") {
      result[field.name] =
        splitTags(value);

    } else {
      result[field.name] =
        String(value ?? "").trim();
    }
  }

  if (
    kind === "experience" &&
    result.current
  ) {
    result.endDate = null;
  }

  delete result.createdAt;
  delete result.updatedAt;

  return result;
}

function formatEntryDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString(
    "en-IN",
    {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }
  );
}

function EntryDisplay({
  kind,
  entry,
}) {
  if (kind === "education") {
    const period = [
      entry.startYear,
      entry.endYear,
    ]
      .filter(Boolean)
      .join(" – ");

    return (
      <>
        <h3>
          {entry.degree ||
            "Education"}
        </h3>

        <p className="profile-entry-subtitle">
          {entry.institution}

          {entry.fieldOfStudy
            ? ` · ${entry.fieldOfStudy}`
            : ""}
        </p>

        {period && (
          <p className="profile-entry-date">
            <CalendarDays size={14} />
            {period}
          </p>
        )}

        {entry.grade && (
          <p>Grade: {entry.grade}</p>
        )}
      </>
    );
  }

  if (kind === "experience") {
    const period = [
      formatEntryDate(
        entry.startDate
      ),

      entry.current
        ? "Present"
        : formatEntryDate(
            entry.endDate
          ),
    ]
      .filter(Boolean)
      .join(" – ");

    return (
      <>
        <h3>
          {entry.title ||
            entry.position ||
            "Professional experience"}
        </h3>

        <p className="profile-entry-subtitle">
          {entry.company}

          {entry.location
            ? ` · ${entry.location}`
            : ""}
        </p>

        {period && (
          <p className="profile-entry-date">
            <CalendarDays size={14} />
            {period}
          </p>
        )}

        {entry.description && (
          <p className="profile-preserved-text">
            {entry.description}
          </p>
        )}
      </>
    );
  }

  return (
    <>
      <h3>{entry.title}</h3>

      {entry.description && (
        <p className="profile-preserved-text">
          {entry.description}
        </p>
      )}

      {entry.technologies?.length > 0 && (
        <div className="profile-skill-tags">
          {entry.technologies.map(
            (technology) => (
              <span
                key={technology}
                className="profile-skill-tag"
              >
                {technology}
              </span>
            )
          )}
        </div>
      )}

      {entry.url &&
        isHttpUrl(entry.url) && (
          <a
            href={entry.url}
            target="_blank"
            rel="noopener noreferrer"
            className="profile-external-link"
          >
            View Project
            <ArrowUpRight size={15} />
          </a>
        )}
    </>
  );
}

export default function ProfileEntries({
  kind,
  title,
  icon: Icon,
  fields,
  entries = [],
  emptyMessage,
  onUpdate,
  busy,
}) {
  const [editingIndex, setEditingIndex] =
    useState(null);

  const [draft, setDraft] =
    useState({});

  const [error, setError] =
    useState("");

  const editing =
    editingIndex !== null;

  const startEditing = (index) => {
    setDraft(
      createDraft(
        fields,
        index === -1
          ? {}
          : entries[index]
      )
    );

    setEditingIndex(index);
    setError("");
  };

  const cancel = () => {
    setEditingIndex(null);
    setError("");
  };

  const save = async () => {
    const validation = validateEntry(
      fields,
      draft,
      kind
    );

    if (validation) {
      setError(validation);
      return;
    }

    const original =
      editingIndex === -1
        ? {}
        : entries[editingIndex];

    const entry = cleanEntry(
      fields,
      draft,
      original,
      kind
    );

    if (
      kind === "projects" &&
      (
        entry.technologies.length > 30 ||
        entry.technologies.some(
          (item) => item.length > 80
        )
      )
    ) {
      setError(
        "Add up to 30 technologies, each no longer than 80 characters."
      );

      return;
    }

    const next =
      editingIndex === -1
        ? [...entries, entry]
        : entries.map(
            (item, index) =>
              index === editingIndex
                ? entry
                : item
          );

    if (next.length > 20) {
      setError(
        "You can add at most 20 entries."
      );

      return;
    }

    if (
      await onUpdate({
        [kind]: next,
      })
    ) {
      cancel();
    }
  };

  const remove = async (index) => {
    const confirmed = window.confirm(
      "Remove this entry from your profile?"
    );

    if (!confirmed) return;

    await onUpdate({
      [kind]: entries.filter(
        (_, itemIndex) =>
          itemIndex !== index
      ),
    });
  };

  return (
    <ProfileSection
      id={kind}
      title={title}
      icon={Icon}
      editing={editing}
      busy={busy}
      error={error}
      editLabel="Add"
      add
      onEdit={() => startEditing(-1)}
      onCancel={cancel}
      onSave={save}
    >
      {editing ? (
        <>
          <h3 className="profile-editor-heading">
            {editingIndex === -1
              ? "Add new entry"
              : "Edit existing entry"}
          </h3>

          <div className="profile-field-grid">
            {fields.map((field) => {
              const common = {
                value:
                  draft[field.name] ?? "",

                disabled:
                  busy ||
                  (
                    field.name === "endDate" &&
                    Boolean(draft.current)
                  ),

                maxLength: field.maxLength,

                placeholder: field.placeholder,

                onChange: (event) => {
                  setDraft((previous) => ({
                    ...previous,

                    [field.name]:
                      field.type === "checkbox"
                        ? event.target.checked
                        : event.target.value,
                  }));

                  setError("");
                },
              };

              if (
                field.type === "checkbox"
              ) {
                return (
                  <label
                    key={field.name}
                    className="profile-checkbox profile-field-wide"
                  >
                    <input
                      type="checkbox"
                      checked={
                        Boolean(
                          draft[field.name]
                        )
                      }
                      disabled={busy}
                      onChange={
                        common.onChange
                      }
                    />

                    {field.label}
                  </label>
                );
              }

              return (
                <label
                  key={field.name}
                  className={`profile-field ${
                    field.wide
                      ? "profile-field-wide"
                      : ""
                  }`}
                >
                  <span>
                    {field.label}

                    {field.required
                      ? " *"
                      : ""}
                  </span>

                  {field.type === "textarea" ? (
                    <textarea
                      {...common}
                      rows={5}
                    />
                  ) : (
                    <input
                      {...common}
                      type={
                        field.type === "tags"
                          ? "text"
                          : field.type ||
                            "text"
                      }
                    />
                  )}

                  {field.type === "tags" && (
                    <small>
                      Separate technologies with commas.
                    </small>
                  )}
                </label>
              );
            })}
          </div>
        </>
      ) : entries.length ? (
        <div className="profile-entry-list">
          {entries.map(
            (entry, index) => (
              <article
                className="profile-entry"
                key={
                  entry._id ||
                  `${kind}-${index}`
                }
              >
                <div className="profile-entry-icon">
                  <Icon size={21} />
                </div>

                <div className="profile-entry-content">
                  <EntryDisplay
                    kind={kind}
                    entry={entry}
                  />
                </div>

                <div className="profile-entry-actions">
                  <button
                    type="button"
                    aria-label="Edit entry"
                    title="Edit entry"
                    disabled={busy}
                    onClick={() =>
                      startEditing(index)
                    }
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    type="button"
                    aria-label="Delete entry"
                    title="Delete entry"
                    className="profile-delete-button"
                    disabled={busy}
                    onClick={() =>
                      remove(index)
                    }
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            )
          )}
        </div>
      ) : (
        <p className="profile-empty-text">
          {emptyMessage}
        </p>
      )}
    </ProfileSection>
  );
}