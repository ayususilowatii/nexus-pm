import { Component, OnInit, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { MenuItem } from 'primeng/api';
import { filter } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';
import { AuthService } from '../../core/services/auth.service';
import { LayoutService } from '../../core/services/layout.service';
import { NotificationService } from '../../core/services/notification.service';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/projects':  'Projects',
  '/tasks':     'Tasks',
  '/tasks/list':'Task List',
  '/team':      'Team',
};

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonModule, MenuModule],
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss'],
})
export class TopbarComponent implements OnInit {
  readonly auth    = inject(AuthService);
  readonly layout  = inject(LayoutService);
  readonly notifSvc = inject(NotificationService);
  private readonly router = inject(Router);

  private readonly navEnd = toSignal(
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)),
  );

  ngOnInit() {
    this.notifSvc.load().subscribe();
  }

  readonly pageTitle = computed(() => {
    this.navEnd(); // track signal
    const url = this.router.url.split('?')[0];
    if (PAGE_TITLES[url]) return PAGE_TITLES[url];
    if (url.startsWith('/projects/')) return 'Project Detail';
    return '';
  });

  readonly userMenuItems: MenuItem[] = [
    { label: 'Profile', icon: 'pi pi-user',
      command: () => this.router.navigate(['/profile']) },
    { separator: true },
    { label: 'Sign Out', icon: 'pi pi-sign-out',
      command: () => this.auth.logout() },
  ];

  get initials(): string {
    const u = this.auth.currentUser();
    return `${u?.firstName?.[0] ?? ''}${u?.lastName?.[0] ?? ''}`.toUpperCase();
  }
}
