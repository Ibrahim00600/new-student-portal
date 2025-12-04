/**
 * GET /api/thesis/supervisors
 *
 * Fetches all active staff who can serve as thesis supervisors.
 * Requires authentication via JWT token.
 *
 * Response:
 * {
 *   success: true,
 *   data: [
 *     { staffId: string, title: string, firstName: string, surname: string, email: string, department: string, fullName: string }
 *   ]
 * }
 */

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import { handleError, createSuccessResponse } from '@/lib/errors';
import type { SupervisorInfo } from '@/types/api/thesis';

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    getStudentId(request);

    // Fetch all active staff
    const staff = await prisma.am_staff.findMany({
      where: {
        Status: 'Active',
      },
      select: {
        StaffID: true,
        Title: true,
        FirstName: true,
        Surname: true,
        Email: true,
        Department: true,
      },
      orderBy: [
        { Surname: 'asc' },
        { FirstName: 'asc' },
      ],
    });

    // Format response
    const supervisors: SupervisorInfo[] = staff.map((s) => ({
      staffId: s.StaffID || '',
      title: s.Title || '',
      firstName: s.FirstName || '',
      surname: s.Surname || '',
      email: s.Email || '',
      department: s.Department || '',
      fullName: `${s.Title || ''} ${s.FirstName || ''} ${s.Surname || ''}`.trim(),
    }));

    return createSuccessResponse(supervisors);
  } catch (error) {
    return handleError(error);
  }
}
