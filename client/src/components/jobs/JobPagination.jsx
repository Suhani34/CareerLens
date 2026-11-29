import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

function getPageItems(current, total) {
  if (total <= 7) {
    return Array.from(
      { length: total },
      (_, index) => index + 1
    );
  }

  if (current <= 4) {
    return [
      1, 2, 3, 4, 5,
      "end-gap",
      total,
    ];
  }

  if (current >= total - 3) {
    return [
      1,
      "start-gap",
      total - 4,
      total - 3,
      total - 2,
      total - 1,
      total,
    ];
  }

  return [
    1,
    "start-gap",
    current - 1,
    current,
    current + 1,
    "end-gap",
    total,
  ];
}

export default function JobPagination({
  page,
  totalPages,
  onChange,
  loading = false,
}) {
  if (
    !Number.isInteger(totalPages) ||
    totalPages <= 1
  ) {
    return null;
  }

  const items = getPageItems(
    page,
    totalPages
  );

  return (
    <nav
      className="job-pagination"
      aria-label="Job results pagination"
    >
      <button
        type="button"
        className="pagination-arrow"
        disabled={loading || page <= 1}
        onClick={() =>
          onChange(page - 1)
        }
        aria-label="Previous page"
      >
        <ChevronLeft size={18} />
        <span>Previous</span>
      </button>

      <div className="pagination-numbers">
        {items.map((item) =>
          typeof item === "string" ? (
            <span
              key={item}
              className="pagination-ellipsis"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={
                item === page
                  ? "pagination-number pagination-current"
                  : "pagination-number"
              }
              aria-current={
                item === page
                  ? "page"
                  : undefined
              }
              aria-label={`Page ${item}`}
              disabled={loading}
              onClick={() =>
                onChange(item)
              }
            >
              {item}
            </button>
          )
        )}
      </div>

      <span className="pagination-mobile-label">
        {page} / {totalPages}
      </span>

      <button
        type="button"
        className="pagination-arrow"
        disabled={
          loading ||
          page >= totalPages
        }
        onClick={() =>
          onChange(page + 1)
        }
        aria-label="Next page"
      >
        <span>Next</span>
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}