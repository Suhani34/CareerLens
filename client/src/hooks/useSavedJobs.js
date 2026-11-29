import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import toast from "react-hot-toast";

import useAuth from "./useAuth";

import savedJobService from "../services/savedJobService";
import getErrorMessage from "../utils/getErrorMessage";

export default function useSavedJobs() {
  const {
    user,
    isAuthenticated,
    loading: authLoading,
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const ownerId = user?._id || null;

  const [snapshot, setSnapshot] = useState({
    ownerId: null,
    ids: [],
    ready: false,
    error: "",
    revision: -1,
  });

  const [revision, setRevision] = useState(0);

  const [pendingKeys, setPendingKeys] =
    useState([]);

  const pendingRef = useRef(new Set());

  const snapshotMatches =
    snapshot.ownerId === ownerId &&
    snapshot.revision === revision;

  const savedIds = snapshotMatches
    ? snapshot.ids
    : [];

  const loading =
    authLoading ||
    Boolean(
      isAuthenticated &&
        (!snapshotMatches || !snapshot.ready)
    );

  const error = snapshotMatches
    ? snapshot.error
    : "";

  useEffect(() => {
    if (!isAuthenticated || !ownerId) {
      return;
    }

    const controller = new AbortController();

    const loadSavedIds = async () => {
      try {
        const ids =
          await savedJobService.getSavedIds({
            signal: controller.signal,
          });

        if (!controller.signal.aborted) {
          setSnapshot({
            ownerId,
            ids: ids.map(String),
            ready: true,
            error: "",
            revision,
          });
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setSnapshot({
            ownerId,
            ids: [],
            ready: true,
            revision,

            error: getErrorMessage(
              requestError,
              "Unable to load saved jobs."
            ),
          });
        }
      }
    };

    loadSavedIds();

    return () => controller.abort();
  }, [
    isAuthenticated,
    ownerId,
    revision,
  ]);

  const isSaved = (jobId) =>
    Boolean(
      isAuthenticated &&
      savedIds.includes(String(jobId))
    );

  const getPendingKey = (jobId) =>
    `${ownerId}:${jobId}`;

  const isPending = (jobId) =>
    pendingKeys.includes(
      getPendingKey(jobId)
    );

  const reloadSavedJobs = () => {
    setRevision((previous) => previous + 1);
  };

  const toggleSavedJob = async (jobId) => {
    if (authLoading) return;

    if (!isAuthenticated) {
      toast(
        "Sign in to save your favorite jobs."
      );

      navigate("/login", {
        state: {
          from:
            location.pathname +
            location.search +
            location.hash,
        },
      });

      return;
    }

    if (loading || error) {
      toast.error(
        "Saved jobs are not ready. Please try again."
      );

      return;
    }

    const id = String(jobId);

    const pendingKey = getPendingKey(id);

    if (pendingRef.current.has(pendingKey)) {
      return;
    }

    pendingRef.current.add(pendingKey);

    setPendingKeys((previous) => [
      ...previous,
      pendingKey,
    ]);

    const token = localStorage.getItem(
      "careerlens_token"
    );

    const wasSaved = isSaved(id);

    const sessionIsCurrent = () =>
      localStorage.getItem(
        "careerlens_token"
      ) === token;

    try {
      if (wasSaved) {
        await savedJobService.removeJob(id);
      } else {
        await savedJobService.saveJob(id);
      }

      if (!sessionIsCurrent()) return;

      setSnapshot((previous) => {
        if (previous.ownerId !== ownerId) {
          return previous;
        }

        return {
          ...previous,

          ids: wasSaved
            ? previous.ids.filter(
                (item) => item !== id
              )
            : [...new Set([...previous.ids, id])],
        };
      });

      toast.success(
        wasSaved
          ? "Job removed from saved jobs"
          : "Job saved successfully"
      );
    } catch (requestError) {
      if (sessionIsCurrent()) {
        toast.error(
          getErrorMessage(
            requestError,
            "Unable to update saved jobs."
          )
        );
      }
    } finally {
      pendingRef.current.delete(pendingKey);

      setPendingKeys((previous) =>
        previous.filter(
          (key) => key !== pendingKey
        )
      );
    }
  };

  return {
    savedIds,
    loading,
    error,
    reloadSavedJobs,
    isSaved,
    isPending,
    toggleSavedJob,
  };
}