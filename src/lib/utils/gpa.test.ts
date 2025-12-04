import { describe, it, expect } from 'vitest';
import {
  GRADE_POINTS,
  calculateGradePoint,
  calculateSemesterGPA,
  calculateCGPA,
  calculateCreditsCompleted,
  getGradeClassification,
  isOnProbation,
  isPassingGrade,
} from './gpa';

describe('GPA Calculation Utilities', () => {
  describe('calculateGradePoint', () => {
    it('should return correct grade point for A', () => {
      expect(calculateGradePoint('A')).toBe(5.0);
    });

    it('should return correct grade point for B', () => {
      expect(calculateGradePoint('B')).toBe(4.0);
    });

    it('should return correct grade point for C', () => {
      expect(calculateGradePoint('C')).toBe(2.5);
    });

    it('should return correct grade point for F', () => {
      expect(calculateGradePoint('F')).toBe(0.0);
    });

    it('should be case insensitive', () => {
      expect(calculateGradePoint('a')).toBe(5.0);
      expect(calculateGradePoint('b+')).toBe(4.5);
    });

    it('should return 0 for null grade', () => {
      expect(calculateGradePoint(null)).toBe(0);
    });

    it('should return 0 for undefined grade', () => {
      expect(calculateGradePoint(undefined)).toBe(0);
    });

    it('should return 0 for invalid grade', () => {
      expect(calculateGradePoint('Z')).toBe(0);
    });

    it('should handle all grade variations', () => {
      expect(calculateGradePoint('A-')).toBe(4.75);
      expect(calculateGradePoint('B+')).toBe(4.5);
      expect(calculateGradePoint('B-')).toBe(3.5);
      expect(calculateGradePoint('C+')).toBe(3.0);
      expect(calculateGradePoint('C-')).toBe(2.0);
      expect(calculateGradePoint('D+')).toBe(1.5);
      expect(calculateGradePoint('D')).toBe(1.0);
      expect(calculateGradePoint('E')).toBe(0.5);
    });
  });

  describe('calculateSemesterGPA', () => {
    it('should calculate GPA correctly for single module', () => {
      const results = [
        { grade: 'A', credits: 3 },
      ];

      const gpa = calculateSemesterGPA(results);
      expect(gpa).toBe(5.0);
    });

    it('should calculate GPA correctly for multiple modules with same grade', () => {
      const results = [
        { grade: 'A', credits: 3 },
        { grade: 'A', credits: 3 },
        { grade: 'A', credits: 3 },
      ];

      const gpa = calculateSemesterGPA(results);
      expect(gpa).toBe(5.0);
    });

    it('should calculate weighted GPA correctly for different grades', () => {
      const results = [
        { grade: 'A', credits: 3 },   // 5.0 * 3 = 15.0
        { grade: 'B', credits: 3 },   // 4.0 * 3 = 12.0
        { grade: 'C', credits: 3 },   // 2.5 * 3 = 7.5
      ];

      const gpa = calculateSemesterGPA(results);
      // Total: 34.5 / 9 = 3.833...
      expect(gpa).toBe(3.83);
    });

    it('should calculate weighted GPA correctly for different credit hours', () => {
      const results = [
        { grade: 'A', credits: 4 },   // 5.0 * 4 = 20.0
        { grade: 'B', credits: 3 },   // 4.0 * 3 = 12.0
        { grade: 'C', credits: 2 },   // 2.5 * 2 = 5.0
      ];

      const gpa = calculateSemesterGPA(results);
      // Total: 37.0 / 9 = 4.111...
      expect(gpa).toBe(4.11);
    });

    it('should return 0 for empty results', () => {
      const gpa = calculateSemesterGPA([]);
      expect(gpa).toBe(0);
    });

    it('should handle null grades', () => {
      const results = [
        { grade: 'A', credits: 3 },
        { grade: null, credits: 3 },
        { grade: 'B', credits: 3 },
      ];

      const gpa = calculateSemesterGPA(results);
      // (5.0*3 + 0*3 + 4.0*3) / 9 = 27/9 = 3.0
      expect(gpa).toBe(3.0);
    });

    it('should handle all failing grades', () => {
      const results = [
        { grade: 'F', credits: 3 },
        { grade: 'F', credits: 3 },
      ];

      const gpa = calculateSemesterGPA(results);
      expect(gpa).toBe(0);
    });

    it('should round to 2 decimal places', () => {
      const results = [
        { grade: 'A', credits: 3 },
        { grade: 'B+', credits: 3 },
        { grade: 'B-', credits: 3 },
      ];

      const gpa = calculateSemesterGPA(results);
      // (5.0 + 4.5 + 3.5) * 3 / 9 = 13.0 / 3 = 4.333...
      expect(gpa).toBe(4.33);
    });
  });

  describe('calculateCGPA', () => {
    it('should calculate CGPA correctly for single semester', () => {
      const semesterResults = [
        { weightedGradePoint: 45.0, credits: 9 }, // GPA: 5.0
      ];

      const cgpa = calculateCGPA(semesterResults);
      expect(cgpa).toBe(5.0);
    });

    it('should calculate CGPA correctly for multiple semesters', () => {
      const semesterResults = [
        { weightedGradePoint: 45.0, credits: 9 },  // GPA: 5.0
        { weightedGradePoint: 36.0, credits: 9 },  // GPA: 4.0
        { weightedGradePoint: 27.0, credits: 9 },  // GPA: 3.0
      ];

      const cgpa = calculateCGPA(semesterResults);
      // (45 + 36 + 27) / (9 + 9 + 9) = 108 / 27 = 4.0
      expect(cgpa).toBe(4.0);
    });

    it('should calculate CGPA correctly for different credit hours', () => {
      const semesterResults = [
        { weightedGradePoint: 60.0, credits: 12 }, // GPA: 5.0
        { weightedGradePoint: 24.0, credits: 6 },  // GPA: 4.0
      ];

      const cgpa = calculateCGPA(semesterResults);
      // (60 + 24) / (12 + 6) = 84 / 18 = 4.666...
      expect(cgpa).toBe(4.67);
    });

    it('should return 0 for empty semester results', () => {
      const cgpa = calculateCGPA([]);
      expect(cgpa).toBe(0);
    });

    it('should handle semesters with 0 credits', () => {
      const semesterResults = [
        { weightedGradePoint: 45.0, credits: 9 },
        { weightedGradePoint: 0, credits: 0 },
      ];

      const cgpa = calculateCGPA(semesterResults);
      expect(cgpa).toBe(5.0);
    });

    it('should round to 2 decimal places', () => {
      const semesterResults = [
        { weightedGradePoint: 40.5, credits: 9 },
        { weightedGradePoint: 31.5, credits: 9 },
      ];

      const cgpa = calculateCGPA(semesterResults);
      // 72 / 18 = 4.0
      expect(cgpa).toBe(4.0);
    });
  });

  describe('calculateCreditsCompleted', () => {
    it('should calculate total credits correctly', () => {
      const semesterResults = [
        { earnedCredits: 9 },
        { earnedCredits: 12 },
        { earnedCredits: 9 },
      ];

      const total = calculateCreditsCompleted(semesterResults);
      expect(total).toBe(30);
    });

    it('should return 0 for empty results', () => {
      const total = calculateCreditsCompleted([]);
      expect(total).toBe(0);
    });

    it('should handle single semester', () => {
      const semesterResults = [
        { earnedCredits: 15 },
      ];

      const total = calculateCreditsCompleted(semesterResults);
      expect(total).toBe(15);
    });

    it('should handle 0 credits', () => {
      const semesterResults = [
        { earnedCredits: 0 },
        { earnedCredits: 12 },
      ];

      const total = calculateCreditsCompleted(semesterResults);
      expect(total).toBe(12);
    });
  });

  describe('getGradeClassification', () => {
    it('should return First Class Honours for GPA >= 4.5', () => {
      expect(getGradeClassification(5.0)).toBe('First Class Honours');
      expect(getGradeClassification(4.5)).toBe('First Class Honours');
      expect(getGradeClassification(4.75)).toBe('First Class Honours');
    });

    it('should return Second Class Honours (Upper) for GPA >= 3.5', () => {
      expect(getGradeClassification(4.49)).toBe('Second Class Honours (Upper Division)');
      expect(getGradeClassification(3.5)).toBe('Second Class Honours (Upper Division)');
      expect(getGradeClassification(4.0)).toBe('Second Class Honours (Upper Division)');
    });

    it('should return Second Class Honours (Lower) for GPA >= 2.5', () => {
      expect(getGradeClassification(3.49)).toBe('Second Class Honours (Lower Division)');
      expect(getGradeClassification(2.5)).toBe('Second Class Honours (Lower Division)');
      expect(getGradeClassification(3.0)).toBe('Second Class Honours (Lower Division)');
    });

    it('should return Third Class Honours for GPA >= 1.5', () => {
      expect(getGradeClassification(2.49)).toBe('Third Class Honours');
      expect(getGradeClassification(1.5)).toBe('Third Class Honours');
      expect(getGradeClassification(2.0)).toBe('Third Class Honours');
    });

    it('should return Pass for GPA >= 1.0', () => {
      expect(getGradeClassification(1.49)).toBe('Pass');
      expect(getGradeClassification(1.0)).toBe('Pass');
      expect(getGradeClassification(1.25)).toBe('Pass');
    });

    it('should return Fail for GPA < 1.0', () => {
      expect(getGradeClassification(0.99)).toBe('Fail');
      expect(getGradeClassification(0.5)).toBe('Fail');
      expect(getGradeClassification(0.0)).toBe('Fail');
    });
  });

  describe('isOnProbation', () => {
    it('should return true for GPA < 2.0 and > 0', () => {
      expect(isOnProbation(1.99)).toBe(true);
      expect(isOnProbation(1.5)).toBe(true);
      expect(isOnProbation(1.0)).toBe(true);
      expect(isOnProbation(0.5)).toBe(true);
    });

    it('should return false for GPA >= 2.0', () => {
      expect(isOnProbation(2.0)).toBe(false);
      expect(isOnProbation(2.5)).toBe(false);
      expect(isOnProbation(5.0)).toBe(false);
    });

    it('should return false for GPA = 0', () => {
      expect(isOnProbation(0.0)).toBe(false);
    });

    it('should handle edge cases', () => {
      expect(isOnProbation(0.01)).toBe(true);
      expect(isOnProbation(1.99)).toBe(true);
      expect(isOnProbation(2.01)).toBe(false);
    });
  });

  describe('isPassingGrade', () => {
    it('should return true for passing grades', () => {
      expect(isPassingGrade('A')).toBe(true);
      expect(isPassingGrade('B')).toBe(true);
      expect(isPassingGrade('C')).toBe(true);
      expect(isPassingGrade('D')).toBe(true);
      expect(isPassingGrade('D+')).toBe(true);
    });

    it('should return false for failing grades', () => {
      expect(isPassingGrade('F')).toBe(false);
      expect(isPassingGrade('E')).toBe(false);
    });

    it('should return false for null grade', () => {
      expect(isPassingGrade(null)).toBe(false);
    });

    it('should return false for empty string', () => {
      expect(isPassingGrade('')).toBe(false);
    });

    it('should be case insensitive', () => {
      expect(isPassingGrade('a')).toBe(true);
      expect(isPassingGrade('f')).toBe(false);
    });

    it('should handle grade variations', () => {
      expect(isPassingGrade('A-')).toBe(true);
      expect(isPassingGrade('B+')).toBe(true);
      expect(isPassingGrade('C-')).toBe(true);
    });

    it('should return false for invalid grades', () => {
      expect(isPassingGrade('Z')).toBe(false);
      expect(isPassingGrade('Invalid')).toBe(false);
    });
  });

  describe('GRADE_POINTS constant', () => {
    it('should have all expected grades', () => {
      expect(GRADE_POINTS).toHaveProperty('A');
      expect(GRADE_POINTS).toHaveProperty('A-');
      expect(GRADE_POINTS).toHaveProperty('B+');
      expect(GRADE_POINTS).toHaveProperty('B');
      expect(GRADE_POINTS).toHaveProperty('B-');
      expect(GRADE_POINTS).toHaveProperty('C+');
      expect(GRADE_POINTS).toHaveProperty('C');
      expect(GRADE_POINTS).toHaveProperty('C-');
      expect(GRADE_POINTS).toHaveProperty('D+');
      expect(GRADE_POINTS).toHaveProperty('D');
      expect(GRADE_POINTS).toHaveProperty('E');
      expect(GRADE_POINTS).toHaveProperty('F');
    });

    it('should have correct point values in descending order', () => {
      expect(GRADE_POINTS['A']).toBeGreaterThan(GRADE_POINTS['B']);
      expect(GRADE_POINTS['B']).toBeGreaterThan(GRADE_POINTS['C']);
      expect(GRADE_POINTS['C']).toBeGreaterThan(GRADE_POINTS['D']);
      expect(GRADE_POINTS['D']).toBeGreaterThan(GRADE_POINTS['E']);
      expect(GRADE_POINTS['E']).toBeGreaterThan(GRADE_POINTS['F']);
    });

    it('should have F as 0 points', () => {
      expect(GRADE_POINTS['F']).toBe(0);
    });
  });
});
