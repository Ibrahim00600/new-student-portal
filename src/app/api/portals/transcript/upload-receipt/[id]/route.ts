/**
 * PATCH /api/portals/transcript/upload-receipt/:id
 *
 * Uploads payment receipt for a transcript request.
 * Requires authentication via JWT token.
 *
 * Request: FormData with 'file' field
 *
 * Response:
 * {
 *   success: true,
 *   data: {
 *     message: string,
 *     filePath: string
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
  authorizationError,
} from '@/lib/errors';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

// Allowed file extensions
const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Extract student ID from authenticated request
    const studentId = getStudentId(request);
    const resolvedParams = await params;
    const entryId = parseInt(resolvedParams.id, 10);

    if (isNaN(entryId)) {
      throw validationError('Invalid entry ID');
    }

    // Verify transcript request belongs to student
    const transcriptRequest = await prisma.sm_student_transcript.findUnique({
      where: {
        EntryID: entryId,
      },
      select: {
        StudentID: true,
        Status: true,
      },
    });

    if (!transcriptRequest) {
      throw notFoundError('Transcript request');
    }

    if (transcriptRequest.StudentID !== studentId) {
      throw authorizationError('You do not have permission to update this transcript request');
    }

    // Parse form data
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      throw validationError('No file uploaded');
    }

    // Validate file type
    const fileName = file.name;
    const fileExtension = path.extname(fileName).toLowerCase();

    if (!ALLOWED_EXTENSIONS.includes(fileExtension)) {
      throw validationError(
        `Invalid file type. Allowed types: ${ALLOWED_EXTENSIONS.join(', ')}`
      );
    }

    // Validate file size
    const fileSize = file.size;
    if (fileSize > MAX_FILE_SIZE) {
      throw validationError(
        `File size exceeds maximum allowed size of 5MB`
      );
    }

    // Generate unique filename
    const uniqueFileName = `${uuidv4()}${fileExtension}`;

    // Create upload directory if it doesn't exist
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'transcripts');
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Save file to disk
    const filePath = path.join(uploadDir, uniqueFileName);
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // Store relative path in database (relative to public directory)
    const relativeFilePath = `/uploads/transcripts/${uniqueFileName}`;

    // Update transcript request with file path
    await prisma.sm_student_transcript.update({
      where: {
        EntryID: entryId,
      },
      data: {
        ReceiptFile: relativeFilePath,
        Status: transcriptRequest.Status === 0 ? 1 : transcriptRequest.Status, // Change to Processing if Applied
      },
    });

    return createSuccessResponse({
      message: 'Receipt uploaded successfully',
      filePath: relativeFilePath,
    });
  } catch (error) {
    return handleError(error);
  }
}
