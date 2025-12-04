import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type {
  InternshipApplication,
  InternshipFormData,
  InternshipLetter,
  AcceptanceUploadData,
} from '@/types/portals';
import type { ApiResponse } from '@/types';

const API_BASE = '/api/portals/internship';

// ============================================
// API Functions
// ============================================

async function fetchInternshipStatus(): Promise<InternshipApplication | null> {
  const response = await fetch(`${API_BASE}/status`);
  if (!response.ok) {
    if (response.status === 404) {
      return null;
    }
    throw new Error('Failed to fetch internship status');
  }
  const result: ApiResponse<InternshipApplication> = await response.json();
  return result.data || null;
}

async function applyInternship(
  data: InternshipFormData
): Promise<InternshipApplication> {
  const response = await fetch(`${API_BASE}/apply`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to submit internship application');
  }
  const result: ApiResponse<InternshipApplication> = await response.json();
  return result.data!;
}

async function fetchInternshipLetter(
  entryId: number
): Promise<InternshipLetter> {
  const response = await fetch(`${API_BASE}/letter/${entryId}`);
  if (!response.ok) {
    throw new Error('Failed to fetch internship letter');
  }
  const result: ApiResponse<InternshipLetter> = await response.json();
  return result.data!;
}

async function uploadAcceptance(
  entryId: number,
  data: AcceptanceUploadData
): Promise<InternshipApplication> {
  const formData = new FormData();
  formData.append('supervisorName', data.supervisorName);
  formData.append('supervisorPhone', data.supervisorPhone);
  formData.append('supervisorEmail', data.supervisorEmail);
  formData.append('acceptanceDocument', data.acceptanceDocument);

  const response = await fetch(`${API_BASE}/upload-acceptance/${entryId}`, {
    method: 'PATCH',
    body: formData,
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to upload acceptance document');
  }
  const result: ApiResponse<InternshipApplication> = await response.json();
  return result.data!;
}

async function updateSupervisor(
  entryId: number,
  supervisorData: {
    supervisorName: string;
    supervisorPhone: string;
    supervisorEmail: string;
  }
): Promise<InternshipApplication> {
  const response = await fetch(`${API_BASE}/update-supervisor/${entryId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(supervisorData),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to update supervisor information');
  }
  const result: ApiResponse<InternshipApplication> = await response.json();
  return result.data!;
}

// ============================================
// Custom Hooks
// ============================================

/**
 * Fetch current student's internship application status
 */
export function useInternshipStatus() {
  return useQuery({
    queryKey: ['internship-status'],
    queryFn: fetchInternshipStatus,
    staleTime: 4 * 60 * 1000, // 4 minutes
  });
}

/**
 * Submit internship application
 */
export function useApplyInternship() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: applyInternship,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['internship-status'] });
    },
  });
}

/**
 * Fetch internship letter for approved application
 */
export function useInternshipLetter(entryId: number) {
  return useQuery({
    queryKey: ['internship-letter', entryId],
    queryFn: () => fetchInternshipLetter(entryId),
    staleTime: 10 * 60 * 1000, // 10 minutes
    enabled: !!entryId && entryId > 0,
  });
}

/**
 * Upload acceptance document with supervisor details
 */
export function useUploadAcceptance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ entryId, data }: { entryId: number; data: AcceptanceUploadData }) =>
      uploadAcceptance(entryId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['internship-status'] });
    },
  });
}

/**
 * Update supervisor information
 */
export function useUpdateSupervisor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      entryId,
      supervisorData,
    }: {
      entryId: number;
      supervisorData: {
        supervisorName: string;
        supervisorPhone: string;
        supervisorEmail: string;
      };
    }) => updateSupervisor(entryId, supervisorData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['internship-status'] });
    },
  });
}
