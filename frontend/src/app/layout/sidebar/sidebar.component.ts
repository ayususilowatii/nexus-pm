import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TooltipModule } from 'primeng/tooltip';
import { AuthService } from '../../core/services/auth.service';
import { LayoutService } from '../../core/services/layout.service';

interface NavItem { label: string; icon: string; route: string; roles?: string[]; }

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, TooltipModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent {
  readonly auth   = inject(AuthService);
  readonly layout = inject(LayoutService);

  readonly navItems: NavItem[] = [
    { label: 'Dashboard', icon: 'pi pi-home',         route: '/dashboard' },
    { label: 'Projects',  icon: 'pi pi-briefcase',    route: '/projects' },
    { label: 'Tasks',     icon: 'pi pi-check-square', route: '/tasks' },
    { label: 'Team',      icon: 'pi pi-users',        route: '/team', roles: ['admin', 'manager'] },
  ];

  get visibleItems() {
    const role = this.auth.currentUser()?.role;
    return this.navItems.filter((i) => !i.roles || i.roles.includes(role ?? ''));
  }

  get initials() {
    const u = this.auth.currentUser();
    return `${u?.firstName?.[0] ?? ''}${u?.lastName?.[0] ?? ''}`.toUpperCase();
  }
}
