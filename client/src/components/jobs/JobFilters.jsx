import {
  useId,
  useState,
} from "react";

import {
  SlidersHorizontal,
  Layers3,
  MapPin,
  Monitor,
  BriefcaseBusiness,
  GraduationCap,
  Wallet,
  Building2,
  Code2,
  RotateCcw,
  Check,
} from "lucide-react";

import FilterGroup from "./FilterGroup";
import SalaryFilter from "./SalaryFilter";
import SkillFilter from "./SkillFilter";

import Alert from "../common/Alert";
import Button from "../common/Button";
import Loader from "../common/Loader";

import {
  parseSkills,
  serializeSkills,
} from "../../utils/jobSearchConfig";

const FILTER_KEYS = [
  "category",
  "location",
  "workMode",
  "jobType",
  "experienceLevel",
  "experience",
  "salaryMin",
  "salaryMax",
  "industry",
  "skills",
];

function createDraft(query = {}) {
  return Object.fromEntries(
    FILTER_KEYS.map((key) => [
      key,
      query[key] ?? "",
    ])
  );
}

function SingleChoice({
  options = [],
  value,
  onChange,
  anyLabel = "Any",
}) {
  const groupId = useId();

  const allOptions =
    value &&
    !options.some(
      (item) => item.value === value
    )
      ? [
          {
            value,
            label: value,
            count: null,
          },
          ...options,
        ]
      : options;

  return (
    <div className="filter-choice-list">
      <label className="filter-choice">
        <input
          type="radio"
          name={groupId}
          checked={value === ""}
          onChange={() => onChange("")}
        />

        <span>{anyLabel}</span>
      </label>

      {allOptions.map((item) => (
        <label
          key={item.value}
          className="filter-choice"
        >
          <input
            type="radio"
            name={groupId}
            checked={value === item.value}
            onChange={() =>
              onChange(item.value)
            }
          />

          <span>{item.label}</span>

          {item.count !== null && (
            <small>{item.count}</small>
          )}
        </label>
      ))}
    </div>
  );
}

function FilterSelect({
  options = [],
  value,
  onChange,
  placeholder,
  label,
}) {
  return (
    <select
      className="filter-select"
      aria-label={label}
      value={value}
      onChange={(event) =>
        onChange(event.target.value)
      }
    >
      <option value="">
        {placeholder}
      </option>

      {value &&
        !options.some(
          (item) => item.value === value
        ) && (
          <option value={value}>
            {value}
          </option>
        )}

      {options.map((item) => (
        <option
          key={item.value}
          value={item.value}
        >
          {item.label}

          {item.count !== null
            ? ` (${item.count})`
            : ""}
        </option>
      ))}
    </select>
  );
}

export default function JobFilters({
  query,
  options,
  loading,
  error,
  onRetry,
  onApply,
  onCancel,
  mobile = false,
}) {
  const experienceId = useId();

  const [draft, setDraft] = useState(
    () => createDraft(query)
  );

  const [validationError, setValidationError] =
    useState("");

  const selectedSkills =
    parseSkills(draft.skills);

  const change = (patch) => {
    setDraft((previous) => ({
      ...previous,
      ...patch,
    }));

    setValidationError("");
  };

  const dirty = FILTER_KEYS.some(
    (key) =>
      String(draft[key] ?? "") !==
      String(query[key] ?? "")
  );

  const selectedCount =
    FILTER_KEYS.filter(
      (key) =>
        key !== "skills" &&
        draft[key] !== ""
    ).length +
    selectedSkills.length;

  const resetDraft = () => {
    setDraft(createDraft());
    setValidationError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const hasMin =
      draft.salaryMin !== "";

    const hasMax =
      draft.salaryMax !== "";

    const min = Number(draft.salaryMin);
    const max = Number(draft.salaryMax);

    if (
      (
        hasMin &&
        (!Number.isFinite(min) || min < 0)
      ) ||
      (
        hasMax &&
        (!Number.isFinite(max) || max < 0)
      )
    ) {
      setValidationError(
        "Please enter valid non-negative salary values."
      );

      return;
    }

    if (
      hasMin &&
      hasMax &&
      min > max
    ) {
      setValidationError(
        "Minimum salary cannot exceed maximum salary."
      );

      return;
    }

    if (
      draft.experience !== "" &&
      (
        !Number.isInteger(
          Number(draft.experience)
        ) ||
        Number(draft.experience) < 0 ||
        Number(draft.experience) > 50
      )
    ) {
      setValidationError(
        "Experience must be a whole number between 0 and 50 years."
      );

      return;
    }

    onApply(draft);
  };

  if (loading) {
    return (
      <div className="job-filter-panel">
        <Loader message="Loading filters..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="job-filter-panel">
        <Alert type="error">
          {error}
        </Alert>

        <Button
          variant="outline"
          fullWidth
          onClick={onRetry}
        >
          Retry Filters
        </Button>
      </div>
    );
  }

  return (
    <form
      className={`job-filter-panel ${
        mobile
          ? "job-filter-panel-mobile"
          : ""
      }`}
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="job-filter-heading">
        <div>
          <SlidersHorizontal size={19} />

          <h2>Filters</h2>

          {selectedCount > 0 && (
            <span className="filter-selected-count">
              {selectedCount}
            </span>
          )}
        </div>

        <button
          type="button"
          className="filter-reset-button"
          onClick={resetDraft}
        >
          <RotateCcw size={14} />
          Reset
        </button>
      </div>

      <p className="filter-panel-description">
        Refine opportunities according to
        your professional preferences.
      </p>

      <div className="job-filter-groups">
        {/* Career category */}
        <FilterGroup
          title="Career category"
          icon={Layers3}
          selectedCount={
            draft.category ? 1 : 0
          }
        >
          <FilterSelect
            label="Career category"
            placeholder="All categories"
            options={options.categories}
            value={draft.category}
            onChange={(value) =>
              change({
                category: value,
              })
            }
          />
        </FilterGroup>

        {/* Location */}
        <FilterGroup
          title="Location"
          icon={MapPin}
          selectedCount={
            draft.location ? 1 : 0
          }
        >
          <FilterSelect
            label="Location"
            placeholder="All locations"
            options={options.locations}
            value={draft.location}
            onChange={(value) =>
              change({
                location: value,
              })
            }
          />
        </FilterGroup>

        {/* Work mode */}
        <FilterGroup
          title="Work mode"
          icon={Monitor}
          selectedCount={
            draft.workMode ? 1 : 0
          }
        >
          <SingleChoice
            options={options.workModes}
            value={draft.workMode}
            anyLabel="All work modes"
            onChange={(value) =>
              change({
                workMode: value,
              })
            }
          />
        </FilterGroup>

        {/* Employment type */}
        <FilterGroup
          title="Job type"
          icon={BriefcaseBusiness}
          selectedCount={
            draft.jobType ? 1 : 0
          }
        >
          <SingleChoice
            options={options.jobTypes}
            value={draft.jobType}
            anyLabel="All job types"
            onChange={(value) =>
              change({
                jobType: value,
              })
            }
          />
        </FilterGroup>

        {/* Experience */}
        <FilterGroup
          title="Experience"
          icon={GraduationCap}
          selectedCount={
            Number(Boolean(draft.experienceLevel)) +
            Number(draft.experience !== "")
          }
        >
          {options.experienceLevels.length > 0 && (
            <FilterSelect
              label="Experience level"
              placeholder="Any experience level"
              options={options.experienceLevels}
              value={draft.experienceLevel}
              onChange={(value) =>
                change({
                  experienceLevel: value,
                })
              }
            />
          )}

          <div className="filter-experience-input">
            <label htmlFor={experienceId}>
              Years of experience
            </label>

            <input
              id={experienceId}
              type="number"
              min="0"
              max="50"
              step="1"
              placeholder="Any experience"
              value={draft.experience}
              onChange={(event) =>
                change({
                  experience: event.target.value,
                })
              }
            />

            <p className="filter-hint">
              Enter 0 for fresher opportunities.
            </p>
          </div>
        </FilterGroup>

        {/* Salary */}
        <FilterGroup
          title="Annual salary"
          icon={Wallet}
          selectedCount={
            Number(draft.salaryMin !== "") +
            Number(draft.salaryMax !== "")
          }
        >
          <SalaryFilter
            min={draft.salaryMin}
            max={draft.salaryMax}
            bounds={options.salaryBounds}
            onChange={change}
          />
        </FilterGroup>

        {/* Skills */}
        <FilterGroup
          title="Technical skills"
          icon={Code2}
          selectedCount={
            selectedSkills.length
          }
        >
          <SkillFilter
            options={options.skills}
            selected={selectedSkills}
            onChange={(skills) =>
              change({
                skills: serializeSkills(
                  skills
                ),
              })
            }
          />
        </FilterGroup>

        {/* Industry */}
        <FilterGroup
          title="Industry"
          icon={Building2}
          defaultOpen={false}
          selectedCount={
            draft.industry ? 1 : 0
          }
        >
          <FilterSelect
            label="Industry"
            placeholder="All industries"
            options={options.industries}
            value={draft.industry}
            onChange={(value) =>
              change({
                industry: value,
              })
            }
          />
        </FilterGroup>
      </div>

      <div className="filter-panel-actions">
        {validationError && (
          <Alert type="error">
            {validationError}
          </Alert>
        )}

        {dirty && (
          <p className="filter-unsaved-note">
            You have unapplied filter changes.
          </p>
        )}

        <Button
          type="submit"
          icon={Check}
          fullWidth
          disabled={!dirty && !mobile}
        >
          Apply Filters
        </Button>

        {mobile && (
          <Button
            variant="outline"
            fullWidth
            onClick={onCancel}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}