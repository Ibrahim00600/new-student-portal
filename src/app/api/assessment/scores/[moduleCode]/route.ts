import { NextRequest } from 'next/server';

export async function GET(request: NextRequest, { params }: { params: { moduleCode: string } }) {
  try {
    const moduleCode = params.moduleCode || 'CSC101';
    
    // Sample assessment data for the module
    const assessmentData = {
      moduleCode,
      moduleName: getModuleName(moduleCode),
      semester: '25A',
      assessments: [
        {
          id: 1,
          type: 'Quiz',
          title: 'Quiz 1 - Basics',
          maxScore: 10,
          obtainedScore: 8,
          percentage: 80,
          weight: 10,
          date: '2024-09-15',
          status: 'completed'
        },
        {
          id: 2,
          type: 'Assignment',
          title: 'Assignment 1 - Programming Exercise',
          maxScore: 20,
          obtainedScore: 17,
          percentage: 85,
          weight: 20,
          date: '2024-10-01',
          status: 'completed'
        },
        {
          id: 3,
          type: 'Test',
          title: 'Mid-term Test',
          maxScore: 30,
          obtainedScore: 24,
          percentage: 80,
          weight: 30,
          date: '2024-10-15',
          status: 'completed'
        },
        {
          id: 4,
          type: 'Project',
          title: 'Final Project',
          maxScore: 40,
          obtainedScore: 32,
          percentage: 80,
          weight: 40,
          date: '2024-11-30',
          status: 'completed'
        }
      ],
      totalCA: 40,
      obtainedCA: 32,
      caPercentage: 80,
      examScore: null,
      finalGrade: null
    };
    
    return new Response(JSON.stringify({
      success: true,
      data: assessmentData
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
      error: 'Failed to load module scores'
    }), { status: 500 });
  }
}

function getModuleName(code: string): string {
  const moduleNames: { [key: string]: string } = {
    'CSC101': 'Introduction to Programming',
    'CSC102': 'Computer Fundamentals',
    'MTH101': 'Mathematics I',
    'PHY101': 'Physics I',
    'GNS101': 'General Studies'
  };
  return moduleNames[code] || 'Unknown Module';
}