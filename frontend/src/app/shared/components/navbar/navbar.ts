import { Component, inject, output, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LANDING_NAV_LINKS } from '../../../core/data/landing-sample.data';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  protected readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly authAction = output<'login' | 'register'>();

  protected readonly navLinks = LANDING_NAV_LINKS;
  protected readonly menuOpen = signal(false);

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  protected handleAuthClick(mode: 'login' | 'register'): void {
    this.closeMenu();
    this.authAction.emit(mode);
  }

  protected handleLogout(): void {
    this.closeMenu();
    this.authService.logout();
    void this.router.navigate(['/']);
  }
}
