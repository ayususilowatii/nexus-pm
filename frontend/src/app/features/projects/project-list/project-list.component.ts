import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { ProgressBarModule } from 'primeng/progressbar';
import { SkeletonModule } from 'primeng/skeleton';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ProjectService } from '../../../core/services/project.service';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { Project, ProjectStatus, Priority } from '../../../core/models/project.model';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    DialogModule,
    TagModule,
    ProgressBarModule,
    SkeletonModule,
    ConfirmDialogModule,
    TooltipModule,
  ],
  templateUrl: './project-list.component.html',
})
export class ProjectListComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly projectSvc = inject(ProjectService);
  private readonly userSvc = inject(UserService);
  private readonly confirmSvc = inject(ConfirmationService);
  private readonly msgSvc = inject(MessageService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  projects = signal<Project[]>([]);
  users = signal<User[]>([]);
  loading = signal(true);
  dialogVisible = signal(false);
  saving = signal(false);
  editingId = signal<string | null>(null);
  globalFilter = '';

  readonly statusOptions = [
    { label: 'Planning', value: 'planning' },
    { label: 'In Progress', value: 'in_progress' },
    { label: 'On Hold', value: 'on_hold' },
    { label: 'Completed', value: 'completed' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  readonly priorityOptions = [
    { label: 'Low', value: 'low' },
    { label: 'Medium', value: 'medium' },
    { label: 'High', value: 'high' },
    { label: 'Critical', value: 'critical' },
  ];

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    description: [''],
    status: ['planning' as ProjectStatus],
    priority: ['medium' as Priority],
    startDate: [''],
    endDate: [''],
    budget: [null as number | null],
    progress: [0],
    managerId: [''],
    colorTag: ['#3b82f6'],
  });

  ngOnInit() {
    this.projectSvc.getAll().subscribe({
      next: (p) => { this.projects.set(p); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
    this.userSvc.getAll().subscribe((u) => this.users.set(u));
  }

  openCreate() {
    this.editingId.set(null);
    this.form.reset({ status: 'planning', priority: 'medium', progress: 0, colorTag: '#3b82f6' });
    this.dialogVisible.set(true);
  }

  openEdit(project: Project, event: Event) {
    event.stopPropagation();
    this.editingId.set(project.id);
    this.form.patchValue({ ...project, managerId: project.manager?.id });
    this.dialogVisible.set(true);
  }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);

    const payload = this.form.value as any;
    const obs = this.editingId()
      ? this.projectSvc.update(this.editingId()!, payload)
      : this.projectSvc.create(payload);

    obs.subscribe({
      next: (saved) => {
        this.projects.update((list) => {
          if (this.editingId()) {
            return list.map((p) => (p.id === saved.id ? saved : p));
          }
          return [saved, ...list];
        });
        this.msgSvc.add({ severity: 'success', summary: 'Saved', detail: `Project "${saved.name}" saved.` });
        this.dialogVisible.set(false);
        this.saving.set(false);
      },
      error: () => this.saving.set(false),
    });
  }

  confirmDelete(project: Project, event: Event) {
    event.stopPropagation();
    this.confirmSvc.confirm({
      target: event.target as EventTarget,
      message: `Delete "${project.name}"? This will remove all associated tasks.`,
      header: 'Confirm Deletion',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.projectSvc.delete(project.id).subscribe(() => {
          this.projects.update((list) => list.filter((p) => p.id !== project.id));
          this.msgSvc.add({ severity: 'info', summary: 'Deleted', detail: `"${project.name}" deleted.` });
        });
      },
    });
  }

  goToDetail(project: Project) {
    this.router.navigate(['/projects', project.id]);
  }

  getStatusClass(status: string) { return `status-badge status-badge--${status.replace('_', '-')}`; }
  getPriorityClass(p: string) { return `priority-badge priority-badge--${p}`; }
}
