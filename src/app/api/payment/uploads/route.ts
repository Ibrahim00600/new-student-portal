/**
 * GET /api/payment/uploads
 *
 * List all uploaded payment proofs for authenticated student
 */

import { NextRequest, NextResponse } from 'next/server';
import { getStudentId } from '@/lib/auth-request';
import { handleError } from '@/lib/errors';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Authenticate and get student ID
    const studentId = getStudentId(request);

    // Fetch all uploaded payment proofs
    const uploads = await prisma.finance_student_payment.findMany({
      where: {
        StudentID: studentId,
      },
      orderBy: {
        InsertedDate: 'desc',
      },
    });

    // Transform data for response
    const transformedUploads = uploads.map((upload) => ({
      id: upload.EntryID.toString(),
      amount: upload.AmountPaid || 0,
      paymentFor: upload.PaymentFor || '',
      semester: upload.SemesterCode || '',
      status: upload.Status || 'Pending',
      dateUploaded: upload.InsertedDate?.toISOString() || '',
      adminRemarks: upload.ClearedBy || undefined,
      filePath: upload.FilePath || '',
    }));

    // Return uploads list
    return NextResponse.json(
      {
        success: true,
        uploads: transformedUploads,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleError(error);
  }
}
