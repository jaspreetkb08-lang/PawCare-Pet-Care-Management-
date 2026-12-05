import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LANDING_NAV_LINKS,
  SAMPLE_CLINIC_CONTACT,
} from '../../../core/data/landing-sample.data';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  protected readonly navLinks = LANDING_NAV_LINKS;
  protected readonly contact = SAMPLE_CLINIC_CONTACT;
  protected readonly currentYear = new Date().getFullYear();
}
