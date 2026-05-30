import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { MessageModule } from 'primeng/message';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    CheckboxModule,
    MessageModule,
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(false);
  readonly error = signal('');
  readonly year = new Date().getFullYear();

  readonly features = [
    {
      icon: 'pi pi-chart-line',
      title: 'Real-time Analytics',
      desc: 'Live dashboards with KPIs, burn-down charts, and velocity metrics.',
    },
    {
      icon: 'pi pi-sitemap',
      title: 'Portfolio Management',
      desc: 'Manage multiple projects with full lifecycle tracking.',
    },
    {
      icon: 'pi pi-shield',
      title: 'Role-Based Access',
      desc: 'Granular RBAC for Admins, Managers, and Developers.',
    },
  ];

  readonly form = this.fb.group({
    email: ['admin@nexuspm.io', [Validators.required, Validators.email]],
    password: ['password123', [Validators.required, Validators.minLength(6)]],
  });

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.auth.login(this.form.value as any).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.error.set(
          err.error?.error?.message ?? 'Invalid credentials. Please try again.',
        );
        this.loading.set(false);
      },
    });
  }

  get emailCtrl() { return this.form.controls['email']; }
  get passwordCtrl() { return this.form.controls['password']; }
}
