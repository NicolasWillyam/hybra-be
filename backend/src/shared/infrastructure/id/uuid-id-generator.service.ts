import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { IdGenerator } from '../../application/ports/id-generator.port';

@Injectable()
export class UuidIdGeneratorService implements IdGenerator {
  generate(): string {
    return randomUUID();
  }
}
