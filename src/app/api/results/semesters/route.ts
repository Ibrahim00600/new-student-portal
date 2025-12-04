import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const semesters = [
      {
        code: '25A',
        name: '2024/2025 Academic Session - First Semester',
        startDate: '2024-09-01',
        endDate: '2025-01-31',
        isActive: true,
        resultsPublished: true,
        gpa: 3.5,
        totalCredits: 14,
        modules: 5
      },
      {
        code: '24B',
        name: '2023/2024 Academic Session - Second Semester',
        startDate: '2024-02-01',
        endDate: '2024-06-30',
        isActive: false,
        resultsPublished: true,
        gpa: 3.3,
        totalCredits: 14,
        modules: 5
      }
    ];
    
    return new Response(JSON.stringify({
      success: true,
      data: semesters
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=600'
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to load semesters'
    }), { status: 500 });
  }
}