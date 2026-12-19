import { WorkspaceDetailView } from "@/presentation/components/workspace/WorkspaceDetailView";

export default async function WorkspaceOverviewPage({
  params,
}: {
  params: Promise<{ workspaceId: string }>;
}) {
  const { workspaceId } = await params;
  return <WorkspaceDetailView workspaceId={workspaceId} mode="overview" />;
}
