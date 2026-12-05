import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { AppointmentsPage } from './features/appointments/appointments-page/appointments-page';
import { AccountPage } from './features/auth/account-page/account-page';
import { LoginPage } from './features/auth/login-page/login-page';
import { RegisterPage } from './features/auth/register-page/register-page';
import { LandingPage } from './features/landing/landing-page';
import { HealthRecordsPage } from './features/records/health-records-page/health-records-page';
import { VeterinarianProfilePage } from './features/veterinarians/veterinarian-profile-page/veterinarian-profile-page';

export const routes: Routes = [
  {
    path: '',
    component: LandingPage,
    title: 'PawCare – Pet Care Management System',
  },
  {
    path: 'login',
    component: LoginPage,
    title: 'Sign In – PawCare',
  },
  {
    path: 'register',
    component: RegisterPage,
    title: 'Create Account – PawCare',
  },
  {
    path: 'veterinarians/:id',
    component: VeterinarianProfilePage,
    title: 'Veterinarian Profile – PawCare',
  },
  {
    path: 'account',
    component: AccountPage,
    canActivate: [authGuard],
    title: 'Owner Dashboard & My Pets – PawCare',
  },
  {
    path: 'dashboard',
    component: AccountPage,
    canActivate: [authGuard],
    title: 'Owner Dashboard & My Pets – PawCare',
  },
  {
    path: 'pets',
    component: AccountPage,
    canActivate: [authGuard],
    title: 'My Pets – PawCare',
  },
  {
    path: 'pets/add',
    component: AccountPage,
    canActivate: [authGuard],
    data: { openAddPet: true },
    title: 'Add Pet – PawCare',
  },
  {
    path: 'appointments',
    component: AppointmentsPage,
    canActivate: [authGuard],
    title: 'Appointments – PawCare',
  },
  {
    path: 'records',
    component: HealthRecordsPage,
    canActivate: [authGuard],
    title: 'Medical Records & Vaccinations – PawCare',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
