import {
  useEffect,
  useRef,
} from "react";

import {
  SlidersHorizontal,
  X,
} from "lucide-react";

import JobFilters from "./JobFilters";

export default function MobileFilterDrawer({
  open,
  onClose,
  onApply,
  query,
  options,
  loading,
  error,
  onRetry,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }

    if (!open) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [open]);

  const applyAndClose = (draft) => {
    onApply(draft);
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="mobile-filter-dialog"
      aria-labelledby="mobile-filter-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          onClose();
        }
      }}
    >
      {open && (
        <div className="mobile-filter-drawer">
          <header className="mobile-filter-header">
            <div>
              <SlidersHorizontal size={21} />

              <h2 id="mobile-filter-title">
                Refine your search
              </h2>
            </div>

            <button
              type="button"
              className="icon-button"
              aria-label="Close filters"
              onClick={onClose}
              autoFocus
            >
              <X size={23} />
            </button>
          </header>

          <div className="mobile-filter-body">
            <JobFilters
              query={query}
              options={options}
              loading={loading}
              error={error}
              onRetry={onRetry}
              onApply={applyAndClose}
              onCancel={onClose}
              mobile
            />
          </div>
        </div>
      )}
    </dialog>
  );
}