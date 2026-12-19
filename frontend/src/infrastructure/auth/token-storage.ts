export interface LoginTokenResponse {
  accessToken?: string;
  refreshToken?: string;
  tokenType?: string;
  expiresIn?: number;
  data?: LoginTokenResponse;
}

export interface DecodedJwtPayload {
  sub?: string;
  sid?: string;
  iat?: number;
  exp?: number;
  [key: string]: unknown;
}

const ACCESS_TOKEN_KEY = "hpro_access_token";
const REFRESH_TOKEN_KEY = "hpro_refresh_token";
const EXPIRES_AT_KEY = "hpro_expires_at";

export function decodeJwtPayload(
  token?: string | null,
): DecodedJwtPayload | null {
  // Bảo vệ tuyệt đối: không bao giờ gọi .split trên undefined/null/non-string
  if (typeof token !== "string" || token.trim().length === 0) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length < 2 || !parts[1]) {
    return null;
  }

  try {
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "=",
    );

    const jsonStr =
      typeof window === "undefined"
        ? Buffer.from(padded, "base64").toString("utf8")
        : decodeURIComponent(
            atob(padded)
              .split("")
              .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
              .join(""),
          );

    return JSON.parse(jsonStr) as DecodedJwtPayload;
  } catch {
    return null;
  }
}

export function extractAuthTokens(raw: unknown): {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
} {
  const obj =
    raw &&
    typeof raw === "object" &&
    "data" in raw &&
    (raw as LoginTokenResponse).data
      ? ((raw as LoginTokenResponse).data as LoginTokenResponse)
      : ((raw ?? {}) as LoginTokenResponse);

  const accessToken =
    typeof obj.accessToken === "string" ? obj.accessToken.trim() : "";

  if (!accessToken) {
    throw new Error("Phản hồi đăng nhập không chứa accessToken hợp lệ");
  }

  return {
    accessToken,
    refreshToken:
      typeof obj.refreshToken === "string" ? obj.refreshToken : undefined,
    expiresIn: typeof obj.expiresIn === "number" ? obj.expiresIn : undefined,
  };
}

export const tokenStorage = {
  save(rawOrTokens: unknown): DecodedJwtPayload | null {
    const { accessToken, refreshToken, expiresIn } =
      extractAuthTokens(rawOrTokens);
    const payload = decodeJwtPayload(accessToken);

    const expiresAtMs =
      typeof payload?.exp === "number"
        ? payload.exp * 1000
        : typeof expiresIn === "number"
          ? Date.now() + expiresIn * 1000
          : Date.now() + 900 * 1000;

    if (typeof window !== "undefined") {
      window.localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
      if (refreshToken) {
        window.localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
      }
      window.localStorage.setItem(EXPIRES_AT_KEY, String(expiresAtMs));
    }

    return payload;
  },

  getAccessToken(): string | null {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(ACCESS_TOKEN_KEY);
  },

  getRefreshToken(): string | null {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(REFRESH_TOKEN_KEY);
  },

  isAccessTokenExpired(bufferSeconds = 15): boolean {
    const token = this.getAccessToken();
    if (!token) return true;

    if (typeof window !== "undefined") {
      const expiresAtRaw = window.localStorage.getItem(EXPIRES_AT_KEY);
      if (expiresAtRaw) {
        const expiresAt = Number(expiresAtRaw);
        if (!Number.isNaN(expiresAt)) {
          return Date.now() >= expiresAt - bufferSeconds * 1000;
        }
      }
    }

    const payload = decodeJwtPayload(token);
    if (typeof payload?.exp === "number") {
      return Date.now() >= payload.exp * 1000 - bufferSeconds * 1000;
    }

    return false;
  },

  get(): {
    accessToken: string | null;
    refreshToken: string | null;
    expiresAt: number | null;
  } | null {
    if (typeof window === "undefined") return null;
    const accessToken = window.localStorage.getItem(ACCESS_TOKEN_KEY);
    if (!accessToken) return null;

    const refreshToken = window.localStorage.getItem(REFRESH_TOKEN_KEY);
    const expiresAtRaw = window.localStorage.getItem(EXPIRES_AT_KEY);
    const expiresAt =
      expiresAtRaw && !Number.isNaN(Number(expiresAtRaw))
        ? Number(expiresAtRaw)
        : null;

    return { accessToken, refreshToken, expiresAt };
  },

  set(rawOrTokens: unknown): DecodedJwtPayload | null {
    return this.save(rawOrTokens);
  },

  clear(): void {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    window.localStorage.removeItem(EXPIRES_AT_KEY);
  },
};
