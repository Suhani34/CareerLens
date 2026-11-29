import {
  useId,
  useRef,
  useState,
} from "react";

import {
  FileText,
  UploadCloud,
  Eye,
  Download,
  RefreshCw,
  ShieldCheck,
  X,
  LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";

import ProfileSection from "./ProfileSection";

import ResumePreview from "./ResumePreview";

import profileService from "../../services/profileService";

import getErrorMessage from "../../utils/getErrorMessage";

import {
  hasResume,
  getResumeName,
  formatFileSize,
} from "../../utils/profileConfig";

import {
  validateResume,
} from "../../utils/profileValidation";

import {
  formatDate,
} from "../../utils/formatters";

export default function ResumeManager({
  profile,
  onUpload,
  busy,
  uploading,
}) {
  const inputId = useId();

  const fileInputRef = useRef(null);

  const downloadLock = useRef(false);

  const [file, setFile] =
    useState(null);

  const [dragging, setDragging] =
    useState(false);

  const [error, setError] =
    useState("");

  const [previewOpen, setPreviewOpen] =
    useState(false);

  const [downloading, setDownloading] =
    useState(false);

  const resume = profile.resume;

  const available = hasResume(resume);

  const filename = getResumeName(resume);

  const selectFile = (selectedFile) => {
    if (!selectedFile || busy) {
      return;
    }

    const validation =
      validateResume(selectedFile);

    if (validation) {
      setError(validation);
      setFile(null);
      return;
    }

    setFile(selectedFile);
    setError("");
  };

  const clearSelection = () => {
    setFile(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const upload = async () => {
    const validation =
      validateResume(file);

    if (validation) {
      setError(validation);
      return;
    }

    if (busy) return;

    if (available) {
      const confirmed = window.confirm(
        "Replace the resume currently attached to your profile?"
      );

      if (!confirmed) return;
    }

    // Basic signature validation.
    const signature = await file
      .slice(0, 5)
      .text();

    if (signature !== "%PDF-") {
      setError(
        "The selected file does not appear to be a valid PDF."
      );

      return;
    }

    if (await onUpload(file)) {
      clearSelection();
    }
  };

  const download = async () => {
    if (
      downloadLock.current ||
      !available
    ) {
      return;
    }

    downloadLock.current = true;

    setDownloading(true);

    let objectUrl = "";

    try {
      const blob =
        await profileService.getResumeBlob(
          true
        );

      objectUrl =
        URL.createObjectURL(blob);

      const link =
        document.createElement("a");

      link.href = objectUrl;

      link.download = filename
        .replace(/[\\/]/g, "_");

      document.body.appendChild(link);

      link.click();

      link.remove();

      toast.success(
        "Resume download started"
      );
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Unable to download your resume."
        )
      );
    } finally {
      if (objectUrl) {
        const url = objectUrl;

        window.setTimeout(
          () => URL.revokeObjectURL(url),
          30000
        );
      }

      downloadLock.current = false;

      setDownloading(false);
    }
  };

  return (
    <>
      <ProfileSection
        id="resume-manager"
        title="My resume"
        icon={FileText}
        error={error}
      >
        {available ? (
          <div className="resume-current-file">
            <span className="resume-document-icon">
              <FileText size={32} />
            </span>

            <div>
              <strong>{filename}</strong>

              <p>
                PDF document ·{" "}
                {formatFileSize(
                  resume.size
                )}
              </p>

              {resume.uploadedAt && (
                <small>
                  Uploaded{" "}
                  {formatDate(
                    resume.uploadedAt
                  )}
                </small>
              )}
            </div>
          </div>
        ) : (
          <p className="profile-empty-text">
            Upload your resume to prepare
            for job applications.
          </p>
        )}

        {available && (
          <div className="resume-file-actions">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={busy}
              onClick={() =>
                setPreviewOpen(true)
              }
            >
              <Eye size={16} />

              Preview
            </button>

            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={downloading || busy}
              onClick={download}
            >
              {downloading ? (
                <LoaderCircle
                  size={16}
                  className="spin"
                />
              ) : (
                <Download size={16} />
              )}

              Download
            </button>
          </div>
        )}

        <input
          id={inputId}
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="sr-only"
          disabled={busy}
          onChange={(event) =>
            selectFile(
              event.target.files?.[0]
            )
          }
        />

        <button
          type="button"
          className={`resume-dropzone ${
            dragging
              ? "resume-dropzone-active"
              : ""
          }`}
          disabled={busy}
          onClick={() =>
            fileInputRef.current?.click()
          }
          onDragOver={(event) => {
            event.preventDefault();

            if (!busy) {
              setDragging(true);
            }
          }}
          onDragLeave={() =>
            setDragging(false)
          }
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);

            if (
              event.dataTransfer.files.length > 1
            ) {
              setError(
                "Select only one PDF resume."
              );

              return;
            }

            selectFile(
              event.dataTransfer.files[0]
            );
          }}
        >
          <UploadCloud size={29} />

          <strong>
            {available
              ? "Select replacement resume"
              : "Select your resume"}
          </strong>

          <span>
            Browse or drag and drop a PDF
          </span>

          <small>Maximum file size: 5 MB</small>
        </button>

        {file && (
          <div className="resume-selected-file">
            <FileText size={19} />

            <div>
              <strong>{file.name}</strong>

              <small>
                {formatFileSize(file.size)}
              </small>
            </div>

            <button
              type="button"
              aria-label="Remove selected file"
              disabled={busy}
              onClick={clearSelection}
            >
              <X size={17} />
            </button>
          </div>
        )}

        <button
          type="button"
          className="btn btn-primary btn-md resume-upload-button"
          disabled={!file || busy}
          onClick={upload}
        >
          {uploading ? (
            <LoaderCircle
              size={17}
              className="spin"
            />
          ) : available ? (
            <RefreshCw size={17} />
          ) : (
            <UploadCloud size={17} />
          )}

          {uploading
            ? "Uploading..."
            : available
              ? "Replace Resume"
              : "Upload Resume"}
        </button>

        <div className="resume-privacy-note">
          <ShieldCheck size={17} />

          <span>
            Resume retrieval requires
            authentication.
          </span>
        </div>
      </ProfileSection>

      {previewOpen && (
        <ResumePreview
          filename={filename}
          onClose={() =>
            setPreviewOpen(false)
          }
          onDownload={download}
        />
      )}
    </>
  );
}