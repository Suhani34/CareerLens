import {
  useEffect,
  useRef,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  X,
  FileText,
  Download,
  BriefcaseBusiness,
  RefreshCw,
} from "lucide-react";

import toast from "react-hot-toast";

import ApplicationStatus from "./ApplicationStatus";

import Loader from "../common/Loader";
import Alert from "../common/Alert";

import applicationService from "../../services/applicationService";

import getErrorMessage from "../../utils/getErrorMessage";

import { formatDate } from "../../utils/formatters";

import {
  getApplicationJob,
  getApplicationCompany,
  formatAnnualSalary,
  hasApplicationResume,
  documentName,
  canWithdraw,
} from "../../utils/applicationConfig";

export default function ApplicationDetails({
  applicationId,
  onClose,
  onChanged,
}) {
  const dialogRef = useRef(null);

  const actionLock = useRef(false);

  const [revision, setRevision] = useState(0);

  const [busy, setBusy] = useState(false);

  const [result, setResult] = useState({
    revision: -1,
    application: null,
    error: "",
  });

  const loading = result.revision !== revision;

  const application = loading
    ? null
    : result.application;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;

      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadApplication() {
      try {
        const response =
          await applicationService.getApplication(
            applicationId,
            {
              signal: controller.signal,
            }
          );

        const record =
          response?.application || response;

        if (!record?._id) {
          throw new Error("Invalid application response.");
        }

        if (!controller.signal.aborted) {
          setResult({
            revision,
            application: record,
            error: "",
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            revision,
            application: null,

            error: getErrorMessage(
              error,
              "Unable to load application details."
            ),
          });
        }
      }
    }

    loadApplication();

    return () => controller.abort();
  }, [applicationId, revision]);

  const download = async (kind, index, filename) => {
    if (actionLock.current) return;

    actionLock.current = true;
    setBusy(true);

    const token = localStorage.getItem("careerlens_token");

    let url = "";

    try {
      const blob = kind === "resume"
        ? await applicationService.getApplicationResume(
            applicationId
          )
        : await applicationService.getApplicationDocument(
            applicationId,
            index
          );

      if (
        localStorage.getItem("careerlens_token") !== token
      ) {
        return;
      }

      if (
        !(blob instanceof Blob) ||
        blob.type !== "application/pdf"
      ) {
        throw new Error(
          "The server did not return a supported PDF."
        );
      }

      url = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;

      link.download = filename.replace(/[\\/]/g, "_");

      document.body.appendChild(link);

      link.click();
      link.remove();

      toast.success("Document download started");
    } catch (error) {
      if (
        localStorage.getItem("careerlens_token") === token
      ) {
        toast.error(
          getErrorMessage(
            error,
            "Unable to download this document."
          )
        );
      }
    } finally {
      if (url) {
        const downloadUrl = url;

        window.setTimeout(
          () => URL.revokeObjectURL(downloadUrl),
          30000
        );
      }

      actionLock.current = false;
      setBusy(false);
    }
  };

  const withdraw = async () => {
    if (
      actionLock.current ||
      !canWithdraw(application?.status)
    ) {
      return;
    }

    const confirmed = window.confirm(
      "Withdraw this application? This action cannot be undone through the candidate dashboard."
    );

    if (!confirmed) return;

    actionLock.current = true;
    setBusy(true);

    const token = localStorage.getItem("careerlens_token");

    try {
      await applicationService.withdrawApplication(
        applicationId
      );

      if (
        localStorage.getItem("careerlens_token") !== token
      ) {
        return;
      }

      toast.success("Application withdrawn");

      setRevision((previous) => previous + 1);

      onChanged();
    } catch (error) {
      if (
        localStorage.getItem("careerlens_token") === token
      ) {
        toast.error(
          getErrorMessage(
            error,
            "Unable to withdraw the application."
          )
        );
      }
    } finally {
      actionLock.current = false;
      setBusy(false);
    }
  };

  const job = getApplicationJob(application);

  const company = getApplicationCompany(application);

  const history = [
    ...(Array.isArray(application?.statusHistory)
      ? application.statusHistory
      : []),
  ].sort(
    (a, b) =>
      new Date(a.changedAt || a.createdAt || 0) -
      new Date(b.changedAt || b.createdAt || 0)
  );

  const details = [
    ["Full name", application?.fullName],
    ["Email", application?.email],
    ["Phone", application?.phone],
    [
      "Experience",
      application?.experienceYears != null
        ? `${application.experienceYears} years`
        : "",
    ],
    [
      "Expected salary",
      formatAnnualSalary(application?.expectedSalary),
    ],
    ["Notice period", application?.noticePeriod],
    [
      "Submitted on",
      formatDate(application?.createdAt),
    ],
  ];

  return (
    <dialog
      ref={dialogRef}
      className="application-details-dialog"
      aria-labelledby="application-dialog-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy) {
          onClose();
        }
      }}
    >
      <div className="application-dialog-container">
        <header className="application-dialog-header">
          <div>
            <h2 id="application-dialog-title">
              Application details
            </h2>

            <p>Review your submitted information.</p>
          </div>

          <button
            type="button"
            className="recruitment-icon-button"
            aria-label="Close application details"
            disabled={busy}
            onClick={onClose}
            autoFocus
          >
            <X size={23} />
          </button>
        </header>

        <div className="application-dialog-content">
          {loading ? (
            <Loader message="Loading application..." />
          ) : result.error || !application ? (
            <>
              <Alert type="error">
                {result.error ||
                  "Application details unavailable."}
              </Alert>

              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() =>
                  setRevision((previous) => previous + 1)
                }
              >
                <RefreshCw size={15} />
                Retry
              </button>
            </>
          ) : (
            <>
              <div className="application-dialog-opportunity">
                <BriefcaseBusiness size={27} />

                <div>
                  <h3>
                    {job?.title || "Opportunity unavailable"}
                  </h3>

                  <p>{company?.name || "Company unavailable"}</p>
                </div>

                <ApplicationStatus status={application.status} />
              </div>

              <section className="recruitment-review-section">
                <h3>Submitted information</h3>

                <dl className="recruitment-review-grid">
                  {details.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value || "Not provided"}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section className="recruitment-review-section">
                <h3>Cover letter</h3>

                <p className="recruitment-preserved-text">
                  {application.coverLetter ||
                    "No cover letter provided."}
                </p>
              </section>

              <section className="recruitment-review-section">
                <h3>Submitted documents</h3>

                <div className="recruitment-document-list">
                  {hasApplicationResume(application.resume) ? (
                    <div className="recruitment-document-card">
                      <FileText size={23} />

                      <div>
                        <strong>
                          {documentName(application.resume)}
                        </strong>

                        <p>Submitted resume</p>
                      </div>

                      <button
                        type="button"
                        className="recruitment-icon-button"
                        aria-label="Download submitted resume"
                        disabled={busy}
                        onClick={() =>
                          download(
                            "resume",
                            null,
                            documentName(application.resume)
                          )
                        }
                      >
                        <Download size={19} />
                      </button>
                    </div>
                  ) : (
                    <p className="recruitment-muted">
                      Resume metadata unavailable.
                    </p>
                  )}

                  {(application.documents || []).map(
                    (document, index) => (
                      <div
                        key={document._id || index}
                        className="recruitment-document-card"
                      >
                        <FileText size={23} />

                        <div>
                          <strong>{documentName(document)}</strong>

                          <p>Supporting document</p>
                        </div>

                        <button
                          type="button"
                          className="recruitment-icon-button"
                          aria-label={`Download ${documentName(document)}`}
                          disabled={busy}
                          onClick={() =>
                            download(
                              "document",
                              index,
                              documentName(document)
                            )
                          }
                        >
                          <Download size={19} />
                        </button>
                      </div>
                    )
                  )}
                </div>
              </section>

              <section className="recruitment-review-section">
                <h3>Application status history</h3>

                {history.length ? (
                  <ol className="application-timeline">
                    {history.map((item, index) => (
                      <li
                        key={item._id || index}
                      >
                        <span className="timeline-marker" />

                        <div>
                          <ApplicationStatus
                            status={item.status}
                          />

                          <p>
                            {formatDate(
                              item.changedAt ||
                              item.createdAt
                            )}
                          </p>

                          {item.note && (
                            <p className="recruitment-preserved-text">
                              {item.note}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="recruitment-muted">
                    No detailed status history is available.
                  </p>
                )}
              </section>

              <div className="recruitment-actions recruitment-actions-between">
                {job?._id && (
                  <Link
                    to={`/jobs/${job.slug || job._id}`}
                    className="btn btn-outline btn-md"
                  >
                    View Job Details
                  </Link>
                )}

                {canWithdraw(application.status) && (
                  <button
                    type="button"
                    className="btn btn-danger btn-md"
                    disabled={busy}
                    onClick={withdraw}
                  >
                    {busy
                      ? "Please wait..."
                      : "Withdraw Application"}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}