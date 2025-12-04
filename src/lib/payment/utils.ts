/**
 * Payment Utility Functions
 *
 * Core business logic for payment operations
 */

import { prisma } from '@/lib/prisma';
import { PaymentHistoryFilters } from '@/lib/validations/payment';
import type { PaymentReceipt as PaymentReceiptType } from '@/types/payment';

/**
 * Payment record interface for history
 */
export interface Payment {
  id: string;
  referenceNumber: string;
  date: string;
  amount: number;
  method: string;
  description: string;
  status: string;
  outstandingAfter: number;
  semester: string;
}

/**
 * Outstanding balance summary
 */
export interface OutstandingBalance {
  outstanding: number;
  totalFees: number;
  totalPaid: number;
  scholarships: number;
  deadline: string | null;
  isOverdue: boolean;
  status: 'Cleared' | 'Outstanding' | 'Overdue';
}

// Removed duplicate PaymentReceipt interface - using the one from @/types/payment

/**
 * Eligible payment for rollover
 */
export interface EligiblePayment {
  id: string;
  date: string;
  amount: number;
  semester: string;
  purpose: string;
  canRollover: number;
}

/**
 * Fetch payment history for a student with optional filters
 */
export async function getPaymentHistory(
  studentId: string,
  filters?: PaymentHistoryFilters
): Promise<{ payments: Payment[]; total: number }> {
  const page = filters?.page || 1;
  const pageSize = filters?.pageSize || 20;
  const skip = (page - 1) * pageSize;

  // Build where clause
  const where: any = {
    StudentID: studentId,
  };

  if (filters?.semester) {
    where.SemesterCode = filters.semester;
  }

  if (filters?.startDate || filters?.endDate) {
    where.InsertedDate = {};
    if (filters.startDate) {
      where.InsertedDate.gte = new Date(filters.startDate);
    }
    if (filters.endDate) {
      where.InsertedDate.lte = new Date(filters.endDate);
    }
  }

  // Fetch payment history records
  const [payments, total] = await Promise.all([
    prisma.finance_student_payment_history.findMany({
      where,
      orderBy: {
        InsertedDate: 'desc',
      },
      skip,
      take: pageSize,
    }),
    prisma.finance_student_payment_history.count({ where }),
  ]);

  // Transform to Payment interface
  const transformedPayments: Payment[] = payments.map((payment) => ({
    id: payment.PaymentID || '',
    referenceNumber: payment.PaymentID || '',
    date: payment.InsertedDate?.toISOString() || '',
    amount: payment.AmountPaid || 0,
    method: payment.PaymentMethod || '',
    description: payment.Description || '',
    status: 'Verified', // Payment history entries are verified
    outstandingAfter: payment.OutStandingAmount || 0,
    semester: payment.SemesterCode || '',
  }));

  return {
    payments: transformedPayments,
    total,
  };
}

/**
 * Get detailed payment receipt
 */
export async function getPaymentReceipt(
  paymentId: string,
  studentId: string
): Promise<PaymentReceiptType | null> {
  // Fetch payment history record
  const payment = await prisma.finance_student_payment_history.findFirst({
    where: {
      PaymentID: paymentId,
      StudentID: studentId,
    },
  });

  if (!payment) {
    return null;
  }

  // Fetch payment line items
  const lineItems = await prisma.finance_student_payment_detail.findMany({
    where: {
      PaymentID: paymentId,
      StudentID: studentId,
    },
  });

  // Fetch student information
  const student = await prisma.sm_student_information.findFirst({
    where: {
      StudentID: studentId,
    },
  });

  if (!student) {
    return null;
  }

  // Generate receipt number (use PaymentID as receipt number or create one)
  const receiptNumber = `RCP-${paymentId}`;

  return {
    receiptNumber,
    issueDate: payment.InsertedDate?.toISOString() || new Date().toISOString(),
    payment: {
      id: payment.PaymentID || '',
      referenceNumber: payment.PaymentID || '',
      date: payment.InsertedDate?.toISOString() || '',
      amount: payment.AmountPaid || 0,
      method: (payment.PaymentMethod || 'Bank Transfer') as any,
      description: payment.Description || 'Payment',
      status: 'Verified' as any,
      outstandingAfter: payment.OutStandingAmount || 0,
      semester: payment.SemesterCode || '',
      session: payment.AcademicSession || '',
      purpose: 'Tuition' as any,
    },
    lineItems: lineItems.map((item) => ({
      description: item.Description || '',
      amount: item.Amount || 0,
      quantity: item.Quantity || undefined,
      unitPrice: item.UnitPrice || undefined,
    })),
    student: {
      id: student.StudentID || '',
      name: `${student.FirstName || ''} ${student.MiddleName || ''} ${student.Surname || ''}`.trim(),
      course: student.CourseCode || '',
      level: parseInt(student.StudentLevel || '1'),
      semester: parseInt(student.CurrentSemester || '1'),
      email: student.Email || student.PersonalEmail || '',
      phone: student.PhoneNumber || '',
    },
  };
}

/**
 * Calculate outstanding balance for a student
 */
export async function getOutstandingBalance(
  studentId: string
): Promise<OutstandingBalance> {
  // Fetch latest clearance status
  const clearance = await prisma.finance_clearance.findFirst({
    where: {
      StudentID: studentId,
    },
    orderBy: {
      InsertedDate: 'desc',
    },
  });

  // Get student info
  const student = await prisma.students.findFirst({
    where: {
      StudentID: studentId,
    },
  });

  if (!student) {
    throw new Error('Student not found');
  }

  // Calculate total fees (tuition + other fees)
  const tuition = await prisma.finance_tuition.findFirst({
    where: {
      CourseCode: student.CourseCode,
      Level: student.Level,
    },
  });

  const otherFees = await prisma.finance_other_fee.findMany({
    where: {
      CourseCode: student.CourseCode,
      Level: student.Level,
      SemesterCode: clearance?.SemesterCode || undefined,
    },
  });

  const totalFees = (tuition?.TuitionAmount || 0) +
                    otherFees.reduce((sum, fee) => sum + (fee.Amount || 0), 0);

  // Calculate total paid
  const paymentHistory = await prisma.finance_student_payment_history.findMany({
    where: {
      StudentID: studentId,
      SemesterCode: clearance?.SemesterCode || undefined,
    },
  });

  const totalPaid = paymentHistory.reduce((sum, payment) => sum + (payment.AmountPaid || 0), 0);

  // Calculate scholarships
  const scholarshipEnrolment = await prisma.finance_scholarship_enrolment.findFirst({
    where: {
      StudentID: studentId,
      SemesterCode: clearance?.SemesterCode || undefined,
    },
  });

  const scholarships = scholarshipEnrolment?.Amount || 0;

  // Calculate outstanding
  const outstanding = totalFees - totalPaid - scholarships;

  // Determine status and check if overdue
  const deadline = null; // Would need to fetch from semester settings or clearance
  const isOverdue = false; // Would compare deadline with current date

  let status: 'Cleared' | 'Outstanding' | 'Overdue';
  if (outstanding <= 0) {
    status = 'Cleared';
  } else if (isOverdue) {
    status = 'Overdue';
  } else {
    status = 'Outstanding';
  }

  return {
    outstanding: Math.max(0, outstanding),
    totalFees,
    totalPaid,
    scholarships,
    deadline,
    isOverdue,
    status,
  };
}

/**
 * Calculate total fees for a student
 */
export async function calculateTotalFees(
  studentId: string,
  semester?: string
): Promise<number> {
  const student = await prisma.students.findFirst({
    where: { StudentID: studentId },
  });

  if (!student) {
    return 0;
  }

  const tuition = await prisma.finance_tuition.findFirst({
    where: {
      CourseCode: student.CourseCode,
      Level: student.Level,
    },
  });

  const otherFees = await prisma.finance_other_fee.findMany({
    where: {
      CourseCode: student.CourseCode,
      Level: student.Level,
      SemesterCode: semester || undefined,
    },
  });

  return (tuition?.TuitionAmount || 0) +
         otherFees.reduce((sum, fee) => sum + (fee.Amount || 0), 0);
}

/**
 * Calculate total paid by a student
 */
export async function calculateTotalPaid(
  studentId: string,
  semester?: string
): Promise<number> {
  const payments = await prisma.finance_student_payment_history.findMany({
    where: {
      StudentID: studentId,
      SemesterCode: semester || undefined,
    },
  });

  return payments.reduce((sum, payment) => sum + (payment.AmountPaid || 0), 0);
}

/**
 * Get scholarship amount for a student
 */
export async function getScholarshipAmount(
  studentId: string,
  semester?: string
): Promise<number> {
  const scholarshipEnrolment = await prisma.finance_scholarship_enrolment.findFirst({
    where: {
      StudentID: studentId,
      SemesterCode: semester || undefined,
    },
  });

  return scholarshipEnrolment?.Amount || 0;
}

/**
 * Get payments eligible for rollover
 */
export async function getEligiblePayments(
  studentId: string
): Promise<EligiblePayment[]> {
  // Get current student info
  const student = await prisma.students.findFirst({
    where: { StudentID: studentId },
  });

  if (!student) {
    return [];
  }

  // Fetch verified payments from previous semesters
  const payments = await prisma.finance_student_payment_history.findMany({
    where: {
      StudentID: studentId,
      // Exclude payments from current semester
      SemesterCode: {
        not: student.Semester || undefined,
      },
    },
    orderBy: {
      InsertedDate: 'desc',
    },
  });

  // Check which payments have already been rolled over
  const rolloverRequests = await prisma.finance_student_payment_rollover.findMany({
    where: {
      StudentID: studentId,
      Status: {
        in: ['Applied', 'Approved'],
      },
    },
  });

  const rolledOverPaymentIds = new Set(rolloverRequests.map(r => r.PaymentID));

  // Filter eligible payments (with excess amount and not already rolled over)
  const eligiblePayments: EligiblePayment[] = payments
    .filter((payment) => {
      // Check if payment has excess amount (overpayment)
      const hasExcess = (payment.AmountPaid || 0) > (payment.TotalExpectedAmount || 0);
      const notRolledOver = !rolledOverPaymentIds.has(payment.PaymentID);
      return hasExcess && notRolledOver;
    })
    .map((payment) => ({
      id: payment.PaymentID || '',
      date: payment.InsertedDate?.toISOString() || '',
      amount: payment.AmountPaid || 0,
      semester: payment.SemesterCode || '',
      purpose: payment.Description || '',
      canRollover: (payment.AmountPaid || 0) - (payment.TotalExpectedAmount || 0),
    }));

  return eligiblePayments;
}

/**
 * Create rollover request
 */
export async function createRolloverRequest(
  studentId: string,
  data: {
    paymentId: string;
    targetSemester: string;
    reason: string;
  }
): Promise<string> {
  // Verify payment exists and belongs to student
  const payment = await prisma.finance_student_payment_history.findFirst({
    where: {
      PaymentID: data.paymentId,
      StudentID: studentId,
    },
  });

  if (!payment) {
    throw new Error('Payment not found');
  }

  // Check if payment is from a different semester
  if (payment.SemesterCode === data.targetSemester) {
    throw new Error('Cannot rollover to the same semester');
  }

  // Check if payment hasn't been rolled over already
  const existingRollover = await prisma.finance_student_payment_rollover.findFirst({
    where: {
      PaymentID: data.paymentId,
      StudentID: studentId,
      Status: {
        in: ['Applied', 'Approved'],
      },
    },
  });

  if (existingRollover) {
    throw new Error('Payment has already been rolled over');
  }

  // Create rollover request
  const rollover = await prisma.finance_student_payment_rollover.create({
    data: {
      PaymentID: data.paymentId,
      StudentID: studentId,
      PaymentMethod: payment.PaymentMethod,
      AmountPaid: payment.AmountPaid,
      SemesterCode: payment.SemesterCode,
      RequestedSemester: data.targetSemester,
      Reason: data.reason,
      Status: 'Applied',
      RequestedDate: new Date(),
    },
  });

  return rollover.EntryID.toString();
}

/**
 * Get rollover request history
 */
export async function getRolloverHistory(studentId: string) {
  const rollovers = await prisma.finance_student_payment_rollover.findMany({
    where: {
      StudentID: studentId,
    },
    orderBy: {
      RequestedDate: 'desc',
    },
  });

  return rollovers.map((rollover) => ({
    id: rollover.EntryID.toString(),
    paymentAmount: rollover.AmountPaid || 0,
    originalSemester: rollover.SemesterCode || '',
    targetSemester: rollover.RequestedSemester || '',
    reason: rollover.Reason || '',
    status: rollover.Status || '',
    dateApplied: rollover.RequestedDate?.toISOString() || '',
    adminRemarks: rollover.DecisionBy || undefined,
    dateProcessed: rollover.DecisionDate?.toISOString() || undefined,
  }));
}
