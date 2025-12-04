/**
 * POST /api/portals/service-desk/submit
 *
 * Submit new service desk ticket
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import { handleApiError, successResponse, validationError } from '@/lib/errors';
import { submitTicketSchema, ticketAttachmentSchema } from '@/lib/validations/portals';
import { generateTicketNumber, uploadMultipleFiles, getCurrentSemesterCode } from '@/lib/utils/portals';

export async function POST(request: NextRequest) {
  try {
    // Get authenticated student ID
    const studentId = getStudentId(request);

    // Parse form data
    const formData = await request.formData();

    // Extract fields
    const title = formData.get('title') as string;
    const category = formData.get('category') as string;
    const priority = formData.get('priority') as string;
    const description = formData.get('description') as string;

    // Validate required fields
    const validatedData = submitTicketSchema.parse({
      title,
      category,
      priority,
      description,
    });

    // Extract attachments (if any)
    const attachments: File[] = [];
    const attachmentKeys = Array.from(formData.keys()).filter(key => key.startsWith('attachment'));

    for (const key of attachmentKeys) {
      const file = formData.get(key) as File | null;
      if (file && file.size > 0) {
        // Validate attachment
        ticketAttachmentSchema.parse({
          type: file.type,
          size: file.size,
        });
        attachments.push(file);
      }
    }

    // Limit number of attachments
    if (attachments.length > 5) {
      throw validationError('Maximum 5 attachments allowed per ticket.');
    }

    // Upload attachments if any
    let attachmentPaths: string[] = [];
    if (attachments.length > 0) {
      attachmentPaths = await uploadMultipleFiles(attachments, 'service-desk');
    }

    // Get current semester
    const currentSemester = getCurrentSemesterCode();

    // Get last ticket number to generate new one
    const lastTicket = await prisma.help_desk_complain.findFirst({
      orderBy: {
        EntryID: 'desc',
      },
      select: {
        ComplainTitle: true,
      },
    });

    // Extract ticket number from title if it exists
    let lastTicketNumber: string | undefined;
    if (lastTicket?.ComplainTitle) {
      const match = lastTicket.ComplainTitle.match(/\[TKT-\d{4}-\d{4}\]/);
      if (match) {
        lastTicketNumber = match[0].replace(/[\[\]]/g, '');
      }
    }

    // Generate new ticket number
    const ticketNumber = generateTicketNumber(lastTicketNumber);

    // Find complaint type ID
    let complainTypeId = 1; // Default
    const types = await prisma.help_desk_complain_type.findMany();
    const matchingType = types.find(t => t.ComplainType?.includes(category));
    if (matchingType) {
      complainTypeId = matchingType.EntryID;
    }

    // Create ticket
    const ticket = await prisma.help_desk_complain.create({
      data: {
        ComplainType: complainTypeId,
        ComplainTitle: `[${ticketNumber}] ${validatedData.title}`,
        Description: `Priority: ${validatedData.priority}\n\n${validatedData.description}`,
        FilePath: attachmentPaths.length > 0 ? attachmentPaths.join(',') : null,
        UserType: 'Student',
        Status: 'Open',
        SemesterCode: currentSemester,
        InsertedBy: studentId,
        InsertedDate: new Date(),
      },
    });

    return successResponse({
      success: true,
      message: 'Support ticket submitted successfully. You will be notified when there is an update.',
      ticketNumber,
      ticketId: ticket.EntryID.toString(),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
