import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { VeterinarianDto } from '../models/veterinarian.model';

@Injectable({ providedIn: 'root' })
export class VeterinarianService {
  private readonly http = inject(HttpClient);

  listVeterinarians(): Observable<VeterinarianDto[]> {
    return this.http.get<VeterinarianDto[]>(API_CONFIG.endpoints.veterinarians);
  }

  getVeterinarian(id: number): Observable<VeterinarianDto> {
    return this.http.get<VeterinarianDto>(`${API_CONFIG.endpoints.veterinarians}/${id}`);
  }
}
