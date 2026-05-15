import { User } from './user.model';
import { Priority } from './project.model';

export type TaskStatus =
  | 'backlog'
  | 'todo'
  | 'in_progress'
  | 'in_review'
  | 'done';

export type TaskType = 'feature' | 'bug' | 'improvement' | 'task';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  type: TaskType;
  estimatedHours?: number;
  loggedHours: number;
  dueDate?: string;
  position: number;
  project?: { id: string; name: string };
  assignee?: User;
  reporter?: User;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  projectId: string;
  status?: TaskStatus;
  priority?: Priority;
  type?: TaskType;
  estimatedHours?: number;
  dueDate?: string;
  assigneeId?: string;
}

export interface UpdateTaskPayload extends Partial<CreateTaskPayload> {
  loggedHours?: number;
  position?: number;
}
