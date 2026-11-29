import {
  useCallback,
  useEffect,
  useState,
} from "react";

import homeService from "../services/homeService";

const initialData = {
  stats: null,
  filters: null,
  featuredJobs: [],
  trendingJobs: [],
  companies: [],
  articles: [],
  errors: {},
};

export default function useHomeData() {
  const [data, setData] = useState(initialData);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [revision, setRevision] = useState(0);

  const reload = useCallback(() => {
    setLoading(true);
    setError("");

    setRevision((previous) => previous + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const loadHome = async () => {
      try {
        const result =
          await homeService.getHomeData({
            signal: controller.signal,
          });

        if (controller.signal.aborted) {
          return;
        }

        setData(result);

        if (Object.keys(result.errors).length === 6) {
          setError(
            "Unable to connect to CareerLens. Please check that the backend is running."
          );
        }
      } catch {
        if (!controller.signal.aborted) {
          setError(
            "Unable to load the homepage. Please try again."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadHome();

    return () => controller.abort();
  }, [revision]);

  return {
    ...data,
    loading,
    error,
    reload,
  };
}