/**
 * Assessment Module Types
 * Defines all TypeScript interfaces and types for the Continuous Assessment (CA) module
 */

/**
 * Registered module for a semester
 */
export interface AssessmentModule {
  moduleCode: string;
  moduleName: string;
  credits: number;
  semester: string;
  lecturer?: string;
  totalCAScore?: number; // Out of 100
  totalCAWeight: number; // e.g., 40 for 40% CA, 60% exam
  examWeight: number; // e.g., 60 for 60% exam
}

/**
 * CA component types
 */
export type CAComponentType =
  | 'quiz'
  | 'assignment'
  | 'test'
  | 'project'
  | 'presentation'
  | 'lab'
  | 'participation'
  | 'midterm'
  | 'other';

/**
 * Individual CA component for a module
 */
export interface CAComponent {
  id: string;
  type: CAComponentType;
  name: string; // e.g., "Quiz 1", "Assignment 2"
  description?: string;
  maxScore: number; // Maximum possible score
  obtainedScore?: number; // Student's score (undefined if not graded yet)
  weight: number; // Percentage weight in total CA (e.g., 10 for 10%)
  dueDate?: string; // ISO date string
  submittedDate?: string; // ISO date string
  status: 'pending' | 'submitted' | 'graded' | 'missing' | 'late';
  feedback?: string;
  gradedDate?: string; // ISO date string
}

/**
 * Complete CA scores for a module
 *
 * Example:
 * - Student scored 80/100 on CA components
 * - rawTotalScore: 80 (sum of actual scores)
 * - rawMaxScore: 100 (sum of max possible scores)
 * - caPercentage: 80.0 (calculated CA percentage, 0-100 range)
 * - weightedCAScore: 32.0 (contribution to final grade: 80% * 40 = 32)
 * - totalCAWeight: 40 (CA is 40% of final grade, exam is 60%)
 */
export interface ModuleCAScores {
  moduleCode: string;
  moduleName: string;
  semester: string;
  rawTotalScore: number;       // Sum of all obtained scores from components
  rawMaxScore: number;          // Sum of all max possible scores
  caPercentage: number;         // Overall CA percentage (0-100)
  weightedCAScore: number;      // Contribution to final grade (caPercentage * 0.4)
  totalCAWeight: number;        // CA weight in final grade (typically 40)
  components: CAComponent[];
  averageScore?: number;        // Class average for comparison
  rank?: number;                // Student's rank in class
  totalStudents?: number;
  lastUpdated: string;          // ISO date string
}

/**
 * CA performance summary across all modules
 */
export interface CAPerformanceSummary {
  semester: string;
  modules: ModuleCAScores[];
  overallAverage: number; // Average CA score across all modules
  highestScore: number;
  lowestScore: number;
  modulesWithMissingScores: string[]; // Module codes with missing scores
}

/**
 * CA performance chart data point
 */
export interface CAPerformanceChartData {
  moduleCode: string;
  moduleName: string;
  score: number;
  maxScore: number;
  percentage: number;
  average?: number; // Class average for comparison
}

/**
 * CA component breakdown for display
 */
export interface CABreakdownItem {
  component: CAComponent;
  percentage: number; // Percentage of max score
  contribution: number; // Contribution to total CA score
  status: 'excellent' | 'good' | 'fair' | 'poor' | 'missing';
}

/**
 * CA filters
 */
export interface CAFilters {
  semester?: string;
  moduleCode?: string;
  componentType?: CAComponentType;
  status?: 'pending' | 'submitted' | 'graded' | 'missing' | 'late';
}

/**
 * CA status thresholds
 */
export const CA_THRESHOLDS = {
  EXCELLENT: 80,
  GOOD: 70,
  FAIR: 60,
  POOR: 50,
} as const;

/**
 * Helper function to determine CA component status based on percentage
 */
export function getCAComponentStatus(percentage: number): 'excellent' | 'good' | 'fair' | 'poor' | 'missing' {
  if (percentage >= CA_THRESHOLDS.EXCELLENT) return 'excellent';
  if (percentage >= CA_THRESHOLDS.GOOD) return 'good';
  if (percentage >= CA_THRESHOLDS.FAIR) return 'fair';
  if (percentage >= CA_THRESHOLDS.POOR) return 'poor';
  return 'missing';
}

/**
 * Helper function to get color for CA status
 */
export function getCAStatusColor(status: 'excellent' | 'good' | 'fair' | 'poor' | 'missing'): string {
  switch (status) {
    case 'excellent':
      return 'text-green-600 bg-green-50 border-green-200';
    case 'good':
      return 'text-blue-600 bg-blue-50 border-blue-200';
    case 'fair':
      return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    case 'poor':
      return 'text-orange-600 bg-orange-50 border-orange-200';
    case 'missing':
      return 'text-red-600 bg-red-50 border-red-200';
  }
}

/**
 * Helper function to calculate total CA score from components
 */
export function calculateTotalCAScore(components: CAComponent[], totalCAWeight: number): number {
  const totalPercentage = components.reduce((sum, component) => {
    if (component.obtainedScore !== undefined && component.maxScore > 0) {
      const percentage = (component.obtainedScore / component.maxScore) * 100;
      return sum + (percentage * component.weight / 100);
    }
    return sum;
  }, 0);

  return (totalPercentage / 100) * totalCAWeight;
}

/**
 * Helper function to calculate CA breakdown items
 */
export function calculateCABreakdown(components: CAComponent[], totalCAWeight: number): CABreakdownItem[] {
  return components.map(component => {
    const percentage = component.obtainedScore !== undefined && component.maxScore > 0
      ? (component.obtainedScore / component.maxScore) * 100
      : 0;

    const contribution = (percentage * component.weight / 100) * (totalCAWeight / 100);

    const status = component.obtainedScore === undefined
      ? 'missing'
      : getCAComponentStatus(percentage);

    return {
      component,
      percentage,
      contribution,
      status,
    };
  });
}

/**
 * Helper function to format CA component type
 */
export function formatCAComponentType(type: CAComponentType): string {
  switch (type) {
    case 'quiz':
      return 'Quiz';
    case 'assignment':
      return 'Assignment';
    case 'test':
      return 'Test';
    case 'project':
      return 'Project';
    case 'presentation':
      return 'Presentation';
    case 'lab':
      return 'Lab Work';
    case 'participation':
      return 'Participation';
    case 'midterm':
      return 'Midterm';
    case 'other':
      return 'Other';
  }
}
