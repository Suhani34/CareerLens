import { X } from "lucide-react";

import {
  getActiveFilters,
} from "../../utils/jobSearchConfig";

export default function ActiveFilters({
  query,
  onRemove,
  onClear,
}) {
  const filters = getActiveFilters(query);

  if (filters.length === 0) {
    return null;
  }

  return (
    <div className="active-job-filters">
      <div className="active-filters-heading">
        <span>
          Active filters ({filters.length})
        </span>

        <button
          type="button"
          className="filter-text-button"
          onClick={onClear}
        >
          Clear all
        </button>
      </div>

      <div className="active-filter-chips">
        {filters.map((filter) => (
          <button
            key={filter.id}
            type="button"
            className="active-filter-chip"
            aria-label={`Remove ${filter.label} filter`}
            onClick={() =>
              onRemove(filter)
            }
          >
            <span>{filter.label}</span>

            <X size={14} />
          </button>
        ))}
      </div>
    </div>
  );
}