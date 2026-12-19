export interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  isActive: boolean;
  isEmailVerified: boolean;
  roles: string[];
  permissions: string[];
}

export interface AssigneeSummary {
  id: string;
  fullName: string;
  email: string;
  avatarUrl?: string;
}
