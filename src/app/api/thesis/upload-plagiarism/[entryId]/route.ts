/**
 * PATCH /api/thesis/upload-plagiarism/[entryId]
 *
 * Uploads the plagiarism report for a thesis submission.
 * Also updates graduation clearance status.
 * Requires authentication via JWT token.
 *
 * Request Body: multipart/form-data with 'file' field
 *
 * Response:
 * {
 *   success: true,
 *   data: { message: string, filePath: string }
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
  authorizationError,
} from '@/lib/errors';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ['application/pdf'];
const UPLOAD_DIR = join(process.cwd(), 'uploads', 'plagiarism-reports');

export async function PATCH(
  request: NextRequest,
  { params }: { params: { entryId: string } }
) {
  try {
    const studentId = getStudentId(request);
    const entryId = parseInt(params.entryId);

    if (isNaN(entryId)) {
      throw validationError('Invalid entry ID');
    }

    // Verify thesis exists and belongs to student
    const thesis = await prisma.sm_student_thesis.findUnique({
      where: { EntryID: entryId },
    });

    if (!thesis) {
      throw notFoundError('Thesis submission');
    }

    if (thesis.StudentID !== studentId) {
      throw authorizationError('You can only upload files for your own thesis');
    }

    // Parse form data
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      throw validationError('No file provided');
    }

    // Validate file
    if (file.size > MAX_FILE_SIZE) {
      throw validationError('File size must not exceed 10MB');
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      throw validationError('Only PDF files are allowed');
    }

    // Ensure upload directory exists
    if (!existsSync(UPLOAD_DIR)) {
      await mkdir(UPLOAD_DIR, { recursive: true });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const fileName = `plagiarism_${studentId}_${timestamp}.pdf`;
    const filePath = join(UPLOAD_DIR, fileName);
    const relativeFilePath = `uploads/plagiarism-reports/${fileName}`;

    // Save file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // Update thesis record
    await prisma.sm_student_thesis.update({
      where: { EntryID: entryId },
      data: {
        PlagiarismReportPath: relativeFilePath,
      },
    });

    // Update graduation clearance (mark thesis as submitted)
    await prisma.sm_graduation_clearance.updateMany({
      where: { StudentID: studentId },
      data: {
        IsThesisSubmitted: true,
        ThesisSubmissionDate: new Date(),
      },
    });

    return createSuccessResponse({
      message: 'Plagiarism report uploaded successfully. Graduation clearance updated.',
      filePath: relativeFilePath,
    });
  } catch (error) {
    return handleError(error);
  }
}
