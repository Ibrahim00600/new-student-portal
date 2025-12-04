/**
 * GPA and CGPA Calculation Utilities
 *
 * Calculates GPA on a 4.0 scale:
 * A = 4.0, B = 3.0, C = 2.0, D = 1.0, F = 0.0
 *
 * Formula:
 * - Quality Points = Grade Point × Credit Units
 * - Semester GPA = Total Quality Points / Total Credit Units
 * - CGPA = Sum of all Quality Points / Sum of all Credit Units (across all semesters)
 */

/**
 * Grade to point mapping on 4.0 scale
 */
export const GRADE_POINTS: Record<string, number> = {
  'A': 4.0,
  'B': 3.0,
  'C': 2.0,
  'D': 1.0,
  'F': 0.0,
};

/**
 * Interface for a course result
 */
export interface CourseResult {
  moduleCode: string;
  moduleTitle: string;
  grade: string;
  creditUnit: number;
  score?: number;
  decision?: string;
}

/**
 * Interface for semester performance
 */
export interface SemesterPerformance {
  semesterCode: string;
  studentSemester: string;
  studentLevel: string;
  courses: CourseResult[];
  totalCreditUnits: number;
  totalCreditUnitsEarned: number;
  totalQualityPoints: number;
  gpa: number;
}

/**
 * Interface for overall performance
 */
export interface OverallPerformance {
  studentId: string;
  semesters: SemesterPerformance[];
  totalCreditUnits: number;
  totalCreditUnitsEarned: number;
  totalQualityPoints: number;
  cgpa: number;
}

/**
 * Converts a letter grade to its grade point on 4.0 scale
 * @param grade - Letter grade (A, B, C, D, F)
 * @returns Grade point value
 */
export function getGradePoint(grade: string): number {
  const normalizedGrade = grade.trim().toUpperCase();
  return GRADE_POINTS[normalizedGrade] ?? 0.0;
}

/**
 * Calculates quality points for a single course
 * @param grade - Letter grade
 * @param creditUnit - Credit units for the course
 * @returns Quality points (grade point × credit units)
 */
export function calculateQualityPoints(grade: string, creditUnit: number): number {
  const gradePoint = getGradePoint(grade);
  return gradePoint * creditUnit;
}

/**
 * Calculates GPA for a semester
 * @param courses - Array of course results
 * @returns Semester GPA
 */
export function calculateSemesterGPA(courses: CourseResult[]): number {
  let totalQualityPoints = 0;
  let totalCreditUnits = 0;

  for (const course of courses) {
    const qualityPoints = calculateQualityPoints(course.grade, course.creditUnit);
    totalQualityPoints += qualityPoints;
    totalCreditUnits += course.creditUnit;
  }

  if (totalCreditUnits === 0) {
    return 0.0;
  }

  return totalQualityPoints / totalCreditUnits;
}

/**
 * Calculates detailed semester performance including GPA
 * @param semesterCode - Unique semester code
 * @param studentSemester - Semester name (e.g., "First Semester")
 * @param studentLevel - Student level (e.g., "100", "200")
 * @param courses - Array of course results
 * @returns Detailed semester performance
 */
export function calculateSemesterPerformance(
  semesterCode: string,
  studentSemester: string,
  studentLevel: string,
  courses: CourseResult[]
): SemesterPerformance {
  let totalQualityPoints = 0;
  let totalCreditUnits = 0;
  let totalCreditUnitsEarned = 0;

  for (const course of courses) {
    const qualityPoints = calculateQualityPoints(course.grade, course.creditUnit);
    totalQualityPoints += qualityPoints;
    totalCreditUnits += course.creditUnit;

    // Count earned credit units (passing grades: A, B, C, D)
    const gradePoint = getGradePoint(course.grade);
    if (gradePoint > 0) {
      totalCreditUnitsEarned += course.creditUnit;
    }
  }

  const gpa = totalCreditUnits > 0 ? totalQualityPoints / totalCreditUnits : 0.0;

  return {
    semesterCode,
    studentSemester,
    studentLevel,
    courses,
    totalCreditUnits,
    totalCreditUnitsEarned,
    totalQualityPoints,
    gpa: parseFloat(gpa.toFixed(2)), // Round to 2 decimal places
  };
}

/**
 * Calculates CGPA (Cumulative GPA) across all semesters
 * @param semesters - Array of semester performances
 * @returns CGPA
 */
export function calculateCGPA(semesters: SemesterPerformance[]): number {
  let totalQualityPoints = 0;
  let totalCreditUnits = 0;

  for (const semester of semesters) {
    totalQualityPoints += semester.totalQualityPoints;
    totalCreditUnits += semester.totalCreditUnits;
  }

  if (totalCreditUnits === 0) {
    return 0.0;
  }

  const cgpa = totalQualityPoints / totalCreditUnits;
  return parseFloat(cgpa.toFixed(2)); // Round to 2 decimal places
}

/**
 * Calculates overall performance with CGPA
 * @param studentId - Student ID
 * @param semesters - Array of semester performances
 * @returns Overall performance with CGPA
 */
export function calculateOverallPerformance(
  studentId: string,
  semesters: SemesterPerformance[]
): OverallPerformance {
  let totalQualityPoints = 0;
  let totalCreditUnits = 0;
  let totalCreditUnitsEarned = 0;

  for (const semester of semesters) {
    totalQualityPoints += semester.totalQualityPoints;
    totalCreditUnits += semester.totalCreditUnits;
    totalCreditUnitsEarned += semester.totalCreditUnitsEarned;
  }

  const cgpa = totalCreditUnits > 0 ? totalQualityPoints / totalCreditUnits : 0.0;

  return {
    studentId,
    semesters,
    totalCreditUnits,
    totalCreditUnitsEarned,
    totalQualityPoints,
    cgpa: parseFloat(cgpa.toFixed(2)),
  };
}

/**
 * Determines academic standing based on CGPA
 * @param cgpa - Cumulative GPA
 * @returns Academic standing classification
 */
export function getAcademicStanding(cgpa: number): string {
  if (cgpa >= 3.5) return 'First Class Honours';
  if (cgpa >= 3.0) return 'Second Class Honours (Upper Division)';
  if (cgpa >= 2.5) return 'Second Class Honours (Lower Division)';
  if (cgpa >= 2.0) return 'Third Class Honours';
  if (cgpa >= 1.0) return 'Pass';
  return 'Fail';
}
