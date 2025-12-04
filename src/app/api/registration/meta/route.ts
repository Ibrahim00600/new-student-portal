/**
 * GET /api/registration/meta
 *
 * Returns registration metadata including:
 * - Available fresh modules
 * - Available carry-over modules
 * - Timetable information
 * - Financial clearance status
 * - Current semester
 * - Registration settings
 *
 * In development mode (NODE_ENV=development), bypasses financial clearance checks
 */

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getStudentId } from '@/lib/auth-request';
import { handleError, createSuccessResponse } from '@/lib/errors';
import { getCurrentSemesterCode } from '@/lib/db/queries/dashboard';

export async function GET(request: NextRequest) {
  try {
    // Extract student ID from authenticated request
    const studentId = getStudentId(request);

    // Get current semester
    const currentSemesterCode = await getCurrentSemesterCode();

    if (!currentSemesterCode) {
      return createSuccessResponse({
        freshModules: [],
        carryOverModules: [],
        timetable: [],
        isFinanciallyCleared: true, // Allow in dev if no semester
        currentSemester: null,
      });
    }

    // Get student information
    const studentInfo = await prisma.sm_student_information.findFirst({
      where: { StudentID: studentId },
      select: {
        StudentID: true,
        StudentLevel: true,
        CourseCode: true,
        CurrentSemester: true,
      },
    });

    if (!studentInfo) {
      throw new Error('Student information not found');
    }

    // Check financial clearance status
    let isFinanciallyCleared = false;

    // DEVELOPMENT MODE: Always allow registration
    if (process.env.NODE_ENV === 'development') {
      isFinanciallyCleared = true;
      console.log('[DEV MODE] Financial clearance bypassed for development');
    } else {
      // Production: Check actual clearance
      const clearance = await prisma.finance_clearance.findFirst({
        where: {
          StudentID: studentId,
          SemesterCode: currentSemesterCode,
        },
        select: {
          IsRegistration: true,
        },
      });

      // Consider cleared if IsRegistration is 1 (true)
      isFinanciallyCleared = clearance?.IsRegistration === 1;
    }

    // Get fresh modules (modules for current level from running modules)
    // Must filter by current semester to show only modules running this semester
    const freshModulesRaw = await prisma.am_module_running.findMany({
      where: {
        CourseCode: studentInfo.CourseCode,
        CourseLevel: studentInfo.StudentLevel,
        CourseSemester: currentSemesterCode, // IMPORTANT: Only modules running this semester
      },
      select: {
        ModuleCode: true,
        ModuleName: true,
        CreditLoad: true,
        ModuleType: true,
      },
    });

    // Get additional module details (like lecturer) from am_module
    const freshModuleCodes = freshModulesRaw.map(m => m.ModuleCode);
    const moduleDetails = await prisma.am_module.findMany({
      where: {
        ModuleCode: { in: freshModuleCodes },
      },
      select: {
        ModuleCode: true,
        InsertedBy: true, // Lecturer/Staff ID
      },
    });

    const lecturerMap = new Map(moduleDetails.map(m => [m.ModuleCode, m.InsertedBy || 'TBA']));

    const freshModules = freshModulesRaw.map(m => ({
      ModuleCode: m.ModuleCode,
      ModuleName: m.ModuleName,
      CreditUnit: m.CreditLoad,
      ModuleType: m.ModuleType,
      Lecturer: lecturerMap.get(m.ModuleCode || '') || 'TBA',
    }));

    // Get carry-over modules (failed modules from previous semesters)
    // IMPORTANT: Only include modules that are running in the current semester
    const failedModules = await prisma.sm_module_result_entry.findMany({
      where: {
        StudentID: studentId,
        Decision: { in: ['FAIL', 'REPEAT', 'ABS'] },
      },
      select: {
        ModuleCode: true,
      },
      distinct: ['ModuleCode'],
    });

    const failedModuleCodes = failedModules.map((m) => m.ModuleCode);

    // Check which failed modules are running this semester
    const carryOverModulesRaw = await prisma.am_module_running.findMany({
      where: {
        ModuleCode: { in: failedModuleCodes },
        CourseSemester: currentSemesterCode, // IMPORTANT: Only if running this semester
      },
      select: {
        ModuleCode: true,
        ModuleName: true,
        CreditLoad: true,
        ModuleType: true,
      },
    });

    // Get lecturer info for carry-over modules
    const carryOverModuleCodes = carryOverModulesRaw.map(m => m.ModuleCode);
    const carryOverModuleDetails = await prisma.am_module.findMany({
      where: {
        ModuleCode: { in: carryOverModuleCodes },
      },
      select: {
        ModuleCode: true,
        InsertedBy: true,
      },
    });

    const carryOverLecturerMap = new Map(carryOverModuleDetails.map(m => [m.ModuleCode, m.InsertedBy || 'TBA']));

    const carryOverModules = carryOverModulesRaw.map(m => ({
      ModuleCode: m.ModuleCode,
      ModuleName: m.ModuleName,
      CreditUnit: m.CreditLoad,
      ModuleType: m.ModuleType,
      Lecturer: carryOverLecturerMap.get(m.ModuleCode || '') || 'TBA',
    }));

    // Get timetable for all modules
    const allModuleCodes = [
      ...freshModules.map((m) => m.ModuleCode),
      ...carryOverModules.map((m) => m.ModuleCode),
    ];

    const timetableEntries = await prisma.timetable_class.findMany({
      where: {
        ModuleCode: { in: allModuleCodes },
        SemesterCode: currentSemesterCode,
      },
      select: {
        ModuleCode: true,
        DayOfWeek: true,
        StartTime: true,
        EndTime: true,
        Venue: true,
      },
    });

    // Transform data to match expected format
    const transformedFreshModules = freshModules.map((module) => ({
      code: module.ModuleCode || '',
      name: module.ModuleName || '',
      credits: module.CreditUnit || 0,
      type: module.ModuleType === 'Core' ? 'Core' : 'Elective',
      lecturer: module.Lecturer || 'TBA',
    }));

    const transformedCarryOverModules = carryOverModules.map((module) => ({
      code: module.ModuleCode || '',
      name: module.ModuleName || '',
      credits: module.CreditUnit || 0,
      type: module.ModuleType === 'Core' ? 'Core' : 'Elective',
      lecturer: module.Lecturer || 'TBA',
    }));

    // Transform timetable
    const transformedTimetable = timetableEntries.map((entry) => ({
      moduleCode: entry.ModuleCode || '',
      day: entry.DayOfWeek || '',
      startTime: parseFloat(entry.StartTime || '0'),
      endTime: parseFloat(entry.EndTime || '0'),
      venue: entry.Venue || '',
    }));

    return createSuccessResponse({
      freshModules: transformedFreshModules,
      carryOverModules: transformedCarryOverModules,
      timetable: transformedTimetable,
      isFinanciallyCleared,
      currentSemester: currentSemesterCode,
      hasCarryOverModules: transformedCarryOverModules.length > 0, // Flag if carry-overs exist
    });
  } catch (error) {
    return handleError(error);
  }
}
