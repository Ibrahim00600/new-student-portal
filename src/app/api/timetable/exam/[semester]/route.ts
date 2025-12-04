/**
 * GET /api/timetable/exam/:semester
 *
 * Fetches exam timetable for student's registered modules in a specific semester.
 * Requires authentication via JWT token.
 *
 * Response:
 * {
 *   success: true,
 *   data: [
 *     {
 *       moduleCode: string,
 *       moduleName: string,
 *       examDate: string,
 *       startTime: number,
 *       endTime: number,
 *       venueName: string,
 *       capacity: number
 *     }
 *   ]
 * }
 */

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import {
  handleError,
  createSuccessResponse,
  notFoundError,
} from '@/lib/errors';

interface ExamTimetableEntry {
  moduleCode: string;
  moduleName: string;
  examDate: string;
  startTime: number;
  endTime: number;
  venueName: string;
  capacity: number;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ semester: string }> }
) {
  try {
    // Extract student ID from authenticated request
    const studentId = getStudentId(request);
    const resolvedParams = await params;
    const semester = resolvedParams.semester;

    // Fetch student's registered modules for the semester
    const registeredModules = await prisma.sm_student_registered_module.findMany({
      where: {
        StudentID: studentId,
        SemesterCode: semester,
      },
      select: {
        ModuleCode: true,
      },
    });

    if (!registeredModules || registeredModules.length === 0) {
      throw notFoundError('Registered modules for this semester');
    }

    // Get module codes
    const moduleCodes = registeredModules
      .map((m) => m.ModuleCode)
      .filter((code): code is string => code !== null && code !== undefined);

    if (moduleCodes.length === 0) {
      return createSuccessResponse([]);
    }

    // Fetch exam timetable for the registered modules
    const examTimetable = await prisma.exam_timetable_hall.findMany({
      where: {
        ModuleCode: {
          in: moduleCodes,
        },
        SemesterCode: semester,
      },
      select: {
        ModuleCode: true,
        ExamDate: true,
        StartTime: true,
        EndTime: true,
        VenueID: true,
        Capacity: true,
      },
      orderBy: [
        {
          ExamDate: 'asc',
        },
        {
          StartTime: 'asc',
        },
      ],
    });

    // Get venue IDs to fetch venue details
    const venueIds = examTimetable
      .map((e) => e.VenueID)
      .filter((id): id is number => id !== null && id !== undefined);

    // Fetch venue details
    const venues = await prisma.timetable_venue.findMany({
      where: {
        EntryID: {
          in: venueIds,
        },
      },
      select: {
        EntryID: true,
        VenueName: true,
      },
    });

    // Create a map of venue ID to venue name
    const venueMap = new Map<number, string>();
    venues.forEach((venue) => {
      venueMap.set(venue.EntryID, venue.VenueName || 'Unknown Venue');
    });

    // Fetch module details for module names
    const modules = await prisma.am_module.findMany({
      where: {
        ModuleCode: {
          in: moduleCodes,
        },
      },
      select: {
        ModuleCode: true,
        ModuleName: true,
      },
    });

    // Create a map of module code to module name
    const moduleNameMap = new Map<string, string>();
    modules.forEach((module) => {
      if (module.ModuleCode && module.ModuleName) {
        moduleNameMap.set(module.ModuleCode, module.ModuleName);
      }
    });

    // Format exam timetable entries
    const formattedTimetable: ExamTimetableEntry[] = examTimetable.map((exam) => {
      const moduleCode = exam.ModuleCode || '';
      const venueName = exam.VenueID
        ? venueMap.get(exam.VenueID) || 'TBA'
        : 'TBA';

      return {
        moduleCode,
        moduleName: moduleNameMap.get(moduleCode) || 'Unknown Module',
        examDate: exam.ExamDate ? exam.ExamDate.toISOString() : '',
        startTime: exam.StartTime || 0,
        endTime: exam.EndTime || 0,
        venueName,
        capacity: exam.Capacity || 0,
      };
    });

    return createSuccessResponse(formattedTimetable);
  } catch (error) {
    return handleError(error);
  }
}
