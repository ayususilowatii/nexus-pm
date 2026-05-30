import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';

export type NotificationType = 'info' | 'success' | 'warning' | 'alert';

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column()
  userId: string;

  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  body: string | null;

  @Column({ default: false })
  isRead: boolean;

  @Column({ type: 'varchar', length: 500, nullable: true })
  link: string | null;

  @Column({ default: 'info' })
  type: NotificationType;

  @Column({ default: 'pi pi-bell' })
  icon: string;

  @CreateDateColumn()
  createdAt: Date;
}
