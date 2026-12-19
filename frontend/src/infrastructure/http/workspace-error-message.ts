import { ApiError } from "@/infrastructure/http/http-client";

export function workspaceErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 401:
        return "Your session has expired. Sign in again to continue.";
      case 403:
        return "You do not have permission to perform this workspace action.";
      case 404:
        return "This workspace is no longer available to your account.";
      case 409:
        return "A Personal Workspace already exists for your account.";
      case 429:
        return "Too many requests. Wait a moment and try again.";
      default:
        return error.status >= 500
          ? "The workspace service is temporarily unavailable. Try again."
          : fallback;
    }
  }

  return error instanceof TypeError
    ? "Could not reach the workspace service. Check your connection and retry."
    : fallback;
}
