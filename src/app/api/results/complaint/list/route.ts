/**
 * GET /api/results/complaint/list
 *
 * Fetches all result complaints for the authenticated student.
 * Requires authentication via JWT token.
 *
 * Response:
 * {
 *   success: true,
 *   data: [
 *     {
 *       complaintId: number,
 *       moduleCode: string,
 *       semesterCode: string,
 *       complaintType: string,
 *       message: string,
 *       status: string,
 *       submissionDate: string,
 *       adminResponse: string | null,
 *       dateResponded: string | null
 *     }
 *   ]
 * }
 */

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import { handleError, createSuccessResponse } from '@/lib/errors';

export async function GET(request: NextRequest) {
  try {
    // Extract student ID from authenticated request
    const studentId = getStudentId(request);

    // Fetch all complaints for the student
    const complaints = await prisma.sm_assessment_complain.findMany({
      where: {
        InsertedBy: studentId, // Using InsertedBy as StudentID equivalent
      },
      select: {
        EntryID: true,
        ModuleCode: true,
        SchoolSemester: true,
        ComplainType: true,
        Remark: true,
        ComplainStatus: true,
        InsertedOn: true,
        ResolvedBy: true,
        ResolvedOn: true,
      },
      orderBy: {
        InsertedOn: 'desc',
      },
    });

    // Format complaints for response
    const formattedComplaints = complaints.map((complaint) => {
      // Map status code to string
      let status: string;
      switch (complaint.ComplainStatus) {
        case 0:
          status = 'Pending';
          break;
        case 1:
          status = 'Approved';
          break;
        case 2:
          status = 'Rejected';
          break;
        default:
          status = 'Unknown';
      }

      return {
        complaintId: complaint.EntryID,
        moduleCode: complaint.ModuleCode || '',
        semesterCode: complaint.SchoolSemester || '',
        complaintType: complaint.ComplainType || 'Other',
        message: complaint.Remark || '',
        status,
        submissionDate: complaint.InsertedOn
          ? complaint.InsertedOn.toISOString()
          : '',
        adminResponse: complaint.ResolvedBy || null,
        dateResponded: complaint.ResolvedOn
          ? complaint.ResolvedOn.toISOString()
          : null,
      };
    });

    return createSuccessResponse(formattedComplaints);
  } catch (error) {
    return handleError(error);
  }
}
