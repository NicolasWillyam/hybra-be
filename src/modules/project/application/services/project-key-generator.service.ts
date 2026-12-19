import { Inject, Injectable } from '@nestjs/common';

import {
  PROJECT_REPOSITORY,
  type ProjectRepository,
} from '../../domain/repositories/project.repository';

@Injectable()
export class ProjectKeyGeneratorService {
  constructor(
    @Inject(PROJECT_REPOSITORY)
    private readonly projectRepository: ProjectRepository,
  ) {}

  async generate(projectName: string, workspaceId: string): Promise<string> {
    const baseKey = this.toBaseKey(projectName);

    let suffix = 0;

    while (true) {
      const suffixText = suffix === 0 ? '' : String(suffix);
      const key = `${baseKey.slice(0, 20 - suffixText.length)}${suffixText}`;

      if (!(await this.projectRepository.existsByWorkspaceAndKey(workspaceId, key))) {
        return key;
      }

      suffix++;
    }
  }

  private toBaseKey(name: string): string {
    const words = name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    let key = words
      .map((word) => word[0])
      .join('')
      .toUpperCase();

    if (!key || !/^[A-Z]/.test(key)) {
      key = `P${key}`;
    }

    return key.slice(0, 16);
  }
}
