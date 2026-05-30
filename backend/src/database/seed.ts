import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/entities/user.entity';
import { Project } from '../projects/entities/project.entity';
import { Task, TaskType } from '../tasks/entities/task.entity';
import { Notification } from '../notifications/entities/notification.entity';
import { Role } from '../common/enums/role.enum';
import { ProjectStatus } from '../common/enums/project-status.enum';
import { TaskStatus } from '../common/enums/task-status.enum';
import { Priority } from '../common/enums/priority.enum';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const ds = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USER ?? 'nexuspm_user',
  password: process.env.DB_PASS ?? 'nexuspm_pass',
  database: process.env.DB_NAME ?? 'nexuspm',
  entities: [User, Project, Task, Notification],
  synchronize: true,
});

async function hash(plain: string) {
  return bcrypt.hash(plain, 12);
}

async function seed() {
  await ds.initialize();
  console.log('Connected. Seeding…');

  const userRepo   = ds.getRepository(User);
  const projectRepo = ds.getRepository(Project);
  const taskRepo   = ds.getRepository(Task);
  const notifRepo  = ds.getRepository(Notification);

  // Clear existing data in dependency order
  await ds.query('TRUNCATE TABLE notifications, tasks, project_members, projects, users RESTART IDENTITY CASCADE');

  // --- Users ---
  const pw = await hash('password123');

  const admin = userRepo.create({
    email: 'admin@nexuspm.io',
    firstName: 'Alex',
    lastName: 'Morgan',
    password: pw,
    role: Role.ADMIN,
    department: 'Engineering',
    phone: '+1 555-0101',
  });

  const mgr1 = userRepo.create({
    email: 'sarah@nexuspm.io',
    firstName: 'Sarah',
    lastName: 'Chen',
    password: pw,
    role: Role.MANAGER,
    department: 'Product',
    phone: '+1 555-0102',
  });

  const mgr2 = userRepo.create({
    email: 'james@nexuspm.io',
    firstName: 'James',
    lastName: 'Rivera',
    password: pw,
    role: Role.MANAGER,
    department: 'Engineering',
    phone: '+1 555-0103',
  });

  const dev1 = userRepo.create({
    email: 'priya@nexuspm.io',
    firstName: 'Priya',
    lastName: 'Patel',
    password: pw,
    role: Role.DEVELOPER,
    department: 'Engineering',
    phone: '+1 555-0104',
  });

  const dev2 = userRepo.create({
    email: 'luca@nexuspm.io',
    firstName: 'Luca',
    lastName: 'Rossi',
    password: pw,
    role: Role.DEVELOPER,
    department: 'Engineering',
    phone: '+1 555-0105',
  });

  const dev3 = userRepo.create({
    email: 'nina@nexuspm.io',
    firstName: 'Nina',
    lastName: 'Kowalski',
    password: pw,
    role: Role.DEVELOPER,
    department: 'Design',
    phone: '+1 555-0106',
  });

  const dev4 = userRepo.create({
    email: 'omar@nexuspm.io',
    firstName: 'Omar',
    lastName: 'Hassan',
    password: pw,
    role: Role.DEVELOPER,
    department: 'Engineering',
    phone: '+1 555-0107',
  });

  const users = await userRepo.save([admin, mgr1, mgr2, dev1, dev2, dev3, dev4]);
  console.log(`  ✓ ${users.length} users`);

  // --- Projects ---
  const p1 = projectRepo.create({
    name: 'Platform Migration Q3',
    description: 'Migrate the legacy monolith to a microservices architecture on AWS EKS.',
    status: ProjectStatus.IN_PROGRESS,
    priority: Priority.HIGH,
    startDate: new Date('2026-04-01'),
    endDate: new Date('2026-09-30'),
    budget: 180000,
    progress: 42,
    colorTag: '#3b82f6',
    manager: mgr2,
    members: [mgr2, dev1, dev2, dev4],
  });

  const p2 = projectRepo.create({
    name: 'Design System v2',
    description: 'Rebuild the component library with Figma tokens and Storybook integration.',
    status: ProjectStatus.IN_PROGRESS,
    priority: Priority.MEDIUM,
    startDate: new Date('2026-03-15'),
    endDate: new Date('2026-07-31'),
    budget: 60000,
    progress: 68,
    colorTag: '#8b5cf6',
    manager: mgr1,
    members: [mgr1, dev3, dev1],
  });

  const p3 = projectRepo.create({
    name: 'Customer Portal Relaunch',
    description: 'New self-service portal replacing the legacy CRM-facing UI.',
    status: ProjectStatus.PLANNING,
    priority: Priority.HIGH,
    startDate: new Date('2026-06-01'),
    endDate: new Date('2026-12-15'),
    budget: 95000,
    progress: 8,
    colorTag: '#10b981',
    manager: mgr1,
    members: [mgr1, dev2, dev3, dev4],
  });

  const p4 = projectRepo.create({
    name: 'Security Compliance Audit',
    description: 'SOC 2 Type II compliance audit and remediation across all services.',
    status: ProjectStatus.IN_PROGRESS,
    priority: Priority.CRITICAL,
    startDate: new Date('2026-05-01'),
    endDate: new Date('2026-08-01'),
    budget: 40000,
    progress: 55,
    colorTag: '#ef4444',
    manager: admin,
    members: [admin, mgr2, dev1, dev4],
  });

  const p5 = projectRepo.create({
    name: 'Mobile App MVP',
    description: 'React Native iOS/Android app targeting field sales reps.',
    status: ProjectStatus.PLANNING,
    priority: Priority.MEDIUM,
    startDate: new Date('2026-07-01'),
    endDate: new Date('2027-01-31'),
    budget: 120000,
    progress: 0,
    colorTag: '#f59e0b',
    manager: mgr2,
    members: [mgr2, dev2, dev3],
  });

  const projects = await projectRepo.save([p1, p2, p3, p4, p5]);
  console.log(`  ✓ ${projects.length} projects`);

  // --- Tasks ---
  const tasks = taskRepo.create([
    // Platform Migration
    {
      title: 'Set up EKS cluster and namespaces',
      description: 'Provision the Kubernetes cluster on AWS EKS with staging and prod namespaces.',
      status: TaskStatus.DONE,
      priority: Priority.CRITICAL,
      type: TaskType.TASK,
      estimatedHours: 16,
      loggedHours: 18,
      dueDate: new Date('2026-05-01'),
      project: p1,
      assignee: dev4,
      reporter: mgr2,
    },
    {
      title: 'Migrate auth service to NestJS microservice',
      description: 'Extract auth logic into a standalone gRPC service.',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.HIGH,
      type: TaskType.FEATURE,
      estimatedHours: 40,
      loggedHours: 24,
      dueDate: new Date('2026-06-15'),
      project: p1,
      assignee: dev1,
      reporter: mgr2,
    },
    {
      title: 'Write load tests for API gateway',
      status: TaskStatus.TODO,
      priority: Priority.MEDIUM,
      type: TaskType.TASK,
      estimatedHours: 12,
      loggedHours: 0,
      dueDate: new Date('2026-07-01'),
      project: p1,
      assignee: dev2,
      reporter: mgr2,
    },
    {
      title: 'Database connection pool tuning',
      status: TaskStatus.IN_REVIEW,
      priority: Priority.HIGH,
      type: TaskType.IMPROVEMENT,
      estimatedHours: 8,
      loggedHours: 9,
      dueDate: new Date('2026-06-01'),
      project: p1,
      assignee: dev4,
      reporter: dev1,
    },
    {
      title: 'CI/CD pipeline for microservices',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.HIGH,
      type: TaskType.TASK,
      estimatedHours: 20,
      loggedHours: 10,
      dueDate: new Date('2026-06-30'),
      project: p1,
      assignee: dev2,
      reporter: mgr2,
    },
    // Design System
    {
      title: 'Audit existing component usage',
      status: TaskStatus.DONE,
      priority: Priority.MEDIUM,
      type: TaskType.TASK,
      estimatedHours: 8,
      loggedHours: 7,
      dueDate: new Date('2026-04-15'),
      project: p2,
      assignee: dev3,
      reporter: mgr1,
    },
    {
      title: 'Button & form component tokens',
      status: TaskStatus.DONE,
      priority: Priority.HIGH,
      type: TaskType.FEATURE,
      estimatedHours: 20,
      loggedHours: 22,
      dueDate: new Date('2026-05-15'),
      project: p2,
      assignee: dev3,
      reporter: mgr1,
    },
    {
      title: 'Storybook setup and initial stories',
      status: TaskStatus.IN_REVIEW,
      priority: Priority.MEDIUM,
      type: TaskType.TASK,
      estimatedHours: 12,
      loggedHours: 11,
      dueDate: new Date('2026-06-10'),
      project: p2,
      assignee: dev1,
      reporter: dev3,
    },
    {
      title: 'Dark mode token layer',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.MEDIUM,
      type: TaskType.FEATURE,
      estimatedHours: 16,
      loggedHours: 6,
      dueDate: new Date('2026-07-01'),
      project: p2,
      assignee: dev3,
      reporter: mgr1,
    },
    // Customer Portal
    {
      title: 'Stakeholder interviews & requirements doc',
      status: TaskStatus.DONE,
      priority: Priority.HIGH,
      type: TaskType.TASK,
      estimatedHours: 10,
      loggedHours: 12,
      dueDate: new Date('2026-05-20'),
      project: p3,
      assignee: mgr1,
      reporter: admin,
    },
    {
      title: 'Wireframes for dashboard & account views',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.HIGH,
      type: TaskType.TASK,
      estimatedHours: 24,
      loggedHours: 8,
      dueDate: new Date('2026-06-20'),
      project: p3,
      assignee: dev3,
      reporter: mgr1,
    },
    // Security
    {
      title: 'Penetration test scope definition',
      status: TaskStatus.DONE,
      priority: Priority.CRITICAL,
      type: TaskType.TASK,
      estimatedHours: 6,
      loggedHours: 5,
      dueDate: new Date('2026-05-10'),
      project: p4,
      assignee: admin,
      reporter: admin,
    },
    {
      title: 'Secret scanning across all repos',
      status: TaskStatus.DONE,
      priority: Priority.CRITICAL,
      type: TaskType.TASK,
      estimatedHours: 8,
      loggedHours: 10,
      dueDate: new Date('2026-05-20'),
      project: p4,
      assignee: dev4,
      reporter: admin,
    },
    {
      title: 'Rotate all production secrets',
      status: TaskStatus.IN_PROGRESS,
      priority: Priority.CRITICAL,
      type: TaskType.TASK,
      estimatedHours: 12,
      loggedHours: 4,
      dueDate: new Date('2026-06-05'),
      project: p4,
      assignee: dev1,
      reporter: admin,
    },
    {
      title: 'RBAC policy documentation',
      status: TaskStatus.TODO,
      priority: Priority.HIGH,
      type: TaskType.TASK,
      estimatedHours: 10,
      loggedHours: 0,
      dueDate: new Date('2026-07-01'),
      project: p4,
      assignee: mgr2,
      reporter: admin,
    },
    // Mobile
    {
      title: 'Tech stack decision — RN vs Flutter',
      status: TaskStatus.DONE,
      priority: Priority.HIGH,
      type: TaskType.TASK,
      estimatedHours: 4,
      loggedHours: 6,
      dueDate: new Date('2026-06-15'),
      project: p5,
      assignee: mgr2,
      reporter: mgr2,
    },
    {
      title: 'Project repo scaffold & CI setup',
      status: TaskStatus.BACKLOG,
      priority: Priority.MEDIUM,
      type: TaskType.TASK,
      estimatedHours: 8,
      loggedHours: 0,
      project: p5,
      assignee: dev2,
      reporter: mgr2,
    },
  ]);

  await taskRepo.save(tasks);
  console.log(`  ✓ ${tasks.length} tasks`);

  // --- Notifications (for admin user) ---
  const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };

  const notifs = notifRepo.create([
    { userId: admin.id, title: 'Platform Migration Q3 started', body: 'James Rivera kicked off the Platform Migration Q3 project. You have been added as a member.', type: 'info', icon: 'pi pi-briefcase', link: '/projects', isRead: false, createdAt: daysAgo(0) },
    { userId: admin.id, title: 'Security audit — critical task overdue', body: '"Rotate all production secrets" is past its due date. Immediate attention required.', type: 'alert', icon: 'pi pi-exclamation-circle', link: '/tasks', isRead: false, createdAt: daysAgo(0) },
    { userId: admin.id, title: 'Design System v2 hit 68% completion', body: 'Great progress on the Design System v2 project. The team has completed 68% of planned tasks.', type: 'success', icon: 'pi pi-chart-bar', link: '/projects', isRead: false, createdAt: daysAgo(1) },
    { userId: admin.id, title: 'Task assigned to you', body: '"RBAC policy documentation" has been assigned to you by James Rivera. Due July 1.', type: 'info', icon: 'pi pi-check-square', link: '/tasks', isRead: false, createdAt: daysAgo(1) },
    { userId: admin.id, title: 'Sprint completed — 14 tasks shipped', body: 'The team wrapped up the sprint with 14 tasks moved to Done. Velocity: +23% vs last sprint.', type: 'success', icon: 'pi pi-flag', link: '/dashboard', isRead: true, createdAt: daysAgo(2) },
    { userId: admin.id, title: 'New developer joined the team', body: 'Omar Hassan has been added to the Engineering department. Welcome to the team!', type: 'info', icon: 'pi pi-user-plus', link: '/team', isRead: true, createdAt: daysAgo(3) },
    { userId: admin.id, title: 'Customer Portal budget alert', body: 'The Customer Portal Relaunch project budget utilisation has exceeded 75% of the approved amount.', type: 'warning', icon: 'pi pi-wallet', link: '/projects', isRead: true, createdAt: daysAgo(4) },
    { userId: admin.id, title: 'Storybook setup moved to In Review', body: 'Priya Patel moved "Storybook setup and initial stories" to In Review. Ready for your approval.', type: 'info', icon: 'pi pi-eye', link: '/tasks', isRead: true, createdAt: daysAgo(5) },
    { userId: admin.id, title: 'EKS cluster setup completed', body: 'Omar Hassan marked "Set up EKS cluster and namespaces" as Done. Platform Migration can proceed.', type: 'success', icon: 'pi pi-server', link: '/tasks', isRead: true, createdAt: daysAgo(7) },
    { userId: admin.id, title: 'Penetration test scope approved', body: 'The security compliance team approved the penetration test scope. External audit starts next week.', type: 'success', icon: 'pi pi-shield', link: '/projects', isRead: true, createdAt: daysAgo(10) },
  ] as Partial<Notification>[]);

  await notifRepo.save(notifs);
  console.log(`  ✓ ${notifs.length} notifications`);

  await ds.destroy();
  console.log('\nSeed complete.');
  console.log('\nLogin credentials (all use password: password123)');
  console.log('  admin@nexuspm.io  — Admin');
  console.log('  sarah@nexuspm.io  — Manager');
  console.log('  james@nexuspm.io  — Manager');
  console.log('  priya@nexuspm.io  — Developer');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
