import { Component, AfterViewInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.scss'],
})
export class LandingComponent implements AfterViewInit {
  readonly year = new Date().getFullYear();

  readonly featuresTop = [
    {
      icon: 'pi pi-chart-bar',
      color: '#3b82f6',
      bg: 'rgba(59,130,246,.08)',
      category: 'Visibility',
      title: 'Know what\'s slipping before anyone tells you',
      desc: 'Real-time dashboards surface delivery risk, blocked tasks, and team overload the moment it happens — not in the next standup.',
      metric: '73% fewer missed deadlines',
    },
    {
      icon: 'pi pi-sitemap',
      color: '#8b5cf6',
      bg: 'rgba(139,92,246,.08)',
      category: 'Portfolio',
      title: 'Every project, one lens',
      desc: 'Stop switching tabs to understand your portfolio. Progress, budget, and team health for every project in a single view.',
      metric: '5× faster status reporting',
    },
  ];

  readonly featuresBottom = [
    {
      icon: 'pi pi-th-large',
      color: '#f59e0b',
      bg: 'rgba(245,158,11,.08)',
      title: 'Boards that keep up with you',
      desc: 'Drag tasks between stages, run sprints, and manage your backlog — without configuring anything.',
    },
    {
      icon: 'pi pi-shield',
      color: '#10b981',
      bg: 'rgba(16,185,129,.08)',
      title: 'Access that actually makes sense',
      desc: 'Admins own the workspace. Managers own their projects. Developers stay focused. No over-sharing.',
    },
    {
      icon: 'pi pi-users',
      color: '#6366f1',
      bg: 'rgba(99,102,241,.08)',
      title: 'Who\'s overloaded, at a glance',
      desc: 'Workload charts make it obvious when someone is stretched thin — so you can reallocate before burnout hits.',
    },
    {
      icon: 'pi pi-bell',
      color: '#14b8a6',
      bg: 'rgba(20,184,166,.08)',
      title: 'Signal, not noise',
      desc: 'Deadline slipping? Task blocked? One clear alert. Not 40 emails and a Slack thread that goes nowhere.',
    },
  ];

  readonly testimonials = [
    {
      quote: 'We went from weekly status-update chaos to having everything visible in one place. The team actually trusts the data now.',
      name: 'Sarah Chen',
      role: 'Engineering Manager, Acme Corp',
      initials: 'SC',
    },
    {
      quote: 'Our sprint retrospectives used to take 2 hours. With NexusPM, we have the data before the meeting starts.',
      name: 'James Rivera',
      role: 'VP of Engineering, Meridian Labs',
      initials: 'JR',
    },
    {
      quote: 'Finally a PM tool that respects how developers work. No bloat, no ceremony — just clarity.',
      name: 'Priya Patel',
      role: 'Lead Developer, StackForge',
      initials: 'PP',
    },
  ];

  ngAfterViewInit() {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          observer.unobserve(e.target);
        }
      }),
      { threshold: 0.12 },
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
  }
}
