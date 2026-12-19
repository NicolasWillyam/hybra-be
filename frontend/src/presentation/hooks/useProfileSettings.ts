"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError, httpClient } from "@/infrastructure/http/http-client";
import type { UserDto, UserProfileDto } from "@/infrastructure/mappers/user.mapper";
import { useAuth } from "@/presentation/hooks/useAuth";

export interface UserProfileData {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  displayName: string;
  avatarUrl: string;
  phone: string;
  timezone: string;
  locale: string;
  dateOfBirth: string;
  role: string;
  status: string;
}

type ProfileFormValues = Omit<UserProfileData, "id" | "email" | "role" | "status">;

const EMPTY_FORM: ProfileFormValues = {
  firstName: "",
  lastName: "",
  displayName: "",
  avatarUrl: "",
  phone: "",
  timezone: "",
  locale: "",
  dateOfBirth: "",
};

function toFormValues(profile: UserProfileData): ProfileFormValues {
  return {
    firstName: profile.firstName,
    lastName: profile.lastName,
    displayName: profile.displayName,
    avatarUrl: profile.avatarUrl,
    phone: profile.phone,
    timezone: profile.timezone,
    locale: profile.locale,
    dateOfBirth: profile.dateOfBirth,
  };
}

function mapProfile(user: UserDto, profile: UserProfileDto | null): UserProfileData {
  return {
    id: user.id,
    email: user.email,
    firstName: profile?.firstName ?? "",
    lastName: profile?.lastName ?? "",
    displayName: profile?.displayName ?? "",
    avatarUrl: profile?.avatarUrl ?? "",
    phone: profile?.phone ?? "",
    timezone: profile?.timezone ?? "",
    locale: profile?.locale ?? "",
    dateOfBirth: profile?.dateOfBirth?.slice(0, 10) ?? "",
    role: "Member",
    status: user.status,
  };
}

export function useProfileSettings() {
  const { user: authUser, refreshUser } = useAuth();
  const [profile, setProfile] = useState<UserProfileData>(() => ({
    ...EMPTY_FORM,
    id: authUser?.id ?? "",
    email: authUser?.email ?? "",
    role: "Member",
    status: authUser?.isActive ? "ACTIVE" : "INACTIVE",
  }));
  const [form, setForm] = useState<ProfileFormValues>(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadProfile = useCallback(async (isMounted?: () => boolean) => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const user = await httpClient.get<UserDto>("/users/me");
      let userProfile: UserProfileDto | null = null;
      try {
        userProfile = await httpClient.get<UserProfileDto>(
          `/users/${encodeURIComponent(user.id)}/profile`,
        );
      } catch (error) {
        if (!(error instanceof ApiError) || error.status !== 404) throw error;
      }
      if (isMounted && !isMounted()) return;
      const mapped = mapProfile(user, userProfile);
      setProfile(mapped);
      setForm(toFormValues(mapped));
    } catch (error) {
      if (isMounted && !isMounted()) return;
      setErrorMessage(error instanceof Error ? error.message : "Unable to load your profile.");
    } finally {
      if (!isMounted || isMounted()) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    void Promise.resolve().then(() => loadProfile(() => mounted));
    return () => { mounted = false; };
  }, [loadProfile]);

  const isDirty = useMemo(
    () => Object.keys(EMPTY_FORM).some((key) =>
      form[key as keyof ProfileFormValues] !== profile[key as keyof ProfileFormValues]),
    [form, profile],
  );

  const updateField = useCallback(<K extends keyof ProfileFormValues>(
    field: K,
    value: ProfileFormValues[K],
  ) => {
    setSuccessMessage(null);
    setErrorMessage(null);
    setForm((previous) => ({ ...previous, [field]: value }));
  }, []);

  const discardChanges = useCallback(() => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setForm(toFormValues(profile));
  }, [profile]);

  const saveProfile = useCallback(async () => {
    if (!profile.id) {
      setErrorMessage("Your account could not be identified. Reload and try again.");
      return;
    }
    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    const payload = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [key, value.trim() || null]),
    );
    try {
      const updated = await httpClient.patch<UserProfileDto>(
        `/users/${encodeURIComponent(profile.id)}/profile`,
        payload,
      );
      const nextProfile = mapProfile(
        { id: profile.id, email: profile.email, username: null, status: profile.status,
          emailVerified: false, emailVerifiedAt: null, lastLoginAt: null,
          createdAt: "", updatedAt: "" },
        updated,
      );
      setProfile(nextProfile);
      setForm(toFormValues(nextProfile));
      setSuccessMessage("Profile changes saved.");
      try {
        await refreshUser();
      } catch {
        setErrorMessage("Profile saved, but the account summary could not refresh. Reload to sync it.");
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to save your profile.");
    } finally {
      setSaving(false);
    }
  }, [form, profile, refreshUser]);

  return {
    profile,
    form,
    loading,
    saving,
    isDirty,
    errorMessage,
    successMessage,
    updateField,
    discardChanges,
    saveProfile,
    reload: () => loadProfile(),
  };
}
