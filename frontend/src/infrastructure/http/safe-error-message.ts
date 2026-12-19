import { ApiError } from "@/infrastructure/http/http-client";

/** Avoid rendering backend messages that may echo request data in auth flows. */
export function safeAuthErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof ApiError)) return fallback;
  switch (error.status) {
    case 400: return "Please check the information and try again.";
    case 401: return "Authentication failed. Check your details and try again.";
    case 403: return "This authentication action is not allowed.";
    case 404: return "The requested account or registration step was not found.";
    case 409: return "This account or registration step conflicts with an existing one.";
    case 429: return "Too many attempts. Please wait before trying again.";
    default: return error.status >= 500 ? "The service is temporarily unavailable. Please try again." : fallback;
  }
}
