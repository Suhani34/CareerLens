import { useEffect, useState } from "react";

import useAuth from "./useAuth";

import applicationService from "../services/applicationService";
import savedJobService from "../services/savedJobService";

import getErrorMessage from "../utils/getErrorMessage";

const FETCH_LIMIT = 25;

const loaders = {
  applications: applicationService.getApplications,

  savedJobs: savedJobService.getSavedJobs,
};

export default function useCandidateCollection(kind) {
  const { user } = useAuth();

  const userId = user?._id || user?.id || "";

  const [revision, setRevision] = useState(0);

  const requestKey = `${userId}|${kind}|${revision}`;

  const [result, setResult] = useState({
    key: null,
    items: [],
    error: "",
  });

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();

    async function loadCollection() {
      try {
        const loader = loaders[kind];

        if (!loader) {
          throw new Error("Unsupported collection.");
        }

        const records = new Map();

        let page = 1;
        let totalPages = 1;

        do {
          const response = await loader(
            {
              page,
              limit: FETCH_LIMIT,
            },
            {
              signal: controller.signal,
            }
          );

          const items = response?.[kind];

          if (!Array.isArray(items)) {
            throw new Error(
              "The API returned an invalid collection."
            );
          }

          for (const item of items) {
            if (item?._id) {
              records.set(String(item._id), item);
            }
          }

          const reportedPages = Number(
            response.pagination?.totalPages || 1
          );

          totalPages =
            Number.isSafeInteger(reportedPages) &&
            reportedPages > 0
              ? reportedPages
              : 1;

          if (items.length === 0) {
            break;
          }

          page += 1;
        } while (
          page <= totalPages &&
          !controller.signal.aborted
        );

        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,

            items: [...records.values()],

            error: "",
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            items: [],

            error: getErrorMessage(
              error,
              "Unable to retrieve your records."
            ),
          });
        }
      }
    }

    loadCollection();

    return () => controller.abort();
  }, [kind, userId, requestKey]);

  const loading = result.key !== requestKey;

  return {
    loading,

    items: loading ? [] : result.items,

    error: loading ? "" : result.error,

    reload: () =>
      setRevision((previous) => previous + 1),
  };
}