import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ID_GENERATOR,
  type IdGenerator,
} from '../../../../shared/application/ports/id-generator.port';
import {
  BOARD_REPOSITORY,
  type BoardRepository,
} from '../../../board/domain/repositories/board.repository';
import { ProjectAuthorizationService } from '../../../project/application/services/project-authorization.service';
import { IssueUseCase } from '../../../issue/application/use-cases/issue.use-case';
import { Sprint } from '../../domain/entities/sprint.entity';
import { SprintState } from '../../domain/enums/sprint-state.enum';
import {
  SPRINT_REPOSITORY,
  type SprintRepository,
} from '../../domain/repositories/sprint.repository';

@Injectable()
export class SprintUseCase {
  constructor(
    @Inject(SPRINT_REPOSITORY) private readonly sprints: SprintRepository,
    @Inject(BOARD_REPOSITORY) private readonly boards: BoardRepository,
    private readonly access: ProjectAuthorizationService,
    private readonly issues: IssueUseCase,
    @Inject(ID_GENERATOR) private readonly ids: IdGenerator,
  ) {}
  async create(input: {
    boardId: string;
    userId: string;
    name: string;
    goal?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const board = await this.getBoard(input.boardId);
    await this.access.assertAdmin(board.getProjectId(), input.userId);
    this.validateDates(input.startDate, input.endDate);
    const sprint = Sprint.create({
      id: this.ids.generate(),
      boardId: input.boardId,
      projectId: board.getProjectId(),
      name: input.name.trim(),
      goal: input.goal,
      createdBy: input.userId,
      startDate: input.startDate,
      endDate: input.endDate,
    });
    return this.sprints.save(sprint);
  }
  async list(boardId: string, userId: string) {
    const board = await this.getBoard(boardId);
    await this.access.assertMember(board.getProjectId(), userId);
    return this.sprints.list(boardId);
  }
  async get(id: string, userId: string) {
    const sprint = await this.getSprint(id);
    await this.access.assertMember(sprint.getProjectId(), userId);
    return { sprint, issues: await this.sprints.listIssues(id) };
  }
  async update(input: {
    id: string;
    userId: string;
    name?: string;
    goal?: string | null;
    startDate?: string | null;
    endDate?: string | null;
  }) {
    const sprint = await this.getSprint(input.id);
    await this.access.assertAdmin(sprint.getProjectId(), input.userId);
    if (sprint.getState() !== SprintState.FUTURE)
      throw new ConflictException('Only future sprints can be updated');
    this.validateDates(
      input.startDate ?? sprint.getStartDate() ?? undefined,
      input.endDate ?? sprint.getEndDate() ?? undefined,
    );
    try {
      sprint.update(input);
    } catch (error) {
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Invalid sprint update',
      );
    }
    return this.sprints.save(sprint);
  }
  async delete(id: string, userId: string) {
    const sprint = await this.getSprint(id);
    await this.access.assertAdmin(sprint.getProjectId(), userId);
    if (sprint.getState() !== SprintState.FUTURE)
      throw new ConflictException('Only future sprints can be deleted');
    if ((await this.sprints.listIssues(id)).length)
      throw new ConflictException(
        'Remove sprint issues before deleting the sprint',
      );
    await this.sprints.delete(id);
  }
  async start(id: string, userId: string) {
    const sprint = await this.getSprint(id);
    await this.access.assertAdmin(sprint.getProjectId(), userId);
    try {
      sprint.start();
    } catch (error) {
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Invalid sprint state',
      );
    }
    return this.sprints.save(sprint);
  }
  async complete(id: string, userId: string) {
    const sprint = await this.getSprint(id);
    await this.access.assertAdmin(sprint.getProjectId(), userId);
    try {
      sprint.complete();
    } catch (error) {
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Invalid sprint state',
      );
    }
    return this.sprints.save(sprint);
  }
  async addIssue(input: { sprintId: string; issueId: string; userId: string }) {
    const sprint = await this.getSprint(input.sprintId);
    await this.access.assertAdmin(sprint.getProjectId(), input.userId);
    const issue = await this.issues.assertMember(input.issueId, input.userId);
    if (issue.getProjectId() !== sprint.getProjectId())
      throw new BadRequestException(
        'Issue and sprint must belong to the same project',
      );
    const current = await this.sprints.listIssues(sprint.getId());
    await this.sprints.moveIssue(
      sprint.getId(),
      sprint.getProjectId(),
      issue.getId(),
      current.length,
    );
    return this.sprints.listIssues(sprint.getId());
  }
  async removeIssue(input: {
    sprintId: string;
    issueId: string;
    userId: string;
  }) {
    const sprint = await this.getSprint(input.sprintId);
    await this.access.assertAdmin(sprint.getProjectId(), input.userId);
    await this.sprints.removeIssue(input.sprintId, input.issueId);
    return this.sprints.listIssues(sprint.getId());
  }
  async reorderIssues(input: {
    sprintId: string;
    userId: string;
    issueIds: string[];
  }) {
    const sprint = await this.getSprint(input.sprintId);
    await this.access.assertAdmin(sprint.getProjectId(), input.userId);
    await this.sprints.reorderIssues(sprint.getId(), input.issueIds);
    return this.sprints.listIssues(sprint.getId());
  }
  private async getSprint(id: string) {
    const sprint = await this.sprints.find(id);
    if (!sprint) throw new NotFoundException('Sprint not found');
    return sprint;
  }
  private async getBoard(id: string) {
    const board = await this.boards.findBoard(id);
    if (!board) throw new NotFoundException('Board not found');
    return board;
  }
  private validateDates(start?: string | null, end?: string | null) {
    if (start && end && end < start)
      throw new BadRequestException(
        'Sprint end date cannot be before start date',
      );
  }
}
