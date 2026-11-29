import {
  ClipboardCheck,
  FileText,
  ArrowLeft,
  Send,
  Pencil,
} from "lucide-react";

import {
  documentName,
} from "../../utils/applicationConfig";

export default function ApplicationReview({
  values,
  profile,
  documents,
  acknowledged,
  onAcknowledgedChange,
  onEdit,
  onBack,
  onSubmit,
  submitting,
  error,
}) {
  const information = [
    ["Full name", values.fullName],
    ["Email address", values.email],
    ["Phone number", values.phone],
    ["Experience", `${values.experienceYears} years`],
    [
      "Expected annual salary",
      Number(values.expectedSalary) > 0
        ? `₹${values.expectedSalary} LPA`
        : "Not specified",
    ],
    ["Notice period", values.noticePeriod],
  ];

  return (
    <section className="recruitment-panel">
      <div className="recruitment-panel-heading">
        <span className="recruitment-heading-icon">
          <ClipboardCheck size={22} />
        </span>

        <div>
          <h2>Review your application</h2>

          <p>
            Verify your information before submitting.
          </p>
        </div>
      </div>

      <div className="recruitment-review-section">
        <div className="recruitment-section-title">
          <h3>Candidate details</h3>

          <button
            type="button"
            className="recruitment-text-link"
            disabled={submitting}
            onClick={() => onEdit(1)}
          >
            <Pencil size={14} />
            Edit
          </button>
        </div>

        <dl className="recruitment-review-grid">
          {information.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value || "Not provided"}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="recruitment-review-section">
        <h3>Cover letter</h3>

        <p className="recruitment-preserved-text">
          {values.coverLetter.trim() ||
            "No cover letter provided."}
        </p>
      </div>

      <div className="recruitment-review-section">
        <div className="recruitment-section-title">
          <h3>Attached documents</h3>

          <button
            type="button"
            className="recruitment-text-link"
            disabled={submitting}
            onClick={() => onEdit(2)}
          >
            <Pencil size={14} />
            Edit
          </button>
        </div>

        <div className="recruitment-document-list">
          <div className="recruitment-document-card">
            <FileText size={22} />

            <div>
              <strong>
                {documentName(profile.resume)}
              </strong>

              <p>Primary resume</p>
            </div>
          </div>

          {documents.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="recruitment-document-card"
            >
              <FileText size={22} />

              <div>
                <strong>{file.name}</strong>
                <p>Supporting document</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <label className="recruitment-confirmation">
        <input
          type="checkbox"
          checked={acknowledged}
          disabled={submitting}
          onChange={(event) =>
            onAcknowledgedChange(
              event.target.checked
            )
          }
        />

        <span>
          I confirm that the information provided
          is accurate and that I wish to submit
          this application within the CareerLens
          academic recruitment simulation.
        </span>
      </label>

      {error && (
        <p className="recruitment-error" role="alert">
          {error}
        </p>
      )}

      <div className="recruitment-actions recruitment-actions-between">
        <button
          type="button"
          className="btn btn-outline btn-md"
          disabled={submitting}
          onClick={onBack}
        >
          <ArrowLeft size={17} />
          Back
        </button>

        <button
          type="button"
          className="btn btn-primary btn-md"
          disabled={!acknowledged || submitting}
          onClick={onSubmit}
        >
          <Send size={17} />

          {submitting
            ? "Submitting Application..."
            : "Submit Application"}
        </button>
      </div>
    </section>
  );
}