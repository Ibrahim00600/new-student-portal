/**
 * Assessment Utility Functions
 *
 * Helper functions for assessment-related operations.
 */

import { prisma } from '@/lib/prisma';
import { notFoundError } from '@/lib/errors';
import type { CAComponent } from '@/types/api/assessment';

/**
 * Get registered modules for student
 */
export async function getRegisteredModules(
  studentId: string,
  semester?: string
) {
  // If semester is not provided, get current semester from student info
  let semesterCode = semester;

  if (!semesterCode) {
    const studentInfo = await prisma.sm_student_information.findFirst({
      where: { StudentID: studentId },
      select: { StudentSemester: true },
    });

    semesterCode = studentInfo?.StudentSemester || undefined;
  }

  if (!semesterCode) {
    throw notFoundError('Current semester information');
  }

  // Get registered modules
  const registeredModules = await prisma.sm_student_registered_module.findMany({
    where: {
      StudentID: studentId,
      SemesterCode: semesterCode,
    },
    select: {
      ModuleCode: true,
    },
  });

  if (!registeredModules || registeredModules.length === 0) {
    return { modules: [], semesterCode };
  }

  // Get module details
  const moduleCodes = registeredModules
    .map((m) => m.ModuleCode)
    .filter((code): code is string => code !== null && code !== undefined);

  const moduleDetails = await prisma.am_module_running.findMany({
    where: {
      ModuleCode: {
        in: moduleCodes,
      },
    },
    select: {
      ModuleCode: true,
      ModuleName: true,
      CreditLoad: true,
    },
  });

  return { modules: moduleDetails, semesterCode };
}

/**
 * Get CA scores for a student in a specific module
 *
 * @param studentId - Student ID
 * @param moduleCode - Module code
 * @param semester - Optional semester code. If not provided, uses student's current semester
 */
export async function getStudentCAScores(
  studentId: string,
  moduleCode: string,
  semester?: string
) {
  // Determine semester code
  let semesterCode = semester;

  if (!semesterCode) {
    // Get current semester from student info if not provided
    const studentInfo = await prisma.sm_student_information.findFirst({
      where: { StudentID: studentId },
      select: { StudentSemester: true },
    });

    semesterCode = studentInfo?.StudentSemester || undefined;
  }

  if (!semesterCode) {
    throw notFoundError('Semester information');
  }

  // Get module details
  const module = await prisma.am_module_running.findFirst({
    where: { ModuleCode: moduleCode },
    select: {
      ModuleCode: true,
      ModuleName: true,
    },
  });

  if (!module) {
    throw notFoundError('Module');
  }

  // Get CA settings for the module
  const caSettings = await prisma.sm_module_ca_settings.findMany({
    where: {
      ModuleCode: moduleCode,
      SemesterCode: semesterCode,
    },
    select: {
      EntryID: true,
      CAName: true,
      CADescription: true,
      CAMarked: true,
      CAPerCon: true,
    },
    orderBy: {
      EntryID: 'asc',
    },
  });

  if (!caSettings || caSettings.length === 0) {
    return {
      moduleCode,
      moduleName: module.ModuleName || '',
      components: [],
    };
  }

  // Get CA scores for the student
  const caScores = await prisma.sm_module_ca_entry.findMany({
    where: {
      StudentID: studentId,
      SettingsID: {
        in: caSettings.map((s) => s.EntryID),
      },
    },
    select: {
      SettingsID: true,
      CAScore: true,
    },
  });

  // Map scores to settings
  const scoreMap = new Map(
    caScores.map((score) => [score.SettingsID, score.CAScore])
  );

  // Build components array
  // NOTE: CAPerCon represents the percentage contribution to total CA (all components sum to 100%)
  // Example: If Quiz 1 has CAPerCon=30, it contributes 30% to the total CA score
  const components: CAComponent[] = caSettings.map((setting) => {
    // Get student's actual score from sm_module_ca_entry
    const score = scoreMap.get(setting.EntryID) || 0;

    // Get max possible score from sm_module_ca_settings
    const maxScore = setting.CAMarked || 0;

    // Get percentage weight (contribution to total CA)
    const percentage = setting.CAPerCon || 0;

    // Calculate contribution: what percentage this component contributes to total CA (0-100 range)
    // Formula: (student_score / max_score) * percentage_weight
    // Example: (8/10) * 30 = 24 (contributes 24% to total CA)
    const contribution =
      maxScore > 0 ? (score / maxScore) * percentage : 0;

    return {
      name: setting.CAName,
      score,                  // Raw score from database
      maxScore,               // Max possible score
      percentage,             // Weight of this component (sums to 100% across all components)
      contribution: Math.round(contribution * 100) / 100, // Percentage contribution to total CA
      missing: score === 0 && scoreMap.has(setting.EntryID) === false,
    };
  });

  return {
    moduleCode,
    moduleName: module.ModuleName || '',
    components,
  };
}

/**
 * Calculate total CA scores including raw, percentage, and weighted scores
 *
 * @param components - Array of CA components with scores
 * @returns Object containing raw scores, CA percentage, and weighted score
 *
 * Example calculation:
 * - Components: Quiz (8/10, weight 30%), Test (16/20, weight 70%)
 * - Raw: (8+16) = 24 out of (10+20) = 30
 * - CA Percentage: (8/10)*30 + (16/20)*70 = 24 + 56 = 80%
 * - Weighted (if CA = 40% of final): 80 * 0.4 = 32 out of 40
 */
export function calculateTotalCA(components: CAComponent[]): {
  rawTotalScore: number;      // Sum of actual scores
  rawMaxScore: number;        // Sum of max possible scores
  caPercentage: number;       // Calculated CA percentage (0-100)
  totalPercentageWeight: number; // Sum of percentage weights (should be 100)
} {
  // Calculate raw total score (sum of all actual scores from database)
  const rawTotalScore = components.reduce(
    (sum, component) => sum + component.score,
    0
  );

  // Calculate raw max score (sum of all max possible scores)
  const rawMaxScore = components.reduce(
    (sum, component) => sum + component.maxScore,
    0
  );

  // Calculate CA percentage (sum of all weighted contributions, 0-100 range)
  // This represents the student's overall CA performance as a percentage
  const caPercentage = components.reduce(
    (sum, component) => sum + component.contribution,
    0
  );

  // Sum of all percentage weights (should equal 100 if all components configured correctly)
  const totalPercentageWeight = components.reduce(
    (sum, component) => sum + component.percentage,
    0
  );

  return {
    rawTotalScore: Math.round(rawTotalScore * 100) / 100,
    rawMaxScore: Math.round(rawMaxScore * 100) / 100,
    caPercentage: Math.round(caPercentage * 100) / 100,
    totalPercentageWeight: Math.round(totalPercentageWeight * 100) / 100,
  };
}

/**
 * Get module lecturer (stub - extend based on actual database schema)
 */
export async function getModuleLecturer(moduleCode: string): Promise<string> {
  // This would typically fetch from a lecturer assignment table
  // For now, return a placeholder
  return 'To be assigned';
}
