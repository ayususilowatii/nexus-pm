import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { AvatarModule } from 'primeng/avatar';
import { SkeletonModule } from 'primeng/skeleton';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { ConfirmationService, MessageService } from 'primeng/api';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    TagModule,
    AvatarModule,
    SkeletonModule,
    ConfirmDialogModule,
    TooltipModule,
  ],
  templateUrl: './user-list.component.html',
})
export class UserListComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly userSvc = inject(UserService);
  private readonly confirmSvc = inject(ConfirmationService);
  private readonly msgSvc = inject(MessageService);

  users = signal<User[]>([]);
  loading = signal(true);
  globalFilter = '';

  ngOnInit() {
    this.userSvc.getAll().subscribe({
      next: (u) => { this.users.set(u); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  getRoleClass(role: string): string {
    const map: Record<string, string> = {
      admin: 'status-badge status-badge--critical',
      manager: 'status-badge status-badge--in-progress',
      developer: 'status-badge status-badge--todo',
    };
    return map[role] ?? '';
  }

  getInitials(user: User): string {
    return `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase();
  }

  confirmDeactivate(user: User, event: Event) {
    this.confirmSvc.confirm({
      target: event.target as EventTarget,
      message: `Deactivate ${user.firstName} ${user.lastName}?`,
      header: 'Confirm Deactivation',
      icon: 'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-warning',
      accept: () => {
        this.userSvc.deactivate(user.id).subscribe(() => {
          this.users.update((list) =>
            list.map((u) => (u.id === user.id ? { ...u, isActive: false } : u)),
          );
          this.msgSvc.add({ severity: 'warn', summary: 'Deactivated', detail: `${user.firstName} ${user.lastName} deactivated.` });
        });
      },
    });
  }
}
