import { User } from './user.model';
import { Task } from './task.model';

export type ProjectStatus =
  | 'planning'
  | 'in_progress'
  | 'on_hold'
  | 'completed'
  | 'cancelled';

export type Priority = 'low' | 'medium' | 'high' | 'critical';

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  priority: Priority;
  startDate?: string;
  endDate?: string;
  budget?: number;
  progress: number;
  colorTag?: string;
  manager: User;
  members: User[];
  tasks?: Task[];
  taskCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectPayload {
  name: string;
  description?: string;
  status?: ProjectStatus;
  priority?: Priority;
  startDate?: string;
  endDate?: string;
  budget?: number;
  progress?: number;
  managerId?: string;
  memberIds?: string[];
  colorTag?: string;
}

export interface UpdateProjectPayload extends Partial<CreateProjectPayload> {}
