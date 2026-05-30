import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ProgressBarModule } from 'primeng/progressbar';
import { TabViewModule } from 'primeng/tabview';
import { AvatarModule } from 'primeng/avatar';
import { SkeletonModule } from 'primeng/skeleton';
import { TableModule } from 'primeng/table';
import { ProjectService } from '../../../core/services/project.service';
import { Project } from '../../../core/models/project.model';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    CardModule,
    ButtonModule,
    TagModule,
    ProgressBarModule,
    TabViewModule,
    AvatarModule,
    SkeletonModule,
    TableModule,
  ],
  templateUrl: './project-detail.component.html',
  styleUrls: ['./project-detail.component.scss'],
})
export class ProjectDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly projectSvc = inject(ProjectService);

  project = signal<Project | null>(null);
  loading = signal(true);

  ngOnInit() {
    this.route.paramMap
      .pipe(switchMap((p) => this.projectSvc.getById(p.get('id')!)))
      .subscribe({
        next: (p) => { this.project.set(p); this.loading.set(false); },
        error: () => { this.loading.set(false); this.router.navigate(['/projects']); },
      });
  }

  progressColor(v: number): string {
    if (v >= 75) return '#10b981';
    if (v >= 40) return '#3b82f6';
    if (v >= 15) return '#f59e0b';
    return '#ef4444';
  }

  getStatusClass(status: string) {
    return `status-badge status-badge--${status.replace('_', '-')}`;
  }

  getPriorityClass(priority: string) {
    return `priority-badge priority-badge--${priority}`;
  }

  get tasksOpen() {
    return this.project()?.tasks?.filter((t) =>
      ['backlog', 'todo', 'in_progress', 'in_review'].includes(t.status),
    ) ?? [];
  }

  get tasksDone() {
    return this.project()?.tasks?.filter((t) => t.status === 'done') ?? [];
  }
}
