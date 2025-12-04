/**
 * POST /api/portals/transcript/request
 *
 * Submits a new transcript request.
 * Requires authentication via JWT token.
 *
 * Request Body:
 * {
 *   applicationType: "Official" | "Unofficial",
 *   institutionName: string,
 *   institutionEmail: string,
 *   institutionPhone: string,
 *   institutionAddress: string
 * }
 *
 * Response:
 * {
 *   success: true,
 *   data: {
 *     entryId: number,
 *     message: string
 *   }
 * }
 */

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import {
  handleError,
  createSuccessResponse,
  validationError,
  HTTP_STATUS,
} from '@/lib/errors';
import { z } from 'zod';

// Validation schema
const transcriptRequestSchema = z.object({
  applicationType: z.enum(['Official', 'Unofficial'], {
    message: 'Application type must be Official or Unofficial',
  }),
  institutionName: z.string().min(1, 'Institution name is required'),
  institutionEmail: z
    .string()
    .email('Invalid email format')
    .min(1, 'Institution email is required'),
  institutionPhone: z.string().min(1, 'Institution phone is required'),
  institutionAddress: z.string().min(1, 'Institution address is required'),
});

export async function POST(request: NextRequest) {
  try {
    // Extract student ID from authenticated request
    const studentId = getStudentId(request);

    // Parse request body
    const body = await request.json();

    // Validate request body
    const validationResult = transcriptRequestSchema.safeParse(body);
    if (!validationResult.success) {
      throw validationError(
        'Invalid request data',
        validationResult.error.issues
      );
    }

    const {
      applicationType,
      institutionName,
      institutionEmail,
      institutionPhone,
      institutionAddress,
    } = validationResult.data;

    // Insert transcript request
    const transcriptRequest = await prisma.sm_student_transcript.create({
      data: {
        StudentID: studentId,
        ApplicationType: applicationType,
        InstitutionName: institutionName,
        InstitutionEmail: institutionEmail,
        InstitutionPhoneNo: institutionPhone,
        InstitutionAddress: institutionAddress,
        Status: 0, // 0 = Applied
      },
    });

    return createSuccessResponse(
      {
        entryId: transcriptRequest.EntryID,
        message:
          'Transcript request submitted successfully. Please upload payment receipt.',
      },
      HTTP_STATUS.CREATED
    );
  } catch (error) {
    return handleError(error);
  }
}
