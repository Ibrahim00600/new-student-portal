/**
 * GET /api/portals/service-desk/types
 *
 * Get ticket types and categories
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-request';
import { handleApiError, successResponse } from '@/lib/errors';

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    requireAuth(request);

    // Fetch all ticket types
    const types = await prisma.help_desk_complain_type.findMany({
      orderBy: {
        ComplainType: 'asc',
      },
    });

    // Transform data to include categories
    const typesWithCategories = types.map((type) => {
      // Extract category from type name (e.g., "Technical - System Access" -> "Technical")
      const typeName = type.ComplainType || 'General';
      const parts = typeName.split('-');
      const category = parts.length > 1 ? parts[0].trim() : 'General';
      const name = parts.length > 1 ? parts.slice(1).join('-').trim() : typeName;

      return {
        id: type.EntryID.toString(),
        name: typeName,
        category,
        description: `Submit ${typeName.toLowerCase()} related issues`,
      };
    });

    // If no types exist, return default categories
    if (typesWithCategories.length === 0) {
      return successResponse({
        types: [
          {
            id: '1',
            name: 'Technical - System Access',
            category: 'Technical',
            description: 'Issues with logging in or accessing the portal',
          },
          {
            id: '2',
            name: 'Academic - Registration',
            category: 'Academic',
            description: 'Course registration related issues',
          },
          {
            id: '3',
            name: 'Finance - Payment',
            category: 'Finance',
            description: 'Payment and billing related issues',
          },
          {
            id: '4',
            name: 'Hostel - Accommodation',
            category: 'Hostel',
            description: 'Hostel and accommodation related issues',
          },
          {
            id: '5',
            name: 'General - Other',
            category: 'General',
            description: 'Other general inquiries',
          },
        ],
      });
    }

    return successResponse({
      types: typesWithCategories,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
