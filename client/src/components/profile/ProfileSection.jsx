import {
  Pencil,
  X,
  Save,
  Plus,
  LoaderCircle,
} from "lucide-react";

export default function ProfileSection({
  id,
  title,
  icon: Icon,
  description,
  editing = false,
  onEdit,
  onCancel,
  onSave,
  editLabel = "Edit",
  add = false,
  busy = false,
  error,
  children,
}) {
  return (
    <section
      id={id}
      className="profile-section-card"
    >
      <div className="profile-section-header">
        <div className="profile-section-title">
          {Icon && (
            <span className="profile-section-icon">
              <Icon size={20} />
            </span>
          )}

          <div>
            <h2>{title}</h2>

            {description && (
              <p>{description}</p>
            )}
          </div>
        </div>

        {!editing && onEdit && (
          <button
            type="button"
            className="profile-edit-button"
            disabled={busy}
            onClick={onEdit}
          >
            {add
              ? <Plus size={15} />
              : <Pencil size={15} />}

            {editLabel}
          </button>
        )}
      </div>

      <div className="profile-section-content">
        {children}
      </div>

      {error && (
        <p
          className="profile-form-error"
          role="alert"
        >
          {error}
        </p>
      )}

      {editing && (
        <div className="profile-editor-actions">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={busy}
            onClick={onCancel}
          >
            <X size={16} />
            Cancel
          </button>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={busy}
            onClick={onSave}
          >
            {busy ? (
              <LoaderCircle
                size={16}
                className="spin"
              />
            ) : (
              <Save size={16} />
            )}

            {busy
              ? "Saving..."
              : "Save Changes"}
          </button>
        </div>
      )}
    </section>
  );
}