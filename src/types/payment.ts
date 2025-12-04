// ============================================
// Payment Module Type Definitions
// ============================================

/**
 * Payment method types
 */
export type PaymentMethod = 'Bank Transfer' | 'Cash' | 'Card' | 'Online';

/**
 * Payment status types
 */
export type PaymentStatus = 'Verified' | 'Pending' | 'Rejected';

/**
 * Rollover status types
 */
export type RolloverStatus = 'Applied' | 'Approved' | 'Rejected';

/**
 * Payment purpose types
 */
export type PaymentPurpose =
  | 'Tuition'
  | 'Accommodation'
  | 'ID Card'
  | 'Late Registration'
  | 'Library Fee'
  | 'Exam Fee'
  | 'Transcript Fee'
  | 'Other';

/**
 * Main Payment interface
 */
export interface Payment {
  id: string;
  referenceNumber: string;
  date: string;
  amount: number;
  method: PaymentMethod;
  description: string;
  status: PaymentStatus;
  outstandingAfter: number;
  semester: string;
  session: string;
  purpose: PaymentPurpose;
  verifiedBy?: string;
  verifiedDate?: string;
  remarks?: string;
}

/**
 * Payment receipt line item
 */
export interface PaymentLineItem {
  description: string;
  amount: number;
  quantity?: number;
  unitPrice?: number;
}

/**
 * Student information for receipt
 */
export interface StudentInfo {
  id: string;
  name: string;
  course: string;
  level: number;
  semester: number;
  email: string;
  phone: string;
}

/**
 * Payment receipt details
 */
export interface PaymentReceipt {
  payment: Payment;
  lineItems: PaymentLineItem[];
  student: StudentInfo;
  receiptNumber: string;
  issueDate: string;
  qrCode?: string;
  barcode?: string;
}

/**
 * Outstanding balance information
 */
export interface OutstandingBalance {
  outstandingAmount: number;
  totalFees: number;
  totalPaid: number;
  paymentDeadline: string;
  isOverdue: boolean;
  isDueSoon: boolean; // Within 7 days
  completionPercentage: number;
  breakdown: BalanceBreakdown[];
}

/**
 * Balance breakdown by category
 */
export interface BalanceBreakdown {
  category: PaymentPurpose;
  amount: number;
  paid: number;
  outstanding: number;
}

/**
 * Payment filters for history
 */
export interface PaymentFilters {
  semester?: string;
  session?: string;
  startDate?: string;
  endDate?: string;
  status?: PaymentStatus;
  method?: PaymentMethod;
  searchQuery?: string;
  page?: number;
  limit?: number;
}

/**
 * Payment upload request
 */
export interface UploadPaymentRequest {
  amount: number;
  paymentFor: PaymentPurpose;
  semester: string;
  session: string;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  referenceNumber: string;
  description?: string;
  proofFile: File;
}

/**
 * Upload payment proof record
 */
export interface UploadedPaymentProof {
  id: string;
  amount: number;
  paymentFor: PaymentPurpose;
  semester: string;
  session: string;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  referenceNumber: string;
  description?: string;
  proofPath: string;
  status: PaymentStatus;
  dateUploaded: string;
  dateVerified?: string;
  adminRemarks?: string;
  verifiedBy?: string;
}

/**
 * Rollover request
 */
export interface RolloverRequest {
  id: string;
  paymentId: string;
  originalPayment: Payment;
  originalSemester: string;
  originalSession: string;
  targetSemester: string;
  targetSession: string;
  amount: number;
  reason: string;
  status: RolloverStatus;
  dateApplied: string;
  dateProcessed?: string;
  adminRemarks?: string;
  processedBy?: string;
}

/**
 * Eligible payment for rollover
 */
export interface EligiblePayment {
  id: string;
  referenceNumber: string;
  date: string;
  amount: number;
  purpose: PaymentPurpose;
  semester: string;
  session: string;
  canRollover: boolean;
  rolloverReason?: string;
}

/**
 * Create rollover request payload
 */
export interface CreateRolloverRequest {
  paymentId: string;
  targetSemester: string;
  targetSession: string;
  reason: string;
}

/**
 * Payment history response
 */
export interface PaymentHistoryResponse {
  payments: Payment[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Upload history response
 */
export interface UploadHistoryResponse {
  uploads: UploadedPaymentProof[];
  total: number;
}

/**
 * Rollover history response
 */
export interface RolloverHistoryResponse {
  rollovers: RolloverRequest[];
  total: number;
}

/**
 * Payment statistics for dashboard
 */
export interface PaymentStats {
  totalPaid: number;
  totalOutstanding: number;
  totalFees: number;
  paymentsCount: number;
  lastPaymentDate?: string;
  lastPaymentAmount?: number;
}

/**
 * Payment export options
 */
export interface PaymentExportOptions {
  format: 'pdf' | 'csv' | 'excel';
  filters?: PaymentFilters;
  includeReceipts?: boolean;
}
