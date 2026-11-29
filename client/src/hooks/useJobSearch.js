import {
  useEffect,
  useState,
} from "react";

import {
  useSearchParams,
} from "react-router-dom";

import jobService from "../services/jobService";

import behaviorService from "../services/behaviorService";

import getErrorMessage from "../utils/getErrorMessage";

import {
  PAGE_SIZE,
  SORT_OPTIONS,
  FILTER_FIELDS,
  readQuery,
  createQuery,
  parseSkills,
  serializeSkills,
  getPage,
  getBehaviorMetadata,
} from "../utils/jobSearchConfig";

export default function useJobSearch() {
  const [searchParams, setSearchParams] =
    useSearchParams();

  const queryKey = searchParams.toString();

  const query = readQuery(searchParams);

  const page = getPage(query.page);

  const sort = SORT_OPTIONS.some(
    (item) => item.value === query.sort
  )
    ? query.sort
    : "newest";

  const [revision, setRevision] =
    useState(0);

  const requestKey =
    `${queryKey}|${revision}`;

  const [result, setResult] = useState({
    key: null,
    jobs: [],
    pagination: null,
    error: "",
  });

  const loading =
    result.key !== requestKey;

  useEffect(() => {
    const controller = new AbortController();

    const currentQuery = readQuery(
      new URLSearchParams(queryKey)
    );

    const currentSort = SORT_OPTIONS.some(
      (item) =>
        item.value === currentQuery.sort
    )
      ? currentQuery.sort
      : "newest";

    const params = {
      ...currentQuery,
      page: getPage(currentQuery.page),
      sort: currentSort,
      limit: PAGE_SIZE,
    };

    const loadJobs = async () => {
      try {
        const response =
          await jobService.getJobs(
            params,
            {
              signal: controller.signal,
            }
          );

        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,

            jobs: Array.isArray(response.jobs)
              ? response.jobs
              : [],

            pagination:
              response.pagination ?? null,

            error: "",
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            jobs: [],
            pagination: null,

            error: getErrorMessage(
              error,
              "Unable to retrieve job opportunities."
            ),
          });
        }
      }
    };

    loadJobs();

    return () => controller.abort();
  }, [queryKey, requestKey]);

  const updateQuery = (
    patch,
    {
      resetPage = true,
      track = false,
    } = {}
  ) => {
    const next = {
      ...query,
      ...patch,
    };

    if (resetPage) {
      delete next.page;
    }

    const nextParams = createQuery(next);

    const currentParams = createQuery(query);

    if (
      nextParams.toString() ===
      currentParams.toString()
    ) {
      return;
    }

    if (track) {
      const meaningfulChange =
        FILTER_FIELDS.some(
          (key) =>
            String(next[key] ?? "") !==
            String(query[key] ?? "")
        );

      if (meaningfulChange) {
        const metadata =
          getBehaviorMetadata(next);

        if (Object.keys(metadata).length) {
          void behaviorService.trackSearch(
            metadata
          );
        }
      }
    }

    setSearchParams(nextParams);
  };

  const submitSearch = ({
    search,
    location,
  }) => {
    updateQuery(
      {
        search: search.trim(),
        location,
      },
      {
        track: true,
      }
    );
  };

  const applyFilters = (draft) => {
    updateQuery(draft, {
      track: true,
    });
  };

  const removeFilter = (filter) => {
    if (filter.key === "skills") {
      const nextSkills =
        parseSkills(query.skills).filter(
          (skill) => skill !== filter.value
        );

      updateQuery(
        {
          skills: serializeSkills(
            nextSkills
          ),
        },
        {
          track: false,
        }
      );

      return;
    }

    updateQuery(
      {
        [filter.key]: "",
      },
      {
        track: false,
      }
    );
  };

  const clearAll = () => {
    setSearchParams({});
  };

  const changeSort = (value) => {
    updateQuery(
      {
        sort: value,
      },
      {
        track: false,
      }
    );
  };

  const changePage = (value) => {
    const nextPage = getPage(value);

    const totalPages =
      result.pagination?.totalPages;

    if (
      loading ||
      nextPage === page ||
      (
        totalPages &&
        nextPage > totalPages
      )
    ) {
      return;
    }

    updateQuery(
      {
        page: nextPage,
      },
      {
        resetPage: false,
        track: false,
      }
    );

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });
  };

  return {
    query,
    queryKey,
    page,
    sort,
    loading,

    jobs: loading
      ? []
      : result.jobs,

    pagination: loading
      ? null
      : result.pagination,

    error: loading
      ? ""
      : result.error,

    submitSearch,
    applyFilters,
    removeFilter,
    clearAll,
    changeSort,
    changePage,

    retry: () =>
      setRevision(
        (previous) => previous + 1
      ),
  };
}