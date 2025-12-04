/**
 * POST /api/portals/service-desk/reply/[ticketId]
 *
 * Reply to a support ticket
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import { handleApiError, successResponse, notFoundError, validationError } from '@/lib/errors';
import { ticketIdSchema, ticketReplySchema, ticketAttachmentSchema } from '@/lib/validations/portals';
import { uploadMultipleFiles } from '@/lib/utils/portals';

interface RouteContext {
  params: Promise<{
    ticketId: string;
  }>;
}

export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  try {
    // Get authenticated student ID
    const studentId = getStudentId(request);

    // Get and validate ticket ID parameter
    const { ticketId } = await context.params;
    const validatedTicketId = ticketIdSchema.parse(ticketId);

    // Parse form data
    const formData = await request.formData();

    // Extract message
    const message = formData.get('message') as string;

    // Validate message
    const validatedData = ticketReplySchema.parse({ message });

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
    if (attachments.length > 3) {
      throw validationError('Maximum 3 attachments allowed per reply.');
    }

    // Fetch ticket to verify it exists and belongs to student
    const ticket = await prisma.help_desk_complain.findUnique({
      where: {
        EntryID: validatedTicketId,
      },
    });

    if (!ticket) {
      throw notFoundError('Ticket not found.');
    }

    // Verify ticket belongs to student
    if (ticket.InsertedBy !== studentId) {
      throw validationError('You do not have permission to reply to this ticket.');
    }

    // Verify ticket is not closed
    if (ticket.Status === 'Closed') {
      throw validationError('Cannot reply to a closed ticket.');
    }

    // Upload attachments if any
    let attachmentPaths: string[] = [];
    if (attachments.length > 0) {
      attachmentPaths = await uploadMultipleFiles(attachments, 'service-desk');
    }

    // Build reply message with attachments
    let fullMessage = validatedData.message;
    if (attachmentPaths.length > 0) {
      fullMessage += '\n\nAttachments: ' + attachmentPaths.join(', ');
    }

    // Create reply in tracker table
    const reply = await prisma.help_desk_complain_tracker.create({
      data: {
        ComplainID: validatedTicketId,
        Title: 'Student Reply',
        Description: fullMessage,
        InsertedBy: studentId,
        InsertedDate: new Date(),
      },
    });

    // Update ticket's UpdateOn timestamp
    await prisma.help_desk_complain.update({
      where: {
        EntryID: validatedTicketId,
      },
      data: {
        UpdateOn: new Date(),
        UpdatedBy: studentId,
      },
    });

    return successResponse({
      success: true,
      message: 'Reply posted successfully.',
      replyId: reply.EntryID.toString(),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
