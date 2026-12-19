"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  Globe,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  RefreshCw,
  RotateCcw,
  Save,
  Shield,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import {
  ProfileVisibility,
  useProfileSettings,
} from "@/presentation/hooks/useProfileSettings";
import { APP_ROUTES } from "@/shared/constants/routes";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const TIMEZONE_OPTIONS = [
  "Asia/Ho_Chi_Minh (UTC+07:00)",
  "Asia/Singapore (UTC+08:00)",
  "Asia/Tokyo (UTC+09:00)",
  "Europe/London (UTC+00:00)",
  "America/New_York (UTC-05:00)",
  "America/Los_Angeles (UTC-08:00)",
];

const VISIBILITY_OPTIONS: Array<{
  value: ProfileVisibility;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    value: "workspace",
    title: "Anyone in your workspace",
    description:
      "Teammates can view your profile, job title, and activity on boards and issues.",
    icon: Users,
  },
  {
    value: "organization",
    title: "Organization members only",
    description:
      "Visible to verified members inside your organization directory.",
    icon: Building2,
  },
  {
    value: "private",
    title: "Only you",
    description:
      "Hide extended profile details; only basic avatar and name appear on work items.",
    icon: Lock,
  },
];

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.split("@")[0] || "U";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function ProfileSettingsPage() {
  const {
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
    reload,
  } = useProfileSettings();

  const previewName =
    form.displayName.trim() || form.fullName.trim() || profile.email || "User";
  const initials = useMemo(
    () => getInitials(form.fullName || previewName, profile.email),
    [form.fullName, previewName, profile.email],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void saveProfile();
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#FAFBFC]">
      <div className="mx-auto max-w-5xl px-6 py-6">
        {/* Top Header & Sub-navigation */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span>Account Settings</span>
              <span>/</span>
              <span className="font-semibold text-[#0052CC]">Profile</span>
            </div>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              Profile and visibility
            </h1>
            <p className="mt-1 text-[13px] text-slate-500">
              Manage your personal details, public identity across projects, and
              who can see your profile.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={APP_ROUTES.SETTINGS_SECURITY}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "h-8 gap-1.5 rounded-[3px] border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50",
              )}
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>Security</span>
            </Link>
            <Link
              href={APP_ROUTES.SETTINGS_ACCESS_CONTROL}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "h-8 gap-1.5 rounded-[3px] border-slate-300 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50",
              )}
            >
              <Shield className="h-3.5 w-3.5" />
              <span>Access control</span>
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void reload()}
              disabled={loading || saving}
              aria-label="Reload profile"
              className="h-8 rounded-[3px] px-2.5 text-xs text-slate-600 hover:bg-slate-200/60"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", loading && "animate-spin")}
              />
            </Button>
          </div>
        </div>

        {/* Status Alerts */}
        {errorMessage ? (
          <div
            role="alert"
            className="mt-4 flex items-center justify-between rounded-[4px] border border-red-200 bg-red-50 px-4 py-2.5 text-[13px] text-red-700"
          >
            <span>{errorMessage}</span>
          </div>
        ) : null}

        {successMessage ? (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 rounded-[4px] border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-[13px] font-medium text-emerald-800"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Jira-style Profile Header Card with Live Preview */}
          <section className="overflow-hidden rounded-[6px] border border-slate-200 bg-white shadow-2xs">
            <div className="h-24 w-full bg-gradient-to-r from-[#0052CC] via-[#2684FF] to-[#4C9AFF]" />

            <div className="px-6 pb-6">
              <div className="-mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex items-end gap-4">
                  <Avatar className="h-20 w-20 rounded-full border-4 border-white bg-[#172B4D] shadow-sm">
                    {form.avatarUrl ? (
                      <AvatarImage src={form.avatarUrl} alt={previewName} />
                    ) : null}
                    <AvatarFallback className="bg-[#172B4D] text-xl font-bold text-white">
                      {initials}
                    </AvatarFallback>
                  </Avatar>

                  <div className="pb-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-slate-900">
                        {previewName}
                      </h2>
                      <Badge
                        variant="secondary"
                        className="rounded-[3px] bg-[#E9F2FF] px-2 py-0.5 text-[11px] font-semibold text-[#0052CC]"
                      >
                        {profile.role}
                      </Badge>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        {profile.status}
                      </span>
                    </div>

                    <p className="mt-0.5 text-xs text-slate-500">
                      {form.jobTitle ? form.jobTitle : "No job title set"}
                      {form.department ? ` · ${form.department}` : ""}
                      {form.location ? ` · ${form.location}` : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  <span>{profile.email || "Not signed in"}</span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="avatarUrl"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Avatar URL
                  </label>
                  <Input
                    id="avatarUrl"
                    type="url"
                    value={form.avatarUrl}
                    onChange={(e) => updateField("avatarUrl", e.target.value)}
                    placeholder="https://example.com/avatar.png"
                    disabled={loading || saving}
                    className="h-9 rounded-[3px] border-slate-300 text-[13px]"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    Leave blank to use your monogram avatar ({initials}).
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="displayName"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Public display name
                  </label>
                  <Input
                    id="displayName"
                    value={form.displayName}
                    onChange={(e) => updateField("displayName", e.target.value)}
                    placeholder="How teammates see your name on cards & comments"
                    disabled={loading || saving}
                    className="h-9 rounded-[3px] border-slate-300 text-[13px]"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    Shown next to assignees, comments, and activity logs.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Personal & Work Details */}
          <section className="rounded-[6px] border border-slate-200 bg-white p-6 shadow-2xs">
            <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
              <UserCheck className="h-4 w-4 text-[#0052CC]" />
              <h3 className="text-sm font-semibold text-slate-900">
                Personal &amp; work details
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Full name <span className="text-red-500">*</span>
                </label>
                <Input
                  id="fullName"
                  value={form.fullName}
                  onChange={(e) => updateField("fullName", e.target.value)}
                  placeholder="Enter your full name"
                  disabled={loading || saving}
                  className="h-9 rounded-[3px] border-slate-300 text-[13px]"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Email address
                </label>
                <Input
                  id="email"
                  value={profile.email}
                  disabled
                  readOnly
                  className="h-9 rounded-[3px] border-slate-200 bg-slate-50 text-[13px] text-slate-500"
                />
              </div>

              <div>
                <label
                  htmlFor="jobTitle"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Job title
                </label>
                <div className="relative">
                  <Sparkles className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="jobTitle"
                    value={form.jobTitle}
                    onChange={(e) => updateField("jobTitle", e.target.value)}
                    placeholder="e.g. Senior Frontend Engineer"
                    disabled={loading || saving}
                    className="h-9 rounded-[3px] border-slate-300 pl-8 text-[13px]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="department"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Department / Team
                </label>
                <div className="relative">
                  <Building2 className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="department"
                    value={form.department}
                    onChange={(e) => updateField("department", e.target.value)}
                    placeholder="e.g. Product Engineering"
                    disabled={loading || saving}
                    className="h-9 rounded-[3px] border-slate-300 pl-8 text-[13px]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="location"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Location
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="location"
                    value={form.location}
                    onChange={(e) => updateField("location", e.target.value)}
                    placeholder="e.g. Hanoi, Vietnam"
                    disabled={loading || saving}
                    className="h-9 rounded-[3px] border-slate-300 pl-8 text-[13px]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="timezone"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Time zone
                </label>
                <div className="relative">
                  <Clock className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <select
                    id="timezone"
                    value={form.timezone}
                    onChange={(e) => updateField("timezone", e.target.value)}
                    disabled={loading || saving}
                    className="h-9 w-full rounded-[3px] border border-slate-300 bg-white pr-3 pl-8 text-[13px] text-slate-800 focus:border-[#2684FF] focus:ring-2 focus:ring-[#2684FF]/20 focus:outline-none"
                  >
                    {TIMEZONE_OPTIONS.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="bio"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Bio / Working hours note
              </label>
              <textarea
                id="bio"
                rows={3}
                value={form.bio}
                onChange={(e) => updateField("bio", e.target.value)}
                placeholder="Share what you focus on, preferred communication channels, or working hours..."
                disabled={loading || saving}
                className="w-full rounded-[3px] border border-slate-300 bg-white p-2.5 text-[13px] text-slate-800 focus:border-[#2684FF] focus:ring-2 focus:ring-[#2684FF]/20 focus:outline-none"
              />
            </div>
          </section>

          {/* Profile Visibility (Jira-style Contact & Visibility) */}
          <section className="rounded-[6px] border border-slate-200 bg-white p-6 shadow-2xs">
            <div className="mb-1 flex items-center gap-2">
              <Eye className="h-4 w-4 text-[#0052CC]" />
              <h3 className="text-sm font-semibold text-slate-900">
                Profile visibility
              </h3>
            </div>
            <p className="mb-4 text-xs text-slate-500">
              Control who can view your extended profile details across your
              workspaces.
            </p>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {VISIBILITY_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = form.visibility === opt.value;

                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateField("visibility", opt.value)}
                    disabled={loading || saving}
                    className={cn(
                      "flex flex-col items-start rounded-[6px] border p-3.5 text-left transition-all",
                      active
                        ? "border-[#0052CC] bg-[#E9F2FF]/45 ring-1 ring-[#0052CC]"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70",
                    )}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className={cn(
                          "flex h-7 w-7 items-center justify-center rounded-[4px]",
                          active
                            ? "bg-[#0052CC] text-white"
                            : "bg-slate-100 text-slate-600",
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span
                        className={cn(
                          "h-3.5 w-3.5 rounded-full border",
                          active
                            ? "border-4 border-[#0052CC] bg-white"
                            : "border-slate-300 bg-white",
                        )}
                      />
                    </div>
                    <p className="mt-2.5 text-[13px] font-semibold text-slate-900">
                      {opt.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {opt.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Bottom Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-slate-200 bg-white px-5 py-3.5 shadow-2xs">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Globe className="h-3.5 w-3.5 text-slate-400" />
              <span>
                {isDirty
                  ? "You have unsaved changes."
                  : "All profile changes are saved."}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {isDirty ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={discardChanges}
                  disabled={saving}
                  className="h-8 gap-1.5 rounded-[3px] text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Discard</span>
                </Button>
              ) : null}

              <Button
                type="submit"
                size="sm"
                disabled={!isDirty || saving || loading}
                className="h-8 gap-1.5 rounded-[3px] bg-[#0052CC] px-4 text-xs font-semibold text-white hover:bg-[#0747A6] disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{saving ? "Saving..." : "Save changes"}</span>
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
