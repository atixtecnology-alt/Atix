import { ApiError, API_BASE, fetcher } from '.';

export type PatientOrderTest = {
  id: string;
  status: string;
  resultData?: string;
  labTest: {
    id: string;
    name: string;
    code: string;
    price: number;
  };
};

export type PatientOrder = {
  id: string;
  orderNumber: string;
  status: string;
  requestedAt: string;
  tests: PatientOrderTest[];
};

export type PatientInvoice = {
  id: string;
  invoiceNumber: string;
  amount: number;
  tax: number;
  totalAmount: number;
  status: string;
  dueDate?: string;
  issuedAt: string;
  paidAt?: string;
};

export type PatientDto = {
  id: string;
  patientIdentifier: string;
  firstName: string;
  lastName: string;
  gender: string;
  dateOfBirth: string;
  bloodGroup?: string;
  photo?: string;
  email?: string;
  phone?: string;
  address?: string;
  emergencyContact?: string;
  medicalHistory?: string;
  doctor?: {
    id: string;
    firstName: string;
    lastName: string;
    specialty?: string;
  };
  orders?: PatientOrder[];
  invoices?: PatientInvoice[];
  createdAt?: string;
  updatedAt?: string;
};

export async function getPatient(patientId: string) {
  try {
    const response = await fetcher<PatientDto>(`patients/${encodeURIComponent(patientId)}`);
    const patient = response.data;
    const cached = loadPatientCache() ?? [];
    savePatientCache([patient, ...cached.filter((item) => item.patientIdentifier !== patient.patientIdentifier)]);
    return patient;
  } catch (error) {
    const cached = loadPatientCache();
    if (cached) {
      const cachedPatient = cached.find(
        (item) => item.patientIdentifier === patientId || item.id === patientId
      );
      if (cachedPatient) {
        return cachedPatient;
      }
    }
    throw error;
  }
}

const PATIENTS_CACHE_KEY = 'atix_patients_cache';

function loadPatientCache() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(PATIENTS_CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PatientDto[];
  } catch {
    return null;
  }
}

function savePatientCache(patients: PatientDto[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PATIENTS_CACHE_KEY, JSON.stringify(patients));
  } catch {
    // ignore localStorage write errors
  }
}

export async function getPatients() {
  try {
    const response = await fetch(`${API_BASE}/patients`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new ApiError(payload.message || 'Unable to load patients list', response.status);
    }

    const patients = payload.data as PatientDto[];
    savePatientCache(patients);
    return patients;
  } catch (error) {
    const cached = loadPatientCache();
    if (cached) {
      return cached;
    }
    throw error;
  }
}

export async function createPatient(payload: Partial<PatientDto>) {
  try {
    const res = await fetcher<PatientDto>('patients', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const patient = res.data;
    const cached = loadPatientCache() ?? [];
    savePatientCache([patient, ...cached]);
    return patient;
  } catch (err) {
    throw err;
  }
}

export async function deletePatient(patientId: string) {
  try {
    const res = await fetcher<null>(`patients/${encodeURIComponent(patientId)}`, {
      method: 'DELETE',
    });
    const cached = loadPatientCache();
    if (cached) {
      savePatientCache(cached.filter((item) => item.patientIdentifier !== patientId));
    }
    return res.data;
  } catch (err) {
    throw err;
  }
}

export async function updatePatient(patientId: string, payload: Partial<PatientDto>) {
  try {
    const res = await fetcher<PatientDto>(`patients/${encodeURIComponent(patientId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    const patient = res.data;
    const cached = loadPatientCache() ?? [];
    savePatientCache([patient, ...cached.filter((item) => item.patientIdentifier !== patient.patientIdentifier)]);
    return patient;
  } catch (err) {
    throw err;
  }
}

export async function saveTestResults(
  patientId: string,
  orderId: string,
  results: Array<{ testId: string; value: string }>
) {
  return fetcher<{ data: { orderId: string } }>(
    `patients/${encodeURIComponent(patientId)}/orders/${encodeURIComponent(orderId)}/results`,
    {
      method: 'PUT',
      body: JSON.stringify({ results }),
    }
  );
}
