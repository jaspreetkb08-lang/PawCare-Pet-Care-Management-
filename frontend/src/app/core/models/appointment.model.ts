export type AppointmentStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';

export interface AppointmentResponse {
  id: number;
  petId: number;
  petName: string;
  serviceId: number;
  serviceName: string;
  vetId: number;
  vetName: string;
  appointmentDate: string;
  status: AppointmentStatus;
  notes: string | null;
  createdAt: string;
}

export interface AppointmentRequest {
  petId: number;
  serviceId: number;
  vetId: number;
  appointmentDate: string;
  notes: string | null;
}

export interface AppointmentStatusRequest {
  status: AppointmentStatus;
}
