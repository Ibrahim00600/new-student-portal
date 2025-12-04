/**
 * POST /api/portals/hostel/check-clearance
 *
 * Check if student has financial clearance for hostel reservation
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import { handleApiError, successResponse } from '@/lib/errors';
import { getCurrentSemesterCode } from '@/lib/utils/portals';

export async function POST(request: NextRequest) {
  try {
    // Get authenticated student ID
    const studentId = getStudentId(request);

    // Get current semester
    const currentSemester = getCurrentSemesterCode();

    // Check finance clearance for current semester
    const clearance = await prisma.finance_clearance.findFirst({
      where: {
        StudentID: studentId,
        SemesterCode: currentSemester,
      },
      select: {
        IsHostel: true,
        IsResult: true,
        IsRegistration: true,
      },
    });

    // If no clearance record exists, student is not cleared
    if (!clearance) {
      return successResponse({
        cleared: false,
        message: 'No financial clearance record found. Please contact the finance office.',
      });
    }

    // Check if hostel clearance is granted
    if (clearance.IsHostel !== 1) {
      return successResponse({
        cleared: false,
        message: 'You do not have financial clearance for hostel reservation. Please settle your outstanding fees.',
      });
    }

    // Student is cleared
    return successResponse({
      cleared: true,
      message: 'You have financial clearance for hostel reservation.',
    });
  } catch (error) {
    return handleApiError(error);
  }
}
