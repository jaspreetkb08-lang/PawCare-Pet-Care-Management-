import { Component, DestroyRef, OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { PetRequest, PetResponse } from '../../../core/models/pet.model';
import { AuthService } from '../../../core/services/auth.service';
import { PetService } from '../../../core/services/pet.service';

@Component({
  selector: 'app-my-pets-section',
  imports: [ReactiveFormsModule],
  templateUrl: './my-pets-section.html',
  styleUrl: './my-pets-section.scss',
})
export class MyPetsSection implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly petService = inject(PetService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  readonly openOnInit = input(false);

  protected readonly pets = signal<PetResponse[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly isSaving = signal(false);
  protected readonly deletingPetId = signal<number | null>(null);
  protected readonly confirmDeleteId = signal<number | null>(null);
  protected readonly showForm = signal(false);
  protected readonly editingPetId = signal<number | null>(null);

  protected readonly loadError = signal<string | null>(null);
  protected readonly formError = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);

  protected readonly isEditing = computed(() => this.editingPetId() !== null);

  protected readonly petForm = this.fb.group({
    name: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(100)]),
    species: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(60)]),
    breed: this.fb.nonNullable.control('', [Validators.maxLength(100)]),
    ageYears: this.fb.control<number | null>(null, [
      Validators.min(0),
      Validators.max(60),
      Validators.pattern(/^\d+$/),
    ]),
    weightKg: this.fb.control<number | null>(null, [
      Validators.min(0.1),
      Validators.max(999.99),
    ]),
    medicalNotes: this.fb.nonNullable.control('', [Validators.maxLength(500)]),
  });

  ngOnInit(): void {
    if (this.openOnInit()) {
      this.openCreateForm();
    }
    this.loadPets();
  }

  protected loadPets(): void {
    this.isLoading.set(true);
    this.loadError.set(null);

    this.petService
      .listPets()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (pets) => {
          this.pets.set(pets);
        },
        error: (error: unknown) => {
          this.loadError.set(
            this.authService.extractErrorMessage(
              error,
              'Unable to load your pets. Please try again.',
            ),
          );
        },
      });
  }

  protected openCreateForm(): void {
    this.editingPetId.set(null);
    this.formError.set(null);
    this.successMessage.set(null);
    this.confirmDeleteId.set(null);
    this.petForm.reset({
      name: '',
      species: '',
      breed: '',
      ageYears: null,
      weightKg: null,
      medicalNotes: '',
    });
    this.showForm.set(true);
  }

  protected openEditForm(pet: PetResponse): void {
    this.editingPetId.set(pet.id);
    this.formError.set(null);
    this.successMessage.set(null);
    this.confirmDeleteId.set(null);
    this.petForm.reset({
      name: pet.name,
      species: pet.species,
      breed: pet.breed ?? '',
      ageYears: pet.ageYears,
      weightKg: pet.weightKg,
      medicalNotes: pet.medicalNotes ?? '',
    });
    this.showForm.set(true);
  }

  protected cancelForm(): void {
    this.showForm.set(false);
    this.editingPetId.set(null);
    this.formError.set(null);
    this.petForm.reset();
  }

  protected hasError(
    controlName: 'name' | 'species' | 'breed' | 'ageYears' | 'weightKg' | 'medicalNotes',
  ): boolean {
    const control = this.petForm.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }

  protected onSubmit(): void {
    this.formError.set(null);
    this.successMessage.set(null);

    if (this.petForm.invalid) {
      this.petForm.markAllAsTouched();
      return;
    }

    const raw = this.petForm.getRawValue();
    const payload: PetRequest = {
      name: raw.name,
      species: raw.species,
      breed: raw.breed.trim() ? raw.breed.trim() : null,
      ageYears: this.toOptionalNumber(raw.ageYears),
      weightKg: this.toOptionalNumber(raw.weightKg),
      medicalNotes: raw.medicalNotes.trim() ? raw.medicalNotes.trim() : null,
    };

    const editingId = this.editingPetId();
    this.isSaving.set(true);

    const request$ =
      editingId !== null
        ? this.petService.updatePet(editingId, payload)
        : this.petService.createPet(payload);

    request$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSaving.set(false)),
      )
      .subscribe({
        next: (savedPet) => {
          if (editingId !== null) {
            this.pets.update((list) =>
              list.map((item) => (item.id === savedPet.id ? savedPet : item)),
            );
            this.successMessage.set(`${savedPet.name}'s profile has been updated.`);
          } else {
            this.pets.update((list) => [savedPet, ...list]);
            this.successMessage.set(`${savedPet.name} has been added to your pets.`);
          }
          this.showForm.set(false);
          this.editingPetId.set(null);
          this.petForm.reset();
        },
        error: (error: unknown) => {
          this.formError.set(
            this.authService.extractErrorMessage(
              error,
              'Could not save pet details. Please review your inputs and try again.',
            ),
          );
        },
      });
  }

  protected requestDelete(petId: number): void {
    this.confirmDeleteId.set(petId);
    this.loadError.set(null);
    this.successMessage.set(null);
  }

  protected cancelDelete(): void {
    this.confirmDeleteId.set(null);
  }

  protected confirmDelete(pet: PetResponse): void {
    this.deletingPetId.set(pet.id);
    this.loadError.set(null);
    this.successMessage.set(null);

    this.petService
      .deletePet(pet.id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.deletingPetId.set(null);
          this.confirmDeleteId.set(null);
        }),
      )
      .subscribe({
        next: () => {
          this.pets.update((list) => list.filter((item) => item.id !== pet.id));
          if (this.editingPetId() === pet.id) {
            this.cancelForm();
          }
          this.successMessage.set(`${pet.name} has been removed from your pets.`);
        },
        error: (error: unknown) => {
          this.loadError.set(
            this.authService.extractErrorMessage(
              error,
              `Could not delete ${pet.name}. Please try again.`,
            ),
          );
        },
      });
  }

  private toOptionalNumber(value: number | string | null | undefined): number | null {
    if (value === null || value === undefined) {
      return null;
    }
    const str = String(value).trim();
    if (!str) {
      return null;
    }
    const parsed = Number(str);
    return Number.isNaN(parsed) ? null : parsed;
  }
}
