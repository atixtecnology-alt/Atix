// API client layer for Axis frontend
// This file exposes typed HTTP helpers and service-specific clients.

export const API_BASE = import.meta.env.VITE_API_BASE ?? '/api';

export class ApiError extends Error {
  public status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export type ApiResponse<T> = {
  data: T;
  message?: string;
};

export async function fetcher<T>(path: string, options: RequestInit = {}) {
  try {
    const response = await fetch(`${API_BASE}/${path}`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
      ...options,
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new ApiError(payload.message || 'API request failed', response.status);
    }

    return payload as ApiResponse<T>;
  } catch (error: any) {
    if (error instanceof TypeError) {
      throw new ApiError(
        'Unable to reach the backend API. Please make sure the backend is running on http://localhost:4000 and try again.',
        0
      );
    }
    throw error;
  }
}
