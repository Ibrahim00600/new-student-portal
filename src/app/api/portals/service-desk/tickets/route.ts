/**
 * GET /api/portals/service-desk/tickets
 *
 * List all tickets for student with filters and pagination
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import { handleApiError, successResponse } from '@/lib/errors';
import { ticketFiltersSchema } from '@/lib/validations/portals';

export async function GET(request: NextRequest) {
  try {
    // Get authenticated student ID
    const studentId = getStudentId(request);

    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || undefined;
    const priority = searchParams.get('priority') || undefined;
    const search = searchParams.get('search') || undefined;
    const page = searchParams.get('page') || '1';
    const pageSize = searchParams.get('pageSize') || '20';

    // Validate filters
    const validatedFilters = ticketFiltersSchema.parse({
      status,
      priority,
      search,
      page,
      pageSize,
    });

    // Build where clause
    const whereClause: any = {
      InsertedBy: studentId,
      UserType: 'Student',
    };

    // Add status filter
    if (validatedFilters.status) {
      whereClause.Status = validatedFilters.status;
    }

    // Add priority filter
    if (validatedFilters.priority) {
      whereClause.Description = {
        contains: `Priority: ${validatedFilters.priority}`,
      };
    }

    // Add search filter
    if (validatedFilters.search) {
      whereClause.OR = [
        {
          ComplainTitle: {
            contains: validatedFilters.search,
          },
        },
        {
          Description: {
            contains: validatedFilters.search,
          },
        },
      ];
    }

    // Get total count
    const totalCount = await prisma.help_desk_complain.count({
      where: whereClause,
    });

    // Calculate pagination
    const skip = (validatedFilters.page - 1) * validatedFilters.pageSize;
    const take = validatedFilters.pageSize;

    // Fetch tickets
    const tickets = await prisma.help_desk_complain.findMany({
      where: whereClause,
      orderBy: {
        InsertedDate: 'desc',
      },
      skip,
      take,
      select: {
        EntryID: true,
        ComplainTitle: true,
        Description: true,
        Status: true,
        InsertedDate: true,
        UpdateOn: true,
      },
    });

    // Transform tickets
    const transformedTickets = tickets.map((ticket) => {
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

      // Extract category from title or description
      const category = 'General'; // Default category

      // Count responses (from tracker table)
      // For now, set to 0 as we don't have a separate response table
      const responseCount = 0;

      return {
        id: ticket.EntryID.toString(),
        ticketNumber,
        title,
        category,
        priority,
        status: ticket.Status || 'Open',
        createdAt: ticket.InsertedDate?.toISOString() || null,
        updatedAt: ticket.UpdateOn?.toISOString() || ticket.InsertedDate?.toISOString() || null,
        responseCount,
      };
    });

    return successResponse({
      tickets: transformedTickets,
      pagination: {
        total: totalCount,
        page: validatedFilters.page,
        pageSize: validatedFilters.pageSize,
        totalPages: Math.ceil(totalCount / validatedFilters.pageSize),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
