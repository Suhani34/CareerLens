import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  FileText,
  X,
  Download,
  RefreshCw,
} from "lucide-react";

import profileService from "../../services/profileService";

import getErrorMessage from "../../utils/getErrorMessage";

export default function ResumePreview({
  filename,
  onClose,
  onDownload,
}) {
  const dialogRef = useRef(null);

  const [revision, setRevision] =
    useState(0);

  const [result, setResult] =
    useState({
      revision: -1,
      url: "",
      error: "",
    });

  const loading =
    result.revision !== revision;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow =
      "hidden";

    return () => {
      document.body.style.overflow =
        previousOverflow;

      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  useEffect(() => {
    const controller =
      new AbortController();

    let objectUrl = "";

    const loadResume = async () => {
      try {
        const blob =
          await profileService.getResumeBlob(
            false,
            {
              signal: controller.signal,
            }
          );

        if (controller.signal.aborted) {
          return;
        }

        objectUrl =
          URL.createObjectURL(blob);

        setResult({
          revision,
          url: objectUrl,
          error: "",
        });
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            revision,
            url: "",

            error: getErrorMessage(
              error,
              "Unable to preview your resume."
            ),
          });
        }
      }
    };

    loadResume();

    return () => {
      controller.abort();

      if (objectUrl) {
        URL.revokeObjectURL(
          objectUrl
        );
      }
    };
  }, [revision]);

  return (
    <dialog
      ref={dialogRef}
      className="resume-preview-dialog"
      aria-labelledby="resume-preview-title"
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
      <div className="resume-preview-container">
        <header className="resume-preview-header">
          <div className="resume-preview-heading">
            <FileText size={23} />

            <div>
              <h2 id="resume-preview-title">
                Resume preview
              </h2>

              <p>{filename}</p>
            </div>
          </div>

          <div className="resume-preview-actions">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={onDownload}
            >
              <Download size={16} />

              Download
            </button>

            <button
              type="button"
              className="icon-button"
              aria-label="Close resume preview"
              onClick={onClose}
              autoFocus
            >
              <X size={23} />
            </button>
          </div>
        </header>

        <div className="resume-preview-body">
          {loading ? (
            <div
              className="resume-preview-message"
              role="status"
            >
              Loading your resume...
            </div>
          ) : result.error ? (
            <div className="resume-preview-message">
              <p>{result.error}</p>

              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() =>
                  setRevision(
                    (previous) =>
                      previous + 1
                  )
                }
              >
                <RefreshCw size={16} />
                Retry
              </button>
            </div>
          ) : (
            <iframe
              title="Candidate PDF resume"
              src={result.url}
              className="resume-pdf-frame"
            />
          )}
        </div>

        <footer className="resume-preview-footer">
          If your browser cannot display
          the PDF inline, use Download to
          open it in a PDF reader.
        </footer>
      </div>
    </dialog>
  );
}