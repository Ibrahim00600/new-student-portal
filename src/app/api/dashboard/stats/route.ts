import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    console.log('[STATS] Loading dashboard stats for khalfani0003...');
    
    const dashboardStats = {
      moduleStats: {
        totalRegistered: 5,
        modulesWithResults: 5,
        pendingEvaluations: 0,
        averageAttendance: 95.5
      },
      semesterProgress: {
        startDate: '2024-09-01',
        endDate: '2025-01-15',
        currentDate: new Date().toISOString().split('T')[0],
        daysRemaining: 42,
        percentageComplete: 68,
        milestones: [
          {
            name: 'Registration Period',
            date: '2024-09-01',
            isPassed: true
          },
          {
            name: 'Mid-Semester Break',
            date: '2024-11-15',
            isPassed: true
          },
          {
            name: 'Examination Period',
            date: '2024-12-15',
            isPassed: false
          },
          {
            name: 'Semester End',
            date: '2025-01-15',
            isPassed: false
          }
        ]
      },
      outstandingPayment: {
        hasOutstanding: false, // No outstanding payment - alert disabled
        amount: 0,
        currency: 'NGN',
        deadline: '2025-01-31',
        isOverdue: false
      }
    };
    
    console.log('[STATS] Dashboard stats loaded successfully');
    return new Response(JSON.stringify({
      success: true,
      data: dashboardStats
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=300'
      }
    });
  } catch (error) {
    console.error('[STATS] Error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to load dashboard stats'
    }), { status: 500 });
  }
}