/**
 * PATCH /api/portals/internship/upload-acceptance/[entryId]
 *
 * Upload acceptance document and supervisor details
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import { handleApiError, successResponse, notFoundError, validationError } from '@/lib/errors';
import { entryIdSchema, uploadAcceptanceSchema, acceptanceDocumentSchema } from '@/lib/validations/portals';
import { uploadFile } from '@/lib/utils/portals';

interface RouteContext {
  params: Promise<{
    entryId: string;
  }>;
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    // Get authenticated student ID
    const studentId = getStudentId(request);

    // Get and validate entry ID parameter
    const { entryId } = await context.params;
    const validatedEntryId = entryIdSchema.parse(entryId);

    // Parse form data
    const formData = await request.formData();

    // Extract fields
    const supervisorName = formData.get('supervisorName') as string;
    const supervisorPhone = formData.get('supervisorPhone') as string;
    const supervisorEmail = formData.get('supervisorEmail') as string;
    const acceptanceDocument = formData.get('acceptanceDocument') as File | null;

    // Validate supervisor details
    const validatedSupervisor = uploadAcceptanceSchema.parse({
      supervisorName,
      supervisorPhone,
      supervisorEmail,
    });

    // Validate file exists
    if (!acceptanceDocument) {
      throw validationError('Acceptance document is required.');
    }

    // Validate file type and size
    acceptanceDocumentSchema.parse({
      type: acceptanceDocument.type,
      size: acceptanceDocument.size,
    });

    // Fetch internship application
    const application = await prisma.sm_student_internship.findUnique({
      where: {
        EntryID: validatedEntryId,
      },
    });

    if (!application) {
      throw notFoundError('Internship application not found.');
    }

    // Verify application belongs to student
    if (application.StudentID !== studentId) {
      throw validationError('You do not have permission to update this application.');
    }

    // Verify application is approved
    if (application.Status !== 1) {
      throw validationError(
        'You can only upload acceptance document for approved applications.'
      );
    }

    // Upload acceptance document
    const documentPath = await uploadFile(acceptanceDocument, 'internship');

    // Update internship application with supervisor details and document
    await prisma.sm_student_internship.update({
      where: {
        EntryID: validatedEntryId,
      },
      data: {
        SupervisorName: validatedSupervisor.supervisorName,
        SupervisorPhoneNumber: validatedSupervisor.supervisorPhone,
        AcceptanceDocument: documentPath,
        // Note: SupervisorEmail is not in the current schema
        // If needed, add it to the schema or store in a separate table
      },
    });

    // Update graduation clearance if applicable
    // Check if student has graduation clearance record
    const clearance = await prisma.sm_graduation_clearance.findFirst({
      where: {
        StudentID: studentId,
      },
    });

    if (clearance) {
      // Update internship status in graduation clearance
      await prisma.sm_graduation_clearance.update({
        where: {
          EntryID: clearance.EntryID,
        },
        data: {
          InternshipStatus: 1, // Completed
        },
      });
    }

    return successResponse({
      success: true,
      message: 'Acceptance document and supervisor details uploaded successfully.',
      documentPath,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
