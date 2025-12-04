/**
 * GET /api/portals/internship/letter/[entryId]
 *
 * Get internship letter (if approved)
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import { handleApiError, successResponse, notFoundError, validationError } from '@/lib/errors';
import { entryIdSchema } from '@/lib/validations/portals';
import { generateInternshipReferenceNumber } from '@/lib/utils/portals';

interface RouteContext {
  params: Promise<{
    entryId: string;
  }>;
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    // Get authenticated student ID
    const studentId = getStudentId(request);

    // Get and validate entry ID parameter
    const { entryId } = await context.params;
    const validatedEntryId = entryIdSchema.parse(entryId);

    // Fetch internship application
    const application = await prisma.sm_student_internship.findUnique({
      where: {
        EntryID: validatedEntryId,
      },
    });

    if (!application) {
      throw notFoundError('Internship application not found.');
    }

    // Verify application belongs to student
    if (application.StudentID !== studentId) {
      throw validationError('You do not have permission to view this application.');
    }

    // Verify application is approved
    if (application.Status !== 1) {
      throw validationError(
        'Internship letter is only available for approved applications. Your application status: ' +
        (application.Status === 0 ? 'Applied' : application.Status === 2 ? 'Rejected' : 'Unknown')
      );
    }

    // Fetch student details
    const student = await prisma.student.findFirst({
      where: {
        StudentID: studentId,
      },
      select: {
        FullName: true,
        StudentID: true,
        ProgrammeID: true,
      },
    });

    // Fetch programme details
    let courseName = 'N/A';
    if (student?.ProgrammeID) {
      const programme = await prisma.programme.findUnique({
        where: {
          EntryID: student.ProgrammeID,
        },
        select: {
          ProgrammeName: true,
        },
      });
      courseName = programme?.ProgrammeName || 'N/A';
    }

    // Generate reference number (using entry ID as sequence)
    const referenceNumber = generateInternshipReferenceNumber(validatedEntryId);

    // Build letter data
    return successResponse({
      letter: {
        studentName: student?.FullName || 'N/A',
        studentId: studentId,
        course: courseName,
        companyName: application.CompanyName || 'N/A',
        companyAddress: application.CompanyAddress || 'N/A',
        companyState: application.CompanyState || 'N/A',
        position: 'Intern', // Default position, can be extended
        startDate: application.InsertedOn?.toISOString().split('T')[0] || null,
        duration: 6, // Default duration in months, can be extended
        issueDate: new Date().toISOString().split('T')[0],
        referenceNumber,
        semester: application.SemesterCode || 'N/A',
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
