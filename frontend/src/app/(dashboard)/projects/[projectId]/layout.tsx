import { ProjectWorkspaceBlocked } from "@/presentation/components/projects/ProjectWorkspaceBlocked";

export default function ProjectWorkspaceGateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  void children;
  return <ProjectWorkspaceBlocked />;
}
