import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { VeterinarianDto } from '../../../core/models/veterinarian.model';
import { AuthService } from '../../../core/services/auth.service';
import { VeterinarianService } from '../../../core/services/veterinarian.service';

@Component({
  selector: 'app-veterinarian-profile-page',
  imports: [RouterLink],
  templateUrl: './veterinarian-profile-page.html',
  styleUrl: './veterinarian-profile-page.scss',
})
export class VeterinarianProfilePage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly veterinarianService = inject(VeterinarianService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly veterinarian = signal<VeterinarianDto | null>(null);
  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);

  private currentId: number | null = null;

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const rawId = params.get('id');
      const parsedId = rawId ? Number(rawId) : NaN;
      if (!Number.isInteger(parsedId) || parsedId <= 0) {
        this.currentId = null;
        this.veterinarian.set(null);
        this.isLoading.set(false);
        this.errorMessage.set('Invalid veterinarian profile ID.');
        return;
      }
      this.currentId = parsedId;
      this.loadProfile(parsedId);
    });
  }

  protected retry(): void {
    if (this.currentId !== null) {
      this.loadProfile(this.currentId);
    }
  }

  private loadProfile(id: number): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.veterinarianService
      .getVeterinarian(id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (vet) => {
          this.veterinarian.set(vet);
        },
        error: (error: unknown) => {
          this.veterinarian.set(null);
          this.errorMessage.set(
            this.authService.extractErrorMessage(
              error,
              'Could not load this veterinarian profile.',
            ),
          );
        },
      });
  }
}
