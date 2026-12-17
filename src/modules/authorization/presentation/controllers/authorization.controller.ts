import { Controller } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('authorizations')
@ApiTags('Authorization')
@ApiBearerAuth()
export class AuthorizationController {
  constructor() {}
}
