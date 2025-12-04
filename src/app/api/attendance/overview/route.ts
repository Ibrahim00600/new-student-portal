import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    console.log('[ATTENDANCE] Loading overview for khalfani0003...');
    
    const attendanceOverview = {
      totalSessions: 40,
      attendedSessions: 38,
      absentSessions: 2,
      attendanceRate: 95.0,
      currentSemester: '25A',
      lastUpdated: new Date().toISOString(),
      status: 'excellent',
      modules: [
        {
          moduleCode: 'CSC101',
          moduleName: 'Introduction to Programming',
          totalSessions: 8,
          attendedSessions: 8,
          absentSessions: 0,
          attendanceRate: 100.0,
          lecturer: 'Dr. Smith',
          status: 'excellent',
          recentSessions: [
            { date: '2024-11-25', status: 'present', topic: 'Object-Oriented Programming' },
            { date: '2024-11-22', status: 'present', topic: 'Functions and Methods' },
            { date: '2024-11-18', status: 'present', topic: 'Control Structures' }
          ]
        },
        {
          moduleCode: 'CSC102',
          moduleName: 'Computer Fundamentals',
          totalSessions: 8,
          attendedSessions: 7,
          absentSessions: 1,
          attendanceRate: 87.5,
          lecturer: 'Dr. Jones',
          status: 'good',
          recentSessions: [
            { date: '2024-11-26', status: 'present', topic: 'Computer Networks' },
            { date: '2024-11-23', status: 'absent', topic: 'Operating Systems' },
            { date: '2024-11-19', status: 'present', topic: 'Hardware Components' }
          ]
        },
        {
          moduleCode: 'MTH101',
          moduleName: 'Mathematics I',
          totalSessions: 8,
          attendedSessions: 8,
          absentSessions: 0,
          attendanceRate: 100.0,
          lecturer: 'Prof. Wilson',
          status: 'excellent',
          recentSessions: [
            { date: '2024-11-27', status: 'present', topic: 'Calculus Applications' },
            { date: '2024-11-24', status: 'present', topic: 'Derivatives' },
            { date: '2024-11-20', status: 'present', topic: 'Limits' }
          ]
        },
        {
          moduleCode: 'PHY101',
          moduleName: 'Physics I',
          totalSessions: 8,
          attendedSessions: 7,
          absentSessions: 1,
          attendanceRate: 87.5,
          lecturer: 'Dr. Brown',
          status: 'good',
          recentSessions: [
            { date: '2024-11-28', status: 'present', topic: 'Wave Motion' },
            { date: '2024-11-25', status: 'absent', topic: 'Energy and Work' },
            { date: '2024-11-21', status: 'present', topic: 'Force and Motion' }
          ]
        },
        {
          moduleCode: 'GNS101',
          moduleName: 'General Studies',
          totalSessions: 8,
          attendedSessions: 8,
          absentSessions: 0,
          attendanceRate: 100.0,
          lecturer: 'Dr. Davis',
          status: 'excellent',
          recentSessions: [
            { date: '2024-11-29', status: 'present', topic: 'Critical Thinking Skills' },
            { date: '2024-11-26', status: 'present', topic: 'Communication Skills' },
            { date: '2024-11-22', status: 'present', topic: 'Study Methods' }
          ]
        }
      ],
      weeklyAttendance: [
        { week: 'Week 1', rate: 100 },
        { week: 'Week 2', rate: 95 },
        { week: 'Week 3', rate: 90 },
        { week: 'Week 4', rate: 100 },
        { week: 'Week 5', rate: 95 },
        { week: 'Week 6', rate: 100 },
        { week: 'Week 7', rate: 87.5 },
        { week: 'Week 8', rate: 100 }
      ]
    };
    
    console.log('[ATTENDANCE] Overview loaded successfully');
    return new Response(JSON.stringify({
      success: true,
      data: attendanceOverview
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=300'
      }
    });
  } catch (error) {
    console.error('[ATTENDANCE] Error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to load attendance data'
    }), { status: 500 });
  }
}