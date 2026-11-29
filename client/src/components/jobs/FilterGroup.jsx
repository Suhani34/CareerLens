import { useId, useState } from "react";

import {
  ChevronDown,
} from "lucide-react";

export default function FilterGroup({
  title,
  icon: Icon,
  children,
  defaultOpen = true,
  selectedCount = 0,
}) {
  const [open, setOpen] =
    useState(defaultOpen);

  const contentId = useId();

  return (
    <section className="job-filter-group">
      <button
        type="button"
        className="filter-group-trigger"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() =>
          setOpen((previous) => !previous)
        }
      >
        {Icon && (
          <Icon
            size={17}
            className="filter-group-icon"
          />
        )}

        <span>{title}</span>

        {selectedCount > 0 && (
          <span className="filter-selected-count">
            {selectedCount}
          </span>
        )}

        <ChevronDown
          size={17}
          className={
            open
              ? "filter-chevron filter-chevron-open"
              : "filter-chevron"
          }
        />
      </button>

      <div
        id={contentId}
        hidden={!open}
        className="filter-group-content"
      >
        {children}
      </div>
    </section>
  );
}