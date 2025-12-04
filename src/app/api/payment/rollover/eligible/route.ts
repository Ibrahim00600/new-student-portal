/**
 * GET /api/payment/rollover/eligible
 *
 * Fetch payments eligible for rollover for authenticated student
 */

import { NextRequest, NextResponse } from 'next/server';
import { getStudentId } from '@/lib/auth-request';
import { getEligiblePayments } from '@/lib/payment/utils';
import { handleError } from '@/lib/errors';

export async function GET(request: NextRequest) {
  try {
    // Authenticate and get student ID
    const studentId = getStudentId(request);

    // Fetch eligible payments
    const eligiblePayments = await getEligiblePayments(studentId);

    // Return eligible payments
    return NextResponse.json(
      {
        success: true,
        eligiblePayments,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleError(error);
  }
}
