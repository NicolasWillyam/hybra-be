import { BoardColumnUseCase } from './board-column.use-case';

describe('BoardColumnUseCase', () => {
  const repository = { statusBelongsToProject: jest.fn(), listColumns: jest.fn(), saveColumn: jest.fn(), reorderColumns: jest.fn(), findColumn: jest.fn() };
  const access = { assertBoardAdmin: jest.fn() };
  const ids = { generate: jest.fn(() => 'column-id') };
  let useCase: BoardColumnUseCase;
  beforeEach(() => {
    jest.clearAllMocks();
    access.assertBoardAdmin.mockResolvedValue({ getProjectId: () => 'project-id' });
    useCase = new BoardColumnUseCase(repository as never, access as never, ids);
  });
  it('rejects a status from another project', async () => {
    repository.statusBelongsToProject.mockResolvedValue(false);
    await expect(useCase.create({ boardId: 'board-id', userId: 'user-id', name: 'In progress', statusId: 'status-id' })).rejects.toThrow('Issue status must belong to the board project');
    expect(repository.saveColumn).not.toHaveBeenCalled();
  });
});
