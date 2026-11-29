import {
  LayoutGrid,
  List,
  SlidersHorizontal,
  ChevronDown,
} from "lucide-react";

import {
  SORT_OPTIONS,
} from "../../utils/jobSearchConfig";

export default function JobResultsToolbar({
  total = 0,
  loading,
  error,
  sort,
  onSort,
  view,
  onViewChange,
  filterCount = 0,
  onOpenFilters,
  firstResult,
  lastResult,
}) {
  return (
    <div className="job-results-toolbar">
      <div className="job-results-summary">
        <h2>
          {loading
            ? "Finding opportunities..."
            : error
              ? "Job opportunities"
              : `${total.toLocaleString("en-IN")} ${
                  total === 1
                    ? "opportunity"
                    : "opportunities"
                } found`}
        </h2>

        {!loading &&
          !error &&
          total > 0 && (
            <p>
              Showing {firstResult}–{lastResult}
              {" of "}
              {total.toLocaleString("en-IN")} jobs
            </p>
          )}
      </div>

      <div className="job-toolbar-controls">
        <button
          type="button"
          className="btn btn-outline btn-sm mobile-filters-button"
          onClick={onOpenFilters}
        >
          <SlidersHorizontal size={17} />
          Filters

          {filterCount > 0 && (
            <span className="toolbar-filter-count">
              {filterCount}
            </span>
          )}
        </button>

        <div className="job-sort-control">
          <label htmlFor="job-sort">
            Sort by:
          </label>

          <div>
            <select
              id="job-sort"
              value={sort}
              onChange={(event) =>
                onSort(event.target.value)
              }
            >
              {SORT_OPTIONS.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                >
                  {option.label}
                </option>
              ))}
            </select>

            <ChevronDown size={15} />
          </div>
        </div>

        <div
          className="job-view-switch"
          role="group"
          aria-label="Job results layout"
        >
          <button
            type="button"
            aria-label="Grid view"
            aria-pressed={view === "grid"}
            className={
              view === "grid"
                ? "job-view-active"
                : ""
            }
            onClick={() =>
              onViewChange("grid")
            }
          >
            <LayoutGrid size={18} />
          </button>

          <button
            type="button"
            aria-label="List view"
            aria-pressed={view === "list"}
            className={
              view === "list"
                ? "job-view-active"
                : ""
            }
            onClick={() =>
              onViewChange("list")
            }
          >
            <List size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}