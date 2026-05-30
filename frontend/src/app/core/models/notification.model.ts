export type NotificationType = 'info' | 'success' | 'warning' | 'alert';

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string | null;
  isRead: boolean;
  link: string | null;
  type: NotificationType;
  icon: string;
  createdAt: string;
}
