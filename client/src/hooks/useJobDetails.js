import {
  useEffect,
  useState,
} from "react";

import jobService from "../services/jobService";

import getErrorMessage from "../utils/getErrorMessage";

import {
  unwrapRecord,
  unwrapCollection,
  normalizeJob,
} from "../utils/detailFormatters";

export default function useJobDetails(identifier) {
  const [revision, setRevision] = useState(0);

  const requestKey =
    `${identifier || ""}|${revision}`;

  const [result, setResult] = useState({
    key: null,
    job: null,
    similarJobs: [],
    error: "",
    similarError: "",
    notFound: false,
  });

  const loading =
    result.key !== requestKey;

  useEffect(() => {
    const controller = new AbortController();

    const config = {
      signal: controller.signal,
    };

    const loadDetails = async () => {
      try {
        const response =
          await jobService.getJobDetails(
            identifier,
            config
          );

        const record = unwrapRecord(
          response,
          "job"
        );

        if (!record) {
          throw new Error(
            "The API did not return a valid job record."
          );
        }

        const job = normalizeJob(record);

        let similarJobs = [];
        let similarError = "";

        try {
          const related =
            await jobService.getSimilarJobs(
              identifier,
              config
            );

          similarJobs = unwrapCollection(
            related,
            ["jobs", "similarJobs", "relatedJobs"]
          )
            .map(normalizeJob)
            .filter(
              (item) =>
                item &&
                item._id !== job._id
            )
            .slice(0, 6);
        } catch (error) {
          similarError = getErrorMessage(
            error,
            "Unable to load similar opportunities."
          );
        }

        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            job,
            similarJobs,
            similarError,
            error: "",
            notFound: false,
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            job: null,
            similarJobs: [],
            similarError: "",

            error: getErrorMessage(
              error,
              "Unable to load this opportunity."
            ),

            notFound:
              error.response?.status === 404,
          });
        }
      }
    };

    loadDetails();

    return () => controller.abort();
  }, [identifier, requestKey]);

  return {
    loading,

    job: loading
      ? null
      : result.job,

    similarJobs: loading
      ? []
      : result.similarJobs,

    error: loading
      ? ""
      : result.error,

    similarError: loading
      ? ""
      : result.similarError,

    notFound:
      !loading && result.notFound,

    retry: () =>
      setRevision(
        (previous) => previous + 1
      ),
  };
}