import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API_CONFIG } from '../../../../core/config/api.config';
import { ServicesSection } from './services-section';

describe('ServicesSection', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServicesSection],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('loads real services from backend API and links cards to target pages', async () => {
    const fixture = TestBed.createComponent(ServicesSection);
    fixture.detectChanges();

    const req = httpMock.expectOne(API_CONFIG.endpoints.services);
    expect(req.request.method).toBe('GET');
    req.flush([
      {
        id: 1,
        slug: 'veterinary-consultations',
        name: 'Veterinary Consultations',
        description: 'Clinical checkups.',
        durationMinutes: 45,
        price: 65,
      },
      {
        id: 4,
        slug: 'vaccination-tracking',
        name: 'Vaccination Tracking',
        description: 'Booster reminders.',
        durationMinutes: 25,
        price: 35,
      },
    ]);

    await fixture.whenStable();
    fixture.detectChanges();

    const links = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('a.service-card'),
    );
    expect(links.length).toBe(2);
    expect(links[0].getAttribute('href')).toContain('/appointments');
    expect(links[1].getAttribute('href')).toContain('/records');
  });
});
