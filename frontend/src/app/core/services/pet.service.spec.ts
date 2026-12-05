import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_CONFIG } from '../config/api.config';
import { authInterceptor } from '../interceptors/auth.interceptor';
import { PetResponse } from '../models/pet.model';
import { AuthService } from './auth.service';
import { PetService } from './pet.service';

function createJwtWithFutureExp(): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: 'owner@example.com',
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
  );
  return `${header}.${payload}.signature`;
}

describe('PetService', () => {
  let petService: PetService;
  let authService: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    petService = TestBed.inject(PetService);
    authService = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);

    const token = createJwtWithFutureExp();
    authService.login({ email: 'owner@example.com', password: 'Password1!' }).subscribe();
    httpMock.expectOne(API_CONFIG.endpoints.auth.login).flush({
      token,
      user: {
        id: 4,
        fullName: 'Test Owner',
        email: 'owner@example.com',
        phone: null,
        role: 'OWNER',
      },
    });
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
  });

  it('fetches authenticated owner pets with Bearer token', () => {
    const samplePets: PetResponse[] = [
      {
        id: 1,
        ownerId: 4,
        ownerName: 'Test Owner',
        name: 'Milo',
        species: 'Dog',
        breed: 'Beagle',
        ageYears: 4,
        weightKg: 11.5,
        medicalNotes: 'No allergies',
        createdAt: '2026-12-05T09:00:00Z',
      },
    ];

    let result: PetResponse[] = [];
    petService.listPets().subscribe((pets) => {
      result = pets;
    });

    const req = httpMock.expectOne(API_CONFIG.endpoints.pets);
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toContain('Bearer ');
    req.flush(samplePets);

    expect(result).toEqual(samplePets);
  });

  it('creates, updates, and deletes a pet via REST endpoints', () => {
    petService
      .createPet({
        name: 'Luna',
        species: 'Cat',
        breed: 'Siamese',
        ageYears: 2,
        weightKg: 4.1,
        medicalNotes: null,
      })
      .subscribe();

    const createReq = httpMock.expectOne(API_CONFIG.endpoints.pets);
    expect(createReq.request.method).toBe('POST');
    expect(createReq.request.body.name).toBe('Luna');
    createReq.flush({
      id: 2,
      ownerId: 4,
      ownerName: 'Test Owner',
      name: 'Luna',
      species: 'Cat',
      breed: 'Siamese',
      ageYears: 2,
      weightKg: 4.1,
      medicalNotes: null,
      createdAt: '2026-12-05T09:05:00Z',
    });

    petService
      .updatePet(2, {
        name: 'Luna',
        species: 'Cat',
        breed: 'Siamese',
        ageYears: 3,
        weightKg: 4.3,
        medicalNotes: 'Annual checkup complete',
      })
      .subscribe();

    const updateReq = httpMock.expectOne(`${API_CONFIG.endpoints.pets}/2`);
    expect(updateReq.request.method).toBe('PUT');
    updateReq.flush({});

    petService.deletePet(2).subscribe();
    const deleteReq = httpMock.expectOne(`${API_CONFIG.endpoints.pets}/2`);
    expect(deleteReq.request.method).toBe('DELETE');
    deleteReq.flush(null, { status: 204, statusText: 'No Content' });
  });
});
