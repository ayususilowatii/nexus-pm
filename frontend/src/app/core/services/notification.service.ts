import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Notification } from '../models/notification.model';
import { ApiResponse } from '../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly api = `${environment.apiUrl}/notifications`;

  readonly items   = signal<Notification[]>([]);
  readonly unread  = computed(() => this.items().filter((n) => !n.isRead).length);

  constructor(private readonly http: HttpClient) {}

  load() {
    return this.http
      .get<ApiResponse<Notification[]>>(this.api)
      .pipe(tap((r) => this.items.set(r.data)));
  }

  markRead(id: string) {
    return this.http
      .patch<ApiResponse<Notification>>(`${this.api}/${id}/read`, {})
      .pipe(tap((r) => {
        this.items.update((list) =>
          list.map((n) => (n.id === id ? r.data : n)),
        );
      }));
  }

  markAllRead() {
    return this.http
      .patch<void>(`${this.api}/read-all`, {})
      .pipe(tap(() => {
        this.items.update((list) => list.map((n) => ({ ...n, isRead: true })));
      }));
  }

  remove(id: string) {
    return this.http
      .delete<void>(`${this.api}/${id}`)
      .pipe(tap(() => {
        this.items.update((list) => list.filter((n) => n.id !== id));
      }));
  }
}
