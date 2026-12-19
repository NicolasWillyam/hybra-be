import { ApiError } from "@/infrastructure/http/http-client";

export function safeApiErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 401: return "Your session has expired. Sign in again to continue.";
      case 403: return "You do not have permission to access this information.";
      case 404: return "The requested item is no longer available.";
      case 409: return "This change conflicts with the current server state.";
      case 429: return "Too many requests. Wait a moment and try again.";
      default: return error.status >= 500 ? "The service is temporarily unavailable. Please retry." : fallback;
    }
  }
  return error instanceof TypeError
    ? "Could not reach the service. Check your connection and retry."
    : fallback;
}
