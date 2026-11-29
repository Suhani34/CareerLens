import {
  useEffect,
  useState,
} from "react";

import jobService from "../services/jobService";

import getErrorMessage from "../utils/getErrorMessage";

import {
  normalizeOptions,
} from "../utils/jobSearchConfig";

const emptyOptions = {
  categories: [],
  locations: [],
  jobTypes: [],
  workModes: [],
  experienceLevels: [],
  skills: [],
  industries: [],
  salaryBounds: null,
};

function normalizeFilters(data = {}) {
  const salary =
    data.salaryRange ??
    data.salaryBounds ??
    data.salary ??
    {};

  const min = Number(
    salary.min ?? data.minSalary
  );

  const max = Number(
    salary.max ?? data.maxSalary
  );

  const salaryBounds =
    Number.isFinite(min) &&
    Number.isFinite(max) &&
    min >= 0 &&
    max > min
      ? { min, max }
      : null;

  return {
    categories: normalizeOptions(
      data.categories
    ),

    locations: normalizeOptions(
      data.locations
    ),

    jobTypes: normalizeOptions(
      data.jobTypes
    ),

    workModes: normalizeOptions(
      data.workModes
    ),

    experienceLevels: normalizeOptions(
      data.experienceLevels ??
        data.experiences
    ),

    skills: normalizeOptions(
      data.skills
    ),

    industries: normalizeOptions(
      data.industries
    ),

    salaryBounds,
  };
}

export default function useJobFilters() {
  const [revision, setRevision] = useState(0);

  const [result, setResult] = useState({
    revision: -1,
    options: emptyOptions,
    error: "",
  });

  const loading =
    result.revision !== revision;

  useEffect(() => {
    const controller = new AbortController();

    const loadFilters = async () => {
      try {
        const response =
          await jobService.getFilters({
            signal: controller.signal,
          });

        if (!controller.signal.aborted) {
          setResult({
            revision,
            options: normalizeFilters(response),
            error: "",
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            revision,
            options: emptyOptions,

            error: getErrorMessage(
              error,
              "Unable to load filter options."
            ),
          });
        }
      }
    };

    loadFilters();

    return () => controller.abort();
  }, [revision]);

  return {
    options: result.options,
    loading,
    error: loading ? "" : result.error,

    reload: () =>
      setRevision(
        (previous) => previous + 1
      ),
  };
}