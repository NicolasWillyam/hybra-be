export const RATE_LIMITER = Symbol('RATE_LIMITER');

export interface RateLimiter {
  increment(key: string, windowSeconds: number): Promise<number>;

  get(key: string): Promise<number>;

  reset(key: string): Promise<void>;
}
