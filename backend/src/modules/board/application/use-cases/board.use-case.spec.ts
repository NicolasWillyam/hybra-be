import { BoardUseCase } from './board.use-case';
import { BoardType } from '../../domain/enums/board-type.enum';

describe('BoardUseCase', () => {
  const repository = {
    saveBoard: jest.fn(),
    findBoard: jest.fn(),
    findBoardsByProject: jest.fn(),
    deleteBoard: jest.fn(),
  };
  const authorization = {
    assertAdmin: jest.fn(),
    assertMember: jest.fn(),
  };
  const ids = { generate: jest.fn(() => 'board-id') };
  let useCase: BoardUseCase;

  beforeEach(() => {
    jest.clearAllMocks();
    repository.saveBoard.mockImplementation(async (board) => board);
    useCase = new BoardUseCase(repository, authorization as never, ids);
  });

  it('creates a default board only after project admin authorization', async () => {
    const board = await useCase.create({ projectId: 'project-id', userId: 'user-id', name: ' Scrum ', type: BoardType.SCRUM, isDefault: true });
    expect(authorization.assertAdmin).toHaveBeenCalledWith('project-id', 'user-id');
    expect(board.getName()).toBe('Scrum');
    expect(board.getIsDefault()).toBe(true);
    expect(repository.saveBoard).toHaveBeenCalledTimes(1);
  });

  it('does not persist a board when the user lacks project permission', async () => {
    authorization.assertAdmin.mockRejectedValueOnce(new Error('forbidden'));
    await expect(useCase.create({ projectId: 'project-id', userId: 'user-id', name: 'Kanban', type: BoardType.KANBAN })).rejects.toThrow('forbidden');
    expect(repository.saveBoard).not.toHaveBeenCalled();
  });
});
