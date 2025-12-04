/**
 * POST /api/payment/upload
 *
 * Upload payment proof with file attachment
 */

import { NextRequest, NextResponse } from 'next/server';
import { getStudentId } from '@/lib/auth-request';
import { savePaymentProof } from '@/lib/payment/file-upload';
import { uploadPaymentSchema } from '@/lib/validations/payment';
import { handleError, validationError } from '@/lib/errors';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    // Authenticate and get student ID
    const studentId = getStudentId(request);

    // Parse multipart form data
    const formData = await request.formData();

    // Extract form fields
    const amount = parseFloat(formData.get('amount') as string);
    const paymentFor = formData.get('paymentFor') as string;
    const semester = formData.get('semester') as string;
    const paymentDate = formData.get('paymentDate') as string;
    const paymentMethod = formData.get('paymentMethod') as string;
    const referenceNumber = formData.get('referenceNumber') as string || undefined;
    const file = formData.get('file') as File;

    // Validate file exists
    if (!file) {
      throw validationError('Payment proof file is required');
    }

    // Validate payment data
    const validationResult = uploadPaymentSchema.safeParse({
      amount,
      paymentFor,
      semester,
      paymentDate,
      paymentMethod,
      referenceNumber,
    });

    if (!validationResult.success) {
      throw validationError(validationResult.error.errors[0].message);
    }

    // Save file to disk
    const filePath = await savePaymentProof(file);

    // Insert payment record into database
    const payment = await prisma.finance_student_payment.create({
      data: {
        StudentID: studentId,
        SemesterCode: semester,
        AmountPaid: amount,
        PaymentFor: paymentFor,
        FilePath: filePath,
        Status: 'Pending',
        InsertedDate: new Date(),
      },
    });

    // Return success response
    return NextResponse.json(
      {
        success: true,
        message: 'Payment proof uploaded successfully. Awaiting verification.',
        paymentId: payment.EntryID.toString(),
        filePath,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleError(error);
  }
}
