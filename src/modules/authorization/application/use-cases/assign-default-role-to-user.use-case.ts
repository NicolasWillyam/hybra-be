import {
  Inject,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';

import {
  ROLE_REPOSITORY,
  type RoleRepository,
} from '../../domain/repositories/role.repository';

import {
  USER_ROLE_REPOSITORY,
  type UserRoleRepository,
} from '../../domain/repositories/user-role.repository';

@Injectable()
export class AssignDefaultRoleToUserUseCase {
  private readonly DEFAULT_ROLE_CODE = 'user';

  constructor(
    @Inject(ROLE_REPOSITORY)
    private readonly roleRepository: RoleRepository,

    @Inject(USER_ROLE_REPOSITORY)
    private readonly userRoleRepository: UserRoleRepository,
  ) {}

  async execute(userId: string): Promise<void> {
    const role = await this.roleRepository.findByCode(this.DEFAULT_ROLE_CODE);

    if (!role) {
      throw new InternalServerErrorException(
        'Default user role has not been configured.',
      );
    }

    const roleId = role.getId();

    const alreadyAssigned = await this.userRoleRepository.exists(
      userId,
      roleId,
    );

    if (alreadyAssigned) {
      return;
    }

    await this.userRoleRepository.assign(userId, roleId);
  }
}
