import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { DialogModule } from 'primeng/dialog';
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
    CommonModule, FormsModule, ReactiveFormsModule, RouterLink,
    ButtonModule, InputTextModule, DropdownModule, DialogModule,
    SkeletonModule, ConfirmDialogModule, TooltipModule,
  ],
  templateUrl: './project-list.component.html',
  styleUrls: ['./project-list.component.scss'],
})
export class ProjectListComponent implements OnInit {
  readonly auth    = inject(AuthService);
  private readonly projectSvc  = inject(ProjectService);
  private readonly userSvc     = inject(UserService);
  private readonly confirmSvc  = inject(ConfirmationService);
  private readonly msgSvc      = inject(MessageService);
  readonly router      = inject(Router);
  private readonly fb          = inject(FormBuilder);

  projects    = signal<Project[]>([]);
  users       = signal<User[]>([]);
  loading     = signal(true);
  dialogVisible = signal(false);
  saving      = signal(false);
  editingId   = signal<string | null>(null);

  searchQuery  = signal('');
  statusFilter = signal<string | null>(null);

  readonly filteredProjects = computed(() => {
    let list = this.projects();
    const sf = this.statusFilter();
    const q  = this.searchQuery().trim().toLowerCase();
    if (sf)  list = list.filter((p) => p.status === sf);
    if (q)   list = list.filter((p) =>
      p.name.toLowerCase().includes(q) ||
      (p.description ?? '').toLowerCase().includes(q),
    );
    return list;
  });

  readonly summary = computed(() => {
    const ps = this.projects();
    return {
      total:      ps.length,
      inProgress: ps.filter((p) => p.status === 'in_progress').length,
      planning:   ps.filter((p) => p.status === 'planning').length,
      completed:  ps.filter((p) => p.status === 'completed').length,
      onHold:     ps.filter((p) => p.status === 'on_hold').length,
    };
  });

  readonly statusOptions = [
    { label: 'Planning',     value: 'planning' },
    { label: 'In Progress',  value: 'in_progress' },
    { label: 'On Hold',      value: 'on_hold' },
    { label: 'Completed',    value: 'completed' },
    { label: 'Cancelled',    value: 'cancelled' },
  ];

  readonly priorityOptions = [
    { label: 'Low',      value: 'low' },
    { label: 'Medium',   value: 'medium' },
    { label: 'High',     value: 'high' },
    { label: 'Critical', value: 'critical' },
  ];

  readonly form = this.fb.group({
    name:        ['', [Validators.required, Validators.minLength(3)]],
    description: [''],
    status:      ['planning' as ProjectStatus],
    priority:    ['medium' as Priority],
    startDate:   [''],
    endDate:     [''],
    budget:      [null as number | null],
    progress:    [0],
    managerId:   [''],
    colorTag:    ['#3b82f6'],
  });

  readonly colorPresets = [
    '#3b82f6','#8b5cf6','#10b981','#f59e0b',
    '#ef4444','#14b8a6','#f97316','#ec4899',
  ];

  ngOnInit() {
    this.projectSvc.getAll().subscribe({
      next:  (p) => { this.projects.set(p); this.loading.set(false); },
      error: ()  => this.loading.set(false),
    });
    this.userSvc.getAll().subscribe((u) => this.users.set(u));
  }

  setFilter(status: string | null) {
    this.statusFilter.set(this.statusFilter() === status ? null : status);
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
        this.projects.update((list) =>
          this.editingId() ? list.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...list],
        );
        this.msgSvc.add({ severity: 'success', summary: 'Saved', detail: `"${saved.name}" saved.` });
        this.dialogVisible.set(false);
        this.saving.set(false);
      },
      error: () => this.saving.set(false),
    });
  }

  confirmDelete(project: Project, event: Event) {
    event.stopPropagation();
    this.confirmSvc.confirm({
      target:  event.target as EventTarget,
      message: `Delete "${project.name}"? This will remove all associated tasks.`,
      header:  'Confirm Deletion',
      icon:    'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-danger',
      accept:  () => {
        this.projectSvc.delete(project.id).subscribe(() => {
          this.projects.update((list) => list.filter((p) => p.id !== project.id));
          this.msgSvc.add({ severity: 'info', summary: 'Deleted', detail: `"${project.name}" deleted.` });
        });
      },
    });
  }

  progressColor(v: number): string {
    if (v >= 75) return '#10b981';
    if (v >= 40) return '#3b82f6';
    if (v >= 15) return '#f59e0b';
    return '#ef4444';
  }

  initials(p: Project): string {
    const f = p.manager?.firstName?.[0] ?? '';
    const l = p.manager?.lastName?.[0] ?? '';
    return (f + l).toUpperCase();
  }

  getStatusClass = (s: string) => `status-badge status-badge--${s.replace(/_/g, '-')}`;
  getPriorityClass = (p: string) => `priority-badge priority-badge--${p}`;
}
