import { BoardFilterUseCase } from './board-filter.use-case';

describe('BoardFilterUseCase', () => {
  const repository = { saveFilter: jest.fn() };
  const access = { assertBoardAdmin: jest.fn() };
  const ids = { generate: jest.fn(() => 'filter-id') };
  let useCase: BoardFilterUseCase;

  beforeEach(() => {
    jest.clearAllMocks();
    repository.saveFilter.mockImplementation(async (filter) => filter);
    useCase = new BoardFilterUseCase(repository as never, access as never, ids);
  });

  it('stores only a supported structured filter', async () => {
    const result = await useCase.create({ boardId: 'board-id', userId: 'user-id', name: 'Open issues', query: { match: 'ALL', conditions: [{ field: 'statusId', operator: 'EQ', value: 'status-id' }] } });
    expect(result.getQuery().conditions).toHaveLength(1);
    expect(repository.saveFilter).toHaveBeenCalledTimes(1);
  });

  it('rejects unsupported fields instead of treating filter input as SQL', async () => {
    await expect(useCase.create({ boardId: 'board-id', userId: 'user-id', name: 'Unsafe', query: { match: 'ALL', conditions: [{ field: 'statusId OR 1=1', operator: 'EQ', value: 'x' }] } as never })).rejects.toThrow('Unsupported board filter field or operator');
    expect(repository.saveFilter).not.toHaveBeenCalled();
  });
});
