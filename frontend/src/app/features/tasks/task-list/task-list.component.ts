import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SkeletonModule } from 'primeng/skeleton';
import { DropdownModule } from 'primeng/dropdown';
import { TagModule } from 'primeng/tag';
import { TaskService } from '../../../core/services/task.service';
import { Task } from '../../../core/models/task.model';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    SkeletonModule,
    DropdownModule,
    TagModule,
  ],
  templateUrl: './task-list.component.html',
})
export class TaskListComponent implements OnInit {
  private readonly taskSvc = inject(TaskService);

  tasks = signal<Task[]>([]);
  loading = signal(true);
  globalFilter = '';

  readonly statusOptions = [
    { label: 'All', value: null },
    { label: 'Backlog', value: 'backlog' },
    { label: 'To Do', value: 'todo' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'In Review', value: 'in_review' },
    { label: 'Done', value: 'done' },
  ];

  ngOnInit() {
    this.taskSvc.getAll().subscribe({
      next: (t) => { this.tasks.set(t); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  getStatusClass(s: string) { return `status-badge status-badge--${s.replace('_', '-')}`; }
  getPriorityClass(p: string) { return `priority-badge priority-badge--${p}`; }

  getTypeIcon(type: string): string {
    const icons: Record<string, string> = {
      feature: 'pi pi-star',
      bug: 'pi pi-exclamation-circle',
      improvement: 'pi pi-arrow-up',
      task: 'pi pi-check',
    };
    return icons[type] ?? 'pi pi-check';
  }
}
