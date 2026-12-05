import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { MyPetsSection } from '../../pets/my-pets-section/my-pets-section';

@Component({
  selector: 'app-account-page',
  imports: [RouterLink, MyPetsSection],
  templateUrl: './account-page.html',
  styleUrl: './account-page.scss',
})
export class AccountPage implements OnInit {
  protected readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly openAddPetOnInit = signal(false);
  protected readonly isRefreshing = signal(false);
  protected readonly statusMessage = signal<string | null>(null);
  protected readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.openAddPetOnInit.set(Boolean(this.route.snapshot.data['openAddPet']));
  }

  protected refreshProfile(): void {
    this.statusMessage.set(null);
    this.errorMessage.set(null);
    this.isRefreshing.set(true);

    this.authService
      .fetchCurrentUser()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isRefreshing.set(false)),
      )
      .subscribe({
        next: (user) => {
          this.statusMessage.set(`Session verified with backend for ${user.email}.`);
        },
        error: (error: unknown) => {
          this.errorMessage.set(
            this.authService.extractErrorMessage(
              error,
              'Could not verify your session with the backend.',
            ),
          );
          if (!this.authService.isAuthenticated()) {
            void this.router.navigate(['/login']);
          }
        },
      });
  }

  protected signOut(): void {
    this.authService.logout();
    void this.router.navigate(['/login']);
  }
}
