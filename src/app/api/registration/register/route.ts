/**
 * POST /api/registration/register
 *
 * Submit module registration for a student
 *
 * Request Body:
 * {
 *   studentId: string;
 *   semester: string;
 *   freshModules: string[];
 *   carryOverModules: string[];
 *   totalCredits: number;
 * }
 *
 * In development mode, bypasses financial clearance and period checks
 */

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import { handleError, createSuccessResponse, badRequestError } from '@/lib/errors';

export async function POST(request: NextRequest) {
  try {
    // Extract student ID from authenticated request
    const authenticatedStudentId = getStudentId(request);

    // Parse request body
    const body = await request.json();
    const { studentId, semester, freshModules, carryOverModules, totalCredits } = body;

    // Validate request
    if (!studentId || !semester) {
      throw badRequestError('Student ID and semester are required');
    }

    // Ensure authenticated student matches request
    if (authenticatedStudentId !== studentId) {
      throw badRequestError('Unauthorized: Student ID mismatch');
    }

    if (!freshModules && !carryOverModules) {
      throw badRequestError('At least one module must be selected');
    }

    const allModules = [...(freshModules || []), ...(carryOverModules || [])];

    if (allModules.length === 0) {
      throw badRequestError('At least one module must be selected');
    }

    // BUSINESS RULE: Check if student has carry-over modules that must be registered
    const failedModules = await prisma.sm_module_result_entry.findMany({
      where: {
        StudentID: studentId,
        Decision: { in: ['FAIL', 'REPEAT', 'ABS'] },
      },
      select: { ModuleCode: true },
      distinct: ['ModuleCode'],
    });

    const failedModuleCodes = failedModules.map((m) => m.ModuleCode);

    // Check which failed modules are running this semester
    const runningCarryOvers = await prisma.am_module_running.findMany({
      where: {
        ModuleCode: { in: failedModuleCodes },
        CourseSemester: semester,
      },
      select: { ModuleCode: true },
    });

    // If there are running carry-overs, ALL must be registered before fresh modules
    if (runningCarryOvers.length > 0) {
      const runningCarryOverCodes = runningCarryOvers.map(m => m.ModuleCode || '');
      const registeredCarryOverCodes = carryOverModules || [];

      // Check if all running carry-overs are in the registration
      const missingCarryOvers = runningCarryOverCodes.filter(
        code => !registeredCarryOverCodes.includes(code)
      );

      if (missingCarryOvers.length > 0) {
        throw badRequestError(
          `You must register all carry-over modules before registering fresh modules. ` +
          `Missing carry-overs: ${missingCarryOvers.join(', ')}`
        );
      }
    }

    // In production, check financial clearance
    if (process.env.NODE_ENV !== 'development') {
      const clearance = await prisma.finance_clearance.findFirst({
        where: {
          StudentID: studentId,
          SemesterCode: semester,
        },
      });

      const isCleared =
        clearance?.Status === 'Cleared' ||
        (clearance?.OutstandingAmount || 0) <= 50000;

      if (!isCleared) {
        throw badRequestError(
          'Financial clearance required. Please clear outstanding fees before registering.'
        );
      }
    } else {
      console.log('[DEV MODE] Skipping financial clearance check for registration');
    }

    // Check if already registered for this semester
    const existingRegistration = await prisma.sm_student_registered_module.findFirst({
      where: {
        StudentID: studentId,
        SemesterCode: semester,
      },
    });

    if (existingRegistration) {
      // Delete existing registrations to allow re-registration in development
      if (process.env.NODE_ENV === 'development') {
        console.log('[DEV MODE] Deleting existing registration to allow re-registration');
        await prisma.sm_student_registered_module.deleteMany({
          where: {
            StudentID: studentId,
            SemesterCode: semester,
          },
        });
      } else {
        throw badRequestError(
          'You have already registered for this semester. Use Add/Drop to modify your modules.'
        );
      }
    }

    // Get current date
    const currentDate = new Date();

    // Create registration records
    const registrationPromises = allModules.map((moduleCode) => {
      const isFresh = freshModules?.includes(moduleCode);
      const moduleType = isFresh ? 'Fresh' : 'Carryover';

      return prisma.sm_student_registered_module.create({
        data: {
          StudentID: studentId,
          ModuleCode: moduleCode,
          SemesterCode: semester,
          ModuleType: moduleType,
          RegistrationDate: currentDate,
          Status: 'Active',
        },
      });
    });

    await Promise.all(registrationPromises);

    // Log registration in history/audit table if it exists
    try {
      await prisma.sm_registration_history.create({
        data: {
          StudentID: studentId,
          SemesterCode: semester,
          RegistrationDate: currentDate,
          TotalCredits: totalCredits,
          FreshModules: freshModules?.length || 0,
          CarryoverModules: carryOverModules?.length || 0,
          Status: 'Completed',
        },
      });
    } catch (error) {
      // Ignore if history table doesn't exist
      console.log('Registration history table not available:', error);
    }

    return createSuccessResponse(
      {
        message: 'Registration successful',
        studentId,
        semester,
        modulesRegistered: allModules.length,
        totalCredits,
      },
      201
    );
  } catch (error) {
    return handleError(error);
  }
}
