import { ApiError, API_BASE, fetcher } from '.';

export type SampleStatusType = 'In Progress' | 'Under Review' | 'Completed' | 'On Hold';
export type PriorityType = 'High' | 'Medium' | 'Low';

export interface Sample {
  id: string;
  accessionNo: string;
  patientName: string;
  patientInfo: string;
  sampleType: string;
  collectionDate: string;
  collectionTime: string;
  status: SampleStatusType;
  priority: PriorityType;
  lastUpdated: string;
  lastUpdatedTime: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SamplesListResponse {
  data: Sample[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface SampleDetailResponse {
  data: Sample;
}

export interface SampleUpdatePayload {
  status?: SampleStatusType;
  priority?: PriorityType;
  notes?: string;
}

export async function getSamples(params?: {
  search?: string;
  status?: SampleStatusType;
  priority?: PriorityType;
  sampleType?: string;
  page?: number;
  limit?: number;
}): Promise<SamplesListResponse> {
  const queryParams = new URLSearchParams();

  if (params?.search) queryParams.append('search', params.search);
  if (params?.status) queryParams.append('status', params.status);
  if (params?.priority) queryParams.append('priority', params.priority);
  if (params?.sampleType) queryParams.append('sampleType', params.sampleType);
  if (params?.page) queryParams.append('page', String(params.page));
  if (params?.limit) queryParams.append('limit', String(params.limit));

  const query = queryParams.toString();
  const path = query ? `samples?${query}` : 'samples';

  const response = await fetcher<SamplesListResponse>(path);
  return response;
}

export async function getSample(sampleId: string): Promise<SampleDetailResponse> {
  const response = await fetcher<SampleDetailResponse>(`samples/${sampleId}`);
  return response;
}

export async function updateSample(
  sampleId: string,
  payload: SampleUpdatePayload
): Promise<SampleDetailResponse> {
  const response = await fetcher<SampleDetailResponse>(`samples/${sampleId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return response;
}

export async function deleteSample(sampleId: string): Promise<SampleDetailResponse> {
  const response = await fetcher<SampleDetailResponse>(`samples/${sampleId}`, {
    method: 'DELETE',
  });
  return response;
}

export async function createSample(payload: Partial<Sample>): Promise<SampleDetailResponse> {
  const response = await fetcher<SampleDetailResponse>('samples', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return response;
}

