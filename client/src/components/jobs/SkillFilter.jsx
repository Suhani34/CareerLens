import {
  useId,
  useState,
} from "react";

import {
  Search,
  X,
} from "lucide-react";

export default function SkillFilter({
  options = [],
  selected = [],
  onChange,
}) {
  const searchId = useId();

  const [keyword, setKeyword] = useState("");

  const [showAll, setShowAll] = useState(false);

  const allOptions = [
    ...new Map(
      [
        ...selected.map((skill) => ({
          value: skill,
          label: skill,
          count: null,
        })),
        ...options,
      ].map((item) => [
        item.value,
        item,
      ])
    ).values(),
  ];

  const filteredOptions = allOptions.filter(
    (item) =>
      item.label.toLowerCase().includes(
        keyword.trim().toLowerCase()
      )
  );

  const visibleOptions = showAll
    ? filteredOptions
    : filteredOptions.slice(0, 8);

  const toggleSkill = (skill) => {
    if (selected.includes(skill)) {
      onChange(
        selected.filter(
          (item) => item !== skill
        )
      );
    } else {
      onChange([
        ...selected,
        skill,
      ]);
    }
  };

  return (
    <div className="skill-filter">
      {selected.length > 0 && (
        <div className="selected-skill-tags">
          {selected.map((skill) => (
            <button
              key={skill}
              type="button"
              className="selected-skill-tag"
              aria-label={`Remove ${skill}`}
              onClick={() =>
                toggleSkill(skill)
              }
            >
              {skill}
              <X size={13} />
            </button>
          ))}
        </div>
      )}

      <div className="filter-skill-search">
        <Search size={16} />

        <label
          htmlFor={searchId}
          className="sr-only"
        >
          Search available skills
        </label>

        <input
          id={searchId}
          type="search"
          value={keyword}
          placeholder="Search skills"
          onChange={(event) =>
            setKeyword(event.target.value)
          }
        />
      </div>

      <div className="skill-filter-options">
        {visibleOptions.map((item) => (
          <label
            key={item.value}
            className="filter-choice"
          >
            <input
              type="checkbox"
              checked={
                selected.includes(item.value)
              }
              onChange={() =>
                toggleSkill(item.value)
              }
            />

            <span>{item.label}</span>

            {item.count !== null && (
              <small>{item.count}</small>
            )}
          </label>
        ))}
      </div>

      {filteredOptions.length === 0 && (
        <p className="filter-hint">
          No matching skills available.
        </p>
      )}

      {filteredOptions.length > 8 && (
        <button
          type="button"
          className="filter-text-button"
          onClick={() =>
            setShowAll(
              (previous) => !previous
            )
          }
        >
          {showAll
            ? "Show fewer skills"
            : `Show all ${filteredOptions.length} skills`}
        </button>
      )}

      <p className="filter-hint">
        Jobs must match all selected skills.
      </p>
    </div>
  );
}