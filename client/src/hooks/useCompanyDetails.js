import {
  useEffect,
  useState,
} from "react";

import companyService from "../services/companyService";
import jobService from "../services/jobService";

import getErrorMessage from "../utils/getErrorMessage";

import {
  unwrapRecord,
  unwrapCollection,
  normalizeCompany,
  normalizeJob,
} from "../utils/detailFormatters";

const JOBS_PER_PAGE = 6;

export default function useCompanyDetails(
  identifier,
  page = 1
) {
  const [revision, setRevision] =
    useState(0);

  const [jobsRevision, setJobsRevision] =
    useState(0);

  const companyKey =
    `${identifier}|${revision}`;

  const [profile, setProfile] = useState({
    key: null,
    company: null,
    error: "",
    notFound: false,
  });

  const loading =
    profile.key !== companyKey;

  const company = loading
    ? null
    : profile.company;

  const companySlug =
    company?.slug || "";

  const companyId =
    company?._id || "";

  const jobKey =
    `${companyId}|${companySlug}|${page}|${jobsRevision}`;

  const [jobResult, setJobResult] =
    useState({
      key: null,
      jobs: [],
      pagination: null,
      error: "",
    });

  useEffect(() => {
    const controller = new AbortController();

    const loadProfile = async () => {
      try {
        const response =
          await companyService.getCompanyDetails(
            identifier,
            {
              signal: controller.signal,
            }
          );

        const record = unwrapRecord(
          response,
          "company"
        );

        if (!record) {
          throw new Error(
            "The API did not return a valid company."
          );
        }

        if (!controller.signal.aborted) {
          setProfile({
            key: companyKey,

            company:
              normalizeCompany(record),

            error: "",
            notFound: false,
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setProfile({
            key: companyKey,
            company: null,

            error: getErrorMessage(
              error,
              "Unable to retrieve company details."
            ),

            notFound:
              error.response?.status === 404,
          });
        }
      }
    };

    loadProfile();

    return () => controller.abort();
  }, [identifier, companyKey]);

  useEffect(() => {
    if (!companyId) return;

    const controller = new AbortController();

    const loadOpenJobs = async () => {
      try {
        const response =
          await jobService.getJobs(
            {
              company:
                companySlug || companyId,

              page,
              limit: JOBS_PER_PAGE,
              sort: "newest",
            },
            {
              signal: controller.signal,
            }
          );

        const records = unwrapCollection(
          response,
          ["jobs"]
        ).map(normalizeJob);

        // Ensure every returned record really
        // belongs to the requested organization.
        const invalidCompany = records.some(
          (job) =>
            !job ||
            (
              job.company?._id !== companyId &&
              (
                !companySlug ||
                job.company?.slug !== companySlug
              )
            )
        );

        if (invalidCompany) {
          throw new Error(
            "The API returned jobs from another company. Verify the company filter."
          );
        }

        if (!controller.signal.aborted) {
          setJobResult({
            key: jobKey,
            jobs: records,

            pagination:
              response?.pagination || null,

            error: "",
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setJobResult({
            key: jobKey,
            jobs: [],
            pagination: null,

            error: getErrorMessage(
              error,
              "Unable to retrieve company opportunities."
            ),
          });
        }
      }
    };

    loadOpenJobs();

    return () => controller.abort();
  }, [
    companyId,
    companySlug,
    page,
    jobKey,
  ]);

  const jobsLoading =
    Boolean(companyId) &&
    jobResult.key !== jobKey;

  return {
    company,
    loading,

    error: loading
      ? ""
      : profile.error,

    notFound:
      !loading && profile.notFound,

    jobs: jobsLoading
      ? []
      : jobResult.jobs,

    pagination: jobsLoading
      ? null
      : jobResult.pagination,

    jobsLoading,

    jobsError: jobsLoading
      ? ""
      : jobResult.error,

    retry: () =>
      setRevision(
        (previous) => previous + 1
      ),

    retryJobs: () =>
      setJobsRevision(
        (previous) => previous + 1
      ),
  };
}