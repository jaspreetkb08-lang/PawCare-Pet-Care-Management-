import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_CONFIG } from '../config/api.config';
import { AuthResponse } from '../models/auth.model';
import { AuthService } from './auth.service';

function createJwtWithFutureExp(): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: 'test@example.com',
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
  );
  return `${header}.${payload}.signature`;
}

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
  });

  it('registers a user via POST /auth/register and stores the session', () => {
    const token = createJwtWithFutureExp();
    const mockResponse: AuthResponse = {
      token,
      user: {
        id: 1,
        fullName: 'Test User',
        email: 'test@example.com',
        phone: '9876543210',
        role: 'OWNER',
      },
    };

    let received: AuthResponse | undefined;
    service
      .register({
        fullName: 'Test User',
        email: 'test@example.com',
        password: 'TestPass123!',
        phone: '9876543210',
      })
      .subscribe((res) => {
        received = res;
      });

    const req = httpMock.expectOne(API_CONFIG.endpoints.auth.register);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      fullName: 'Test User',
      email: 'test@example.com',
      password: 'TestPass123!',
      phone: '9876543210',
    });
    req.flush(mockResponse);

    expect(received).toEqual(mockResponse);
    expect(service.isAuthenticated()).toBe(true);
    expect(service.getToken()).toBe(token);
    expect(service.currentUser()?.email).toBe('test@example.com');
  });

  it('logs in a user via POST /auth/login and stores the session', () => {
    const token = createJwtWithFutureExp();
    const mockResponse: AuthResponse = {
      token,
      user: {
        id: 1,
        fullName: 'Test User',
        email: 'test@example.com',
        phone: '9876543210',
        role: 'OWNER',
      },
    };

    service
      .login({
        email: 'test@example.com',
        password: 'TestPass123!',
      })
      .subscribe();

    const req = httpMock.expectOne(API_CONFIG.endpoints.auth.login);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      email: 'test@example.com',
      password: 'TestPass123!',
    });
    req.flush(mockResponse);

    expect(service.isAuthenticated()).toBe(true);
    expect(service.getToken()).toBe(token);
  });

  it('clears token and user state on logout', () => {
    const token = createJwtWithFutureExp();
    service.login({ email: 'test@example.com', password: 'TestPass123!' }).subscribe();
    httpMock.expectOne(API_CONFIG.endpoints.auth.login).flush({
      token,
      user: {
        id: 1,
        fullName: 'Test User',
        email: 'test@example.com',
        phone: null,
        role: 'OWNER',
      },
    });

    service.logout();
    expect(service.isAuthenticated()).toBe(false);
    expect(service.getToken()).toBeNull();
    expect(service.currentUser()).toBeNull();
  });
});
