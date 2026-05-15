import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { User } from '../models/user.model';
import { ApiResponse } from '../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly api = `${environment.apiUrl}/users`;

  constructor(private readonly http: HttpClient) {}

  getAll(): Observable<User[]> {
    return this.http
      .get<ApiResponse<User[]>>(this.api)
      .pipe(map((r) => r.data));
  }

  getById(id: string): Observable<User> {
    return this.http
      .get<ApiResponse<User>>(`${this.api}/${id}`)
      .pipe(map((r) => r.data));
  }

  getStats(): Observable<any> {
    return this.http
      .get<ApiResponse<any>>(`${this.api}/stats`)
      .pipe(map((r) => r.data));
  }

  update(id: string, payload: Partial<User>): Observable<User> {
    return this.http
      .patch<ApiResponse<User>>(`${this.api}/${id}`, payload)
      .pipe(map((r) => r.data));
  }

  deactivate(id: string): Observable<User> {
    return this.http
      .delete<ApiResponse<User>>(`${this.api}/${id}`)
      .pipe(map((r) => r.data));
  }
}
