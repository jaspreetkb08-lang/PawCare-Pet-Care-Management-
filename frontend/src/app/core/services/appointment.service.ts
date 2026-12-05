import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import {
  AppointmentRequest,
  AppointmentResponse,
  AppointmentStatus,
  AppointmentStatusRequest,
} from '../models/appointment.model';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private readonly http = inject(HttpClient);

  listAppointments(): Observable<AppointmentResponse[]> {
    return this.http.get<AppointmentResponse[]>(API_CONFIG.endpoints.appointments);
  }

  createAppointment(payload: AppointmentRequest): Observable<AppointmentResponse> {
    return this.http.post<AppointmentResponse>(API_CONFIG.endpoints.appointments, {
      ...payload,
      notes: payload.notes?.trim() ? payload.notes.trim() : null,
    });
  }

  updateStatus(appointmentId: number, status: AppointmentStatus): Observable<AppointmentResponse> {
    const body: AppointmentStatusRequest = { status };
    return this.http.patch<AppointmentResponse>(
      `${API_CONFIG.endpoints.appointments}/${appointmentId}/status`,
      body,
    );
  }
}
