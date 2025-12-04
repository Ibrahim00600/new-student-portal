/**
 * GET /api/payment/history
 *
 * Fetch payment history for authenticated student with optional filters
 */

import { NextRequest, NextResponse } from 'next/server';
import { getStudentId } from '@/lib/auth-request';
import { getPaymentHistory } from '@/lib/payment/utils';
import { paymentHistoryFiltersSchema } from '@/lib/validations/payment';
import { handleError } from '@/lib/errors';

export async function GET(request: NextRequest) {
  try {
    // Authenticate and get student ID
    const studentId = getStudentId(request);

    // Parse query parameters
    const { searchParams } = new URL(request.url);

    const filters = paymentHistoryFiltersSchema.parse({
      semester: searchParams.get('semester') || undefined,
      startDate: searchParams.get('startDate') || undefined,
      endDate: searchParams.get('endDate') || undefined,
      status: searchParams.get('status') || undefined,
      page: searchParams.get('page') ? parseInt(searchParams.get('page')!) : 1,
      pageSize: searchParams.get('pageSize') ? parseInt(searchParams.get('pageSize')!) : 20,
    });

    // Fetch payment history
    const { payments, total } = await getPaymentHistory(studentId, filters);

    // Return response
    return NextResponse.json(
      {
        success: true,
        payments,
        pagination: {
          total,
          page: filters.page,
          pageSize: filters.pageSize,
          totalPages: Math.ceil(total / filters.pageSize),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    return handleError(error);
  }
}
