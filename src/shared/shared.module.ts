import { Global, Module } from '@nestjs/common';

import { UNIT_OF_WORK } from './application/transaction/unit-of-work';
import { TypeOrmUnitOfWork } from './infrastructure/database/typeorm-unit-of-work.service';
import { UuidIdGeneratorService } from './infrastructure/id/uuid-id-generator.service';
import { ID_GENERATOR } from './application/ports/id-generator.port';
import { RedisModule } from './infrastructure/redis/redis.module';

@Global()
@Module({
  imports: [RedisModule],

  providers: [
    {
      provide: UNIT_OF_WORK,
      useClass: TypeOrmUnitOfWork,
    },
    {
      provide: ID_GENERATOR,
      useClass: UuidIdGeneratorService,
    },
  ],
  exports: [UNIT_OF_WORK, ID_GENERATOR, RedisModule],
})
export class SharedModule {}
