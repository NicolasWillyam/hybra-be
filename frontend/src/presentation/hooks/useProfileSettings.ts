"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { httpClient } from "@/infrastructure/http/http-client";
import { useAuth } from "@/presentation/hooks/useAuth";
import type { User } from "@/domain/entities/user.entity";

export type ProfileVisibility = "workspace" | "organization" | "private";

export interface UserProfileData {
  id: string;
  email: string;
  fullName: string;
  displayName: string;
  username: string;
  jobTitle: string;
  department: string;
  location: string;
  timezone: string;
  bio: string;
  avatarUrl: string;
  visibility: ProfileVisibility;
  role: string;
  status: string;
}

interface ProfileFormValues {
  fullName: string;
  displayName: string;
  jobTitle: string;
  department: string;
  location: string;
  timezone: string;
  bio: string;
  avatarUrl: string;
  visibility: ProfileVisibility;
}

const DEFAULT_TIMEZONE = "Asia/Ho_Chi_Minh (UTC+07:00)";

function unwrapUserRecord(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (r.user && typeof r.user === "object") {
    return r.user as Record<string, unknown>;
  }
  if (r.data && typeof r.data === "object") {
    const d = r.data as Record<string, unknown>;
    if (d.user && typeof d.user === "object") {
      return d.user as Record<string, unknown>;
    }
    return d;
  }
  return r;
}

function mapToProfileData(
  record: Record<string, unknown> | null,
  fallbackUser: Record<string, unknown> | null,
): UserProfileData {
  const src = { ...(fallbackUser ?? {}), ...(record ?? {}) };
  const rawRoles = src.roles;
  let roleLabel = typeof src.role === "string" ? src.role : "Member";
  if (!src.role && Array.isArray(rawRoles) && rawRoles.length > 0) {
    const first = rawRoles[0];
    if (typeof first === "string") roleLabel = first;
    else if (first && typeof first === "object" && "name" in first) {
      roleLabel = String((first as { name?: unknown }).name ?? "Member");
    }
  }

  const email = typeof src.email === "string" ? src.email : "";
  const fullName =
    typeof src.fullName === "string"
      ? src.fullName
      : typeof src.name === "string"
        ? src.name
        : "";
  const displayName =
    typeof src.displayName === "string"
      ? src.displayName
      : fullName || (email ? email.split("@")[0] : "");

  const visRaw = src.visibility;
  const visibility: ProfileVisibility =
    visRaw === "organization" || visRaw === "private" ? visRaw : "workspace";

  return {
    id: typeof src.id === "string" ? src.id : "",
    email,
    fullName,
    displayName,
    username: typeof src.username === "string" ? src.username : "",
    jobTitle: typeof src.jobTitle === "string" ? src.jobTitle : "",
    department: typeof src.department === "string" ? src.department : "",
    location: typeof src.location === "string" ? src.location : "",
    timezone:
      typeof src.timezone === "string" && src.timezone
        ? src.timezone
        : DEFAULT_TIMEZONE,
    bio: typeof src.bio === "string" ? src.bio : "",
    avatarUrl:
      typeof src.avatarUrl === "string"
        ? src.avatarUrl
        : typeof src.avatar === "string"
          ? src.avatar
          : "",
    visibility,
    role: roleLabel,
    status: typeof src.status === "string" ? src.status : "Active",
  };
}

function toAuthUserRecord(user: User | null): Record<string, unknown> | null {
  if (!user) return null;
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    avatarUrl: user.avatarUrl,
    roles: user.roles,
    status: user.isActive ? "ACTIVE" : "INACTIVE",
  };
}

function toFormValues(profile: UserProfileData): ProfileFormValues {
  return {
    fullName: profile.fullName,
    displayName: profile.displayName,
    jobTitle: profile.jobTitle,
    department: profile.department,
    location: profile.location,
    timezone: profile.timezone,
    bio: profile.bio,
    avatarUrl: profile.avatarUrl,
    visibility: profile.visibility,
  };
}

export function useProfileSettings() {
  const { user: authUser, refreshUser } = useAuth();

  const [profile, setProfile] = useState<UserProfileData>(() =>
    mapToProfileData(null, toAuthUserRecord(authUser)),
  );
  const [form, setForm] = useState<ProfileFormValues>(() =>
    toFormValues(
      mapToProfileData(null, toAuthUserRecord(authUser)),
    ),
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadProfile = useCallback(
    async (isMountedRef?: { current: boolean }) => {
      setLoading(true);
      setErrorMessage(null);
      try {
        const res = await httpClient.get<unknown>("/users/me");
        if (isMountedRef && !isMountedRef.current) return;
        const record = unwrapUserRecord(res);
        const mapped = mapToProfileData(
          record,
          toAuthUserRecord(authUser),
        );
        setProfile(mapped);
        setForm(toFormValues(mapped));
      } catch (err) {
        if (isMountedRef && !isMountedRef.current) return;
        const mapped = mapToProfileData(
          null,
          toAuthUserRecord(authUser),
        );
        setProfile(mapped);
        setForm(toFormValues(mapped));
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Không thể tải thông tin hồ sơ từ máy chủ.",
        );
      } finally {
        if (!isMountedRef || isMountedRef.current) {
          setLoading(false);
        }
      }
    },
    [authUser],
  );

  useEffect(() => {
    const mounted = { current: true };
    void Promise.resolve().then(() => {
      if (mounted.current) void loadProfile(mounted);
    });
    return () => {
      mounted.current = false;
    };
  }, [loadProfile]);

  const isDirty = useMemo(() => {
    return (
      form.fullName !== profile.fullName ||
      form.displayName !== profile.displayName ||
      form.jobTitle !== profile.jobTitle ||
      form.department !== profile.department ||
      form.location !== profile.location ||
      form.timezone !== profile.timezone ||
      form.bio !== profile.bio ||
      form.avatarUrl !== profile.avatarUrl ||
      form.visibility !== profile.visibility
    );
  }, [form, profile]);

  const updateField = useCallback(
    <K extends keyof ProfileFormValues>(
      field: K,
      value: ProfileFormValues[K],
    ) => {
      setSuccessMessage(null);
      setErrorMessage(null);
      setForm((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const discardChanges = useCallback(() => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setForm(toFormValues(profile));
  }, [profile]);

  const saveProfile = useCallback(async () => {
    if (!form.fullName.trim()) {
      setErrorMessage("Họ và tên không được để trống.");
      return;
    }

    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const payload = {
      fullName: form.fullName.trim(),
      name: form.fullName.trim(),
      displayName: (form.displayName || form.fullName).trim(),
      jobTitle: form.jobTitle.trim(),
      department: form.department.trim(),
      location: form.location.trim(),
      timezone: form.timezone.trim(),
      bio: form.bio.trim(),
      avatarUrl: form.avatarUrl.trim() || undefined,
      visibility: form.visibility,
    };

    try {
      const targetPath = profile.id
        ? `/users/${profile.id}/profile`
        : "/users/me";
      const res = await httpClient.patch<unknown>(targetPath, payload);
      const updatedRecord = unwrapUserRecord(res);
      const nextProfile = mapToProfileData(updatedRecord, {
        ...profile,
        ...payload,
      });
      setProfile(nextProfile);
      setForm(toFormValues(nextProfile));
      await refreshUser().catch(() => undefined);
      setSuccessMessage("Đã lưu thay đổi hồ sơ.");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Lưu hồ sơ thất bại.",
      );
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
