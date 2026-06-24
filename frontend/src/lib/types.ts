export type Role =
  | 'SUPER_ADMIN'
  | 'LAB_ADMIN'
  | 'PATHOLOGIST'
  | 'TECHNICIAN'
  | 'RECEPTIONIST'
  | 'DOCTOR';

export type PatientStatus = 'REPORT_READY' | 'PENDING' | 'SAMPLE_COLLECTED' | 'CRITICAL';
export type PaymentStatus = 'PAID' | 'UNPAID' | 'PARTIAL';

export interface PatientRow {
  id: string;
  patientId: string;
  name: string;
  email?: string;
  address?: string;
  guardian?: string;
  age: number;
  gender: string;
  mobile: string;
  tests: string;
  status: PatientStatus;
  payment: PaymentStatus;
  amount?: number;
  createdAt?: string;
  lastTest?: string;
  lastTestDate?: string;
  lastVisitDate?: string;
  referringDoctor?: string;
  dateRegistered?: string;
}
