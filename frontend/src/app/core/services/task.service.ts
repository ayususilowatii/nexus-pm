import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Task, CreateTaskPayload, UpdateTaskPayload } from '../models/task.model';
import { ApiResponse } from '../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly api = `${environment.apiUrl}/tasks`;

  constructor(private readonly http: HttpClient) {}

  getAll(projectId?: string): Observable<Task[]> {
    const params = projectId
      ? new HttpParams().set('projectId', projectId)
      : undefined;
    return this.http
      .get<ApiResponse<Task[]>>(this.api, { params })
      .pipe(map((r) => r.data));
  }

  getById(id: string): Observable<Task> {
    return this.http
      .get<ApiResponse<Task>>(`${this.api}/${id}`)
      .pipe(map((r) => r.data));
  }

  getStats(): Observable<any> {
    return this.http
      .get<ApiResponse<any>>(`${this.api}/stats`)
      .pipe(map((r) => r.data));
  }

  create(payload: CreateTaskPayload): Observable<Task> {
    return this.http
      .post<ApiResponse<Task>>(this.api, payload)
      .pipe(map((r) => r.data));
  }

  update(id: string, payload: UpdateTaskPayload): Observable<Task> {
    return this.http
      .patch<ApiResponse<Task>>(`${this.api}/${id}`, payload)
      .pipe(map((r) => r.data));
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
