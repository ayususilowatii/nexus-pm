import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { DropdownModule } from 'primeng/dropdown';
import { DialogModule } from 'primeng/dialog';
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
    CommonModule, FormsModule, ReactiveFormsModule, RouterLink,
    ButtonModule, InputTextModule, PasswordModule, DropdownModule,
    DialogModule, SkeletonModule, ConfirmDialogModule, TooltipModule,
  ],
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss'],
})
export class UserListComponent implements OnInit {
  readonly auth        = inject(AuthService);
  private readonly userSvc     = inject(UserService);
  private readonly confirmSvc  = inject(ConfirmationService);
  private readonly msgSvc      = inject(MessageService);
  private readonly fb          = inject(FormBuilder);

  users         = signal<User[]>([]);
  loading       = signal(true);
  searchQuery   = signal('');
  roleFilter    = signal<string | null>(null);
  dialogVisible = signal(false);
  saving        = signal(false);

  readonly roleOptions = [
    { label: 'Developer', value: 'developer' },
    { label: 'Manager',   value: 'manager'   },
    { label: 'Admin',     value: 'admin'      },
  ];

  readonly contractTypeOptions = [
    { label: 'Organic',   value: 'organic'   },
    { label: 'Contract',  value: 'contract'  },
  ];

  addForm = this.fb.group({
    firstName:    ['', Validators.required],
    lastName:     ['', Validators.required],
    email:        ['', [Validators.required, Validators.email]],
    password:     ['', [Validators.required, Validators.minLength(8)]],
    role:         ['developer', Validators.required],
    contractType: ['organic', Validators.required],
    department:   [''],
    phone:        [''],
  });

  readonly filteredUsers = computed(() => {
    let list = this.users();
    const rf = this.roleFilter();
    const q  = this.searchQuery().trim().toLowerCase();
    if (rf) list = list.filter((u) => u.role === rf);
    if (q)  list = list.filter((u) =>
      `${u.firstName} ${u.lastName} ${u.email} ${u.department ?? ''}`.toLowerCase().includes(q),
    );
    return list;
  });

  readonly summary = computed(() => {
    const us = this.users();
    return {
      total:     us.length,
      active:    us.filter((u) => u.isActive).length,
      admins:    us.filter((u) => u.role === 'admin').length,
      managers:  us.filter((u) => u.role === 'manager').length,
      developers:us.filter((u) => u.role === 'developer').length,
    };
  });

  ngOnInit() {
    this.userSvc.getAll().subscribe({
      next:  (u) => { this.users.set(u); this.loading.set(false); },
      error: ()  => this.loading.set(false),
    });
  }

  setFilter(role: string | null) {
    this.roleFilter.set(this.roleFilter() === role ? null : role);
  }

  openAddDialog() {
    this.addForm.reset({ role: 'developer', contractType: 'organic' });
    this.dialogVisible.set(true);
  }

  submitAdd() {
    if (this.addForm.invalid) { this.addForm.markAllAsTouched(); return; }
    this.saving.set(true);
    const v = this.addForm.value;
    this.userSvc.create({
      email:        v.email!,
      firstName:    v.firstName!,
      lastName:     v.lastName!,
      password:     v.password!,
      role:         v.role ?? 'developer',
      contractType: v.contractType ?? 'organic',
      department:   v.department || undefined,
      phone:        v.phone || undefined,
    }).subscribe({
      next: (user) => {
        this.users.update((list) => [user, ...list]);
        this.dialogVisible.set(false);
        this.saving.set(false);
        this.msgSvc.add({ severity: 'success', summary: 'Member added',
          detail: `${user.firstName} ${user.lastName} has been added.` });
      },
      error: (err) => {
        this.saving.set(false);
        const msg = err?.error?.message ?? 'Failed to add member.';
        this.msgSvc.add({ severity: 'error', summary: 'Error', detail: msg });
      },
    });
  }

  avatarGradient(role: string): string {
    const g: Record<string, string> = {
      admin:     'linear-gradient(135deg, #ef4444, #f97316)',
      manager:   'linear-gradient(135deg, #3b82f6, #8b5cf6)',
      developer: 'linear-gradient(135deg, #10b981, #14b8a6)',
    };
    return g[role] ?? 'linear-gradient(135deg, #64748b, #94a3b8)';
  }

  initials(u: User): string {
    return `${u.firstName?.[0] ?? ''}${u.lastName?.[0] ?? ''}`.toUpperCase();
  }

  roleClass(role: string): string {
    const m: Record<string, string> = {
      admin:     'role-badge role-badge--admin',
      manager:   'role-badge role-badge--manager',
      developer: 'role-badge role-badge--developer',
    };
    return m[role] ?? '';
  }

  contractTypeClass(ct: string): string {
    return ct === 'contract'
      ? 'contract-badge contract-badge--contract'
      : 'contract-badge contract-badge--organic';
  }

  confirmDeactivate(user: User, event: Event) {
    event.stopPropagation();
    this.confirmSvc.confirm({
      target:  event.target as EventTarget,
      message: `Deactivate ${user.firstName} ${user.lastName}? They will lose access immediately.`,
      header:  'Confirm Deactivation',
      icon:    'pi pi-exclamation-triangle',
      acceptButtonStyleClass: 'p-button-warning',
      accept:  () => {
        this.userSvc.deactivate(user.id).subscribe(() => {
          this.users.update((list) =>
            list.map((u) => (u.id === user.id ? { ...u, isActive: false } : u)),
          );
          this.msgSvc.add({ severity: 'warn', summary: 'Deactivated',
            detail: `${user.firstName} ${user.lastName} has been deactivated.` });
        });
      },
    });
  }
}
