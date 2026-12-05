import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API_CONFIG } from '../../../../core/config/api.config';
import { VeterinariansSection } from './veterinarians-section';

describe('VeterinariansSection', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VeterinariansSection],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('renders veterinarians returned by the backend API', async () => {
    const fixture = TestBed.createComponent(VeterinariansSection);
    fixture.detectChanges();

    const req = httpMock.expectOne(API_CONFIG.endpoints.veterinarians);
    expect(req.request.method).toBe('GET');
    req.flush([
      {
        id: 1,
        fullName: 'Dr. Elena Vance',
        credentials: 'DVM, Companion Medicine',
        specialty: 'Preventive & Internal Medicine',
        experience: '11 years clinical experience',
        availability: 'Mon – Fri · 9:00 AM – 5:00 PM',
        bio: 'Focuses on long-term wellness planning.',
        initials: 'EV',
      },
    ]);

    await fixture.whenStable();
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Dr. Elena Vance');
    expect(text).toContain('Verified Vet');
    expect(text).not.toContain('Sample Veterinarian Data');
  });

  it('shows empty state when backend returns no veterinarians', async () => {
    const fixture = TestBed.createComponent(VeterinariansSection);
    fixture.detectChanges();

    const req = httpMock.expectOne(API_CONFIG.endpoints.veterinarians);
    req.flush([]);

    await fixture.whenStable();
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('No verified veterinarians listed yet');
  });

  it('shows error state when backend request fails', async () => {
    const fixture = TestBed.createComponent(VeterinariansSection);
    fixture.detectChanges();

    const req = httpMock.expectOne(API_CONFIG.endpoints.veterinarians);
    req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });

    await fixture.whenStable();
    fixture.detectChanges();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Could not load veterinarians');
  });
});
