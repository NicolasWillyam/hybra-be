import { Device } from '../entities/device.entity';

export const DEVICE_REPOSITORY = Symbol('DEVICE_REPOSITORY');

export interface DeviceRepository {
  findById(id: string): Promise<Device | null>;

  findByUserId(userId: string): Promise<Device[]>;

  findByUserAndFingerprint(
    userId: string,
    deviceFingerprint: string,
  ): Promise<Device | null>;

  findManyByUserId(input: {
    userId: string;
    offset: number;
    limit: number;
  }): Promise<{
    items: Device[];
    total: number;
  }>;

  revoke(id: string): Promise<void>;

  revokeAllByUserId(userId: string, exceptDeviceId: string): Promise<number>;

  save(device: Device): Promise<Device>;

  delete(id: string): Promise<void>;
}
