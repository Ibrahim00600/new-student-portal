/**
 * GET /api/progression/failed-modules
 *
 * Fetches modules that the student has failed.
 * Requires authentication via JWT token.
 *
 * Response:
 * {
 *   success: true,
 *   data: [
 *     { moduleCode: string, moduleName: string, semester: number, level: number, grade: string, decision: string }
 *   ]
 * }
 */

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import { handleError, createSuccessResponse } from '@/lib/errors';
import type { FailedModuleInfo } from '@/types/api/progression';

export async function GET(request: NextRequest) {
  try {
    const studentId = getStudentId(request);

    // Fetch failed modules
    const failedResults = await prisma.sm_module_result_entry.findMany({
      where: {
        StudentID: studentId,
        Decision: 'Fail',
      },
      include: {
        am_module_running: {
          select: {
            ModuleName: true,
          },
        },
      },
      orderBy: [
        { Level: 'desc' },
        { Semester: 'desc' },
      ],
    });

    const failedModules: FailedModuleInfo[] = failedResults.map((result) => ({
      moduleCode: result.ModuleCode || '',
      moduleName: result.am_module_running?.ModuleName || '',
      semester: result.Semester || 0,
      level: result.Level || 0,
      grade: result.Grade || '',
      decision: result.Decision || '',
    }));

    return createSuccessResponse(failedModules);
  } catch (error) {
    return handleError(error);
  }
}
