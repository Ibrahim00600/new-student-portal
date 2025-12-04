import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    console.log('[RESULTS] Loading results summary for khalfani0003...');
    
    // Add CORS headers for better compatibility
    const headers = {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=300',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };
    
    const resultsSummary = {
      studentId: 'khalfani0003',
      currentSemester: '25A',
      semesterName: '2024/2025 Academic Session - First Semester',
      cumulativeGPA: 3.4,
      totalCredits: 28,
      completedSemesters: 2,
      currentSemesterGPA: 3.5,
      currentSemesterCredits: 14,
      lastUpdated: new Date().toISOString(),
      resultsPublished: true,
      results: [
        {
          moduleCode: 'CSC101',
          moduleName: 'Introduction to Programming',
          credits: 3,
          grade: 'B+',
          gradePoints: 3.3,
          score: 78,
          caScore: 32,
          examScore: 46,
          totalScore: 78,
          status: 'passed',
          semester: '25A',
          lecturer: 'Dr. Smith'
        },
        {
          moduleCode: 'CSC102',
          moduleName: 'Computer Fundamentals',
          credits: 3,
          grade: 'A-',
          gradePoints: 3.7,
          score: 85,
          caScore: 35,
          examScore: 50,
          totalScore: 85,
          status: 'passed',
          semester: '25A',
          lecturer: 'Dr. Jones'
        },
        {
          moduleCode: 'MTH101',
          moduleName: 'Mathematics I',
          credits: 3,
          grade: 'B',
          gradePoints: 3.0,
          score: 72,
          caScore: 28,
          examScore: 44,
          totalScore: 72,
          status: 'passed',
          semester: '25A',
          lecturer: 'Prof. Wilson'
        },
        {
          moduleCode: 'PHY101',
          moduleName: 'Physics I',
          credits: 3,
          grade: 'B+',
          gradePoints: 3.3,
          score: 76,
          caScore: 30,
          examScore: 46,
          totalScore: 76,
          status: 'passed',
          semester: '25A',
          lecturer: 'Dr. Brown'
        },
        {
          moduleCode: 'GNS101',
          moduleName: 'General Studies',
          credits: 2,
          grade: 'A',
          gradePoints: 4.0,
          score: 88,
          caScore: 33,
          examScore: 55,
          totalScore: 88,
          status: 'passed',
          semester: '25A',
          lecturer: 'Dr. Davis'
        }
      ],
      gradeDistribution: {
        'A': 1,
        'A-': 1,
        'B+': 2,
        'B': 1,
        'B-': 0,
        'C+': 0,
        'C': 0,
        'D': 0,
        'F': 0
      },
      semesterSummary: {
        totalModules: 5,
        passedModules: 5,
        failedModules: 0,
        averageScore: 79.8,
        highestScore: 88,
        lowestScore: 72
      }
    };
    
    console.log('[RESULTS] Results summary loaded successfully');
    return new Response(JSON.stringify({
      success: true,
      data: resultsSummary
    }), {
      status: 200,
      headers
    });
  } catch (error) {
    console.error('[RESULTS] Error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to load results summary'
    }), { status: 500 });
  }
}