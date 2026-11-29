import {
  useEffect,
  useRef,
  useState,
} from "react";

import toast from "react-hot-toast";

import useAuth from "./useAuth";

import profileService from "../services/profileService";

import getErrorMessage from "../utils/getErrorMessage";

import {
  normalizeProfile,
} from "../utils/profileConfig";

export default function useCandidateProfile() {
  const {
    user,
    refreshUser,
  } = useAuth();

  const userId =
    user?._id ||
    user?.id ||
    "";

  const [revision, setRevision] =
    useState(0);

  const requestKey =
    `${userId}|${revision}`;

  const [result, setResult] =
    useState({
      key: null,
      profile: null,
      error: "",
    });

  const [saving, setSaving] =
    useState(false);

  const [uploading, setUploading] =
    useState(false);

  const busyRef = useRef(false);

  const loading =
    result.key !== requestKey;

  const profile = loading
    ? null
    : result.profile;

  useEffect(() => {
    if (!userId) return;

    const controller =
      new AbortController();

    const loadProfile = async () => {
      try {
        const response =
          await profileService.getProfile({
            signal: controller.signal,
          });

        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,

            profile:
              normalizeProfile(response),

            error: "",
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({
            key: requestKey,
            profile: null,

            error: getErrorMessage(
              error,
              "Unable to load your profile."
            ),
          });
        }
      }
    };

    loadProfile();

    return () => controller.abort();
  }, [userId, requestKey]);

  const updateProfile = async (patch) => {
    if (
      busyRef.current ||
      !profile
    ) {
      return false;
    }

    busyRef.current = true;

    setSaving(true);

    const token = localStorage.getItem(
      "careerlens_token"
    );

    const sessionIsCurrent = () =>
      localStorage.getItem(
        "careerlens_token"
      ) === token;

    try {
      await profileService.updateProfile(
        patch
      );

      if (!sessionIsCurrent()) {
        return false;
      }

      const updated =
        await profileService.getProfile();

      if (!sessionIsCurrent()) {
        return false;
      }

      setResult({
        key: requestKey,

        profile:
          normalizeProfile(updated),

        error: "",
      });

      if (
        typeof refreshUser === "function"
      ) {
        await refreshUser();
      }

      toast.success(
        "Profile updated successfully"
      );

      return true;
    } catch (error) {
      if (sessionIsCurrent()) {
        toast.error(
          getErrorMessage(
            error,
            "Unable to update your profile."
          )
        );
      }

      return false;
    } finally {
      busyRef.current = false;
      setSaving(false);
    }
  };

  const uploadResume = async (file) => {
    if (
      busyRef.current ||
      !profile
    ) {
      return false;
    }

    busyRef.current = true;

    setUploading(true);

    const token = localStorage.getItem(
      "careerlens_token"
    );

    try {
      await profileService.uploadResume(
        file
      );

      if (
        localStorage.getItem(
          "careerlens_token"
        ) !== token
      ) {
        return false;
      }

      const updated =
        await profileService.getProfile();

      if (
        localStorage.getItem(
          "careerlens_token"
        ) !== token
      ) {
        return false;
      }

      setResult({
        key: requestKey,

        profile:
          normalizeProfile(updated),

        error: "",
      });

      if (
        typeof refreshUser === "function"
      ) {
        await refreshUser();
      }

      toast.success(
        "Resume uploaded successfully"
      );

      return true;
    } catch (error) {
      if (
        localStorage.getItem(
          "careerlens_token"
        ) === token
      ) {
        toast.error(
          getErrorMessage(
            error,
            "Unable to upload your resume."
          )
        );
      }

      return false;
    } finally {
      busyRef.current = false;
      setUploading(false);
    }
  };

  return {
    profile,
    loading,
    saving,
    uploading,

    busy: saving || uploading,

    error: loading
      ? ""
      : result.error,

    updateProfile,
    uploadResume,

    reload: () => {
      if (!busyRef.current) {
        setRevision(
          (previous) => previous + 1
        );
      }
    },
  };
}