export interface RecentProjectCard {
  id: string;
  name: string;
  type: string;
  accentColor: string;
  iconBg: string;
  iconEmoji: string;
  openIssuesCount: number;
  boardsCount: number;
}

export interface ActivityWorkItem {
  id: string;
  title: string;
  subtitle: string;
  group: "TODAY" | "Yesterday";
  kind: "issue" | "project";
  projectId: string;
  actionLabel?: string;
  actorInitials?: string;
}

export interface StarredItem {
  id: string;
  title: string;
  category: "Filter" | "Team-managed business" | "Dashboard";
  href: string;
  starred: boolean;
  iconBg: string;
}

export interface YourWorkOverview {
  recentProjects: RecentProjectCard[];
  workedOn: ActivityWorkItem[];
  viewed: ActivityWorkItem[];
  assignedToMe: ActivityWorkItem[];
  starred: StarredItem[];
}
