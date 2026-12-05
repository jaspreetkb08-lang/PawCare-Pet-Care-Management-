export interface NavLinkItem {
  label: string;
  fragment: string;
}

export interface WorkflowStepItem {
  stepNumber: string;
  title: string;
  description: string;
}

export interface ClinicContactInfo {
  address: string;
  phone: string;
  email: string;
  hours: string;
  isSample: boolean;
}
