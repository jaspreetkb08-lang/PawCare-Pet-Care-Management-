import { environment } from '../../../environments/environment';

export const API_CONFIG = {
  baseUrl: environment.apiBaseUrl,
  endpoints: {
    health: `${environment.apiBaseUrl}/health`,
    auth: {
      register: `${environment.apiBaseUrl}/auth/register`,
      login: `${environment.apiBaseUrl}/auth/login`,
      me: `${environment.apiBaseUrl}/auth/me`,
    },
    pets: `${environment.apiBaseUrl}/pets`,
    services: `${environment.apiBaseUrl}/services`,
    veterinarians: `${environment.apiBaseUrl}/veterinarians`,
    appointments: `${environment.apiBaseUrl}/appointments`,
    healthRecords: `${environment.apiBaseUrl}/health-records`,
  },
} as const;
