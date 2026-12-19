import { YourWorkOverview } from "@/domain/work/your-work";

export interface YourWorkRepository {
  getOverview(): Promise<YourWorkOverview>;
  toggleStar(id: string): Promise<void>;
}

export class GetYourWorkOverviewUseCase {
  constructor(private readonly repo: YourWorkRepository) {}

  execute(): Promise<YourWorkOverview> {
    return this.repo.getOverview();
  }
}

export class ToggleStarredItemUseCase {
  constructor(private readonly repo: YourWorkRepository) {}

  execute(id: string): Promise<void> {
    return this.repo.toggleStar(id);
  }
}
