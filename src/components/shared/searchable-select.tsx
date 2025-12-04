'use client';

import * as React from 'react';
import { Check, ChevronsUpDown, X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { motion, AnimatePresence } from 'framer-motion';

export interface SearchableSelectOption {
  value: string;
  label: string;
  [key: string]: any;
}

export interface SearchableSelectProps {
  label?: string;
  options: SearchableSelectOption[];
  value: string | string[];
  onChange: (value: string | string[]) => void;
  isMulti?: boolean;
  isAsync?: boolean;
  onSearch?: (query: string) => Promise<SearchableSelectOption[]>;
  isLoading?: boolean;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  emptyMessage?: string;
  className?: string;
}

/**
 * SearchableSelect Component
 *
 * A powerful searchable dropdown with single/multi-select support,
 * keyboard navigation, and async search capabilities.
 *
 * @example
 * ```tsx
 * // Single Select
 * <SearchableSelect
 *   label="Country"
 *   options={countries}
 *   value={selectedCountry}
 *   onChange={setSelectedCountry}
 *   placeholder="Select a country"
 * />
 *
 * // Multi Select
 * <SearchableSelect
 *   label="Skills"
 *   options={skills}
 *   value={selectedSkills}
 *   onChange={setSelectedSkills}
 *   isMulti
 *   placeholder="Select skills"
 * />
 *
 * // Async Search
 * <SearchableSelect
 *   label="Users"
 *   options={[]}
 *   value={selectedUser}
 *   onChange={setSelectedUser}
 *   isAsync
 *   onSearch={searchUsers}
 *   placeholder="Search users..."
 * />
 * ```
 */
export function SearchableSelect({
  label,
  options: initialOptions,
  value,
  onChange,
  isMulti = false,
  isAsync = false,
  onSearch,
  isLoading = false,
  placeholder = 'Select...',
  error,
  disabled = false,
  required = false,
  emptyMessage = 'No results found.',
  className,
}: SearchableSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [asyncOptions, setAsyncOptions] = React.useState<SearchableSelectOption[]>([]);
  const [asyncLoading, setAsyncLoading] = React.useState(false);
  const inputId = React.useId();

  // Determine which options to use
  const options = isAsync ? asyncOptions : initialOptions;

  // Filter options based on search query
  const filteredOptions = React.useMemo(() => {
    if (!searchQuery || isAsync) return options;

    const query = searchQuery.toLowerCase();
    return options.filter(
      (option) =>
        option.label.toLowerCase().includes(query) ||
        option.value.toLowerCase().includes(query)
    );
  }, [options, searchQuery, isAsync]);

  // Handle async search
  React.useEffect(() => {
    if (isAsync && onSearch && searchQuery.length > 0) {
      const debounceTimer = setTimeout(async () => {
        setAsyncLoading(true);
        try {
          const results = await onSearch(searchQuery);
          setAsyncOptions(results);
        } catch (error) {
          console.error('Async search error:', error);
          setAsyncOptions([]);
        } finally {
          setAsyncLoading(false);
        }
      }, 300);

      return () => clearTimeout(debounceTimer);
    }
  }, [searchQuery, isAsync, onSearch]);

  // Get selected option(s) for display
  const getSelectedLabels = (): string => {
    if (isMulti && Array.isArray(value)) {
      if (value.length === 0) return placeholder;
      if (value.length === 1) {
        const option = options.find((opt) => opt.value === value[0]);
        return option?.label || value[0];
      }
      return `${value.length} selected`;
    } else if (!isMulti && typeof value === 'string') {
      const option = options.find((opt) => opt.value === value);
      return option?.label || placeholder;
    }
    return placeholder;
  };

  // Handle option selection
  const handleSelect = (optionValue: string) => {
    if (isMulti) {
      const currentValues = Array.isArray(value) ? value : [];
      const newValues = currentValues.includes(optionValue)
        ? currentValues.filter((v) => v !== optionValue)
        : [...currentValues, optionValue];
      onChange(newValues);
    } else {
      onChange(optionValue);
      setOpen(false);
    }
  };

  // Handle clear
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(isMulti ? [] : '');
  };

  // Check if option is selected
  const isSelected = (optionValue: string): boolean => {
    if (isMulti && Array.isArray(value)) {
      return value.includes(optionValue);
    }
    return value === optionValue;
  };

  // Get selected options for badge display
  const selectedOptions = React.useMemo(() => {
    if (!isMulti || !Array.isArray(value)) return [];
    return value
      .map((v) => options.find((opt) => opt.value === v))
      .filter(Boolean) as SearchableSelectOption[];
  }, [value, options, isMulti]);

  const hasValue = isMulti ? (Array.isArray(value) && value.length > 0) : !!value;

  return (
    <div className={cn('w-full space-y-2', className)}>
      {/* Label */}
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-gray-700"
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Popover Trigger */}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={inputId}
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-invalid={!!error}
            disabled={disabled}
            className={cn(
              'w-full justify-between font-normal',
              !hasValue && 'text-muted-foreground',
              error && 'border-red-500 focus-visible:ring-red-500',
              disabled && 'cursor-not-allowed opacity-50'
            )}
          >
            <span className="truncate">{getSelectedLabels()}</span>
            <div className="flex items-center gap-1">
              {hasValue && !disabled && (
                <X
                  className="h-4 w-4 opacity-50 hover:opacity-100 transition-opacity"
                  onClick={handleClear}
                />
              )}
              <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
            </div>
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-full p-0" align="start">
          <Command shouldFilter={!isAsync}>
            <CommandInput
              placeholder={`Search ${label?.toLowerCase() || 'options'}...`}
              value={searchQuery}
              onValueChange={setSearchQuery}
            />

            <CommandList>
              <CommandEmpty>
                {asyncLoading || isLoading ? (
                  <div className="flex items-center justify-center py-6">
                    <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
                  </div>
                ) : (
                  emptyMessage
                )}
              </CommandEmpty>

              <ScrollArea className="max-h-64">
                <CommandGroup>
                  {filteredOptions.map((option) => {
                    const selected = isSelected(option.value);
                    return (
                      <CommandItem
                        key={option.value}
                        value={option.value}
                        onSelect={() => handleSelect(option.value)}
                        className="cursor-pointer"
                      >
                        {isMulti && (
                          <Checkbox
                            checked={selected}
                            className="mr-2"
                            aria-hidden="true"
                          />
                        )}
                        <span className="flex-1">{option.label}</span>
                        {!isMulti && selected && (
                          <Check className="h-4 w-4 text-primary" />
                        )}
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </ScrollArea>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {/* Selected Items (Multi-select) */}
      {isMulti && selectedOptions.length > 0 && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap gap-2"
          >
            {selectedOptions.map((option) => (
              <Badge
                key={option.value}
                variant="secondary"
                className="gap-1 pr-1"
              >
                <span>{option.label}</span>
                <button
                  type="button"
                  onClick={() => handleSelect(option.value)}
                  disabled={disabled}
                  className="rounded-full hover:bg-muted p-0.5 transition-colors"
                  aria-label={`Remove ${option.label}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </motion.div>
        </AnimatePresence>
      )}

      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="text-xs text-red-500 font-medium"
            role="alert"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
