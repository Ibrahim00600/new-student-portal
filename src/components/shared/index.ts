/**
 * Shared Components Barrel Export
 *
 * Centralized export for all shared/common components used across the application.
 * These components are reusable, well-documented, and follow consistent design patterns.
 */

// Form Components
export { FloatLabelInput } from '../ui/float-label-input';
export type { FloatLabelInputProps } from '../ui/float-label-input';

export { FloatTextarea } from '../ui/float-textarea';
export type { FloatTextareaProps } from '../ui/float-textarea';

export { SearchableSelect } from './searchable-select';
export type { SearchableSelectProps, SearchableSelectOption } from './searchable-select';

export { FileUploader } from '../ui/file-uploader';

// Data Display Components
export { DataTable } from './data-table';
export type { DataTableProps, DataTableColumn } from './data-table';

export { Pagination } from './pagination';
export type { PaginationProps } from './pagination';

// UI Components
export { Modal } from './modal';
export type { ModalProps } from './modal';

export { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';

// Utility Components
export { BarcodeGenerator } from './barcode-generator';
export type { BarcodeGeneratorProps } from './barcode-generator';
