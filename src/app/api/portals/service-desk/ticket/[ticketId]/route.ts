/**
 * GET /api/portals/service-desk/ticket/[ticketId]
 *
 * Get detailed ticket information including responses and history
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import { handleApiError, successResponse, notFoundError, validationError } from '@/lib/errors';
import { ticketIdSchema } from '@/lib/validations/portals';

interface RouteContext {
  params: Promise<{
    ticketId: string;
  }>;
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    // Get authenticated student ID
    const studentId = getStudentId(request);

    // Get and validate ticket ID parameter
    const { ticketId } = await context.params;
    const validatedTicketId = ticketIdSchema.parse(ticketId);

    // Fetch ticket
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
      throw validationError('You do not have permission to view this ticket.');
    }

    // Extract ticket number from title
    const ticketNumberMatch = ticket.ComplainTitle?.match(/\[TKT-\d{4}-\d{4}\]/);
    const ticketNumber = ticketNumberMatch
      ? ticketNumberMatch[0].replace(/[\[\]]/g, '')
      : `TKT-${ticket.EntryID}`;

    // Extract title without ticket number
    const title = ticket.ComplainTitle?.replace(/\[TKT-\d{4}-\d{4}\]\s*/, '') || 'Untitled';

    // Extract priority from description
    const priorityMatch = ticket.Description?.match(/Priority:\s*(Low|Medium|High|Urgent)/);
    const priority = priorityMatch ? priorityMatch[1] : 'Medium';

    // Extract description without priority
    const description = ticket.Description?.replace(/Priority:\s*(Low|Medium|High|Urgent)\n\n/, '') || '';

    // Get category from complaint type
    let category = 'General';
    if (ticket.ComplainType) {
      const typeRecord = await prisma.help_desk_complain_type.findUnique({
        where: {
          EntryID: ticket.ComplainType,
        },
      });
      if (typeRecord?.ComplainType) {
        const parts = typeRecord.ComplainType.split('-');
        category = parts.length > 1 ? parts[0].trim() : 'General';
      }
    }

    // Parse attachments
    const attachments = ticket.FilePath ? ticket.FilePath.split(',') : [];

    // Fetch responses/replies from tracker
    const trackerResponses = await prisma.help_desk_complain_tracker.findMany({
      where: {
        ComplainID: validatedTicketId,
      },
      orderBy: {
        InsertedDate: 'asc',
      },
    });

    // Transform responses
    const responses = trackerResponses.map((response) => {
      // Determine author type based on InsertedBy
      const isStudent = response.InsertedBy === studentId;

      return {
        id: response.EntryID.toString(),
        message: response.Description || '',
        author: isStudent ? 'You' : (response.InsertedBy || 'Support Team'),
        authorType: isStudent ? 'Student' : 'Admin',
        createdAt: response.InsertedDate?.toISOString() || null,
      };
    });

    // Build status history
    const statusHistory = [
      {
        status: 'Open',
        date: ticket.InsertedDate?.toISOString() || null,
        remarks: 'Ticket created',
      },
    ];

    if (ticket.Status !== 'Open' && ticket.UpdateOn) {
      statusHistory.push({
        status: ticket.Status || 'Updated',
        date: ticket.UpdateOn.toISOString(),
        remarks: `Status changed to ${ticket.Status}`,
      });
    }

    return successResponse({
      ticket: {
        id: ticket.EntryID.toString(),
        ticketNumber,
        title,
        category,
        priority,
        status: ticket.Status || 'Open',
        description,
        createdAt: ticket.InsertedDate?.toISOString() || null,
        updatedAt: ticket.UpdateOn?.toISOString() || ticket.InsertedDate?.toISOString() || null,
        attachments,
        responses,
        statusHistory,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
