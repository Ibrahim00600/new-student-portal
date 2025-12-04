/**
 * useModuleSearch Hook
 *
 * Provides module search and filtering functionality
 */

import { useMemo, useState } from 'react';
import { Module } from '@/types/registration';
import { filterModules, sortModulesByCode, debounce } from '@/lib/registration-utils';

interface UseModuleSearchProps {
  modules: Module[];
}

export function useModuleSearch({ modules }: UseModuleSearchProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'Core' | 'Elective' | 'All'>('All');

  // Debounced search
  const handleSearch = useMemo(
    () => debounce((query: string) => setSearchQuery(query), 300),
    []
  );

  // Filtered and sorted modules
  const filteredModules = useMemo(() => {
    const filtered = filterModules(modules, searchQuery, selectedType);
    return sortModulesByCode(filtered);
  }, [modules, searchQuery, selectedType]);

  // Module statistics
  const stats = useMemo(() => {
    return {
      total: filteredModules.length,
      core: filteredModules.filter((m) => m.type === 'Core').length,
      elective: filteredModules.filter((m) => m.type === 'Elective').length,
    };
  }, [filteredModules]);

  const clearSearch = () => {
    setSearchQuery('');
    setSelectedType('All');
  };

  return {
    searchQuery,
    setSearchQuery: handleSearch,
    selectedType,
    setSelectedType,
    filteredModules,
    stats,
    clearSearch,
  };
}
