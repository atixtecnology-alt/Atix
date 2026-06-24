// Backend shared types and domain interfaces

export type Role = 'SUPER_ADMIN' | 'LAB_ADMIN' | 'PATHOLOGIST' | 'TECHNICIAN' | 'RECEPTIONIST' | 'DOCTOR';

export interface AuthTokenPayload {
  id: string;
  email: string;
  role: Role;
}

export interface ApiError {
  message: string;
}
