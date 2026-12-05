import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { AppointmentResponse } from '../../../core/models/appointment.model';
import { PetResponse } from '../../../core/models/pet.model';
import { ServiceDto } from '../../../core/models/service.model';
import { VeterinarianDto } from '../../../core/models/veterinarian.model';
import { AppointmentService } from '../../../core/services/appointment.service';
import { AuthService } from '../../../core/services/auth.service';
import { CatalogService } from '../../../core/services/catalog.service';
import { PetService } from '../../../core/services/pet.service';
import { VeterinarianService } from '../../../core/services/veterinarian.service';

@Component({
  selector: 'app-appointments-page',
  imports: [ReactiveFormsModule, RouterLink, DatePipe],
  templateUrl: './appointments-page.html',
  styleUrl: './appointments-page.scss',
})
export class AppointmentsPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly appointmentService = inject(AppointmentService);
  private readonly petService = inject(PetService);
  private readonly catalogService = inject(CatalogService);
  private readonly veterinarianService = inject(VeterinarianService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly appointments = signal<AppointmentResponse[]>([]);
  protected readonly pets = signal<PetResponse[]>([]);
  protected readonly services = signal<ServiceDto[]>([]);
  protected readonly veterinarians = signal<VeterinarianDto[]>([]);

  protected readonly isLoading = signal(true);
  protected readonly isSubmitting = signal(false);
  protected readonly updatingId = signal<number | null>(null);
  protected readonly showForm = signal(true);

  protected readonly loadError = signal<string | null>(null);
  protected readonly formError = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);

  protected readonly appointmentForm = this.fb.group({
    petId: this.fb.control<number | null>(null, [Validators.required]),
    serviceId: this.fb.control<number | null>(null, [Validators.required]),
    vetId: this.fb.control<number | null>(null, [Validators.required]),
    appointmentDate: this.fb.nonNullable.control('', [Validators.required]),
    notes: this.fb.nonNullable.control('', [Validators.maxLength(500)]),
  });

  ngOnInit(): void {
    this.loadData();
  }

  protected loadData(): void {
    this.isLoading.set(true);
    this.loadError.set(null);

    forkJoin({
      appointments: this.appointmentService.listAppointments(),
      pets: this.petService.listPets(),
      services: this.catalogService.listServices(),
      veterinarians: this.veterinarianService.listVeterinarians(),
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: ({ appointments, pets, services, veterinarians }) => {
          this.appointments.set(appointments);
          this.pets.set(pets);
          this.services.set(services);
          this.veterinarians.set(veterinarians);

          const params = this.route.snapshot.queryParamMap;
          const requestedVetId = Number(params.get('vetId'));
          const requestedServiceId = Number(params.get('serviceId'));

          if (pets.length > 0 && !this.appointmentForm.controls.petId.value) {
            this.appointmentForm.controls.petId.setValue(pets[0].id);
          }
          if (
            Number.isInteger(requestedServiceId) &&
            services.some((s) => s.id === requestedServiceId)
          ) {
            this.appointmentForm.controls.serviceId.setValue(requestedServiceId);
          } else if (services.length > 0 && !this.appointmentForm.controls.serviceId.value) {
            this.appointmentForm.controls.serviceId.setValue(services[0].id);
          }
          if (
            Number.isInteger(requestedVetId) &&
            veterinarians.some((v) => v.id === requestedVetId)
          ) {
            this.appointmentForm.controls.vetId.setValue(requestedVetId);
          } else if (veterinarians.length > 0 && !this.appointmentForm.controls.vetId.value) {
            this.appointmentForm.controls.vetId.setValue(veterinarians[0].id);
          }
        },
        error: (error: unknown) => {
          this.loadError.set(
            this.authService.extractErrorMessage(
              error,
              'Unable to load appointments right now.',
            ),
          );
        },
      });
  }

  protected toggleForm(): void {
    this.showForm.update((open) => !open);
    this.formError.set(null);
  }

  protected hasError(controlName: 'petId' | 'serviceId' | 'vetId' | 'appointmentDate' | 'notes'): boolean {
    const control = this.appointmentForm.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }

  protected onSubmit(): void {
    this.formError.set(null);
    this.successMessage.set(null);

    if (this.appointmentForm.invalid) {
      this.appointmentForm.markAllAsTouched();
      return;
    }

    const raw = this.appointmentForm.getRawValue();
    if (raw.petId === null || raw.serviceId === null || raw.vetId === null) {
      this.appointmentForm.markAllAsTouched();
      return;
    }

    const formattedDate =
      raw.appointmentDate.length === 16 ? `${raw.appointmentDate}:00` : raw.appointmentDate;

    this.isSubmitting.set(true);
    this.appointmentService
      .createAppointment({
        petId: Number(raw.petId),
        serviceId: Number(raw.serviceId),
        vetId: Number(raw.vetId),
        appointmentDate: formattedDate,
        notes: raw.notes.trim() ? raw.notes.trim() : null,
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSubmitting.set(false)),
      )
      .subscribe({
        next: (created) => {
          this.appointments.update((list) => [created, ...list]);
          this.successMessage.set(
            `Appointment scheduled for ${created.petName} with ${created.vetName}.`,
          );
          this.appointmentForm.controls.appointmentDate.reset('');
          this.appointmentForm.controls.notes.reset('');
        },
        error: (error: unknown) => {
          this.formError.set(
            this.authService.extractErrorMessage(
              error,
              'Unable to schedule this appointment. Please verify your date and selections.',
            ),
          );
        },
      });
  }

  protected cancelAppointment(appointment: AppointmentResponse): void {
    this.updatingId.set(appointment.id);
    this.loadError.set(null);
    this.successMessage.set(null);

    this.appointmentService
      .updateStatus(appointment.id, 'CANCELLED')
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.updatingId.set(null)),
      )
      .subscribe({
        next: (updated) => {
          this.appointments.update((list) =>
            list.map((item) => (item.id === updated.id ? updated : item)),
          );
          this.successMessage.set(`Appointment #${updated.id} for ${updated.petName} was cancelled.`);
        },
        error: (error: unknown) => {
          this.loadError.set(
            this.authService.extractErrorMessage(
              error,
              'Could not cancel the appointment. Please try again.',
            ),
          );
        },
      });
  }
}
