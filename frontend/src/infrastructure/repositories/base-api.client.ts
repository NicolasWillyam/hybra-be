// src/infrastructure/repositories/base-api.client.ts
import { httpClient } from "@/infrastructure/http/http-client";

export abstract class BaseApiRepository {
  protected readonly http = httpClient;

  protected get<T>(url: string) {
    return this.http.get<T>(url);
  }

  protected post<T>(url: string, payload?: unknown) {
    return this.http.post<T>(url, payload);
  }

  protected patch<T>(url: string, payload?: unknown) {
    return this.http.patch<T>(url, payload);
  }

  protected put<T>(url: string, payload?: unknown) {
    return this.http.put<T>(url, payload);
  }

  protected delete<T>(url: string) {
    return this.http.delete<T>(url);
  }
}
