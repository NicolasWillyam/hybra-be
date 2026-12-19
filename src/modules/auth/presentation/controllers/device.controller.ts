import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ListDevicesUseCase } from '../../application/use-cases/list-devices.use-case';
import { GetDeviceUseCase } from '../../application/use-cases/get-device.use-case';
import { RevokeDeviceUseCase } from '../../application/use-cases/revoke-device.use-case';
import { type AuthenticatedUser } from '../../application/models/authenticated-user';
import { ListDevicesDto } from '../dto/device-list.dto';
import { DeviceResponseDto } from '../dto/device-response.dto';
import { DeviceListResponseDto } from '../dto/device-list-response.dto';
import { JwtAuthGuard } from '../http/guards/jwt-auth-guard';
import { CurrentUser } from '../http/decorators/current-user.decorator';

@Controller('devices')
@UseGuards(JwtAuthGuard)
@ApiTags('Devices')
@ApiBearerAuth()
export class DeviceController {
  constructor(
    private readonly listDevicesUseCase: ListDevicesUseCase,
    private readonly getDeviceUseCase: GetDeviceUseCase,
    private readonly revokeDeviceUseCase: RevokeDeviceUseCase,
  ) {}

  @Get()
  async findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ListDevicesDto,
  ): Promise<DeviceListResponseDto> {
    const result = await this.listDevicesUseCase.execute({
      currentUserId: user.userId,
      targetUserId: query.userId,
      page: query.page,
      limit: query.limit,
    });

    return DeviceListResponseDto.fromResult(
      result,
      query.page,
      query.limit,
      user.sessionId,
    );
  }

  @Get(':id')
  async findOne(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<DeviceResponseDto> {
    const device = await this.getDeviceUseCase.execute({
      currentUserId: user.userId,
      deviceId: id,
    });

    return DeviceResponseDto.fromDomain(
      device,
      await this.getCurrentDeviceId(user.sessionId),
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async revoke(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    await this.revokeDeviceUseCase.execute({
      currentUserId: user.userId,
      deviceId: id,
    });
  }

  private async getCurrentDeviceId(sessionId: string): Promise<string> {
    // Resolve current device through the session.
    return '';
  }
}
