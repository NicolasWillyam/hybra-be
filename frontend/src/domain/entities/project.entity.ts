export interface Project {
  id: string;
  workspaceId?: string;
  key: string;
  name: string;
  description?: string;
  projectTypeKey?: string;
  style?: string;
  templateKey?: string;
  accessLevel?: string;
  defaultAssignee?: string;
  ownerId?: string;
  memberIds?: string[];
  leadId?: string;
  url?: string;
  avatarUrl?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
}
