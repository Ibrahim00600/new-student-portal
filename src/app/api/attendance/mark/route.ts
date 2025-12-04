/**
 * POST /api/attendance/mark
 *
 * Marks attendance for student including:
 * - Re-validates attendance code
 * - Checks for duplicate attendance
 * - Marks code as used
 * - Creates attendance record
 *
 * Requires authentication via JWT token.
 *
 * Request Body:
 * {
 *   code: string,
 *   location?: { latitude: number, longitude: number }
 * }
 *
 * Response:
 * {
 *   success: true,
 *   data: {
 *     success: boolean,
 *     message: string,
 *     attendance: {...}
 *   }
 * }
 */

import { NextRequest } from 'next/server';
import {
  handleError,
  createSuccessResponse,
  validationError,
} from '@/lib/errors';
import { getStudentId } from '@/lib/auth-request';
import {
  validateAttendanceCode,
  isStudentRegisteredForModule,
  hasStudentMarkedAttendance,
  markAttendanceRecord,
  getModuleDetails,
} from '@/lib/attendance/utils';
import { markAttendanceSchema } from '@/lib/validations/attendance';
import type { MarkAttendanceResponse } from '@/types/api/attendance';

export async function POST(request: NextRequest) {
  try {
    // Extract student ID from authenticated request
    const studentId = getStudentId(request);

    // Parse and validate request body
    const body = await request.json();
    const validationResult = markAttendanceSchema.safeParse(body);

    if (!validationResult.success) {
      throw validationError(
        'Invalid request data',
        validationResult.error.errors
      );
    }

    const { code } = validationResult.data;

    // Validate the attendance code
    const { valid, message, codeRecord } = await validateAttendanceCode(code);

    if (!valid || !codeRecord) {
      throw validationError(message);
    }

    // Verify required fields
    if (
      !codeRecord.TimetableID ||
      !codeRecord.ModuleCode ||
      !codeRecord.SemesterCode ||
      !codeRecord.ClassDate
    ) {
      throw validationError('Invalid code record: missing required fields');
    }

    // Check if student is registered for the module
    const isRegistered = await isStudentRegisteredForModule(
      studentId,
      codeRecord.ModuleCode,
      codeRecord.SemesterCode
    );

    if (!isRegistered) {
      throw validationError('You are not registered for this module');
    }

    // Check if student already marked attendance for this class
    const alreadyMarked = await hasStudentMarkedAttendance(
      studentId,
      codeRecord.TimetableID,
      codeRecord.ClassDate
    );

    if (alreadyMarked) {
      throw validationError('You have already marked attendance for this class');
    }

    // Mark attendance
    const attendance = await markAttendanceRecord(studentId, codeRecord);

    // Get module details for response
    const moduleDetails = await getModuleDetails(codeRecord.ModuleCode);

    // Prepare success response
    const response: MarkAttendanceResponse = {
      success: true,
      message: 'Attendance marked successfully',
      attendance: {
        moduleCode: codeRecord.ModuleCode,
        moduleName: moduleDetails?.ModuleName || codeRecord.ModuleCode,
        date: codeRecord.ClassDate.toISOString().split('T')[0],
        time: '09:00 - 11:00', // Placeholder - should be fetched from timetable
        venue: 'Lecture Hall', // Placeholder - should be fetched from timetable
      },
    };

    return createSuccessResponse(response);
  } catch (error) {
    return handleError(error);
  }
}
