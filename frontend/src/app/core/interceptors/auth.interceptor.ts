import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const isApiRequest = req.url.startsWith(API_CONFIG.baseUrl);
  const isPublicAuthEndpoint =
    req.url === API_CONFIG.endpoints.auth.login ||
    req.url === API_CONFIG.endpoints.auth.register;

  let outgoingReq = req;
  if (isApiRequest && !isPublicAuthEndpoint && !req.headers.has('Authorization')) {
    const token = authService.getToken();
    if (token) {
      outgoingReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      });
    }
  }

  return next(outgoingReq).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        isApiRequest &&
        !isPublicAuthEndpoint
      ) {
        authService.logout();
      }
      return throwError(() => error);
    }),
  );
};
