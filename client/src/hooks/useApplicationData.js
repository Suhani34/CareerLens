import { useEffect, useState } from "react";

import jobService from "../services/jobService";
import profileService from "../services/profileService";
import applicationService from "../services/applicationService";

import getErrorMessage from "../utils/getErrorMessage";

import { normalizeProfile } from "../utils/profileConfig";

import {
  normalizeJob,
  unwrapRecord,
} from "../utils/detailFormatters";

export default function useApplicationData(jobId) {
  const [revision, setRevision] = useState(0);

  const requestKey = `${jobId}|${revision}`;

  const [result, setResult] = useState({
    key: null,
    job: null,
    profile: null,
    existingApplication: null,
    alreadyApplied: false,
    error: "",
    notFound: false,
  });

  useEffect(() => {
    const controller = new AbortController();

    const config = {
      signal: controller.signal,
    };

    async function load() {
      try {
        const [
          jobResponse,
          profileResponse,
          applicationResponse,
        ] = await Promise.all([
          jobService.getJobDetails(jobId, config),

          profileService.getProfile(config),

          applicationService.checkApplication(
            jobId,
            config
          ),
        ]);

        const jobRecord = unwrapRecord(
          jobResponse,
          "job"
        );

        if (!jobRecord) {
          throw new Error(
            "The selected job could not be retrieved."
          );
        }

        if (
          typeof applicationResponse?.applied !== "boolean"
        ) {
          throw new Error(
            "Unable to verify whether you have already applied."
          );
        }

        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,

            job: normalizeJob(jobRecord),

            profile: normalizeProfile(profileResponse),

            existingApplication:
              applicationResponse.application || null,

            alreadyApplied:
              applicationResponse.applied,

            error: "",
            notFound: false,
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,

            job: null,
            profile: null,
            existingApplication: null,
            alreadyApplied: false,

            error: getErrorMessage(
              error,
              "Unable to prepare your application."
            ),

            notFound:
              error.response?.status === 404,
          });
        }
      }
    }

    load();

    return () => controller.abort();
  }, [jobId, requestKey]);

  const loading = result.key !== requestKey;

  return {
    loading,

    job: loading ? null : result.job,

    profile: loading ? null : result.profile,

    existingApplication: loading
      ? null
      : result.existingApplication,

    alreadyApplied:
      !loading && result.alreadyApplied,

    error: loading ? "" : result.error,

    notFound:
      !loading && result.notFound,

    reload: () =>
      setRevision((previous) => previous + 1),
  };
}