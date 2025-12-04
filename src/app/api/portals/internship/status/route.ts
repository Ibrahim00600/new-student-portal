/**
 * GET /api/portals/internship/status
 *
 * Get student's internship application status
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import { handleApiError, successResponse } from '@/lib/errors';
import { getCurrentSemesterCode, getInternshipStatusText } from '@/lib/utils/portals';

export async function GET(request: NextRequest) {
  try {
    // Get authenticated student ID
    const studentId = getStudentId(request);

    // Get current semester
    const currentSemester = getCurrentSemesterCode();

    // Fetch student's internship application for current semester
    const application = await prisma.sm_student_internship.findFirst({
      where: {
        StudentID: studentId,
        SemesterCode: currentSemester,
      },
      orderBy: {
        InsertedOn: 'desc',
      },
    });

    // If no application exists, return null
    if (!application) {
      return successResponse({
        application: null,
      });
    }

    // Build response
    return successResponse({
      application: {
        id: application.EntryID.toString(),
        companyName: application.CompanyName || 'N/A',
        companyAddress: application.CompanyAddress || 'N/A',
        companyState: application.CompanyState || 'N/A',
        status: getInternshipStatusText(application.Status || 0),
        statusCode: application.Status || 0,
        applicationDate: application.InsertedOn?.toISOString() || null,
        supervisorName: application.SupervisorName || null,
        supervisorPhone: application.SupervisorPhoneNumber || null,
        hasAcceptance: !!application.AcceptanceDocument,
        acceptanceDocumentPath: application.AcceptanceDocument || null,
        semester: application.SemesterCode || currentSemester,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
