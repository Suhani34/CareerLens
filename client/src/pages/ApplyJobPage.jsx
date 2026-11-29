import { useRef, useState } from "react";

import {
  Link,
  useParams,
  useNavigate,
} from "react-router-dom";

import {
  ArrowLeft,
  CheckCircle2,
  BriefcaseBusiness,
  RefreshCw,
} from "lucide-react";

import toast from "react-hot-toast";

import ApplicationStepper from "../components/applications/ApplicationStepper";
import ApplicationForm from "../components/applications/ApplicationForm";
import ApplicationDocuments from "../components/applications/ApplicationDocuments";
import ApplicationReview from "../components/applications/ApplicationReview";
import ApplicationJobSummary from "../components/applications/ApplicationJobSummary";

import Loader from "../components/common/Loader";
import Alert from "../components/common/Alert";
import EmptyState from "../components/common/EmptyState";

import useAuth from "../hooks/useAuth";
import useApplicationData from "../hooks/useApplicationData";

import profileService from "../services/profileService";
import applicationService from "../services/applicationService";

import getErrorMessage from "../utils/getErrorMessage";

import {
  normalizeProfile,
} from "../utils/profileConfig";

import {
  isJobClosed,
} from "../utils/detailFormatters";

import {
  createApplicationDraft,
  validateApplication,
  prepareApplication,
  hasApplicationResume,
} from "../utils/applicationConfig";

import "../styles/recruitment.css";

function ApplicationWorkspace({
  job,
  initialProfile,
}) {
  const navigate = useNavigate();

  const { refreshUser } = useAuth();

  const [profile, setProfile] = useState(initialProfile);

  const [values, setValues] = useState(() =>
    createApplicationDraft(initialProfile)
  );

  const [step, setStep] = useState(1);

  const [documents, setDocuments] = useState([]);

  const [acknowledged, setAcknowledged] =
    useState(false);

  const [error, setError] = useState("");

  const [uploading, setUploading] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  const [success, setSuccess] = useState(false);

  const [duplicate, setDuplicate] = useState(false);

  const operationLock = useRef(false);

  const busy = uploading || submitting;

  const changeStep = (nextStep) => {
    setStep(nextStep);
    setError("");
    setAcknowledged(false);

    document
      .getElementById("application-workspace")
      ?.scrollIntoView({
        block: "start",
        behavior: "instant",
      });
  };

  const changeValues = (patch) => {
    setValues((previous) => ({
      ...previous,
      ...patch,
    }));

    setError("");
    setAcknowledged(false);
  };

  const nextFromInformation = () => {
    const validation = validateApplication(values);

    if (validation) {
      setError(validation);
      return;
    }

    changeStep(2);
  };

  const uploadResume = async (file) => {
    if (operationLock.current) return;

    operationLock.current = true;
    setUploading(true);
    setError("");

    const token = localStorage.getItem("careerlens_token");

    try {
      await profileService.uploadResume(file);

      if (
        localStorage.getItem("careerlens_token") !== token
      ) {
        return;
      }

      const response = await profileService.getProfile();

      if (
        localStorage.getItem("careerlens_token") !== token
      ) {
        return;
      }

      setProfile(normalizeProfile(response));

      await refreshUser();

      toast.success("Resume updated successfully");
    } catch (error) {
      if (
        localStorage.getItem("careerlens_token") === token
      ) {
        setError(
          getErrorMessage(
            error,
            "Unable to upload your resume."
          )
        );
      }
    } finally {
      operationLock.current = false;
      setUploading(false);
    }
  };

  const nextFromDocuments = () => {
    if (!hasApplicationResume(profile.resume)) {
      setError("Upload a resume before continuing.");
      return;
    }

    changeStep(3);
  };

  const submit = async () => {
    if (operationLock.current || !acknowledged) {
      return;
    }

    const validation = validateApplication(values);

    if (validation) {
      changeStep(1);
      setError(validation);
      return;
    }

    if (!hasApplicationResume(profile.resume)) {
      changeStep(2);
      setError("A resume is required.");
      return;
    }

    if (isJobClosed(job)) {
      setError(
        "This opportunity is no longer accepting applications."
      );

      return;
    }

    operationLock.current = true;
    setSubmitting(true);
    setError("");

    const token = localStorage.getItem("careerlens_token");

    try {
      const existing =
        await applicationService.checkApplication(job._id);

      if (
        localStorage.getItem("careerlens_token") !== token
      ) {
        return;
      }

      if (existing?.applied === true) {
        setDuplicate(true);
        return;
      }

      if (existing?.applied !== false) {
        throw new Error(
          "Could not verify duplicate application status."
        );
      }

      // Check that the resume has not changed in
      // another tab since the candidate reviewed it.
      const latestProfile = normalizeProfile(
        await profileService.getProfile()
      );

      if (
        localStorage.getItem("careerlens_token") !== token
      ) {
        return;
      }

      if (
        !hasApplicationResume(latestProfile.resume) ||
        latestProfile.resume?.filename !==
          profile.resume?.filename
      ) {
        setProfile(latestProfile);
        changeStep(2);

        setError(
          "Your profile resume has changed. Review the current resume before submitting."
        );

        return;
      }

      await applicationService.submitApplication(
        prepareApplication(job._id, values),
        documents
      );

      if (
        localStorage.getItem("careerlens_token") !== token
      ) {
        return;
      }

      setSuccess(true);
      setDocuments([]);

      toast.success(
        "Application submitted successfully"
      );

      window.scrollTo({
        top: 0,
        behavior: "instant",
      });
    } catch (error) {
      if (
        localStorage.getItem("careerlens_token") !== token
      ) {
        return;
      }

      if (error.response?.status === 409) {
        setDuplicate(true);
      } else {
        setError(
          getErrorMessage(
            error,
            "Unable to submit the application. Please try again."
          )
        );
      }
    } finally {
      operationLock.current = false;
      setSubmitting(false);
    }
  };

  if (success || duplicate) {
    return (
      <section className="section">
        <div className="container">
          <div className="recruitment-success-panel">
            <span className="recruitment-success-icon">
              {success ? (
                <CheckCircle2 size={42} />
              ) : (
                <BriefcaseBusiness size={38} />
              )}
            </span>

            <h1>
              {success
                ? "Application submitted!"
                : "You have already applied"}
            </h1>

            <p>
              {success
                ? `Your application for ${job.title} has been successfully recorded in CareerLens.`
                : "An application already exists for this opportunity. You can track its progress from your applications dashboard."}
            </p>

            <div className="recruitment-success-actions">
              <button
                type="button"
                className="btn btn-primary btn-md"
                onClick={() => navigate("/applications")}
              >
                View My Applications
              </button>

              <Link
                to="/jobs"
                className="btn btn-outline btn-md"
              >
                Explore More Jobs
              </Link>
            </div>

            <p className="recruitment-hint">
              Submission does not guarantee
              shortlisting or employment.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="recruitment-page">
      <section className="recruitment-hero">
        <div className="container">
          <Link
            to={`/jobs/${job.slug || job._id}`}
            className="recruitment-back-link"
          >
            <ArrowLeft size={16} />
            Back to Job Details
          </Link>

          <span className="recruitment-eyebrow">
            YOUR NEXT CAREER MOVE
          </span>

          <h1>Apply for {job.title}</h1>

          <p>
            {[
              job.company?.name,
              job.location,
              job.workMode,
            ].filter(Boolean).join(" · ")}
          </p>
        </div>
      </section>

      <section
        id="application-workspace"
        className="recruitment-main"
      >
        <div className="container">
          <ApplicationStepper step={step} />

          <div className="recruitment-workspace-grid">
            <div className="recruitment-main-column">
              {step === 1 && (
                <ApplicationForm
                  values={values}
                  onChange={changeValues}
                  onNext={nextFromInformation}
                  error={error}
                  busy={busy}
                />
              )}

              {step === 2 && (
                <ApplicationDocuments
                  profile={profile}
                  documents={documents}
                  onDocumentsChange={(files) => {
                    setDocuments(files);
                    setAcknowledged(false);
                  }}
                  onResumeUpload={uploadResume}
                  onBack={() => changeStep(1)}
                  onNext={nextFromDocuments}
                  busy={busy}
                  error={error}
                />
              )}

              {step === 3 && (
                <ApplicationReview
                  values={values}
                  profile={profile}
                  documents={documents}
                  acknowledged={acknowledged}
                  onAcknowledgedChange={setAcknowledged}
                  onEdit={changeStep}
                  onBack={() => changeStep(2)}
                  onSubmit={submit}
                  submitting={submitting}
                  error={error}
                />
              )}
            </div>

            <ApplicationJobSummary job={job} />
          </div>

          <p className="recruitment-hint recruitment-centered">
            Your application draft remains in this
            browser page until submission. Refreshing
            or leaving this page discards unsaved changes.
          </p>
        </div>
      </section>
    </div>
  );
}

export default function ApplyJobPage() {
  const { jobId } = useParams();

  const { user } = useAuth();

  const {
    loading,
    job,
    profile,
    alreadyApplied,
    error,
    notFound,
    reload,
  } = useApplicationData(jobId);

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <Loader message="Preparing your application..." />
        </div>
      </section>
    );
  }

  if (error || !job || !profile) {
    return (
      <section className="section">
        <div className="container">
          <Alert type="error">
            {notFound
              ? "This job or application resource is unavailable."
              : error || "Unable to prepare the application."}
          </Alert>

          <div className="recruitment-actions">
            <button
              type="button"
              className="btn btn-primary btn-md"
              onClick={reload}
            >
              <RefreshCw size={17} />
              Retry
            </button>

            <Link
              to="/jobs"
              className="btn btn-outline btn-md"
            >
              Browse Jobs
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (alreadyApplied || isJobClosed(job)) {
    return (
      <section className="section">
        <div className="container">
          <EmptyState
            icon={BriefcaseBusiness}
            title={
              alreadyApplied
                ? "You have already applied"
                : "Applications are closed"
            }
            description={
              alreadyApplied
                ? "Visit My Applications to track your existing application."
                : "This opportunity is no longer accepting applications."
            }
            action={
              <Link
                to={alreadyApplied ? "/applications" : "/jobs"}
                className="btn btn-primary btn-md"
              >
                {alreadyApplied
                  ? "My Applications"
                  : "Explore Other Jobs"}
              </Link>
            }
          />
        </div>
      </section>
    );
  }

  return (
    <ApplicationWorkspace
      key={`${user?._id || user?.id}:${job._id}`}
      job={job}
      initialProfile={profile}
    />
  );
}