/**
 * POST /api/portals/internship/apply
 *
 * Submit internship application
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import { handleApiError, successResponse, conflictError } from '@/lib/errors';
import { internshipApplicationSchema } from '@/lib/validations/portals';
import { getCurrentSemesterCode } from '@/lib/utils/portals';

export async function POST(request: NextRequest) {
  try {
    // Get authenticated student ID
    const studentId = getStudentId(request);

    // Parse and validate request body
    const body = await request.json();
    const validatedData = internshipApplicationSchema.parse(body);

    // Get current semester
    const currentSemester = getCurrentSemesterCode();

    // Check if student already has an application for current semester
    const existingApplication = await prisma.sm_student_internship.findFirst({
      where: {
        StudentID: studentId,
        SemesterCode: currentSemester,
      },
    });

    if (existingApplication) {
      throw conflictError(
        'You already have an internship application for this semester. Please contact the academic office if you need to update your application.'
      );
    }

    // Create internship application
    const application = await prisma.sm_student_internship.create({
      data: {
        StudentID: studentId,
        CompanyName: validatedData.companyName,
        CompanyAddress: validatedData.companyAddress,
        CompanyState: validatedData.companyState,
        SemesterCode: currentSemester,
        Status: 0, // 0 = Applied
        InsertedBy: studentId,
        InsertedOn: new Date(),
        // Additional fields can be stored in a separate table or JSON field
        // For now, we'll use the existing schema
      },
    });

    return successResponse({
      success: true,
      message: 'Internship application submitted successfully. You will be notified once it is reviewed.',
      entryId: application.EntryID.toString(),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
