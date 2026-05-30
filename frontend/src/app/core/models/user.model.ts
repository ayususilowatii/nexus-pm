export type Role = 'admin' | 'manager' | 'developer';
export type ContractType = 'organic' | 'contract';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  contractType?: ContractType;
  department?: string;
  phone?: string;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  fullName?: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  role?: Role;
  department?: string;
}
