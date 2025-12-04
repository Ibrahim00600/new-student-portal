/**
 * GET /api/thesis/status
 *
 * Fetches the student's thesis submission status.
 * Requires authentication via JWT token.
 *
 * Response:
 * {
 *   success: true,
 *   data: {
 *     hasSubmission: boolean,
 *     submission?: { ... }
 *   }
 * }
 */

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import { handleError, createSuccessResponse } from '@/lib/errors';
import type { ThesisStatusResponse } from '@/types/api/thesis';

export async function GET(request: NextRequest) {
  try {
    const studentId = getStudentId(request);

    // Fetch thesis submission
    const thesis = await prisma.sm_student_thesis.findFirst({
      where: {
        StudentID: studentId,
      },
      include: {
        am_staff_sm_student_thesis_Supervisor1Toam_staff: {
          select: {
            StaffID: true,
            Title: true,
            FirstName: true,
            Surname: true,
            Email: true,
          },
        },
        am_staff_sm_student_thesis_Supervisor2Toam_staff: {
          select: {
            StaffID: true,
            Title: true,
            FirstName: true,
            Surname: true,
            Email: true,
          },
        },
        am_staff_sm_student_thesis_Supervisor3Toam_staff: {
          select: {
            StaffID: true,
            Title: true,
            FirstName: true,
            Surname: true,
            Email: true,
          },
        },
      },
    });

    if (!thesis) {
      const response: ThesisStatusResponse = {
        hasSubmission: false,
      };
      return createSuccessResponse(response);
    }

    // Format supervisor info
    const formatSupervisor = (staff: any) => {
      if (!staff) return undefined;
      return {
        staffId: staff.StaffID || '',
        name: `${staff.Title || ''} ${staff.FirstName || ''} ${staff.Surname || ''}`.trim(),
        email: staff.Email || '',
      };
    };

    const response: ThesisStatusResponse = {
      hasSubmission: true,
      submission: {
        entryId: thesis.EntryID,
        thesisTitle: thesis.ThesisTitle || '',
        supervisor1: formatSupervisor(thesis.am_staff_sm_student_thesis_Supervisor1Toam_staff)!,
        supervisor2: formatSupervisor(thesis.am_staff_sm_student_thesis_Supervisor2Toam_staff),
        supervisor3: formatSupervisor(thesis.am_staff_sm_student_thesis_Supervisor3Toam_staff),
        externalExaminer: thesis.ExternalExaminer,
        thesisFilePath: thesis.ThesisFilePath,
        plagiarismReportPath: thesis.PlagiarismReportPath,
        status: thesis.Status || 'Submitted',
        dateSubmitted: thesis.DateSubmitted?.toISOString() || new Date().toISOString(),
      },
    };

    return createSuccessResponse(response);
  } catch (error) {
    return handleError(error);
  }
}
