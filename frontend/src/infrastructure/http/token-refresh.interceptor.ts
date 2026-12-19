import type { HttpClient } from "./http-client";

export function attachTokenRefreshInterceptor(
  client: HttpClient,
  refreshFn: () => Promise<string | null>,
): void {
  client.setRefreshHandler(refreshFn);
}
