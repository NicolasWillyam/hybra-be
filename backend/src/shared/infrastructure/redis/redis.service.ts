import { Injectable, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly client: Redis;

  constructor() {
    this.client = new Redis({
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT ?? 6379),
      password: process.env.REDIS_PASSWORD || undefined,
      db: Number(process.env.REDIS_DB ?? 0),
      maxRetriesPerRequest: 3,
    });
  }

  getClient(): Redis {
    return this.client;
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async set(
    key: string,
    value: string,
    ttlSeconds?: number,
    onlyIfNotExists = false,
  ): Promise<boolean> {
    let result: 'OK' | null;

    if (ttlSeconds && onlyIfNotExists) {
      result = await this.client.set(key, value, 'EX', ttlSeconds, 'NX');
    } else if (ttlSeconds) {
      result = await this.client.set(key, value, 'EX', ttlSeconds);
    } else if (onlyIfNotExists) {
      result = await this.client.set(key, value, 'NX');
    } else {
      result = await this.client.set(key, value);
    }

    return result === 'OK';
  }

  async increment(key: string, ttlSeconds: number): Promise<number> {
    const multi = this.client.multi();

    multi.incr(key);
    multi.expire(key, ttlSeconds);

    const result = await multi.exec();

    return Number(result?.[0]?.[1] ?? 0);
  }

  async delete(key: string): Promise<void> {
    await this.client.del(key);
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.quit();
  }
}
