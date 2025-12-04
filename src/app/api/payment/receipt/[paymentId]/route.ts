/**
 * GET /api/payment/receipt/[paymentId]
 *
 * Fetch detailed receipt for a specific payment
 */

import { NextRequest, NextResponse } from 'next/server';
import { getStudentId } from '@/lib/auth-request';
import { getPaymentReceipt } from '@/lib/payment/utils';
import { handleError, notFoundError } from '@/lib/errors';

interface RouteContext {
  params: Promise<{
    paymentId: string;
  }>;
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    // Authenticate and get student ID
    const studentId = getStudentId(request);

    // Get payment ID from route params
    const { paymentId } = await context.params;

    if (!paymentId) {
      throw notFoundError('Payment ID is required');
    }

    // Fetch payment receipt
    const receipt = await getPaymentReceipt(paymentId, studentId);

    if (!receipt) {
      throw notFoundError('Payment receipt not found');
    }

    // Return receipt data directly
    return NextResponse.json(receipt, { status: 200 });
  } catch (error) {
    return handleError(error);
  }
}
