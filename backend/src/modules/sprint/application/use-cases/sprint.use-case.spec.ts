import { SprintUseCase } from './sprint.use-case';
import { Sprint } from '../../domain/entities/sprint.entity';
import { SprintState } from '../../domain/enums/sprint-state.enum';

describe('SprintUseCase', () => {
  const repository = { save: jest.fn(), find: jest.fn(), list: jest.fn(), listIssues: jest.fn(), moveIssue: jest.fn() };
  const boards = { findBoard: jest.fn() };
  const access = { assertAdmin: jest.fn(), assertMember: jest.fn() };
  const issues = { assertMember: jest.fn() };
  const ids = { generate: jest.fn(() => 'sprint-id') };
  let useCase: SprintUseCase;
  beforeEach(() => {
    jest.clearAllMocks();
    boards.findBoard.mockResolvedValue({ getProjectId: () => 'project-id' });
    repository.save.mockImplementation(async (sprint) => sprint);
    useCase = new SprintUseCase(repository as never, boards as never, access as never, issues as never, ids);
  });
  it('derives the project from the board instead of accepting a project id from the client', async () => {
    const sprint = await useCase.create({ boardId: 'board-id', userId: 'user-id', name: 'Sprint 1' });
    expect(sprint.getProjectId()).toBe('project-id');
    expect(access.assertAdmin).toHaveBeenCalledWith('project-id', 'user-id');
  });
  it('rejects invalid sprint dates', async () => {
    await expect(useCase.create({ boardId: 'board-id', userId: 'user-id', name: 'Sprint 1', startDate: '2026-10-12', endDate: '2026-10-10' })).rejects.toThrow('Sprint end date cannot be before start date');
    expect(repository.save).not.toHaveBeenCalled();
  });
  it('requires dates before starting and only closes active sprints', async () => {
    const sprint = Sprint.reconstitute({ id:'s1',projectId:'p1',boardId:'b1',name:'S1',state:SprintState.FUTURE,createdBy:'u1' });
    repository.find.mockResolvedValue(sprint);
    await expect(useCase.start('s1','u1')).rejects.toThrow('Sprint dates are required before starting');
    expect(repository.save).not.toHaveBeenCalled();
  });
  it('keeps sprint issue assignments intact when completing a sprint', async () => {
    const sprint = Sprint.reconstitute({ id:'s2',projectId:'p1',boardId:'b1',name:'S2',state:SprintState.ACTIVE,startDate:'2026-12-01',endDate:'2026-12-14',createdBy:'u1' });
    repository.find.mockResolvedValue(sprint);
    const result = await useCase.complete('s2','u1');
    expect(result.getState()).toBe(SprintState.CLOSED);
    expect(repository.listIssues).not.toHaveBeenCalled();
    expect(repository.save).toHaveBeenCalledWith(sprint);
  });
});
