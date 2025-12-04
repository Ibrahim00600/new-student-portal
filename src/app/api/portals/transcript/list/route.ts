/**
 * GET /api/portals/transcript/list
 *
 * Fetches all transcript requests for the authenticated student.
 * Requires authentication via JWT token.
 *
 * Response:
 * {
 *   success: true,
 *   data: [
 *     {
 *       entryId: number,
 *       applicationType: string,
 *       institutionName: string,
 *       institutionEmail: string,
 *       institutionPhone: string,
 *       institutionAddress: string,
 *       status: string,
 *       receiptPath: string | null,
 *       dateSubmitted: string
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

    // Fetch all transcript requests for the student
    const transcripts = await prisma.sm_student_transcript.findMany({
      where: {
        StudentID: studentId,
      },
      select: {
        EntryID: true,
        ApplicationType: true,
        InstitutionName: true,
        InstitutionEmail: true,
        InstitutionPhoneNo: true,
        InstitutionAddress: true,
        Status: true,
        ReceiptFile: true,
      },
      orderBy: {
        EntryID: 'desc', // Newest first (no date field available)
      },
    });

    // Format transcripts for response
    const formattedTranscripts = transcripts.map((transcript) => {
      // Map status code to string
      let status: string;
      switch (transcript.Status) {
        case 0:
          status = 'Applied';
          break;
        case 1:
          status = 'Processing';
          break;
        case 2:
          status = 'Completed';
          break;
        case 3:
          status = 'Rejected';
          break;
        default:
          status = 'Unknown';
      }

      return {
        entryId: transcript.EntryID,
        applicationType: transcript.ApplicationType || 'Unofficial',
        institutionName: transcript.InstitutionName || '',
        institutionEmail: transcript.InstitutionEmail || '',
        institutionPhone: transcript.InstitutionPhoneNo || '',
        institutionAddress: transcript.InstitutionAddress || '',
        status,
        receiptPath: transcript.ReceiptFile || null,
        dateSubmitted: '', // No date field in schema
      };
    });

    return createSuccessResponse(formattedTranscripts);
  } catch (error) {
    return handleError(error);
  }
}
