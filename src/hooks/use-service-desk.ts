import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type {
  ServiceTicket,
  TicketFormData,
  TicketType,
  TicketFilters,
  TicketReplyData,
} from '@/types/portals';
import type { ApiResponse } from '@/types';

const API_BASE = '/api/portals/service-desk';

// ============================================
// API Functions
// ============================================

async function fetchTicketTypes(): Promise<TicketType[]> {
  const response = await fetch(`${API_BASE}/types`);
  if (!response.ok) {
    throw new Error('Failed to fetch ticket types');
  }
  const result: ApiResponse<TicketType[]> = await response.json();
  return result.data || [];
}

async function fetchTickets(filters?: TicketFilters): Promise<ServiceTicket[]> {
  const params = new URLSearchParams();
  if (filters?.status && filters.status !== 'All') {
    params.append('status', filters.status);
  }
  if (filters?.priority && filters.priority !== 'All') {
    params.append('priority', filters.priority);
  }
  if (filters?.search) {
    params.append('search', filters.search);
  }
  if (filters?.dateFrom) {
    params.append('dateFrom', filters.dateFrom);
  }
  if (filters?.dateTo) {
    params.append('dateTo', filters.dateTo);
  }

  const queryString = params.toString();
  const url = queryString ? `${API_BASE}/tickets?${queryString}` : `${API_BASE}/tickets`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch tickets');
  }
  const result: ApiResponse<ServiceTicket[]> = await response.json();
  return result.data || [];
}

async function fetchTicketDetails(ticketId: string): Promise<ServiceTicket> {
  const response = await fetch(`${API_BASE}/ticket/${ticketId}`);
  if (!response.ok) {
    throw new Error('Failed to fetch ticket details');
  }
  const result: ApiResponse<ServiceTicket> = await response.json();
  return result.data!;
}

async function submitTicket(data: TicketFormData): Promise<ServiceTicket> {
  const formData = new FormData();
  formData.append('complaintType', data.complaintType);
  formData.append('category', data.category);
  formData.append('title', data.title);
  formData.append('description', data.description);
  formData.append('priority', data.priority);
  formData.append('contactPreference', data.contactPreference);

  // Add attachments if present
  if (data.attachments && data.attachments.length > 0) {
    data.attachments.forEach((file) => {
      formData.append('attachments', file);
    });
  }

  const response = await fetch(`${API_BASE}/submit`, {
    method: 'POST',
    body: formData,
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to submit ticket');
  }
  const result: ApiResponse<ServiceTicket> = await response.json();
  return result.data!;
}

async function replyToTicket(data: TicketReplyData): Promise<ServiceTicket> {
  const formData = new FormData();
  formData.append('message', data.message);

  // Add attachments if present
  if (data.attachments && data.attachments.length > 0) {
    data.attachments.forEach((file) => {
      formData.append('attachments', file);
    });
  }

  const response = await fetch(`${API_BASE}/reply/${data.ticketId}`, {
    method: 'POST',
    body: formData,
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to reply to ticket');
  }
  const result: ApiResponse<ServiceTicket> = await response.json();
  return result.data!;
}

async function closeTicket(ticketId: number): Promise<ServiceTicket> {
  const response = await fetch(`${API_BASE}/close/${ticketId}`, {
    method: 'PATCH',
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to close ticket');
  }
  const result: ApiResponse<ServiceTicket> = await response.json();
  return result.data!;
}

async function reopenTicket(ticketId: number): Promise<ServiceTicket> {
  const response = await fetch(`${API_BASE}/reopen/${ticketId}`, {
    method: 'PATCH',
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to reopen ticket');
  }
  const result: ApiResponse<ServiceTicket> = await response.json();
  return result.data!;
}

// ============================================
// Custom Hooks
// ============================================

/**
 * Fetch available ticket types and categories
 */
export function useTicketTypes() {
  return useQuery({
    queryKey: ['ticket-types'],
    queryFn: fetchTicketTypes,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

/**
 * Fetch student's tickets with optional filters
 */
export function useTickets(filters?: TicketFilters) {
  return useQuery({
    queryKey: ['tickets', filters],
    queryFn: () => fetchTickets(filters),
    staleTime: 4 * 60 * 1000, // 4 minutes
  });
}

/**
 * Fetch detailed information for a specific ticket
 */
export function useTicketDetails(ticketId: string) {
  return useQuery({
    queryKey: ['ticket-details', ticketId],
    queryFn: () => fetchTicketDetails(ticketId),
    staleTime: 2 * 60 * 1000, // 2 minutes
    enabled: !!ticketId,
  });
}

/**
 * Submit a new support ticket
 */
export function useSubmitTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: submitTicket,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
    },
  });
}

/**
 * Reply to an existing ticket
 */
export function useReplyToTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: replyToTicket,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['ticket-details', data.id.toString()] });
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
    },
  });
}

/**
 * Close a resolved ticket
 */
export function useCloseTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: closeTicket,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['ticket-details', data.id.toString()] });
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
    },
  });
}

/**
 * Reopen a closed ticket
 */
export function useReopenTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: reopenTicket,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['ticket-details', data.id.toString()] });
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
    },
  });
}
