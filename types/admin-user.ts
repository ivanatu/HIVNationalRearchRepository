import type {
  UserRole,
} from "@/models/User";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  active: boolean;
  authProviders?: string[];
  lastLoginAt?: string | null;
  passwordChangedAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PaginatedUsers = {
  data: AdminUser[];
  total: number;
  page: number;
  pageSize: number;
};

export type SingleUserResponse = {
  data: AdminUser;
  message?: string;
};