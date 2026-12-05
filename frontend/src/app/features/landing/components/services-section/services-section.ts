import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ServiceDto } from '../../../../core/models/service.model';
import { AuthService } from '../../../../core/services/auth.service';
import { CatalogService } from '../../../../core/services/catalog.service';

@Component({
  selector: 'app-services-section',
  imports: [RouterLink],
  templateUrl: './services-section.html',
  styleUrl: './services-section.scss',
})
export class ServicesSection implements OnInit {
  private readonly catalogService = inject(CatalogService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly services = signal<ServiceDto[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.loadServices();
  }

  protected loadServices(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.catalogService
      .listServices()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (services) => {
          this.services.set(services);
        },
        error: (error: unknown) => {
          this.services.set([]);
          this.errorMessage.set(
            this.authService.extractErrorMessage(
              error,
              'Unable to load care services right now.',
            ),
          );
        },
      });
  }

  protected getServiceRoute(slug: string): string {
    if (slug === 'medical-records' || slug === 'vaccination-tracking') {
      return '/records';
    }
    return '/appointments';
  }

  protected getServiceQueryParams(service: ServiceDto): Record<string, string | number> {
    if (service.slug === 'vaccination-tracking') {
      return { type: 'VACCINATION' };
    }
    if (service.slug === 'medical-records') {
      return {};
    }
    return { serviceId: service.id };
  }

  protected getServiceActionLabel(slug: string): string {
    switch (slug) {
      case 'veterinary-consultations':
        return 'Book Consultation →';
      case 'appointments':
        return 'Schedule Appointment →';
      case 'medical-records':
        return 'Open Medical Records →';
      case 'vaccination-tracking':
        return 'Track Vaccinations →';
      default:
        return 'Book Service →';
    }
  }
}
