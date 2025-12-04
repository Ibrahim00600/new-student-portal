'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type {
  Payment,
  PaymentFilters,
  PaymentHistoryResponse,
  OutstandingBalance,
  PaymentReceipt,
  UploadPaymentRequest,
  UploadedPaymentProof,
  UploadHistoryResponse,
  EligiblePayment,
  RolloverRequest,
  CreateRolloverRequest,
  RolloverHistoryResponse,
  PaymentStats,
} from '@/types/payment';

const STALE_TIME = 4 * 60 * 1000; // 4 minutes

/**
 * Build query string from filters
 */
function buildQueryString(filters?: PaymentFilters): string {
  if (!filters) return '';

  const params = new URLSearchParams();

  if (filters.semester) params.append('semester', filters.semester);
  if (filters.session) params.append('session', filters.session);
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  if (filters.status) params.append('status', filters.status);
  if (filters.method) params.append('method', filters.method);
  if (filters.searchQuery) params.append('search', filters.searchQuery);
  if (filters.page) params.append('page', filters.page.toString());
  if (filters.limit) params.append('limit', filters.limit.toString());

  const queryString = params.toString();
  return queryString ? `?${queryString}` : '';
}

/**
 * Fetch payment history with optional filters
 */
async function fetchPaymentHistory(filters?: PaymentFilters): Promise<PaymentHistoryResponse> {
  const queryString = buildQueryString(filters);
  const response = await fetch(`/api/payment/history${queryString}`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch payment history');
  }

  return response.json();
}

/**
 * Fetch outstanding balance
 */
async function fetchOutstandingBalance(): Promise<OutstandingBalance> {
  const response = await fetch('/api/payment/outstanding', {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch outstanding balance');
  }

  return response.json();
}

/**
 * Fetch payment receipt details
 */
async function fetchPaymentReceipt(paymentId: string): Promise<PaymentReceipt> {
  const response = await fetch(`/api/payment/receipt/${encodeURIComponent(paymentId)}`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch payment receipt');
  }

  return response.json();
}

/**
 * Upload payment proof
 */
async function uploadPayment(data: UploadPaymentRequest): Promise<UploadedPaymentProof> {
  const formData = new FormData();
  formData.append('amount', data.amount.toString());
  formData.append('paymentFor', data.paymentFor);
  formData.append('semester', data.semester);
  formData.append('session', data.session);
  formData.append('paymentDate', data.paymentDate);
  formData.append('paymentMethod', data.paymentMethod);
  formData.append('referenceNumber', data.referenceNumber);
  if (data.description) formData.append('description', data.description);
  formData.append('proofFile', data.proofFile);

  const response = await fetch('/api/payment/upload', {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to upload payment proof');
  }

  return response.json();
}

/**
 * Fetch uploaded payment proofs
 */
async function fetchUploadHistory(): Promise<UploadHistoryResponse> {
  const response = await fetch('/api/payment/uploads', {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch upload history');
  }

  return response.json();
}

/**
 * Fetch eligible payments for rollover
 */
async function fetchEligiblePayments(): Promise<EligiblePayment[]> {
  const response = await fetch('/api/payment/rollover/eligible', {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch eligible payments');
  }

  return response.json();
}

/**
 * Submit rollover request
 */
async function submitRolloverRequest(data: CreateRolloverRequest): Promise<RolloverRequest> {
  const response = await fetch('/api/payment/rollover/request', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to submit rollover request');
  }

  return response.json();
}

/**
 * Fetch rollover history
 */
async function fetchRolloverHistory(): Promise<RolloverHistoryResponse> {
  const response = await fetch('/api/payment/rollover/history', {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch rollover history');
  }

  return response.json();
}

/**
 * Fetch payment statistics
 */
async function fetchPaymentStats(): Promise<PaymentStats> {
  const response = await fetch('/api/payment/stats', {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch payment statistics');
  }

  return response.json();
}

/**
 * Hook to fetch payment history with filters
 */
export function usePaymentHistory(filters?: PaymentFilters) {
  return useQuery({
    queryKey: ['payment', 'history', filters],
    queryFn: () => fetchPaymentHistory(filters),
    staleTime: STALE_TIME,
    retry: 2,
  });
}

/**
 * Hook to fetch outstanding balance
 */
export function useOutstandingBalance() {
  return useQuery({
    queryKey: ['payment', 'outstanding'],
    queryFn: fetchOutstandingBalance,
    staleTime: STALE_TIME,
    retry: 2,
  });
}

/**
 * Hook to fetch payment receipt
 */
export function usePaymentReceipt(paymentId: string) {
  return useQuery({
    queryKey: ['payment', 'receipt', paymentId],
    queryFn: () => fetchPaymentReceipt(paymentId),
    staleTime: STALE_TIME,
    enabled: !!paymentId, // Only fetch if paymentId is provided
    retry: 2,
  });
}

/**
 * Hook to upload payment proof
 */
export function useUploadPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadPayment,
    onSuccess: (data) => {
      // Invalidate and refetch payment queries
      queryClient.invalidateQueries({ queryKey: ['payment'] });

      toast.success('Payment proof uploaded successfully! Waiting for verification.');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to upload payment proof');
    },
  });
}

/**
 * Hook to fetch upload history
 */
export function useUploadHistory() {
  return useQuery({
    queryKey: ['payment', 'uploads'],
    queryFn: fetchUploadHistory,
    staleTime: STALE_TIME,
    retry: 2,
  });
}

/**
 * Hook to fetch eligible payments for rollover
 */
export function useEligiblePayments() {
  return useQuery({
    queryKey: ['payment', 'rollover', 'eligible'],
    queryFn: fetchEligiblePayments,
    staleTime: STALE_TIME,
    retry: 2,
  });
}

/**
 * Hook to submit rollover request
 */
export function useRolloverRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: submitRolloverRequest,
    onSuccess: (data) => {
      // Invalidate and refetch rollover queries
      queryClient.invalidateQueries({ queryKey: ['payment', 'rollover'] });

      toast.success('Rollover request submitted successfully! Waiting for approval.');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to submit rollover request');
    },
  });
}

/**
 * Hook to fetch rollover history
 */
export function useRolloverHistory() {
  return useQuery({
    queryKey: ['payment', 'rollover', 'history'],
    queryFn: fetchRolloverHistory,
    staleTime: STALE_TIME,
    retry: 2,
  });
}

/**
 * Hook to fetch payment statistics
 */
export function usePaymentStats() {
  return useQuery({
    queryKey: ['payment', 'stats'],
    queryFn: fetchPaymentStats,
    staleTime: STALE_TIME,
    retry: 2,
  });
}

/**
 * Helper hook to get formatted currency
 */
export function useFormatCurrency() {
  const formatCurrency = (amount: number, currency: string = 'NGN'): string => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatAmount = (amount: number): string => {
    return new Intl.NumberFormat('en-NG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  return { formatCurrency, formatAmount };
}

/**
 * Helper hook for payment export functionality
 */
export function useExportPayments() {
  const exportPayments = async (format: 'pdf' | 'csv', filters?: PaymentFilters): Promise<void> => {
    try {
      const queryString = buildQueryString(filters);
      const response = await fetch(`/api/payment/export/${format}${queryString}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to export payments');
      }

      // Download the file
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `payment-history-${Date.now()}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success(`Payment history exported as ${format.toUpperCase()}`);
    } catch (error) {
      toast.error('Failed to export payment history');
      console.error('Export error:', error);
    }
  };

  return { exportPayments };
}

/**
 * Helper hook to print receipt
 */
export function usePrintReceipt() {
  const printReceipt = (paymentId: string): void => {
    // Open receipt in new window for printing
    const printWindow = window.open(
      `/dashboard/payment/receipt/${paymentId}`,
      '_blank',
      'width=800,height=600'
    );

    if (printWindow) {
      printWindow.onload = () => {
        printWindow.print();
      };
    } else {
      toast.error('Failed to open print window. Please check your popup blocker.');
    }
  };

  return { printReceipt };
}
