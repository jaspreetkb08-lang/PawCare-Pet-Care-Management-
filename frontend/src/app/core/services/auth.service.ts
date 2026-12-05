import { HttpErrorResponse, HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import {
  ApiErrorResponse,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  UserSummary,
} from '../models/auth.model';

const TOKEN_STORAGE_KEY = 'pawcare_auth_token';
const USER_STORAGE_KEY = 'pawcare_auth_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly tokenState = signal<string | null>(null);
  private readonly userState = signal<UserSummary | null>(null);

  readonly token = this.tokenState.asReadonly();
  readonly currentUser = this.userState.asReadonly();
  readonly isAuthenticated = computed(() => {
    const token = this.tokenState();
    return token !== null && !this.isTokenExpired(token) && this.userState() !== null;
  });

  constructor() {
    this.restoreSession();
  }

  register(payload: RegisterRequest): Observable<AuthResponse> {
    const normalizedPayload: RegisterRequest = {
      fullName: payload.fullName.trim(),
      email: payload.email.trim(),
      password: payload.password,
      phone: payload.phone?.trim() ? payload.phone.trim() : null,
    };

    return this.http
      .post<AuthResponse>(API_CONFIG.endpoints.auth.register, normalizedPayload)
      .pipe(tap((response) => this.persistSession(response)));
  }

  login(payload: LoginRequest): Observable<AuthResponse> {
    const normalizedPayload: LoginRequest = {
      email: payload.email.trim(),
      password: payload.password,
    };

    return this.http
      .post<AuthResponse>(API_CONFIG.endpoints.auth.login, normalizedPayload)
      .pipe(tap((response) => this.persistSession(response)));
  }

  fetchCurrentUser(): Observable<UserSummary> {
    return this.http.get<UserSummary>(API_CONFIG.endpoints.auth.me).pipe(
      tap((user) => {
        this.userState.set(user);
        this.writeStorage(USER_STORAGE_KEY, JSON.stringify(user));
      }),
      catchError((error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.logout();
        }
        return throwError(() => error);
      }),
    );
  }

  getToken(): string | null {
    const token = this.tokenState();
    if (!token) {
      return null;
    }
    if (this.isTokenExpired(token)) {
      this.logout();
      return null;
    }
    return token;
  }

  logout(): void {
    this.tokenState.set(null);
    this.userState.set(null);
    this.removeStorage(TOKEN_STORAGE_KEY);
    this.removeStorage(USER_STORAGE_KEY);
  }

  extractErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
    if (!(error instanceof HttpErrorResponse)) {
      return fallback;
    }

    if (error.status === 0) {
      return 'Unable to reach the PawCare server. Please ensure the backend is running on http://localhost:8080.';
    }

    const body = error.error as ApiErrorResponse | string | null | undefined;
    if (body && typeof body === 'object') {
      if (body.fieldErrors && Object.keys(body.fieldErrors).length > 0) {
        return Object.values(body.fieldErrors).join(' ');
      }
      if (body.message && body.message.trim().length > 0) {
        return body.message;
      }
    }

    if (typeof body === 'string' && body.trim().length > 0) {
      return body;
    }

    if (error.status === 401) {
      return 'Invalid email or password.';
    }
    if (error.status === 409) {
      return 'An account with this email already exists.';
    }

    return fallback;
  }

  private persistSession(response: AuthResponse): void {
    if (!response?.token || !response?.user) {
      return;
    }
    this.tokenState.set(response.token);
    this.userState.set(response.user);
    this.writeStorage(TOKEN_STORAGE_KEY, response.token);
    this.writeStorage(USER_STORAGE_KEY, JSON.stringify(response.user));
  }

  private restoreSession(): void {
    const storedToken = this.readStorage(TOKEN_STORAGE_KEY);
    const storedUserRaw = this.readStorage(USER_STORAGE_KEY);

    if (!storedToken || !storedUserRaw || this.isTokenExpired(storedToken)) {
      this.logout();
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUserRaw) as UserSummary;
      if (!parsedUser || typeof parsedUser.email !== 'string') {
        this.logout();
        return;
      }
      this.tokenState.set(storedToken);
      this.userState.set(parsedUser);
    } catch {
      this.logout();
    }
  }

  private isTokenExpired(token: string): boolean {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return true;
    }
    try {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
      const payload = JSON.parse(atob(padded)) as { exp?: unknown };
      if (typeof payload.exp !== 'number') {
        return false;
      }
      const nowSeconds = Math.floor(Date.now() / 1000);
      return nowSeconds >= payload.exp;
    } catch {
      return true;
    }
  }

  private readStorage(key: string): string | null {
    try {
      if (typeof sessionStorage === 'undefined') {
        return null;
      }
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  }

  private writeStorage(key: string, value: string): void {
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem(key, value);
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }

  private removeStorage(key: string): void {
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem(key);
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }
}
