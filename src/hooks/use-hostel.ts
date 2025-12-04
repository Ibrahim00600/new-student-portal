import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type {
  Hostel,
  Room,
  HostelReservationDetails,
  HostelReservationPayload,
  ClearanceStatus,
} from '@/types/portals';
import type { ApiResponse } from '@/types';

const API_BASE = '/api/portals/hostel';

// ============================================
// API Functions
// ============================================

async function fetchHostels(gender: string): Promise<Hostel[]> {
  const response = await fetch(`${API_BASE}/list/${gender}`);
  if (!response.ok) {
    throw new Error('Failed to fetch hostels');
  }
  const result: ApiResponse<Hostel[]> = await response.json();
  return result.data || [];
}

async function fetchHostelRooms(hostelId: string): Promise<Room[]> {
  const response = await fetch(`${API_BASE}/${hostelId}/rooms`);
  if (!response.ok) {
    throw new Error('Failed to fetch hostel rooms');
  }
  const result: ApiResponse<Room[]> = await response.json();
  return result.data || [];
}

async function fetchMyRoom(): Promise<HostelReservationDetails | null> {
  const response = await fetch(`${API_BASE}/my-room`);
  if (!response.ok) {
    if (response.status === 404) {
      return null;
    }
    throw new Error('Failed to fetch room details');
  }
  const result: ApiResponse<HostelReservationDetails> = await response.json();
  return result.data || null;
}

async function checkClearance(): Promise<ClearanceStatus> {
  const response = await fetch(`${API_BASE}/check-clearance`, {
    method: 'POST',
  });
  if (!response.ok) {
    throw new Error('Failed to check clearance status');
  }
  const result: ApiResponse<ClearanceStatus> = await response.json();
  return result.data || { isCleared: false };
}

async function reserveHostel(
  payload: HostelReservationPayload
): Promise<HostelReservationDetails> {
  const response = await fetch(`${API_BASE}/reserve`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to reserve hostel');
  }
  const result: ApiResponse<HostelReservationDetails> = await response.json();
  return result.data!;
}

async function cancelReservation(reservationId: number): Promise<void> {
  const response = await fetch(`${API_BASE}/cancel/${reservationId}`, {
    method: 'PATCH',
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to cancel reservation');
  }
}

// ============================================
// Custom Hooks
// ============================================

/**
 * Fetch hostels filtered by gender
 */
export function useHostels(gender: string) {
  return useQuery({
    queryKey: ['hostels', gender],
    queryFn: () => fetchHostels(gender),
    staleTime: 4 * 60 * 1000, // 4 minutes
    enabled: !!gender,
  });
}

/**
 * Fetch rooms and beds for a specific hostel
 */
export function useHostelRooms(hostelId: string) {
  return useQuery({
    queryKey: ['hostel-rooms', hostelId],
    queryFn: () => fetchHostelRooms(hostelId),
    staleTime: 4 * 60 * 1000, // 4 minutes
    enabled: !!hostelId,
  });
}

/**
 * Fetch current student's room reservation
 */
export function useMyRoom() {
  return useQuery({
    queryKey: ['my-room'],
    queryFn: fetchMyRoom,
    staleTime: 4 * 60 * 1000, // 4 minutes
  });
}

/**
 * Check financial clearance status
 */
export function useCheckClearance() {
  return useQuery({
    queryKey: ['hostel-clearance'],
    queryFn: checkClearance,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

/**
 * Reserve a hostel bed
 */
export function useReserveHostel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: reserveHostel,
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['my-room'] });
      queryClient.invalidateQueries({ queryKey: ['hostels'] });
      queryClient.invalidateQueries({ queryKey: ['hostel-rooms'] });
    },
  });
}

/**
 * Cancel hostel reservation
 */
export function useCancelReservation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelReservation,
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['my-room'] });
      queryClient.invalidateQueries({ queryKey: ['hostels'] });
      queryClient.invalidateQueries({ queryKey: ['hostel-rooms'] });
    },
  });
}
