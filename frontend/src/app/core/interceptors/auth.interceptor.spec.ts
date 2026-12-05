import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_CONFIG } from '../config/api.config';
import { AuthService } from '../services/auth.service';
import { authInterceptor } from './auth.interceptor';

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

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let authService: AuthService;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
  });

  afterEach(() => {
    httpMock.verify();
    sessionStorage.clear();
  });

  it('attaches Bearer token to protected API requests', () => {
    const token = createJwtWithFutureExp();
    authService.login({ email: 'test@example.com', password: 'TestPass123!' }).subscribe();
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

    http.get(API_CONFIG.endpoints.auth.me).subscribe();
    const meReq = httpMock.expectOne(API_CONFIG.endpoints.auth.me);
    expect(meReq.request.headers.get('Authorization')).toBe(`Bearer ${token}`);
    meReq.flush({
      id: 1,
      fullName: 'Test User',
      email: 'test@example.com',
      phone: null,
      role: 'OWNER',
    });
  });

  it('does not attach Authorization header to external requests', () => {
    const token = createJwtWithFutureExp();
    authService.login({ email: 'test@example.com', password: 'TestPass123!' }).subscribe();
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

    http.get('https://external.example/data').subscribe();
    const extReq = httpMock.expectOne('https://external.example/data');
    expect(extReq.request.headers.has('Authorization')).toBe(false);
    extReq.flush({});
  });
});
