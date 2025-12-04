/**
 * POST /api/payment/rollover/request
 *
 * Submit payment rollover request
 */

import { NextRequest, NextResponse } from 'next/server';
import { getStudentId } from '@/lib/auth-request';
import { createRolloverRequest } from '@/lib/payment/utils';
import { rolloverRequestSchema } from '@/lib/validations/payment';
import { handleError, validationError } from '@/lib/errors';

export async function POST(request: NextRequest) {
  try {
    // Authenticate and get student ID
    const studentId = getStudentId(request);

    // Parse request body
    const body = await request.json();

    // Validate request data
    const validationResult = rolloverRequestSchema.safeParse(body);

    if (!validationResult.success) {
      throw validationError(validationResult.error.errors[0].message);
    }

    const { paymentId, targetSemester, reason } = validationResult.data;

    // Create rollover request
    const requestId = await createRolloverRequest(studentId, {
      paymentId,
      targetSemester,
      reason,
    });

    // Return success response
    return NextResponse.json(
      {
        success: true,
        message: 'Rollover request submitted successfully. Awaiting admin approval.',
        requestId,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleError(error);
  }
}
