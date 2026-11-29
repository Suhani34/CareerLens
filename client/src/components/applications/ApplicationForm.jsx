import {
  ArrowRight,
  UserRound,
} from "lucide-react";

import {
  NOTICE_PERIODS,
} from "../../utils/applicationConfig";

export default function ApplicationForm({
  values,
  onChange,
  onNext,
  error,
  busy,
}) {
  const fields = [
    {
      name: "fullName",
      label: "Full name",
      type: "text",
      maxLength: 100,
      autoComplete: "name",
      required: true,
    },
    {
      name: "email",
      label: "Email address",
      type: "email",
      maxLength: 254,
      autoComplete: "email",
      required: true,
    },
    {
      name: "phone",
      label: "Phone number",
      type: "tel",
      maxLength: 25,
      autoComplete: "tel",
      required: true,
    },
    {
      name: "experienceYears",
      label: "Relevant experience (years)",
      type: "number",
      min: 0,
      max: 50,
      step: 1,
      required: true,
    },
    {
      name: "expectedSalary",
      label: "Expected annual salary (LPA)",
      type: "number",
      min: 0,
      max: 1000,
      step: "0.1",
      placeholder: "e.g. 6",
    },
  ];

  return (
    <form
      className="recruitment-panel"
      onSubmit={(event) => {
        event.preventDefault();
        onNext();
      }}
      noValidate
    >
      <div className="recruitment-panel-heading">
        <span className="recruitment-heading-icon">
          <UserRound size={22} />
        </span>

        <div>
          <h2>Candidate information</h2>

          <p>
            Review your prefilled details and
            complete the application information.
          </p>
        </div>
      </div>

      <div className="recruitment-field-grid">
        {fields.map((field) => (
          <label
            key={field.name}
            className="recruitment-field"
          >
            <span>
              {field.label}
              {field.required && " *"}
            </span>

            <input
              type={field.type}
              name={field.name}
              value={values[field.name]}
              min={field.min}
              max={field.max}
              step={field.step}
              maxLength={field.maxLength}
              autoComplete={field.autoComplete}
              placeholder={field.placeholder}
              required={field.required}
              disabled={busy}
              onChange={(event) =>
                onChange({
                  [field.name]: event.target.value,
                })
              }
            />

            {field.name === "experienceYears" && (
              <small>Enter 0 if you are a fresher.</small>
            )}

            {field.name === "expectedSalary" && (
              <small>6 means ₹6,00,000 annually.</small>
            )}
          </label>
        ))}

        <label className="recruitment-field">
          <span>Notice period *</span>

          <select
            value={values.noticePeriod}
            disabled={busy}
            onChange={(event) =>
              onChange({
                noticePeriod: event.target.value,
              })
            }
          >
            {NOTICE_PERIODS.map((period) => (
              <option key={period} value={period}>
                {period}
              </option>
            ))}
          </select>
        </label>

        <label className="recruitment-field recruitment-field-wide">
          <span>Cover letter (optional)</span>

          <textarea
            rows={8}
            maxLength={2000}
            value={values.coverLetter}
            disabled={busy}
            placeholder="Introduce yourself, describe your relevant qualifications and explain your interest in this role..."
            onChange={(event) =>
              onChange({
                coverLetter: event.target.value,
              })
            }
          />

          <small>
            {values.coverLetter.length}/2000 characters
          </small>
        </label>
      </div>

      {error && (
        <p className="recruitment-error" role="alert">
          {error}
        </p>
      )}

      <div className="recruitment-actions">
        <button
          type="submit"
          className="btn btn-primary btn-md"
          disabled={busy}
        >
          Continue to Documents
          <ArrowRight size={17} />
        </button>
      </div>
    </form>
  );
}