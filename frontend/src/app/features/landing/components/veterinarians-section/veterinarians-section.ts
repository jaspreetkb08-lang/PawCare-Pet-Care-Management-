import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { VeterinarianDto } from '../../../../core/models/veterinarian.model';
import { AuthService } from '../../../../core/services/auth.service';
import { VeterinarianService } from '../../../../core/services/veterinarian.service';

@Component({
  selector: 'app-veterinarians-section',
  imports: [RouterLink],
  templateUrl: './veterinarians-section.html',
  styleUrl: './veterinarians-section.scss',
})
export class VeterinariansSection implements OnInit {
  private readonly veterinarianService = inject(VeterinarianService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly veterinarians = signal<VeterinarianDto[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.loadVeterinarians();
  }

  protected loadVeterinarians(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.veterinarianService
      .listVeterinarians()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (vets) => {
          this.veterinarians.set(vets);
        },
        error: (error: unknown) => {
          this.veterinarians.set([]);
          this.errorMessage.set(
            this.authService.extractErrorMessage(
              error,
              'Unable to load the veterinarian directory right now.',
            ),
          );
        },
      });
  }
}
