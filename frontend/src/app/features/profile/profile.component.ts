import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { DividerModule } from 'primeng/divider';
import { MessageService } from 'primeng/api';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { User } from '../../core/models/user.model';

function passwordMatch(control: AbstractControl): ValidationErrors | null {
  const newPw  = control.get('newPassword')?.value;
  const confirm = control.get('confirmPassword')?.value;
  return newPw && confirm && newPw !== confirm ? { mismatch: true } : null;
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    ButtonModule, InputTextModule, PasswordModule, DividerModule,
  ],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit {
  readonly auth    = inject(AuthService);
  private readonly userSvc = inject(UserService);
  private readonly msgSvc  = inject(MessageService);
  private readonly fb      = inject(FormBuilder);

  user = signal<User | null>(null);
  savingProfile = signal(false);
  savingPassword = signal(false);

  readonly profileForm = this.fb.group({
    firstName:  ['', [Validators.required, Validators.minLength(2)]],
    lastName:   ['', [Validators.required, Validators.minLength(2)]],
    department: [''],
    phone:      [''],
  });

  readonly passwordForm = this.fb.group({
    currentPassword: ['', Validators.required],
    newPassword:     ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required],
  }, { validators: passwordMatch });

  ngOnInit() {
    const u = this.auth.currentUser();
    if (!u) return;
    this.user.set(u);
    this.profileForm.patchValue({
      firstName:  u.firstName,
      lastName:   u.lastName,
      department: u.department ?? '',
      phone:      u.phone ?? '',
    });
  }

  get initials(): string {
    const u = this.user();
    return `${u?.firstName?.[0] ?? ''}${u?.lastName?.[0] ?? ''}`.toUpperCase();
  }

  get roleLabel(): string {
    const r = this.user()?.role;
    return r ? r.charAt(0).toUpperCase() + r.slice(1) : '';
  }

  saveProfile() {
    if (this.profileForm.invalid) { this.profileForm.markAllAsTouched(); return; }
    const u = this.user();
    if (!u) return;

    this.savingProfile.set(true);
    const payload = this.profileForm.value as any;

    this.userSvc.update(u.id, payload).subscribe({
      next: (updated) => {
        this.user.set(updated);
        this.auth.updateCurrentUser(updated);
        this.msgSvc.add({ severity: 'success', summary: 'Saved', detail: 'Profile updated successfully.' });
        this.savingProfile.set(false);
      },
      error: () => this.savingProfile.set(false),
    });
  }

  changePassword() {
    if (this.passwordForm.invalid) { this.passwordForm.markAllAsTouched(); return; }
    const u = this.user();
    if (!u) return;

    const { currentPassword, newPassword } = this.passwordForm.value as any;
    this.savingPassword.set(true);

    this.userSvc.changePassword(u.id, currentPassword, newPassword).subscribe({
      next: () => {
        this.passwordForm.reset();
        this.msgSvc.add({ severity: 'success', summary: 'Done', detail: 'Password changed successfully.' });
        this.savingPassword.set(false);
      },
      error: (err) => {
        const msg = err.error?.error?.message ?? 'Failed to change password.';
        this.msgSvc.add({ severity: 'error', summary: 'Error', detail: msg });
        this.savingPassword.set(false);
      },
    });
  }

  f(name: string) { return this.profileForm.get(name)!; }
  p(name: string) { return this.passwordForm.get(name)!; }
}
