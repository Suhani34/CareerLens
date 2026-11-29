import {
  useEffect,
  useRef,
} from "react";

import useAuth from "./useAuth";

import behaviorService from "../services/behaviorService";

export default function useViewTracking(
  type,
  recordId
) {
  const {
    user,
    isAuthenticated,
    loading,
  } = useAuth();

  const lastTracked = useRef(null);

  const userId =
    user?._id ??
    user?.id ??
    "";

  useEffect(() => {
    if (
      loading ||
      !isAuthenticated ||
      !userId ||
      !recordId
    ) {
      lastTracked.current = null;
      return;
    }

    const key =
      `${userId}:${type}:${recordId}`;

    if (lastTracked.current === key) {
      return;
    }

    lastTracked.current = key;

    if (type === "job") {
      void behaviorService.trackJobView(
        recordId
      );
    }

    if (type === "company") {
      void behaviorService.trackCompanyView(
        recordId
      );
    }
  }, [
    type,
    recordId,
    userId,
    isAuthenticated,
    loading,
  ]);
}