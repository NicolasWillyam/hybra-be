"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { CheckCircle2, KeyRound, RefreshCw, RotateCcw, Save, Shield } from "lucide-react";
import { useProfileSettings } from "@/presentation/hooks/useProfileSettings";
import { APP_ROUTES } from "@/shared/constants/routes";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function initials(name: string, email: string) {
  const words = (name.trim() || email.split("@")[0] || "U").split(/\s+/);
  return words.length > 1
    ? `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase()
    : words[0].slice(0, 2).toUpperCase();
}

export default function ProfileSettingsPage() {
  const {
    profile, form, loading, saving, isDirty, errorMessage, successMessage,
    updateField, discardChanges, saveProfile, reload,
  } = useProfileSettings();
  const previewName = form.displayName.trim() || [form.firstName, form.lastName].filter(Boolean).join(" ") || profile.email || "User";
  const avatarInitials = useMemo(() => initials(previewName, profile.email), [previewName, profile.email]);
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    void saveProfile();
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#FAFBFC]">
      <div className="mx-auto max-w-5xl px-6 py-6">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <p className="text-xs font-medium text-slate-500">Account Settings / Profile</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">Profile</h1>
            <p className="mt-1 text-[13px] text-slate-500">Manage the personal details used across HYBRA.</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href={APP_ROUTES.SETTINGS_SECURITY} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-8 gap-1.5 text-xs")}><KeyRound className="h-3.5 w-3.5" />Security</Link>
            <Link href={APP_ROUTES.SETTINGS_ACCESS_CONTROL} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-8 gap-1.5 text-xs")}><Shield className="h-3.5 w-3.5" />Access control</Link>
            <Button type="button" variant="ghost" size="sm" onClick={() => void reload()} disabled={loading || saving} aria-label="Reload profile"><RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} /></Button>
          </div>
        </header>

        {errorMessage && <div role="alert" className="mt-4 rounded border border-red-200 bg-red-50 px-4 py-2.5 text-[13px] text-red-700">{errorMessage}</div>}
        {successMessage && <div role="status" className="mt-4 flex items-center gap-2 rounded border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-[13px] text-emerald-800"><CheckCircle2 className="h-4 w-4" />{successMessage}</div>}

        <form onSubmit={submit} className="mt-6 space-y-6">
          <section className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center gap-4 border-b border-slate-100 pb-5">
              <Avatar className="h-16 w-16"><AvatarImage src={form.avatarUrl} alt={previewName} /><AvatarFallback>{avatarInitials}</AvatarFallback></Avatar>
              <div><h2 className="font-semibold text-slate-900">{previewName}</h2><p className="text-sm text-slate-500">{profile.email || "Account profile"}</p></div>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <Field label="First name" id="firstName"><Input id="firstName" value={form.firstName} onChange={(e) => updateField("firstName", e.target.value)} disabled={loading || saving} /></Field>
              <Field label="Last name" id="lastName"><Input id="lastName" value={form.lastName} onChange={(e) => updateField("lastName", e.target.value)} disabled={loading || saving} /></Field>
              <Field label="Display name" id="displayName"><Input id="displayName" value={form.displayName} onChange={(e) => updateField("displayName", e.target.value)} disabled={loading || saving} /></Field>
              <Field label="Avatar URL" id="avatarUrl"><Input id="avatarUrl" type="url" value={form.avatarUrl} onChange={(e) => updateField("avatarUrl", e.target.value)} disabled={loading || saving} /></Field>
              <Field label="Phone" id="phone"><Input id="phone" type="tel" value={form.phone} onChange={(e) => updateField("phone", e.target.value)} disabled={loading || saving} /></Field>
              <Field label="Time zone" id="timezone"><Input id="timezone" value={form.timezone} onChange={(e) => updateField("timezone", e.target.value)} placeholder="e.g. Asia/Bangkok" disabled={loading || saving} /></Field>
              <Field label="Locale" id="locale"><Input id="locale" value={form.locale} onChange={(e) => updateField("locale", e.target.value)} placeholder="e.g. en-US" disabled={loading || saving} /></Field>
              <Field label="Date of birth" id="dateOfBirth"><Input id="dateOfBirth" type="date" value={form.dateOfBirth} onChange={(e) => updateField("dateOfBirth", e.target.value)} disabled={loading || saving} /></Field>
              <Field label="Email address" id="email"><Input id="email" value={profile.email} disabled readOnly /></Field>
            </div>
            {!loading && !profile.id && <p className="mt-4 text-sm text-amber-700">Your account details are not available. Reload the page to try again.</p>}
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white px-5 py-3.5">
            <p className="text-xs text-slate-500">{isDirty ? "You have unsaved changes." : "All profile changes are saved."}</p>
            <div className="flex items-center gap-2">
              {isDirty && <Button type="button" variant="ghost" size="sm" onClick={discardChanges} disabled={saving}><RotateCcw className="mr-1.5 h-3.5 w-3.5" />Discard</Button>}
              <Button type="submit" size="sm" disabled={!isDirty || saving || loading || !profile.id}><Save className="mr-1.5 h-3.5 w-3.5" />{saving ? "Saving..." : "Save changes"}</Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return <div><label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</label>{children}</div>;
}
