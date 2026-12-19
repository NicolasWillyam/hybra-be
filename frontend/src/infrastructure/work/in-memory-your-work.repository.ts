import { YourWorkRepository } from "@/application/work/your-work.use-cases";
import { YourWorkOverview } from "@/domain/work/your-work";

export class InMemoryYourWorkRepository implements YourWorkRepository {
  private data: YourWorkOverview = {
    recentProjects: [
      {
        id: "landing-page",
        name: "Landing page",
        type: "Team-managed business",
        accentColor: "bg-[#EAE6FF]",
        iconBg: "bg-[#6554C0] text-white",
        iconEmoji: "👾",
        openIssuesCount: 0,
        boardsCount: 1,
      },
      {
        id: "market-sample",
        name: "Market sample",
        type: "Team-managed business",
        accentColor: "bg-[#FFF0B3]",
        iconBg: "bg-[#FFAB00] text-white",
        iconEmoji: "🌭",
        openIssuesCount: 2,
        boardsCount: 1,
      },
      {
        id: "new-landing-page",
        name: "New Landing page",
        type: "Team-managed business",
        accentColor: "bg-[#EAE6FF]",
        iconBg: "bg-[#253858] text-white",
        iconEmoji: "🚀",
        openIssuesCount: 6,
        boardsCount: 1,
      },
    ],
    workedOn: [
      {
        id: "w1",
        title: "Create one-pager",
        subtitle: "GTMS1-20 · Market sample",
        group: "TODAY",
        kind: "issue",
        projectId: "market-sample",
        actionLabel: "Created",
        actorInitials: "SL",
      },
      {
        id: "w2",
        title: "Create FAQs",
        subtitle: "GTMS1-22 · Market sample",
        group: "TODAY",
        kind: "issue",
        projectId: "market-sample",
        actionLabel: "Created",
        actorInitials: "SL",
      },
      {
        id: "w3",
        title: "Create slide deck",
        subtitle: "GTMS1-21 · Market sample",
        group: "TODAY",
        kind: "issue",
        projectId: "market-sample",
        actionLabel: "Created",
        actorInitials: "SL",
      },
      {
        id: "w4",
        title: "Request illustration",
        subtitle: "GTMS1-18 · Market sample",
        group: "TODAY",
        kind: "issue",
        projectId: "market-sample",
        actionLabel: "Created",
        actorInitials: "SL",
      },
      {
        id: "w5",
        title: "Draft blog content",
        subtitle: "GTMS1-19 · Market sample",
        group: "TODAY",
        kind: "issue",
        projectId: "market-sample",
        actionLabel: "Created",
        actorInitials: "SL",
      },
    ],
    viewed: [
      {
        id: "v1",
        title: "Assets",
        subtitle: "Team-managed business",
        group: "TODAY",
        kind: "project",
        projectId: "assets",
      },
      {
        id: "v2",
        title: "Market sample",
        subtitle: "Team-managed business",
        group: "TODAY",
        kind: "project",
        projectId: "market-sample",
      },
      {
        id: "v3",
        title: "UI design",
        subtitle: "LP-5 · New Landing page",
        group: "TODAY",
        kind: "issue",
        projectId: "new-landing-page",
      },
      {
        id: "v4",
        title: "Competitor analysis",
        subtitle: "LP-3 · New Landing page",
        group: "Yesterday",
        kind: "issue",
        projectId: "new-landing-page",
      },
      {
        id: "v5",
        title: "Creating wireframe",
        subtitle: "LP-1 · New Landing page",
        group: "Yesterday",
        kind: "issue",
        projectId: "new-landing-page",
      },
    ],
    assignedToMe: [],
    starred: [
      {
        id: "s1",
        title: "Need to be done ASAP",
        category: "Filter",
        href: "/projects/landing-page/list",
        starred: true,
        iconBg: "bg-slate-100 text-slate-600",
      },
      {
        id: "s2",
        title: "Assets (AS)",
        category: "Team-managed business",
        href: "/projects/assets/board",
        starred: true,
        iconBg: "bg-indigo-100 text-indigo-600",
      },
      {
        id: "s3",
        title: "New Landing page(LP)",
        category: "Team-managed business",
        href: "/projects/new-landing-page/board",
        starred: true,
        iconBg: "bg-slate-800 text-white",
      },
      {
        id: "s4",
        title: "Asset Storage",
        category: "Dashboard",
        href: "/projects/landing-page/board",
        starred: true,
        iconBg: "bg-slate-100 text-slate-600",
      },
    ],
  };

  async getOverview(): Promise<YourWorkOverview> {
    return structuredClone(this.data);
  }

  async toggleStar(id: string): Promise<void> {
    this.data = {
      ...this.data,
      starred: this.data.starred.map((item) =>
        item.id === id ? { ...item, starred: !item.starred } : item,
      ),
    };
  }
}
