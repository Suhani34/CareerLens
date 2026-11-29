import {
  useId,
  useState,
} from "react";

import {
  Target,
  MapPin,
  Monitor,
  Wallet,
  Layers3,
} from "lucide-react";

import ProfileSection from "./ProfileSection";

import {
  uniqueText,
} from "../../utils/profileConfig";

import {
  validatePreferences,
} from "../../utils/profileValidation";

function PreferenceOptions({
  title,
  options = [],
  selected = [],
  onChange,
  disabled,
}) {
  const id = useId();

  const allValues = uniqueText([
    ...selected,

    ...options.map(
      (item) => item.value
    ),
  ]);

  return (
    <div
      className="preference-option-group"
      role="group"
      aria-labelledby={id}
    >
      <h3 id={id}>{title}</h3>

      {allValues.length ? (
        <div className="preference-options">
          {allValues.map((value) => (
            <label
              key={value}
              className="profile-checkbox"
            >
              <input
                type="checkbox"
                checked={
                  selected.includes(value)
                }
                disabled={disabled}
                onChange={() => {
                  const next =
                    selected.includes(value)
                      ? selected.filter(
                          (item) =>
                            item !== value
                        )
                      : [
                          ...selected,
                          value,
                        ];

                  onChange(next);
                }}
              />

              {value}
            </label>
          ))}
        </div>
      ) : (
        <p className="profile-empty-text">
          No options currently available.
        </p>
      )}
    </div>
  );
}

export default function CareerPreferences({
  profile,
  filterData,
  onUpdate,
  busy,
}) {
  const preferences =
    profile.preferences;

  const [editing, setEditing] =
    useState(false);

  const [draft, setDraft] =
    useState({
      categories: [],
      locations: [],
      workModes: [],
      expectedSalary: "",
    });

  const [error, setError] =
    useState("");

  const change = (patch) => {
    setDraft((previous) => ({
      ...previous,
      ...patch,
    }));

    setError("");
  };

  const startEditing = () => {
    setDraft({
      categories: [
        ...preferences.categories,
      ],

      locations: [
        ...preferences.locations,
      ],

      workModes: [
        ...preferences.workModes,
      ],

      expectedSalary:
        preferences.expectedSalary
          ? String(
              preferences.expectedSalary /
                100000
            )
          : "",
    });

    setEditing(true);
    setError("");
  };

  const save = async () => {
    const expectedSalary =
      draft.expectedSalary === ""
        ? 0
        : Math.round(
            Number(draft.expectedSalary) *
              100000
          );

    const values = {
      categories: draft.categories,
      locations: draft.locations,
      workModes: draft.workModes,
      expectedSalary,
    };

    const validation =
      validatePreferences(values);

    if (validation) {
      setError(validation);
      return;
    }

    if (
      await onUpdate({
        preferences: values,
      })
    ) {
      setEditing(false);
    }
  };

  const preferenceItems = [
    {
      label: "Preferred categories",
      values: preferences.categories,
      icon: Layers3,
    },
    {
      label: "Preferred locations",
      values: preferences.locations,
      icon: MapPin,
    },
    {
      label: "Preferred work modes",
      values: preferences.workModes,
      icon: Monitor,
    },
  ];

  return (
    <ProfileSection
      id="career-preferences"
      title="Career preferences"
      icon={Target}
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
      {editing ? (
        <div className="preferences-editor">
          {filterData.loading && (
            <p className="profile-field-hint">
              Loading available career options...
            </p>
          )}

          {filterData.error && (
            <div className="profile-form-error">
              {filterData.error}

              <button
                type="button"
                className="profile-text-button"
                onClick={filterData.reload}
              >
                Retry
              </button>
            </div>
          )}

          <PreferenceOptions
            title="Career categories"
            options={
              filterData.options.categories
            }
            selected={draft.categories}
            disabled={busy}
            onChange={(categories) =>
              change({ categories })
            }
          />

          <PreferenceOptions
            title="Preferred locations"
            options={
              filterData.options.locations
            }
            selected={draft.locations}
            disabled={busy}
            onChange={(locations) =>
              change({ locations })
            }
          />

          <PreferenceOptions
            title="Work modes"
            options={
              filterData.options.workModes
            }
            selected={draft.workModes}
            disabled={busy}
            onChange={(workModes) =>
              change({ workModes })
            }
          />

          <label className="profile-field">
            <span>
              Expected annual salary (LPA)
            </span>

            <input
              type="number"
              min="0"
              step="0.1"
              placeholder="e.g. 6"
              disabled={busy}
              value={draft.expectedSalary}
              onChange={(event) =>
                change({
                  expectedSalary:
                    event.target.value,
                })
              }
            />

            <small>
              Enter 6 for ₹6,00,000 annually.
            </small>
          </label>
        </div>
      ) : (
        <div className="preference-summary">
          {preferenceItems.map(
            ({
              label,
              values,
              icon: Icon,
            }) => (
              <div
                key={label}
                className="preference-summary-row"
              >
                <Icon size={17} />

                <div>
                  <span>{label}</span>

                  <strong>
                    {values.length
                      ? values.join(", ")
                      : "Not specified"}
                  </strong>
                </div>
              </div>
            )
          )}

          <div className="preference-summary-row">
            <Wallet size={17} />

            <div>
              <span>Expected annual salary</span>

              <strong className="preference-salary">
                {preferences.expectedSalary > 0
                  ? `₹${Number(
                      (
                        preferences.expectedSalary /
                        100000
                      ).toFixed(2)
                    )} LPA`
                  : "Not specified"}
              </strong>
            </div>
          </div>
        </div>
      )}
    </ProfileSection>
  );
}