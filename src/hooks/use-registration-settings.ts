/**
 * useRegistrationSettings Hook
 *
 * Fetches and manages registration settings
 */

import { useQuery } from '@tanstack/react-query';
import { RegistrationSettings } from '@/types/registration';

async function fetchRegistrationSettings(): Promise<RegistrationSettings> {
  const response = await fetch('/api/registration/settings');

  if (!response.ok) {
    throw new Error('Failed to fetch registration settings');
  }

  const data = await response.json();
  return data.data;
}

export function useRegistrationSettings() {
  return useQuery({
    queryKey: ['registration-settings'],
    queryFn: fetchRegistrationSettings,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });
}
