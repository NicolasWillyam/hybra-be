import { Injectable } from '@nestjs/common';
import { createHash, randomBytes } from 'crypto';

import { SecureTokenGenerator } from '../../application/ports/secure-token-generator.port';

@Injectable()
export class SecureTokenGeneratorService implements SecureTokenGenerator {
  generate(): string {
    return randomBytes(32).toString('hex');
  }

  hash(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
