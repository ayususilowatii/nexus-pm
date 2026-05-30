import { Component, OnInit, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { SkeletonModule } from 'primeng/skeleton';
import { TooltipModule } from 'primeng/tooltip';
import { NotificationService } from '../../core/services/notification.service';
import { Notification } from '../../core/models/notification.model';

interface Group { label: string; items: Notification[]; }

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, ButtonModule, SkeletonModule, TooltipModule],
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss'],
})
export class NotificationsComponent implements OnInit {
  readonly svc    = inject(NotificationService);
  private readonly router = inject(Router);

  loading = true;
  filter: 'all' | 'unread' | 'read' = 'all';

  readonly filtered = computed(() => {
    const items = this.svc.items();
    if (this.filter === 'unread') return items.filter((n) => !n.isRead);
    if (this.filter === 'read')   return items.filter((n) => n.isRead);
    return items;
  });

  readonly grouped = computed<Group[]>(() => {
    const now   = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo   = new Date(today); weekAgo.setDate(weekAgo.getDate() - 7);

    const groups: Group[] = [
      { label: 'Today',      items: [] },
      { label: 'Yesterday',  items: [] },
      { label: 'This week',  items: [] },
      { label: 'Earlier',    items: [] },
    ];

    for (const n of this.filtered()) {
      const d = new Date(n.createdAt);
      const day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      if (day >= today)         groups[0].items.push(n);
      else if (day >= yesterday) groups[1].items.push(n);
      else if (day >= weekAgo)  groups[2].items.push(n);
      else                      groups[3].items.push(n);
    }

    return groups.filter((g) => g.items.length > 0);
  });

  ngOnInit() {
    this.svc.load().subscribe({ complete: () => (this.loading = false) });
  }

  setFilter(f: 'all' | 'unread' | 'read') { this.filter = f; }

  open(n: Notification) {
    if (!n.isRead) this.svc.markRead(n.id).subscribe();
    if (n.link) this.router.navigateByUrl(n.link);
  }

  markRead(n: Notification, e: Event) {
    e.stopPropagation();
    this.svc.markRead(n.id).subscribe();
  }

  remove(n: Notification, e: Event) {
    e.stopPropagation();
    this.svc.remove(n.id).subscribe();
  }

  markAllRead() { this.svc.markAllRead().subscribe(); }

  typeColor(type: string): string {
    const m: Record<string, string> = {
      info:    '#3b82f6',
      success: '#10b981',
      warning: '#f59e0b',
      alert:   '#ef4444',
    };
    return m[type] ?? '#64748b';
  }

  typeBg(type: string): string {
    const m: Record<string, string> = {
      info:    'rgba(59,130,246,.08)',
      success: 'rgba(16,185,129,.08)',
      warning: 'rgba(245,158,11,.08)',
      alert:   'rgba(239,68,68,.08)',
    };
    return m[type] ?? 'rgba(100,116,139,.08)';
  }

  timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1)   return 'just now';
    if (mins < 60)  return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24)   return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7)   return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString('en', { month: 'short', day: 'numeric' });
  }
}
