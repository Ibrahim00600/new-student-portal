/**
 * POST /api/thesis/submit
 *
 * Submits a new thesis entry (without files initially).
 * Files are uploaded separately via PATCH endpoints.
 * Requires authentication via JWT token.
 *
 * Request Body:
 * {
 *   thesisTitle: string,
 *   supervisor1: string,
 *   supervisor2?: string,
 *   supervisor3?: string,
 *   externalExaminer?: string
 * }
 *
 * Response:
 * {
 *   success: true,
 *   data: { entryId: number, studentId: string, thesisTitle: string, ... }
 * }
 */

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import {
  handleError,
  createSuccessResponse,
  validationError,
  conflictError,
  HTTP_STATUS,
} from '@/lib/errors';
import type { ThesisSubmitRequest, ThesisSubmissionResponse } from '@/types/api/thesis';

export async function POST(request: NextRequest) {
  try {
    const studentId = getStudentId(request);
    const body: ThesisSubmitRequest = await request.json();

    // Validate required fields
    if (!body.thesisTitle?.trim()) {
      throw validationError('Thesis title is required');
    }

    if (!body.supervisor1?.trim()) {
      throw validationError('At least one supervisor is required');
    }

    // Check if student already has a thesis submission
    const existingThesis = await prisma.sm_student_thesis.findFirst({
      where: {
        StudentID: studentId,
      },
    });

    if (existingThesis) {
      throw conflictError('You have already submitted a thesis entry. Please update your existing submission.');
    }

    // Verify supervisors exist
    const supervisor1Exists = await prisma.am_staff.findUnique({
      where: { StaffID: body.supervisor1 },
    });

    if (!supervisor1Exists) {
      throw validationError('Supervisor 1 does not exist');
    }

    if (body.supervisor2) {
      const supervisor2Exists = await prisma.am_staff.findUnique({
        where: { StaffID: body.supervisor2 },
      });
      if (!supervisor2Exists) {
        throw validationError('Supervisor 2 does not exist');
      }
    }

    if (body.supervisor3) {
      const supervisor3Exists = await prisma.am_staff.findUnique({
        where: { StaffID: body.supervisor3 },
      });
      if (!supervisor3Exists) {
        throw validationError('Supervisor 3 does not exist');
      }
    }

    // Create thesis entry
    const thesis = await prisma.sm_student_thesis.create({
      data: {
        StudentID: studentId,
        ThesisTitle: body.thesisTitle.trim(),
        Supervisor1: body.supervisor1,
        Supervisor2: body.supervisor2 || null,
        Supervisor3: body.supervisor3 || null,
        ExternalExaminer: body.externalExaminer?.trim() || null,
        Status: 'Submitted',
        DateSubmitted: new Date(),
      },
    });

    const response: ThesisSubmissionResponse = {
      entryId: thesis.EntryID,
      studentId: thesis.StudentID || '',
      thesisTitle: thesis.ThesisTitle || '',
      supervisor1: thesis.Supervisor1 || '',
      supervisor2: thesis.Supervisor2,
      supervisor3: thesis.Supervisor3,
      externalExaminer: thesis.ExternalExaminer,
      thesisFilePath: thesis.ThesisFilePath,
      plagiarismReportPath: thesis.PlagiarismReportPath,
      status: thesis.Status || '',
      dateSubmitted: thesis.DateSubmitted?.toISOString() || new Date().toISOString(),
    };

    return createSuccessResponse(response, HTTP_STATUS.CREATED);
  } catch (error) {
    return handleError(error);
  }
}
