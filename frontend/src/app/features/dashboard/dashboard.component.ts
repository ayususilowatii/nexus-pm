import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CardModule } from 'primeng/card';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ProgressBarModule } from 'primeng/progressbar';
import { SkeletonModule } from 'primeng/skeleton';
import { ButtonModule } from 'primeng/button';
import { ProjectService } from '../../core/services/project.service';
import { TaskService } from '../../core/services/task.service';
import { UserService } from '../../core/services/user.service';
import { Project } from '../../core/models/project.model';
import { Task } from '../../core/models/task.model';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    CardModule,
    ChartModule,
    TableModule,
    TagModule,
    ProgressBarModule,
    SkeletonModule,
    ButtonModule,
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly projectSvc = inject(ProjectService);
  private readonly taskSvc = inject(TaskService);
  private readonly userSvc = inject(UserService);

  loading = true;
  projects: Project[] = [];
  recentTasks: Task[] = [];

  stats = { projects: 0, activeTasks: 0, teamMembers: 0, completionRate: 0 };

  taskChartData: any;
  projectChartData: any;
  chartOptions: any;

  ngOnInit() {
    forkJoin({
      projects: this.projectSvc.getAll(),
      tasks: this.taskSvc.getAll(),
      users: this.userSvc.getAll(),
    }).subscribe({
      next: ({ projects, tasks, users }) => {
        this.projects = projects.slice(0, 5);
        this.recentTasks = tasks.slice(0, 8);

        const doneTasks = tasks.filter((t) => t.status === 'done').length;

        this.stats = {
          projects: projects.length,
          activeTasks: tasks.filter((t) =>
            ['todo', 'in_progress', 'in_review'].includes(t.status),
          ).length,
          teamMembers: users.length,
          completionRate:
            tasks.length ? Math.round((doneTasks / tasks.length) * 100) : 0,
        };

        this.buildCharts(tasks, projects);
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  private buildCharts(tasks: Task[], projects: Project[]) {
    const textColor = '#94a3b8';
    const gridColor = '#1e293b';

    this.chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: textColor, font: { size: 12 } } },
      },
      scales: {
        x: { ticks: { color: textColor }, grid: { color: gridColor } },
        y: { ticks: { color: textColor }, grid: { color: gridColor } },
      },
    };

    const statusLabels = ['Backlog', 'To Do', 'In Progress', 'In Review', 'Done'];
    const statusKeys = ['backlog', 'todo', 'in_progress', 'in_review', 'done'];
    const statusColors = ['#475569', '#818cf8', '#3b82f6', '#f59e0b', '#10b981'];

    this.taskChartData = {
      labels: statusLabels,
      datasets: [
        {
          label: 'Tasks',
          data: statusKeys.map((s) => tasks.filter((t) => t.status === s).length),
          backgroundColor: statusColors,
          borderRadius: 6,
          borderSkipped: false,
        },
      ],
    };

    const statusOrder = ['planning', 'in_progress', 'on_hold', 'completed', 'cancelled'];
    const projectColors = ['#64748b', '#3b82f6', '#f59e0b', '#10b981', '#ef4444'];

    this.projectChartData = {
      labels: statusOrder.map((s) => s.replace('_', ' ')),
      datasets: [
        {
          data: statusOrder.map((s) => projects.filter((p) => p.status === s).length),
          backgroundColor: projectColors.map((c) => c + '99'),
          borderColor: projectColors,
          borderWidth: 2,
        },
      ],
    };
  }

  getStatusClass(status: string): string {
    return `status-badge status-badge--${status.replace('_', '-')}`;
  }

  getPriorityClass(priority: string): string {
    return `priority-badge priority-badge--${priority}`;
  }

  getPriorityIcon(priority: string): string {
    const icons: Record<string, string> = {
      low: 'pi pi-arrow-down',
      medium: 'pi pi-minus',
      high: 'pi pi-arrow-up',
      critical: 'pi pi-exclamation-triangle',
    };
    return icons[priority] ?? 'pi pi-minus';
  }
}
