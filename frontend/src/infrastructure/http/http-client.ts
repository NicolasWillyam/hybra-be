// src/infrastructure/http/http-client.ts
import { tokenStorage } from "@/infrastructure/auth/token-storage";

export type RefreshTokenHandler = () => Promise<string | null>;
export type UnauthorizedHandler = () => void;

export interface ApiRequestInit extends RequestInit {
  skipAuthRefresh?: boolean;
  params?: Record<string, string | number | boolean | undefined>;
}

export interface ApiErrorBody {
  statusCode?: number;
  code?: string;
  message?: string;
  timestamp?: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface AuthTokenResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}

export class HttpClient {
  private readonly baseUrl: string;
  private isRefreshing = false;
  private refreshSubscribers: Array<(newToken: string | null) => void> = [];
  private refreshHandler: RefreshTokenHandler | null = null;
  private unauthorizedHandler: UnauthorizedHandler | null = null;

  constructor(baseUrl?: string) {
    this.baseUrl =
      baseUrl ??
      process.env.NEXT_PUBLIC_API_BASE_URL ??
      process.env.NEXT_PUBLIC_API_URL ??
      "http://localhost:3001/api/v1";
  }

  public setRefreshHandler(handler: RefreshTokenHandler) {
    this.refreshHandler = handler;
  }

  public setUnauthorizedHandler(handler: UnauthorizedHandler) {
    this.unauthorizedHandler = handler;
  }

  private subscribeTokenRefresh(cb: (token: string | null) => void) {
    this.refreshSubscribers.push(cb);
  }

  private notifySubscribers(token: string | null) {
    this.refreshSubscribers.forEach((cb) => cb(token));
    this.refreshSubscribers = [];
  }

  private async defaultRefresh(): Promise<string | null> {
    const refreshToken = tokenStorage.getRefreshToken();
    if (!refreshToken) return null;

    const res = await fetch(`${this.baseUrl}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (!res.ok) return null;

    const data = (await res.json()) as AuthTokenResponse;
    if (!data.accessToken || !data.refreshToken) return null;

    tokenStorage.save(data);
    return data.accessToken;
  }

  public forceLogout() {
    tokenStorage.clear();
    this.unauthorizedHandler?.();
  }

  public async request<T>(
    path: string,
    init: ApiRequestInit = {},
    isRetry = false,
  ): Promise<T> {
    const accessToken = tokenStorage.getAccessToken();
    const headers = new Headers(init.headers);
    const { params, skipAuthRefresh, ...requestInit } = init;
    const url = new URL(
      `${this.baseUrl}${path}`,
      typeof window === "undefined" ? "http://localhost" : window.location.origin,
    );
    for (const [key, value] of Object.entries(params ?? {})) {
      if (value !== undefined) url.searchParams.set(key, String(value));
    }

    if (!headers.has("Content-Type") && !(init.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
    }

    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }

    const response = await fetch(url, {
      ...requestInit,
      headers,
    });

    if (
      response.status === 401 &&
      !isRetry &&
      !skipAuthRefresh &&
      !path.includes("/auth/refresh")
    ) {
      if (this.isRefreshing) {
        return new Promise<T>((resolve, reject) => {
          this.subscribeTokenRefresh(async (newToken) => {
            if (!newToken) {
              reject(new Error("Session expired"));
              return;
            }
            try {
              resolve(await this.request<T>(path, { ...requestInit, params }, true));
            } catch (err) {
              reject(err);
            }
          });
        });
      }

      this.isRefreshing = true;
      try {
        const newToken = this.refreshHandler
          ? await this.refreshHandler()
          : await this.defaultRefresh();

        this.notifySubscribers(newToken);

        if (!newToken) {
          this.forceLogout();
          throw new Error("Refresh token expired");
        }

        return this.request<T>(path, { ...requestInit, params }, true);
      } catch (error) {
        this.notifySubscribers(null);
        this.forceLogout();
        throw error;
      } finally {
        this.isRefreshing = false;
      }
    }

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      let errorBody: ApiErrorBody | null = null;
      try {
        errorBody = errorText ? (JSON.parse(errorText) as ApiErrorBody) : null;
      } catch {
        errorBody = null;
      }
      throw new ApiError(
        errorBody?.message ?? `Request failed (${response.status})`,
        response.status,
        errorBody?.code,
      );
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  get<T>(path: string, init?: ApiRequestInit) {
    return this.request<T>(path, { ...init, method: "GET" });
  }

  post<T>(path: string, body?: unknown, init?: ApiRequestInit) {
    return this.request<T>(path, {
      ...init,
      method: "POST",
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  patch<T>(path: string, body?: unknown, init?: ApiRequestInit) {
    return this.request<T>(path, {
      ...init,
      method: "PATCH",
      body: JSON.stringify(body),
    });
  }

  put<T>(path: string, body?: unknown, init?: ApiRequestInit) {
    return this.request<T>(path, {
      ...init,
      method: "PUT",
      body: JSON.stringify(body),
    });
  }

  delete<T>(path: string, init?: ApiRequestInit) {
    return this.request<T>(path, { ...init, method: "DELETE" });
  }
}

export const httpClient = new HttpClient();
