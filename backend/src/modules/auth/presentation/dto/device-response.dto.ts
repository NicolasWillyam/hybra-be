import {
  Device,
  DeviceStatus,
  DeviceType,
} from '../../domain/entities/device.entity';

export class DeviceResponseDto {
  id: string;
  userId: string;
  fingerprint: string | null;
  deviceType: DeviceType;
  platform: string | null;
  version: string | null;
  appVersion: string | null;
  deviceName: string | null;
  model: string | null;
  manufacturer: string | null;
  browser: string | null;
  ipAddress: string | null;
  country: string | null;
  timezone: string | null;
  trusted: boolean;
  status: DeviceStatus;
  lastSeenAt: Date | null;
  createdAt: Date;
  isCurrent: boolean;

  static fromDomain(
    device: Device,
    currentDeviceId: string,
  ): DeviceResponseDto {
    const response = new DeviceResponseDto();

    response.id = device.getId();
    response.userId = device.getUserId();
    response.fingerprint = device.getDeviceFingerprint();
    response.deviceType = device.getDeviceType();
    response.platform = device.getPlatform();
    response.version = device.getPlatformVersion();
    response.appVersion = device.getAppVersion();
    response.deviceName = device.getDeviceName();
    response.model = device.getModel();
    response.manufacturer = device.getManufacturer();
    response.browser = device.getBrowser();
    response.ipAddress = device.getIpAddress();
    response.country = device.getCountry();
    response.timezone = device.getTimezone();
    response.trusted = device.isTrusted();
    response.status = device.getStatus();
    response.lastSeenAt = device.getLastSeenAt();
    response.createdAt = device.getCreatedAt();

    response.isCurrent = device.getId() === currentDeviceId;

    return response;
  }
}
