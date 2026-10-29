import { Device } from '../../domain/entities/device.entity';
import { DeviceResponseDto } from './device-response.dto';

export class DeviceListResponseDto {
  items: DeviceResponseDto[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;

  static fromResult(
    result: {
      items: Device[];
      total: number;
    },
    page: number,
    limit: number,
    currentDeviceId: string,
  ): DeviceListResponseDto {
    const response = new DeviceListResponseDto();

    response.items = result.items.map((device) =>
      DeviceResponseDto.fromDomain(device, currentDeviceId),
    );

    response.page = page;
    response.limit = limit;
    response.total = result.total;
    response.totalPages = Math.ceil(result.total / limit);

    return response;
  }
}
