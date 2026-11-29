import {
  useEffect,
  useState,
} from "react";

import useAuth from "./useAuth";

import intelligenceService from "../services/intelligenceService";

export default function useCareerIntelligence() {
  const { user } = useAuth();

  const userId = user?._id || user?.id || "";

  const [revision, setRevision] = useState(0);

  const requestKey = `${userId}|${revision}`;

  const [result, setResult] = useState({
    key: null,
    data: null,
    error: "",
  });

  useEffect(() => {
    if (!userId) return;

    const controller = new AbortController();

    async function load() {
      try {
        const data =
          await intelligenceService.getIntelligence({
            signal: controller.signal,
          });

        if (
          !data?.stats ||
          !Array.isArray(data.recommendations)
        ) {
          throw new Error(
            "Invalid intelligence response."
          );
        }

        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            data,
            error: "",
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            data: null,
            error:
              error.response?.data?.message ||
              error.message ||
              "Unable to generate career intelligence.",
          });
        }
      }
    }

    load();

    return () => controller.abort();
  }, [userId, requestKey]);

  const loading =
    result.key !== requestKey;

  return {
    data: loading ? null : result.data,

    loading,

    error: loading ? "" : result.error,

    reload: () =>
      setRevision((previous) => previous + 1),
  };
}