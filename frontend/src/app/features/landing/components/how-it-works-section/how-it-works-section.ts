import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HOW_PAWCARE_WORKS_STEPS } from '../../../../core/data/landing-sample.data';

@Component({
  selector: 'app-how-it-works-section',
  imports: [RouterLink],
  templateUrl: './how-it-works-section.html',
  styleUrl: './how-it-works-section.scss',
})
export class HowItWorksSection {
  protected readonly steps = HOW_PAWCARE_WORKS_STEPS;

  protected getStepRoute(stepNumber: string): string {
    switch (stepNumber) {
      case '01':
        return '/pets/add';
      case '02':
        return '/appointments';
      case '03':
      case '04':
        return '/records';
      default:
        return '/account';
    }
  }

  protected getStepQueryParams(stepNumber: string): Record<string, string> {
    return stepNumber === '04' ? { type: 'VACCINATION' } : {};
  }
}
