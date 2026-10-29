import { Repository } from 'typeorm';

import { Device, DeviceStatus } from '../../../domain/entities/device.entity';
import { DeviceRepository } from '../../../domain/repositories/device.repository';

import { DeviceOrmEntity } from '../entities/device.orm-entity';
import { DeviceMapper } from '../mappers/device.mapper';
import { SessionStatus } from '../../../domain/enums/session-status.enum';
import { SessionOrmEntity } from '../entities/session.orm-entity';

export class DeviceRepositoryImpl implements DeviceRepository {
  constructor(private readonly repository: Repository<DeviceOrmEntity>) {}

  async findById(id: string): Promise<Device | null> {
    const entity = await this.repository.findOne({
      where: { id },
    });

    return entity ? DeviceMapper.toDomain(entity) : null;
  }

  async findByUserId(userId: string): Promise<Device[]> {
    const entities = await this.repository.find({
      where: { userId },
      order: {
        lastSeenAt: 'DESC',
      },
    });

    return entities.map(DeviceMapper.toDomain);
  }

  async findByUserAndFingerprint(
    userId: string,
    deviceFingerprint: string,
  ): Promise<Device | null> {
    const entity = await this.repository.findOne({
      where: {
        userId,
        deviceFingerprint,
      },
    });

    return entity ? DeviceMapper.toDomain(entity) : null;
  }

  async findManyByUserId(input: {
    userId: string;
    offset: number;
    limit: number;
  }): Promise<{
    items: Device[];
    total: number;
  }> {
    const [entities, total] = await this.repository.findAndCount({
      where: {
        userId: input.userId,
      },
      order: {
        lastSeenAt: 'DESC',
      },
      skip: input.offset,
      take: input.limit,
    });

    return {
      items: entities.map(DeviceMapper.toDomain),
      total,
    };
  }

  async revoke(id: string): Promise<void> {
    await this.repository.update(
      {
        id,
      },
      {
        status: DeviceStatus.REVOKED,
      },
    );
  }

  async revokeAllByUserId(
    userId: string,
    exceptDeviceId: string,
  ): Promise<number> {
    const result = await this.repository
      .createQueryBuilder()
      .update(DeviceOrmEntity)
      .set({
        status: DeviceStatus.REVOKED,
      })
      .where('user_id = :userId', { userId })
      .andWhere('id != :exceptDeviceId', {
        exceptDeviceId,
      })
      .andWhere('status = :status', {
        status: DeviceStatus.ACTIVE,
      })
      .execute();

    return result.affected ?? 0;
  }

  async save(device: Device): Promise<Device> {
    const entity = DeviceMapper.toOrm(device);

    try {
      const savedEntity = await this.repository.save(entity);

      return DeviceMapper.toDomain(savedEntity);
    } catch (error) {
      console.error('SAVE DEVICE ERROR:', error);

      if (error instanceof Error) {
        console.error('Message:', error.message);
        console.error('Stack:', error.stack);
      }

      throw error;
    }
  }

  async delete(id: string): Promise<void> {
    await this.repository.softDelete(id);
  }
}
