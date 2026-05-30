import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { SkeletonModule } from 'primeng/skeleton';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService } from 'primeng/api';
import { TaskService } from '../../../core/services/task.service';
import { ProjectService } from '../../../core/services/project.service';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { Task, TaskStatus } from '../../../core/models/task.model';
import { Project } from '../../../core/models/project.model';
import { User } from '../../../core/models/user.model';

interface Column {
  status: TaskStatus;
  label: string;
  accent: string;
}

@Component({
  selector: 'app-task-board',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    ReactiveFormsModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    DropdownModule,
    InputTextareaModule,
    SkeletonModule,
    TagModule,
    TooltipModule,
  ],
  templateUrl: './task-board.component.html',
  styleUrls: ['./task-board.component.scss'],
})
export class TaskBoardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly taskSvc = inject(TaskService);
  private readonly projectSvc = inject(ProjectService);
  private readonly userSvc = inject(UserService);
  private readonly msgSvc = inject(MessageService);
  private readonly fb = inject(FormBuilder);

  tasks = signal<Task[]>([]);
  projects = signal<Project[]>([]);
  users = signal<User[]>([]);
  loading = signal(true);
  dialogVisible = signal(false);
  saving = signal(false);

  draggedTask: Task | null = null;

  readonly columns: Column[] = [
    { status: 'backlog', label: 'Backlog', accent: '#64748b' },
    { status: 'todo', label: 'To Do', accent: '#818cf8' },
    { status: 'in_progress', label: 'In Progress', accent: '#3b82f6' },
    { status: 'in_review', label: 'In Review', accent: '#f59e0b' },
    { status: 'done', label: 'Done', accent: '#10b981' },
  ];

  readonly typeOptions = [
    { label: 'Feature', value: 'feature' },
    { label: 'Bug', value: 'bug' },
    { label: 'Improvement', value: 'improvement' },
    { label: 'Task', value: 'task' },
  ];

  readonly priorityOptions = [
    { label: 'Low', value: 'low' },
    { label: 'Medium', value: 'medium' },
    { label: 'High', value: 'high' },
    { label: 'Critical', value: 'critical' },
  ];

  readonly form = this.fb.group({
    title: ['', Validators.required],
    description: [''],
    projectId: ['', Validators.required],
    priority: ['medium'],
    type: ['task'],
    estimatedHours: [null as number | null],
    dueDate: [''],
    assigneeId: [''],
  });

  ngOnInit() {
    this.taskSvc.getAll().subscribe({
      next: (t) => { this.tasks.set(t); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
    this.projectSvc.getAll().subscribe((p) => this.projects.set(p));
    this.userSvc.getAll().subscribe((u) => this.users.set(u));
  }

  tasksForColumn(status: TaskStatus): Task[] {
    return this.tasks().filter((t) => t.status === status);
  }

  onDragStart(task: Task) { this.draggedTask = task; }
  onDragEnd() { this.draggedTask = null; }

  onDrop(event: DragEvent, targetStatus: TaskStatus) {
    event.preventDefault();
    if (!this.draggedTask || this.draggedTask.status === targetStatus) return;

    const taskId = this.draggedTask.id;
    this.tasks.update((list) =>
      list.map((t) => (t.id === taskId ? { ...t, status: targetStatus } : t)),
    );

    this.taskSvc.update(taskId, { status: targetStatus }).subscribe({
      error: () => {
        this.tasks.update((list) =>
          list.map((t) =>
            t.id === taskId ? { ...t, status: this.draggedTask!.status } : t,
          ),
        );
      },
    });
  }

  onDragOver(event: DragEvent) { event.preventDefault(); }

  openCreate() {
    this.form.reset({ priority: 'medium', type: 'task' });
    this.dialogVisible.set(true);
  }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);

    this.taskSvc.create(this.form.value as any).subscribe({
      next: (task) => {
        this.tasks.update((list) => [task, ...list]);
        this.msgSvc.add({ severity: 'success', summary: 'Task created', detail: task.title });
        this.dialogVisible.set(false);
        this.saving.set(false);
      },
      error: () => this.saving.set(false),
    });
  }

  getTypeIcon(type: string): string {
    const icons: Record<string, string> = {
      feature: 'pi pi-star',
      bug: 'pi pi-exclamation-circle',
      improvement: 'pi pi-arrow-up',
      task: 'pi pi-check',
    };
    return icons[type] ?? 'pi pi-check';
  }

  getPriorityClass(p: string) { return `priority-badge priority-badge--${p}`; }
}
