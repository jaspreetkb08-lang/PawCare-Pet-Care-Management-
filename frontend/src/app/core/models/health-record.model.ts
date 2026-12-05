export type RecordType = 'VACCINATION' | 'CONSULTATION' | 'TREATMENT';

export interface HealthRecordResponse {
  id: number;
  petId: number;
  petName: string;
  vetId: number | null;
  vetName: string | null;
  recordType: RecordType;
  title: string;
  description: string;
  recordDate: string;
  nextDueDate: string | null;
  createdAt: string;
}

export interface HealthRecordRequest {
  petId: number;
  vetId: number | null;
  recordType: RecordType;
  title: string;
  description: string;
  recordDate: string;
  nextDueDate: string | null;
}
