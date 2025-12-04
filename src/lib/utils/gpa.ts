/**
 * GPA Calculation Utilities
 *
 * Utility functions for calculating Grade Point Average (GPA) and
 * Cumulative Grade Point Average (CGPA) based on student results.
 */

// Grade point mappings based on common grading systems
export const GRADE_POINTS: Record<string, number> = {
  'A': 5.0,
  'A-': 4.75,
  'B+': 4.5,
  'B': 4.0,
  'B-': 3.5,
  'C+': 3.0,
  'C': 2.5,
  'C-': 2.0,
  'D+': 1.5,
  'D': 1.0,
  'E': 0.5,
  'F': 0.0,
};

/**
 * Calculate grade point for a given grade
 */
export function calculateGradePoint(grade: string | null | undefined): number {
  if (!grade) return 0;
  return GRADE_POINTS[grade.toUpperCase()] || 0;
}

/**
 * Calculate GPA for a single semester
 */
export function calculateSemesterGPA(
  results: Array<{ grade: string | null; credits: number }>
): number {
  if (results.length === 0) return 0;

  let totalWeightedPoints = 0;
  let totalCredits = 0;

  for (const result of results) {
    const gradePoint = calculateGradePoint(result.grade);
    totalWeightedPoints += gradePoint * result.credits;
    totalCredits += result.credits;
  }

  return totalCredits > 0 ? parseFloat((totalWeightedPoints / totalCredits).toFixed(2)) : 0;
}

/**
 * Calculate CGPA from multiple semesters
 */
export function calculateCGPA(
  semesterResults: Array<{ weightedGradePoint: number; credits: number }>
): number {
  if (semesterResults.length === 0) return 0;

  let totalWeightedPoints = 0;
  let totalCredits = 0;

  for (const result of semesterResults) {
    totalWeightedPoints += result.weightedGradePoint;
    totalCredits += result.credits;
  }

  return totalCredits > 0 ? parseFloat((totalWeightedPoints / totalCredits).toFixed(2)) : 0;
}

/**
 * Calculate total credits completed
 */
export function calculateCreditsCompleted(
  semesterResults: Array<{ earnedCredits: number }>
): number {
  return semesterResults.reduce((sum, result) => sum + result.earnedCredits, 0);
}

/**
 * Get grade classification based on GPA
 */
export function getGradeClassification(gpa: number): string {
  if (gpa >= 4.5) return 'First Class Honours';
  if (gpa >= 3.5) return 'Second Class Honours (Upper Division)';
  if (gpa >= 2.5) return 'Second Class Honours (Lower Division)';
  if (gpa >= 1.5) return 'Third Class Honours';
  if (gpa >= 1.0) return 'Pass';
  return 'Fail';
}

/**
 * Check if a student is on probation based on GPA
 */
export function isOnProbation(gpa: number): boolean {
  return gpa < 2.0 && gpa > 0;
}

/**
 * Check if a grade is passing
 */
export function isPassingGrade(grade: string | null): boolean {
  if (!grade) return false;
  const gradePoint = calculateGradePoint(grade);
  return gradePoint >= 1.0; // D or above is passing
}
