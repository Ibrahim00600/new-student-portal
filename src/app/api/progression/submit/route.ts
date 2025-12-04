/**
 * POST /api/progression/submit
 *
 * Submits a new progression complaint.
 * Requires authentication via JWT token.
 *
 * Request Body: multipart/form-data
 * {
 *   requestedLevel: number,
 *   requestedSemester: number,
 *   reason: string,
 *   file?: File (optional supporting document)
 * }
 *
 * Response:
 * {
 *   success: true,
 *   data: { entryId: number, message: string }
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
  notFoundError,
  HTTP_STATUS,
} from '@/lib/errors';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import type { ProgressionComplaintSubmitResponse } from '@/types/api/progression';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
const UPLOAD_DIR = join(process.cwd(), 'uploads', 'progression-documents');

export async function POST(request: NextRequest) {
  try {
    const studentId = getStudentId(request);

    // Get student's current level and semester
    const student = await prisma.sm_student_information.findUnique({
      where: { StudentID: studentId },
      select: {
        Level: true,
        Semester: true,
      },
    });

    if (!student) {
      throw notFoundError('Student information');
    }

    // Parse form data
    const formData = await request.formData();
    const requestedLevel = parseInt(formData.get('requestedLevel') as string);
    const requestedSemester = parseInt(formData.get('requestedSemester') as string);
    const reason = formData.get('reason') as string;
    const file = formData.get('file') as File | null;

    // Validate required fields
    if (!requestedLevel || isNaN(requestedLevel)) {
      throw validationError('Valid requested level is required');
    }

    if (!requestedSemester || isNaN(requestedSemester)) {
      throw validationError('Valid requested semester is required');
    }

    if (!reason?.trim()) {
      throw validationError('Reason is required');
    }

    // Check if student already has a pending complaint
    const pendingComplaint = await prisma.progression_complain.findFirst({
      where: {
        StudentID: studentId,
        Status: 'Applied',
      },
    });

    if (pendingComplaint) {
      throw conflictError('You already have a pending progression complaint');
    }

    // Handle file upload if provided
    let filePath: string | null = null;
    if (file && file.size > 0) {
      // Validate file
      if (file.size > MAX_FILE_SIZE) {
        throw validationError('File size must not exceed 10MB');
      }

      if (!ALLOWED_TYPES.includes(file.type)) {
        throw validationError('Invalid file type. Allowed types: PDF, JPG, PNG');
      }

      // Ensure upload directory exists
      if (!existsSync(UPLOAD_DIR)) {
        await mkdir(UPLOAD_DIR, { recursive: true });
      }

      // Generate unique filename
      const timestamp = Date.now();
      const extension = file.name.split('.').pop();
      const fileName = `progression_${studentId}_${timestamp}.${extension}`;
      const fullPath = join(UPLOAD_DIR, fileName);
      const relativeFilePath = `uploads/progression-documents/${fileName}`;

      // Save file
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      await writeFile(fullPath, buffer);

      filePath = relativeFilePath;
    }

    // Create complaint
    const complaint = await prisma.progression_complain.create({
      data: {
        StudentID: studentId,
        CurrentLevel: student.Level || 0,
        CurrentSemester: student.Semester || 0,
        RequestedLevel: requestedLevel,
        RequestedSemester: requestedSemester,
        Reason: reason.trim(),
        SupportingDocPath: filePath,
        Status: 'Applied',
        DateSubmitted: new Date(),
      },
    });

    const response: ProgressionComplaintSubmitResponse = {
      entryId: complaint.EntryID,
      message: 'Progression complaint submitted successfully',
    };

    return createSuccessResponse(response, HTTP_STATUS.CREATED);
  } catch (error) {
    return handleError(error);
  }
}
