import {
  useEffect,
  useState,
} from "react";

import companyService from "../services/companyService";

import getErrorMessage from "../utils/getErrorMessage";

import {
  unwrapCollection,
  normalizeCompany,
} from "../utils/detailFormatters";

const COMPANY_FETCH_LIMIT = 25;

export default function useCompanies() {
  const [revision, setRevision] =
    useState(0);

  const [result, setResult] = useState({
    revision: -1,
    companies: [],
    error: "",
  });

  const loading =
    result.revision !== revision;

  useEffect(() => {
    const controller = new AbortController();

    const loadCompanies = async () => {
      try {
        let page = 1;

        let totalPages = 1;

        const records = new Map();

        do {
          const response =
            await companyService.getCompanies(
              {
                page,
                limit: COMPANY_FETCH_LIMIT,
              },
              {
                signal: controller.signal,
              }
            );

          const batch = unwrapCollection(
            response,
            ["companies"]
          );

          for (const item of batch) {
            const company =
              normalizeCompany(item);

            if (company?._id) {
              records.set(
                company._id,
                company
              );
            }
          }

          const pagination =
            response?.pagination;

          const reportedPages = Number(
            pagination?.totalPages ??
              1
          );

          totalPages =
            Number.isSafeInteger(reportedPages) &&
            reportedPages > 0
              ? reportedPages
              : 1;

          if (batch.length === 0) {
            break;
          }

          page += 1;
        } while (
          page <= totalPages &&
          !controller.signal.aborted
        );

        if (!controller.signal.aborted) {
          setResult({
            revision,
            companies: [...records.values()],
            error: "",
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            revision,
            companies: [],

            error: getErrorMessage(
              error,
              "Unable to load the company directory."
            ),
          });
        }
      }
    };

    loadCompanies();

    return () => controller.abort();
  }, [revision]);

  return {
    loading,

    companies: loading
      ? []
      : result.companies,

    error: loading
      ? ""
      : result.error,

    retry: () =>
      setRevision(
        (previous) => previous + 1
      ),
  };
}