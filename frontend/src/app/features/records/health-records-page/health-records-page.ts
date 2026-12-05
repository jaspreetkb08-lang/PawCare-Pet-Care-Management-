import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { HealthRecordResponse, RecordType } from '../../../core/models/health-record.model';
import { PetResponse } from '../../../core/models/pet.model';
import { VeterinarianDto } from '../../../core/models/veterinarian.model';
import { AuthService } from '../../../core/services/auth.service';
import { HealthRecordService } from '../../../core/services/health-record.service';
import { PetService } from '../../../core/services/pet.service';
import { VeterinarianService } from '../../../core/services/veterinarian.service';

@Component({
  selector: 'app-health-records-page',
  imports: [ReactiveFormsModule, RouterLink, DatePipe],
  templateUrl: './health-records-page.html',
  styleUrl: './health-records-page.scss',
})
export class HealthRecordsPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly healthRecordService = inject(HealthRecordService);
  private readonly petService = inject(PetService);
  private readonly veterinarianService = inject(VeterinarianService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly records = signal<HealthRecordResponse[]>([]);
  protected readonly pets = signal<PetResponse[]>([]);
  protected readonly veterinarians = signal<VeterinarianDto[]>([]);
  protected readonly selectedPetFilter = signal<number | 'ALL'>('ALL');
  protected readonly selectedTypeFilter = signal<RecordType | 'ALL'>('ALL');

  protected readonly filteredRecords = computed(() => {
    const petFilter = this.selectedPetFilter();
    const typeFilter = this.selectedTypeFilter();
    return this.records().filter((rec) => {
      const matchesPet = petFilter === 'ALL' || rec.petId === petFilter;
      const matchesType = typeFilter === 'ALL' || rec.recordType === typeFilter;
      return matchesPet && matchesType;
    });
  });

  protected readonly isLoading = signal(true);
  protected readonly isSubmitting = signal(false);
  protected readonly showForm = signal(false);

  protected readonly loadError = signal<string | null>(null);
  protected readonly formError = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);

  protected readonly recordForm = this.fb.group({
    petId: this.fb.control<number | null>(null, [Validators.required]),
    vetId: this.fb.control<number | null>(null),
    recordType: this.fb.nonNullable.control<RecordType>('VACCINATION', [Validators.required]),
    title: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(150)]),
    description: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(600)]),
    recordDate: this.fb.nonNullable.control('', [Validators.required]),
    nextDueDate: this.fb.nonNullable.control(''),
  });

  ngOnInit(): void {
    const requestedType = this.route.snapshot.queryParamMap.get('type');
    if (
      requestedType === 'VACCINATION' ||
      requestedType === 'CONSULTATION' ||
      requestedType === 'TREATMENT'
    ) {
      this.selectedTypeFilter.set(requestedType);
      this.recordForm.controls.recordType.setValue(requestedType);
    }
    this.loadData();
  }

  protected loadData(): void {
    this.isLoading.set(true);
    this.loadError.set(null);

    forkJoin({
      records: this.healthRecordService.listRecords(),
      pets: this.petService.listPets(),
      veterinarians: this.veterinarianService.listVeterinarians(),
    })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: ({ records, pets, veterinarians }) => {
          this.records.set(records);
          this.pets.set(pets);
          this.veterinarians.set(veterinarians);

          if (pets.length > 0 && !this.recordForm.controls.petId.value) {
            this.recordForm.controls.petId.setValue(pets[0].id);
          }
        },
        error: (error: unknown) => {
          this.loadError.set(
            this.authService.extractErrorMessage(
              error,
              'Unable to load medical and vaccination records right now.',
            ),
          );
        },
      });
  }

  protected toggleForm(): void {
    this.showForm.update((open) => !open);
    this.formError.set(null);
  }

  protected onPetFilterChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedPetFilter.set(value === 'ALL' ? 'ALL' : Number(value));
  }

  protected onTypeFilterChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as RecordType | 'ALL';
    this.selectedTypeFilter.set(value);
  }

  protected hasError(
    controlName: 'petId' | 'recordType' | 'title' | 'description' | 'recordDate',
  ): boolean {
    const control = this.recordForm.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }

  protected onSubmit(): void {
    this.formError.set(null);
    this.successMessage.set(null);

    if (this.recordForm.invalid) {
      this.recordForm.markAllAsTouched();
      return;
    }

    const raw = this.recordForm.getRawValue();
    if (raw.petId === null) {
      this.recordForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.healthRecordService
      .createRecord({
        petId: Number(raw.petId),
        vetId: raw.vetId ? Number(raw.vetId) : null,
        recordType: raw.recordType,
        title: raw.title,
        description: raw.description,
        recordDate: raw.recordDate,
        nextDueDate: raw.nextDueDate ? raw.nextDueDate : null,
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSubmitting.set(false)),
      )
      .subscribe({
        next: (created) => {
          this.records.update((list) => [created, ...list]);
          this.successMessage.set(`${created.title} saved for ${created.petName}.`);
          this.showForm.set(false);
          this.recordForm.patchValue({
            title: '',
            description: '',
            recordDate: '',
            nextDueDate: '',
          });
        },
        error: (error: unknown) => {
          this.formError.set(
            this.authService.extractErrorMessage(
              error,
              'Could not save the health record. Please verify all fields.',
            ),
          );
        },
      });
  }
}
