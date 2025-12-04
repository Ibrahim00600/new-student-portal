/**
 * GET /api/payment/outstanding
 *
 * Fetch current outstanding balance for authenticated student
 */

import { NextRequest, NextResponse } from 'next/server';
import { getStudentId } from '@/lib/auth-request';
import { getOutstandingBalance } from '@/lib/payment/utils';
import { handleError } from '@/lib/errors';

export async function GET(request: NextRequest) {
  try {
    // Authenticate and get student ID
    const studentId = getStudentId(request);

    // Fetch outstanding balance
    const balance = await getOutstandingBalance(studentId);

    // Return balance data
    return NextResponse.json(
      {
        success: true,
        balance,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleError(error);
  }
}
