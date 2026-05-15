import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const auth = inject(AuthService);
  const msg = inject(MessageService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401) {
        auth.logout();
        return throwError(() => err);
      }

      if (err.status === 403) {
        msg.add({
          severity: 'warn',
          summary: 'Access Denied',
          detail: 'You do not have permission to perform this action.',
        });
        return throwError(() => err);
      }

      const detail =
        err.error?.error?.message ??
        err.error?.message ??
        err.message ??
        'An unexpected error occurred.';

      if (err.status !== 404) {
        msg.add({ severity: 'error', summary: 'Error', detail: String(detail) });
      }

      return throwError(() => err);
    }),
  );
};
