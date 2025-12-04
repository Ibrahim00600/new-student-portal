/**
 * GET /api/payment/rollover/history
 *
 * Fetch rollover request history for authenticated student
 */

import { NextRequest, NextResponse } from 'next/server';
import { getStudentId } from '@/lib/auth-request';
import { getRolloverHistory } from '@/lib/payment/utils';
import { handleError } from '@/lib/errors';

export async function GET(request: NextRequest) {
  try {
    // Authenticate and get student ID
    const studentId = getStudentId(request);

    // Fetch rollover history
    const rollovers = await getRolloverHistory(studentId);

    // Return rollover history
    return NextResponse.json(
      {
        success: true,
        rollovers,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleError(error);
  }
}
