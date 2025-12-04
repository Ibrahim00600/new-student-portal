/**
 * Assessment API Response Types
 */

export interface AssessmentModule {
  moduleCode: string;
  moduleName: string;
  creditUnit: number;
  lecturer: string;
  semester: string;
}

export interface AssessmentModulesResponse {
  modules: AssessmentModule[];
}

export interface CAComponent {
  name: string;
  score: number;
  maxScore: number;
  percentage: number;
  contribution: number;
  missing: boolean;
}

/**
 * Assessment scores response for a single module
 *
 * Example for DEP202:
 * - Student scored 80/100
 * - rawTotalScore: 80
 * - rawMaxScore: 100
 * - caPercentage: 80.0
 * - weightedCAScore: 32.0 (80% * 40 = 32)
 * - totalCAWeight: 40
 */
export interface AssessmentScoresResponse {
  moduleCode: string;
  moduleName: string;
  rawTotalScore: number;       // Sum of all obtained scores
  rawMaxScore: number;          // Sum of all max possible scores
  caPercentage: number;         // Overall CA percentage (0-100)
  weightedCAScore: number;      // Contribution to final grade
  totalCAWeight: number;        // CA weight in final grade (typically 40)
  components: CAComponent[];
}
