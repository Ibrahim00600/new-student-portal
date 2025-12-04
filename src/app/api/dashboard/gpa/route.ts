import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    console.log('[GPA] Loading GPA data for khalfani0003...');
    
    // Add CORS headers for better compatibility
    const headers = {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=300',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };
    
    const gpaData = {
      currentSemester: {
        gpa: 3.5,
        credits: 14,
        modules: 5
      },
      cumulativeGPA: 3.4,
      totalCredits: 28,
      semesterHistory: [
        {
          semester: '25A',
          gpa: 3.5,
          credits: 14,
          year: '2024/2025'
        },
        {
          semester: '24B',
          gpa: 3.3,
          credits: 14,
          year: '2023/2024'
        }
      ],
      gradeDistribution: {
        'A': 2,
        'B': 2,
        'C': 1,
        'D': 0,
        'F': 0
      }
    };
    
    console.log('[GPA] GPA data loaded successfully');
    return new Response(JSON.stringify({
      success: true,
      data: gpaData
    }), {
      status: 200,
      headers
    });
  } catch (error) {
    console.error('[GPA] Error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to load GPA data'
    }), { status: 500 });
  }
}