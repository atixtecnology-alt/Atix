import { API_BASE } from './index';

export interface DoctorDto {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  specialty?: string;
  licenseNumber?: string;
  address?: string;
  incentive?: number;
  createdAt?: string;
  updatedAt?: string;
}

export async function getDoctors(): Promise<DoctorDto[]> {
  const response = await fetch(`${API_BASE}/doctors`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch doctors');
  }

  const result = await response.json();
  return result.data || [];
}

export async function getDoctor(id: string): Promise<DoctorDto> {
  const response = await fetch(`${API_BASE}/doctors/${id}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch doctor with ID ${id}`);
  }

  const result = await response.json();
  return result.data;
}

export async function createDoctor(payload: Partial<DoctorDto>): Promise<DoctorDto> {
  const response = await fetch(`${API_BASE}/doctors`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create doctor');
  }

  const result = await response.json();
  return result.data;
}

export async function updateDoctor(id: string, payload: Partial<DoctorDto>): Promise<DoctorDto> {
  const response = await fetch(`${API_BASE}/doctors/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to update doctor');
  }

  const result = await response.json();
  return result.data;
}

export async function deleteDoctor(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/doctors/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to delete doctor');
  }
}
