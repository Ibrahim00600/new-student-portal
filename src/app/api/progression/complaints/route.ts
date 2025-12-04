/**
 * GET /api/progression/complaints
 *
 * Fetches all progression complaints submitted by the student.
 * Requires authentication via JWT token.
 *
 * Response:
 * {
 *   success: true,
 *   data: [
 *     { entryId: number, studentId: string, currentLevel: number, currentSemester: number, requestedLevel: number, requestedSemester: number, reason: string, status: string, adminRemarks: string | null, dateSubmitted: string }
 *   ]
 * }
 */

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import { handleError, createSuccessResponse } from '@/lib/errors';
import type { ProgressionComplaintInfo } from '@/types/api/progression';

export async function GET(request: NextRequest) {
  try {
    const studentId = getStudentId(request);

    // Fetch all complaints
    const complaints = await prisma.progression_complain.findMany({
      where: {
        StudentID: studentId,
      },
      orderBy: {
        DateSubmitted: 'desc',
      },
    });

    const formattedComplaints: ProgressionComplaintInfo[] = complaints.map((complaint) => ({
      entryId: complaint.EntryID,
      studentId: complaint.StudentID || '',
      currentLevel: complaint.CurrentLevel || 0,
      currentSemester: complaint.CurrentSemester || 0,
      requestedLevel: complaint.RequestedLevel || 0,
      requestedSemester: complaint.RequestedSemester || 0,
      reason: complaint.Reason || '',
      supportingDocPath: complaint.SupportingDocPath,
      status: (complaint.Status as any) || 'Applied',
      adminRemarks: complaint.AdminRemarks,
      dateSubmitted: complaint.DateSubmitted?.toISOString() || new Date().toISOString(),
    }));

    return createSuccessResponse(formattedComplaints);
  } catch (error) {
    return handleError(error);
  }
}
