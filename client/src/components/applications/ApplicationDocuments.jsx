import { useRef, useState } from "react";

import { Link } from "react-router-dom";

import {
  FileText,
  Upload,
  X,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

import {
  validatePdf,
  hasApplicationResume,
  documentName,
  MAX_SUPPORTING_DOCUMENTS,
} from "../../utils/applicationConfig";

import {
  formatFileSize,
} from "../../utils/profileConfig";

export default function ApplicationDocuments({
  profile,
  documents,
  onDocumentsChange,
  onResumeUpload,
  onBack,
  onNext,
  busy,
  error,
}) {
  const resumeInput = useRef(null);
  const documentInput = useRef(null);
  const validationLock = useRef(false);

  const [localError, setLocalError] = useState("");
  const [checking, setChecking] = useState(false);

  const resumeAvailable =
    hasApplicationResume(profile.resume);

  const changeResume = async (file) => {
    if (!file || busy || validationLock.current) {
      return;
    }

    validationLock.current = true;
    setChecking(true);
    setLocalError("");

    try {
      const validation = await validatePdf(file);

      if (validation) {
        setLocalError(validation);
        return;
      }

      if (
        resumeAvailable &&
        !window.confirm(
          "Replace the resume stored in your candidate profile?"
        )
      ) {
        return;
      }

      await onResumeUpload(file);
    } finally {
      validationLock.current = false;
      setChecking(false);

      if (resumeInput.current) {
        resumeInput.current.value = "";
      }
    }
  };

  const addDocuments = async (files) => {
    if (busy || validationLock.current) return;

    validationLock.current = true;
    setChecking(true);
    setLocalError("");

    try {
      const next = [...documents];

      for (const file of Array.from(files || [])) {
        const validation = await validatePdf(file);

        if (validation) {
          setLocalError(`${file.name}: ${validation}`);
          return;
        }

        const duplicate = next.some(
          (item) =>
            item.name === file.name &&
            item.size === file.size &&
            item.lastModified === file.lastModified
        );

        if (!duplicate) {
          next.push(file);
        }
      }

      if (next.length > MAX_SUPPORTING_DOCUMENTS) {
        setLocalError(
          "You can attach at most three supporting documents."
        );

        return;
      }

      onDocumentsChange(next);
    } finally {
      validationLock.current = false;
      setChecking(false);

      if (documentInput.current) {
        documentInput.current.value = "";
      }
    }
  };

  const disabled = busy || checking;

  return (
    <section className="recruitment-panel">
      <div className="recruitment-panel-heading">
        <span className="recruitment-heading-icon">
          <FileText size={22} />
        </span>

        <div>
          <h2>Application documents</h2>

          <p>
            Attach your resume and optional
            supporting documents.
          </p>
        </div>
      </div>

      <div className="recruitment-document-section">
        <h3>Resume *</h3>

        {resumeAvailable ? (
          <div className="recruitment-document-card">
            <FileText size={28} />

            <div>
              <strong>
                {documentName(profile.resume)}
              </strong>

              <p>
                PDF · {formatFileSize(profile.resume.size)}
              </p>

              <small>Attached from your candidate profile</small>
            </div>

            <span className="recruitment-attached">
              Attached
            </span>
          </div>
        ) : (
          <p className="recruitment-error">
            Upload a resume before continuing.
          </p>
        )}

        <input
          ref={resumeInput}
          type="file"
          accept=".pdf,application/pdf"
          className="sr-only"
          aria-label="Select application resume"
          disabled={disabled}
          onChange={(event) =>
            void changeResume(event.target.files?.[0])
          }
        />

        <div className="recruitment-document-actions">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={disabled}
            onClick={() => resumeInput.current?.click()}
          >
            <Upload size={16} />

            {busy
              ? "Uploading..."
              : resumeAvailable
                ? "Replace Resume"
                : "Upload Resume"}
          </button>

          <Link
            to="/profile"
            target="_blank"
            rel="noopener noreferrer"
            className="recruitment-text-link"
          >
            Manage profile resume
          </Link>
        </div>

        <p className="recruitment-hint">
          Replacing this resume also updates
          your main candidate profile.
        </p>
      </div>

      <div className="recruitment-document-section">
        <h3>Supporting documents (optional)</h3>

        <p className="recruitment-muted">
          Attach relevant certificates, transcripts
          or other supporting PDFs.
        </p>

        <input
          ref={documentInput}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          className="sr-only"
          aria-label="Select supporting documents"
          disabled={disabled}
          onChange={(event) =>
            void addDocuments(event.target.files)
          }
        />

        <button
          type="button"
          className="recruitment-upload-area"
          disabled={
            disabled ||
            documents.length >= MAX_SUPPORTING_DOCUMENTS
          }
          onClick={() => documentInput.current?.click()}
        >
          <Upload size={27} />

          <strong>
            {checking
              ? "Checking files..."
              : "Choose Supporting Documents"}
          </strong>

          <span>
            PDF only · Maximum 5 MB per file
          </span>

          <small>
            {documents.length}/3 documents selected
          </small>
        </button>

        <div className="recruitment-document-list">
          {documents.map((file, index) => (
            <div
              key={`${file.name}-${file.lastModified}-${index}`}
              className="recruitment-document-card"
            >
              <FileText size={22} />

              <div>
                <strong>{file.name}</strong>

                <p>{formatFileSize(file.size)}</p>
              </div>

              <button
                type="button"
                className="recruitment-icon-button"
                aria-label={`Remove ${file.name}`}
                disabled={disabled}
                onClick={() =>
                  onDocumentsChange(
                    documents.filter(
                      (_, itemIndex) => itemIndex !== index
                    )
                  )
                }
              >
                <X size={18} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {(localError || error) && (
        <p className="recruitment-error" role="alert">
          {localError || error}
        </p>
      )}

      <div className="recruitment-actions recruitment-actions-between">
        <button
          type="button"
          className="btn btn-outline btn-md"
          disabled={disabled}
          onClick={onBack}
        >
          <ArrowLeft size={17} />
          Back
        </button>

        <button
          type="button"
          className="btn btn-primary btn-md"
          disabled={disabled || !resumeAvailable}
          onClick={onNext}
        >
          Review Application
          <ArrowRight size={17} />
        </button>
      </div>
    </section>
  );
}