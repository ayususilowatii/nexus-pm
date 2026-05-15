import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  Project,
  CreateProjectPayload,
  UpdateProjectPayload,
} from '../models/project.model';
import { ApiResponse } from '../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly api = `${environment.apiUrl}/projects`;

  constructor(private readonly http: HttpClient) {}

  getAll(): Observable<Project[]> {
    return this.http
      .get<ApiResponse<Project[]>>(this.api)
      .pipe(map((r) => r.data));
  }

  getById(id: string): Observable<Project> {
    return this.http
      .get<ApiResponse<Project>>(`${this.api}/${id}`)
      .pipe(map((r) => r.data));
  }

  getStats(): Observable<any> {
    return this.http
      .get<ApiResponse<any>>(`${this.api}/stats`)
      .pipe(map((r) => r.data));
  }

  create(payload: CreateProjectPayload): Observable<Project> {
    return this.http
      .post<ApiResponse<Project>>(this.api, payload)
      .pipe(map((r) => r.data));
  }

  update(id: string, payload: UpdateProjectPayload): Observable<Project> {
    return this.http
      .patch<ApiResponse<Project>>(`${this.api}/${id}`, payload)
      .pipe(map((r) => r.data));
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
