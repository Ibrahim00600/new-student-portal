/**
 * POST /api/results/complaint/submit
 *
 * Submits a new result complaint.
 * Requires authentication via JWT token.
 *
 * Request Body:
 * {
 *   moduleCode: string,
 *   semesterCode: string,
 *   complaintType: "Grade Dispute" | "Missing Score" | "Incorrect Grade" | "Other",
 *   message: string (max 500 chars)
 * }
 *
 * Response:
 * {
 *   success: true,
 *   data: {
 *     complaintId: number,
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
  notFoundError,
} from '@/lib/errors';
import { z } from 'zod';
import { HTTP_STATUS } from '@/lib/errors';

// Validation schema
const complaintSchema = z.object({
  moduleCode: z.string().min(1, 'Module code is required'),
  semesterCode: z.string().min(1, 'Semester code is required'),
  complaintType: z.enum([
    'Grade Dispute',
    'Missing Score',
    'Incorrect Grade',
    'Other',
  ]),
  message: z
    .string()
    .min(1, 'Message is required')
    .max(500, 'Message must not exceed 500 characters'),
});

export async function POST(request: NextRequest) {
  try {
    // Extract student ID from authenticated request
    const studentId = getStudentId(request);

    // Parse request body
    const body = await request.json();

    // Validate request body
    const validationResult = complaintSchema.safeParse(body);
    if (!validationResult.success) {
      throw validationError(
        'Invalid request data',
        validationResult.error.issues
      );
    }

    const { moduleCode, semesterCode, complaintType, message } =
      validationResult.data;

    // Check if module exists in student's results
    const moduleResult = await prisma.sm_module_result_entry.findFirst({
      where: {
        StudentID: studentId,
        ModuleCode: moduleCode,
        SemesterCode: semesterCode,
      },
    });

    if (!moduleResult) {
      throw notFoundError(
        'Module result not found for this student and semester'
      );
    }

    // Check for duplicate pending complaint
    const existingComplaint = await prisma.sm_assessment_complain.findFirst({
      where: {
        InsertedBy: studentId,
        ModuleCode: moduleCode,
        SchoolSemester: semesterCode,
        ComplainStatus: 0, // 0 = Pending
      },
    });

    if (existingComplaint) {
      throw validationError(
        'You already have a pending complaint for this module in this semester'
      );
    }

    // Insert complaint
    const complaint = await prisma.sm_assessment_complain.create({
      data: {
        ModuleCode: moduleCode,
        SchoolSemester: semesterCode,
        ComplainType: complaintType,
        Remark: message,
        ComplainStatus: 0, // 0 = Pending/Applied
        InsertedBy: studentId,
        InsertedOn: new Date(),
      },
    });

    return createSuccessResponse(
      {
        complaintId: complaint.EntryID,
        message: 'Complaint submitted successfully',
      },
      HTTP_STATUS.CREATED
    );
  } catch (error) {
    return handleError(error);
  }
}
