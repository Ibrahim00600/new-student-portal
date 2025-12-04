import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const progressData = {
      currentWeek: 12,
      totalWeeks: 16,
      percentage: 75,
      semesterStart: '2024-09-01',
      semesterEnd: '2025-01-31',
      remainingDays: 30,
      milestones: [
        {
          name: 'Mid-term Exams',
          date: '2024-10-15',
          completed: true
        },
        {
          name: 'Assignment Submissions',
          date: '2024-11-30',
          completed: true
        },
        {
          name: 'Final Exams',
          date: '2025-01-15',
          completed: false
        }
      ]
    };
    
    return new Response(JSON.stringify({
      success: true,
      data: progressData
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
      error: 'Failed to load semester progress'
    }), { status: 500 });
  }
}