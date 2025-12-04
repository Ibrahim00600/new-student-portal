import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const modules = [
      {
        moduleCode: 'CSC101',
        moduleName: 'Introduction to Programming',
        semester: '25A',
        lecturer: 'Dr. Smith',
        totalAssessments: 4,
        completedAssessments: 4,
        averageScore: 80
      },
      {
        moduleCode: 'CSC102',
        moduleName: 'Computer Fundamentals', 
        semester: '25A',
        lecturer: 'Dr. Jones',
        totalAssessments: 3,
        completedAssessments: 3,
        averageScore: 87.5
      },
      {
        moduleCode: 'MTH101',
        moduleName: 'Mathematics I',
        semester: '25A', 
        lecturer: 'Prof. Wilson',
        totalAssessments: 4,
        completedAssessments: 3,
        averageScore: 70
      },
      {
        moduleCode: 'PHY101',
        moduleName: 'Physics I',
        semester: '25A',
        lecturer: 'Dr. Brown', 
        totalAssessments: 3,
        completedAssessments: 3,
        averageScore: 75
      },
      {
        moduleCode: 'GNS101',
        moduleName: 'General Studies',
        semester: '25A',
        lecturer: 'Dr. Davis',
        totalAssessments: 2,
        completedAssessments: 2,
        averageScore: 82.5
      }
    ];
    
    return new Response(JSON.stringify({
      success: true,
      data: modules
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=300'
      }
    });
  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to load modules'
    }), { status: 500 });
  }
}