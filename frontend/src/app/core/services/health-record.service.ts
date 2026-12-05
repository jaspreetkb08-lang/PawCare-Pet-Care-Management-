import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { HealthRecordRequest, HealthRecordResponse } from '../models/health-record.model';

@Injectable({ providedIn: 'root' })
export class HealthRecordService {
  private readonly http = inject(HttpClient);

  listRecords(petId?: number | null): Observable<HealthRecordResponse[]> {
    let params = new HttpParams();
    if (petId !== null && petId !== undefined) {
      params = params.set('petId', petId);
    }
    return this.http.get<HealthRecordResponse[]>(API_CONFIG.endpoints.healthRecords, { params });
  }

  createRecord(payload: HealthRecordRequest): Observable<HealthRecordResponse> {
    return this.http.post<HealthRecordResponse>(API_CONFIG.endpoints.healthRecords, {
      ...payload,
      title: payload.title.trim(),
      description: payload.description.trim(),
    });
  }
}
