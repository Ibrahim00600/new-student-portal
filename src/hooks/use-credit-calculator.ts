/**
 * useCreditCalculator Hook
 *
 * Calculates and validates credit load
 */

import { useMemo } from 'react';
import { Module, CreditLoadStatus } from '@/types/registration';
import { calculateTotalCredits, getCreditLoadStatus } from '@/lib/registration-utils';

interface UseCreditCalculatorProps {
  selectedModules: Module[];
  minCredits: number;
  maxCredits: number;
}

export function useCreditCalculator({
  selectedModules,
  minCredits,
  maxCredits,
}: UseCreditCalculatorProps) {
  const totalCredits = useMemo(() => {
    return calculateTotalCredits(selectedModules);
  }, [selectedModules]);

  const creditLoadStatus: CreditLoadStatus = useMemo(() => {
    return getCreditLoadStatus(totalCredits, minCredits, maxCredits);
  }, [totalCredits, minCredits, maxCredits]);

  const canAddModule = (moduleCredits: number): boolean => {
    return totalCredits + moduleCredits <= maxCredits;
  };

  const canRemoveModule = (moduleCredits: number): boolean => {
    return totalCredits - moduleCredits >= minCredits;
  };

  return {
    totalCredits,
    creditLoadStatus,
    canAddModule,
    canRemoveModule,
    isValid: creditLoadStatus.isValid,
  };
}
