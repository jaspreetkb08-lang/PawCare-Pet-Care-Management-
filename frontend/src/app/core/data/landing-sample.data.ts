import {
  ClinicContactInfo,
  NavLinkItem,
  WorkflowStepItem,
} from '../models/landing.model';

export const LANDING_NAV_LINKS: NavLinkItem[] = [
  { label: 'Home', fragment: 'home' },
  { label: 'Services', fragment: 'services' },
  { label: 'Veterinarians', fragment: 'veterinarians' },
  { label: 'About', fragment: 'about' },
];

export const HOW_PAWCARE_WORKS_STEPS: WorkflowStepItem[] = [
  {
    stepNumber: '01',
    title: 'Create Your Pet Profile',
    description:
      'Register your account and record essential details including species, breed, age, and baseline wellness notes.',
  },
  {
    stepNumber: '02',
    title: 'Book a Trusted Visit',
    description:
      'Select a care service, choose an available veterinarian, and reserve a convenient consultation window.',
  },
  {
    stepNumber: '03',
    title: 'Review Medical Records',
    description:
      'Access consultation summaries, prescribed treatments, and clinical notes organized chronologically after each visit.',
  },
  {
    stepNumber: '04',
    title: 'Track Vaccinations Effortlessly',
    description:
      'Monitor completed immunizations and upcoming booster dates to keep every companion protected year-round.',
  },
];

export const SAMPLE_CLINIC_CONTACT: ClinicContactInfo = {
  address: '420 Heritage Meadow Lane, Suite 100 (Sample Address)',
  phone: '+1 (555) 234-8910 (Sample)',
  email: 'care@pawcare-clinic.example',
  hours: 'Mon – Sat · 8:30 AM – 6:30 PM',
  isSample: true,
};
