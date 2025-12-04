import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    console.log('[ASSESSMENT] Loading summary for khalfani0003...');
    
    const summaryData = {
      totalModules: 5,
      completedAssessments: 12,
      pendingAssessments: 3,
      averageScore: 78.5,
      lastUpdated: new Date().toISOString(),
      semesterGPA: 3.5,
      modules: [
        {
          moduleCode: 'CSC101',
          moduleName: 'Introduction to Programming',
          totalCA: 40,
          obtainedCA: 32,
          percentage: 80,
          status: 'completed',
          rawTotalScore: 32,
          rawMaxScore: 40,
          caPercentage: 80,
          components: [
            { 
              id: 1, 
              type: 'Quiz', 
              title: 'Quiz 1 - Basics', 
              maxScore: 10, 
              obtainedScore: 8, 
              weight: 25, 
              status: 'completed',
              percentage: 80,
              date: '2024-09-15'
            },
            { 
              id: 2, 
              type: 'Assignment', 
              title: 'Assignment 1 - Programming Exercise', 
              maxScore: 20, 
              obtainedScore: 16, 
              weight: 50, 
              status: 'completed',
              percentage: 80,
              date: '2024-10-01'
            },
            { 
              id: 3, 
              type: 'Test', 
              title: 'Mid-term Test', 
              maxScore: 10, 
              obtainedScore: 8, 
              weight: 25, 
              status: 'completed',
              percentage: 80,
              date: '2024-10-15'
            }
          ]
        },
        {
          moduleCode: 'CSC102',
          moduleName: 'Computer Fundamentals',
          totalCA: 40,
          obtainedCA: 35,
          percentage: 87.5,
          status: 'completed',
          rawTotalScore: 35,
          rawMaxScore: 40,
          caPercentage: 87.5,
          components: [
            { 
              id: 1, 
              type: 'Quiz', 
              title: 'Quiz 1 - Computer Basics', 
              maxScore: 15, 
              obtainedScore: 13, 
              weight: 30, 
              status: 'completed',
              percentage: 86.7,
              date: '2024-09-20'
            },
            { 
              id: 2, 
              type: 'Assignment', 
              title: 'Assignment 1 - System Analysis', 
              maxScore: 25, 
              obtainedScore: 22, 
              weight: 70, 
              status: 'completed',
              percentage: 88,
              date: '2024-10-05'
            }
          ]
        },
        {
          moduleCode: 'MTH101',
          moduleName: 'Mathematics I',
          totalCA: 40,
          obtainedCA: 28,
          percentage: 70,
          status: 'completed',
          rawTotalScore: 28,
          rawMaxScore: 40,
          caPercentage: 70,
          components: [
            { 
              id: 1, 
              type: 'Test', 
              title: 'Test 1 - Algebra', 
              maxScore: 20, 
              obtainedScore: 14, 
              weight: 50, 
              status: 'completed',
              percentage: 70,
              date: '2024-09-25'
            },
            { 
              id: 2, 
              type: 'Assignment', 
              title: 'Assignment 1 - Calculus Problems', 
              maxScore: 20, 
              obtainedScore: 14, 
              weight: 50, 
              status: 'completed',
              percentage: 70,
              date: '2024-10-10'
            }
          ]
        },
        {
          moduleCode: 'PHY101',
          moduleName: 'Physics I',
          totalCA: 40,
          obtainedCA: 30,
          percentage: 75,
          status: 'completed',
          rawTotalScore: 30,
          rawMaxScore: 40,
          caPercentage: 75,
          components: [
            { 
              id: 1, 
              type: 'Practical', 
              title: 'Lab 1 - Motion and Forces', 
              maxScore: 20, 
              obtainedScore: 15, 
              weight: 60, 
              status: 'completed',
              percentage: 75,
              date: '2024-09-30'
            },
            { 
              id: 2, 
              type: 'Quiz', 
              title: 'Quiz 1 - Mechanics', 
              maxScore: 20, 
              obtainedScore: 15, 
              weight: 40, 
              status: 'completed',
              percentage: 75,
              date: '2024-10-12'
            }
          ]
        },
        {
          moduleCode: 'GNS101',
          moduleName: 'General Studies',
          totalCA: 40,
          obtainedCA: 33,
          percentage: 82.5,
          status: 'completed',
          rawTotalScore: 33,
          rawMaxScore: 40,
          caPercentage: 82.5,
          components: [
            { 
              id: 1, 
              type: 'Essay', 
              title: 'Essay 1 - Critical Thinking', 
              maxScore: 25, 
              obtainedScore: 21, 
              weight: 60, 
              status: 'completed',
              percentage: 84,
              date: '2024-10-08'
            },
            { 
              id: 2, 
              type: 'Presentation', 
              title: 'Group Presentation - Social Issues', 
              maxScore: 15, 
              obtainedScore: 12, 
              weight: 40, 
              status: 'completed',
              percentage: 80,
              date: '2024-10-20'
            }
          ]
        }
      ]
    };
    
    console.log('[ASSESSMENT] Summary loaded successfully');
    return new Response(JSON.stringify({
      success: true,
      data: summaryData
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=300'
      }
    });
  } catch (error) {
    console.error('[ASSESSMENT] Error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to load assessment data'
    }), { status: 500 });
  }
}