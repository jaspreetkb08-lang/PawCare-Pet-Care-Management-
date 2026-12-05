import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { ServiceDto } from '../models/service.model';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);

  listServices(): Observable<ServiceDto[]> {
    return this.http.get<ServiceDto[]>(API_CONFIG.endpoints.services);
  }
}
