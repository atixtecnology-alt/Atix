// Shared client-side type definitions for Axis frontend

export type Role = 'SUPER_ADMIN' | 'LAB_ADMIN' | 'PATHOLOGIST' | 'TECHNICIAN' | 'RECEPTIONIST' | 'DOCTOR';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface PatientSummary {
  id: string;
  patientId: string;
  name: string;
  age: number;
  gender: string;
  reportStatus: string;
  paymentStatus: string;
}
