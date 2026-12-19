import { ApiKey } from '../../domain/entities/api-key.entity';

export const API_KEY_REPOSITORY = Symbol('API_KEY_REPOSITORY');

export interface ApiKeyRepository {
  findById(id: string): Promise<ApiKey | null>;

  findByKeyHash(keyHash: string): Promise<ApiKey | null>;

  findManyByUserId(input: {
    userId: string;
    offset: number;
    limit: number;
  }): Promise<{
    items: ApiKey[];
    total: number;
  }>;

  save(apiKey: ApiKey): Promise<ApiKey>;

  revoke(id: string): Promise<void>;

  updateLastUsedAt(id: string, at: Date): Promise<void>;
}
