/**
 * POST /api/attendance/validate-code
 *
 * Validates attendance code before marking including:
 * - Code exists and is valid
 * - Code has not been used
 * - Code is within valid time window
 * - Student is registered for the module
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
 *     valid: boolean,
 *     message: string,
 *     classDetails?: {...}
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
  getModuleDetails,
} from '@/lib/attendance/utils';
import { validateCodeSchema } from '@/lib/validations/attendance';
import type { ValidateCodeResponse } from '@/types/api/attendance';

export async function POST(request: NextRequest) {
  try {
    // Extract student ID from authenticated request
    const studentId = getStudentId(request);

    // Parse and validate request body
    const body = await request.json();
    const validationResult = validateCodeSchema.safeParse(body);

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
      const response: ValidateCodeResponse = {
        valid: false,
        message,
      };

      return createSuccessResponse(response);
    }

    // Check if student is registered for the module
    if (
      codeRecord.ModuleCode &&
      codeRecord.SemesterCode
    ) {
      const isRegistered = await isStudentRegisteredForModule(
        studentId,
        codeRecord.ModuleCode,
        codeRecord.SemesterCode
      );

      if (!isRegistered) {
        const response: ValidateCodeResponse = {
          valid: false,
          message: 'You are not registered for this module',
        };

        return createSuccessResponse(response);
      }

      // Get module details
      const moduleDetails = await getModuleDetails(codeRecord.ModuleCode);

      // Prepare success response with class details
      const response: ValidateCodeResponse = {
        valid: true,
        message: 'Valid attendance code',
        classDetails: {
          moduleCode: codeRecord.ModuleCode,
          moduleName: moduleDetails?.ModuleName || codeRecord.ModuleCode,
          venue: 'Lecture Hall', // Placeholder - should be fetched from timetable
          time: codeRecord.ClassDate
            ? codeRecord.ClassDate.toISOString().split('T')[0]
            : 'N/A',
        },
      };

      return createSuccessResponse(response);
    }

    // If we get here, code record is missing required fields
    const response: ValidateCodeResponse = {
      valid: false,
      message: 'Invalid code record',
    };

    return createSuccessResponse(response);
  } catch (error) {
    return handleError(error);
  }
}
