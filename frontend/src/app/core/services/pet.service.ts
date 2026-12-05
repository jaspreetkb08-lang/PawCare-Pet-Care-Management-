import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { PetRequest, PetResponse } from '../models/pet.model';

@Injectable({ providedIn: 'root' })
export class PetService {
  private readonly http = inject(HttpClient);

  listPets(): Observable<PetResponse[]> {
    return this.http.get<PetResponse[]>(API_CONFIG.endpoints.pets);
  }

  createPet(payload: PetRequest): Observable<PetResponse> {
    return this.http.post<PetResponse>(API_CONFIG.endpoints.pets, this.normalizePayload(payload));
  }

  updatePet(petId: number, payload: PetRequest): Observable<PetResponse> {
    return this.http.put<PetResponse>(
      `${API_CONFIG.endpoints.pets}/${petId}`,
      this.normalizePayload(payload),
    );
  }

  deletePet(petId: number): Observable<void> {
    return this.http.delete<void>(`${API_CONFIG.endpoints.pets}/${petId}`);
  }

  private normalizePayload(payload: PetRequest): PetRequest {
    return {
      name: payload.name.trim(),
      species: payload.species.trim(),
      breed: payload.breed?.trim() ? payload.breed.trim() : null,
      ageYears: payload.ageYears,
      weightKg: payload.weightKg,
      medicalNotes: payload.medicalNotes?.trim() ? payload.medicalNotes.trim() : null,
    };
  }
}
