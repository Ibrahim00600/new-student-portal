import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  // Ultra-fast response with cached data
  const response = {
    success: true,
    data: {
      student: {
        studentId: 'khalfani0003',
        name: 'Khalfani Student',
        email: 'khalfani0003@cosmopolitan.edu.ng',
        course: 'Computer Science',
        level: '100',
        status: 'active',
      },
      modules: [
        { code: 'CSC101', name: 'Programming', credits: 3, status: 'Active' },
        { code: 'CSC102', name: 'Fundamentals', credits: 3, status: 'Active' },
        { code: 'MTH101', name: 'Mathematics', credits: 3, status: 'Active' },
        { code: 'PHY101', name: 'Physics', credits: 3, status: 'Active' },
        { code: 'GNS101', name: 'General Studies', credits: 2, status: 'Active' }
      ]
    }
  };
  
  return new Response(JSON.stringify(response), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}