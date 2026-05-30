import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { SkeletonModule } from 'primeng/skeleton';
import { ButtonModule } from 'primeng/button';
import { ProjectService } from '../../core/services/project.service';
import { TaskService } from '../../core/services/task.service';
import { UserService } from '../../core/services/user.service';
import { Project } from '../../core/models/project.model';
import { Task } from '../../core/models/task.model';
import { AuthService } from '../../core/services/auth.service';

interface Stats {
  projects: number;
  activeTasks: number;
  teamMembers: number;
  completionRate: number;
  inProgressProjects: number;
  criticalTasks: number;
  activeMembers: number;
  doneTasks: number;
}

interface ProjectHealth {
  id: string;
  name: string;
  progress: number;
  status: string;
  colorTag: string;
  done: number;
  total: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, ChartModule, TableModule, SkeletonModule, ButtonModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly projectSvc = inject(ProjectService);
  private readonly taskSvc = inject(TaskService);
  private readonly userSvc = inject(UserService);

  loading = true;
  recentProjects: Project[] = [];
  recentTasks: Task[] = [];
  projectHealthData: ProjectHealth[] = [];

  stats: Stats = {
    projects: 0, activeTasks: 0, teamMembers: 0, completionRate: 0,
    inProgressProjects: 0, criticalTasks: 0, activeMembers: 0, doneTasks: 0,
  };

  // Animated display values for KPI counters
  kpi = { projects: 0, activeTasks: 0, teamMembers: 0, completionRate: 0 };

  taskPipelineData: any;   taskPipelineOptions: any;
  priorityChartData: any;  priorityChartOptions: any;
  workloadChartData: any;  workloadChartOptions: any;

  ngOnInit() {
    forkJoin({
      projects: this.projectSvc.getAll(),
      tasks:    this.taskSvc.getAll(),
      users:    this.userSvc.getAll(),
    }).subscribe({
      next: ({ projects, tasks, users }) => {
        const doneTasks   = tasks.filter((t) => t.status === 'done').length;
        const activeTasks = tasks.filter((t) => t.status !== 'done').length;

        this.recentProjects = [...projects].slice(0, 5);
        this.recentTasks    = tasks.filter((t) => t.status !== 'done').slice(0, 8);

        this.stats = {
          projects:           projects.length,
          activeTasks,
          teamMembers:        users.length,
          completionRate:     tasks.length ? Math.round((doneTasks / tasks.length) * 100) : 0,
          inProgressProjects: projects.filter((p) => p.status === 'in_progress').length,
          criticalTasks:      tasks.filter((t) => t.priority === 'critical' && t.status !== 'done').length,
          activeMembers:      users.filter((u: any) => u.isActive).length,
          doneTasks,
        };

        this.projectHealthData = projects
          .map((p) => ({
            id:       p.id,
            name:     p.name,
            progress: p.progress,
            status:   p.status,
            colorTag: p.colorTag || '#3b82f6',
            done:     tasks.filter((t) => t.project?.id === p.id && t.status === 'done').length,
            total:    tasks.filter((t) => t.project?.id === p.id).length,
          }))
          .sort((a, b) => b.progress - a.progress);

        this.buildCharts(tasks);
        this.loading = false;
        this.animateCounters();
      },
      error: () => (this.loading = false),
    });
  }

  private buildCharts(tasks: Task[]) {
    const muted     = '#94a3b8';
    const secondary = '#64748b';
    const grid      = '#f1f5f9';

    // ── Task Pipeline (horizontal bar) ───────────────────────────────
    const pipelineKeys   = ['done', 'in_review', 'in_progress', 'todo', 'backlog'];
    const pipelineLabels = ['Done', 'In Review', 'In Progress', 'To Do', 'Backlog'];
    const pipelineColors = ['#10b981', '#f59e0b', '#3b82f6', '#818cf8', '#475569'];

    this.taskPipelineData = {
      labels: pipelineLabels,
      datasets: [{
        data: pipelineKeys.map((s) => tasks.filter((t) => t.status === s).length),
        backgroundColor: pipelineColors,
        borderRadius: 6,
        barThickness: 20,
      }],
    };

    this.taskPipelineOptions = {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: { label: (c: any) => `  ${c.parsed.x} task${c.parsed.x !== 1 ? 's' : ''}` },
        },
      },
      scales: {
        x: { ticks: { color: muted, stepSize: 1, maxTicksLimit: 6 }, grid: { color: grid }, border: { display: false } },
        y: { ticks: { color: secondary, font: { size: 12, weight: '500' } }, grid: { display: false }, border: { display: false } },
      },
    };

    // ── Priority Breakdown (doughnut) ────────────────────────────────
    const openTasks     = tasks.filter((t) => t.status !== 'done');
    const priorityKeys  = ['critical', 'high', 'medium', 'low'];
    const priorityLabels = ['Critical', 'High', 'Medium', 'Low'];
    const priorityColors = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981'];

    this.priorityChartData = {
      labels: priorityLabels,
      datasets: [{
        data: priorityKeys.map((p) => openTasks.filter((t) => t.priority === p).length),
        backgroundColor: priorityColors.map((c) => c + 'bb'),
        borderColor: priorityColors,
        borderWidth: 2,
        hoverOffset: 6,
      }],
    };

    this.priorityChartOptions = {
      responsive: true,
      maintainAspectRatio: true,
      aspectRatio: 1.6,
      plugins: {
        legend: {
          position: 'right',
          labels: { color: secondary, padding: 12, usePointStyle: true, pointStyleWidth: 8, font: { size: 11 }, boxWidth: 10 },
        },
        tooltip: {
          callbacks: {
            label: (c: any) => {
              const total = c.dataset.data.reduce((a: number, b: number) => a + b, 0);
              const pct   = total ? Math.round((c.parsed / total) * 100) : 0;
              return `  ${c.label}: ${c.parsed} (${pct}%)`;
            },
          },
        },
      },
    };

    // ── Team Workload (stacked horizontal bar) ───────────────────────
    const workloadMap = new Map<string, { name: string; open: number; done: number }>();
    for (const task of tasks) {
      if (!task.assignee) continue;
      const a = task.assignee;
      if (!workloadMap.has(a.id)) workloadMap.set(a.id, { name: a.firstName, open: 0, done: 0 });
      const e = workloadMap.get(a.id)!;
      task.status === 'done' ? e.done++ : e.open++;
    }
    const workload = [...workloadMap.values()]
      .sort((a, b) => (b.open + b.done) - (a.open + a.done))
      .slice(0, 7);

    this.workloadChartData = {
      labels: workload.map((w) => w.name),
      datasets: [
        {
          label: 'Open',
          data: workload.map((w) => w.open),
          backgroundColor: '#3b82f6bb',
          borderColor: '#3b82f6',
          borderWidth: 1,
          borderRadius: 4,
          barThickness: 14,
        },
        {
          label: 'Done',
          data: workload.map((w) => w.done),
          backgroundColor: '#10b981bb',
          borderColor: '#10b981',
          borderWidth: 1,
          borderRadius: 4,
          barThickness: 14,
        },
      ],
    };

    this.workloadChartOptions = {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top', align: 'end',
          labels: { color: secondary, usePointStyle: true, pointStyleWidth: 8, font: { size: 11 } },
        },
        tooltip: {
          callbacks: { label: (c: any) => `  ${c.dataset.label}: ${c.parsed.x} task${c.parsed.x !== 1 ? 's' : ''}` },
        },
      },
      scales: {
        x: { stacked: true, ticks: { color: muted, stepSize: 1, maxTicksLimit: 6 }, grid: { color: grid }, border: { display: false } },
        y: { stacked: true, ticks: { color: secondary, font: { size: 12 } }, grid: { display: false }, border: { display: false } },
      },
    };
  }

  private animateCounters() {
    const targets = {
      projects:       this.stats.projects,
      activeTasks:    this.stats.activeTasks,
      teamMembers:    this.stats.teamMembers,
      completionRate: this.stats.completionRate,
    };
    const duration  = 1200;
    const startTime = performance.now();

    const tick = (now: number) => {
      const t     = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic

      this.kpi.projects       = Math.round(targets.projects       * eased);
      this.kpi.activeTasks    = Math.round(targets.activeTasks    * eased);
      this.kpi.teamMembers    = Math.round(targets.teamMembers    * eased);
      this.kpi.completionRate = Math.round(targets.completionRate * eased);

      if (t < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }

  progressColor(v: number): string {
    if (v >= 75) return '#10b981';
    if (v >= 40) return '#3b82f6';
    if (v >= 15) return '#f59e0b';
    return '#ef4444';
  }

  getStatusClass  = (s: string) => `status-badge status-badge--${s.replace(/_/g, '-')}`;
  getPriorityClass = (p: string) => `priority-badge priority-badge--${p}`;
  getPriorityIcon(p: string) {
    return ({ low: 'pi pi-arrow-down', medium: 'pi pi-minus', high: 'pi pi-arrow-up', critical: 'pi pi-exclamation-triangle' } as any)[p] ?? 'pi pi-minus';
  }
}
