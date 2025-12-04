import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    console.log('[TIMETABLE] Loading timetable for khalfani0003...');
    
    const currentDay = new Date().getDay(); // 0 = Sunday, 1 = Monday, etc.
    const currentTime = new Date().toTimeString().split(' ')[0];
    
    const timetable = [
      {
        id: 1,
        moduleCode: 'CSC101',
        moduleName: 'Introduction to Programming',
        lecturer: 'Dr. Smith',
        venue: 'Lab 1',
        day: 'Monday',
        startTime: '08:00',
        endTime: '10:00',
        type: 'Lecture',
        status: currentDay === 1 && currentTime >= '08:00' && currentTime <= '10:00' ? 'ongoing' : 'scheduled'
      },
      {
        id: 2,
        moduleCode: 'CSC102',
        moduleName: 'Computer Fundamentals',
        lecturer: 'Dr. Jones',
        venue: 'Room A1',
        day: 'Tuesday',
        startTime: '10:00',
        endTime: '12:00',
        type: 'Lecture',
        status: currentDay === 2 && currentTime >= '10:00' && currentTime <= '12:00' ? 'ongoing' : 'scheduled'
      },
      {
        id: 3,
        moduleCode: 'MTH101',
        moduleName: 'Mathematics I',
        lecturer: 'Prof. Wilson',
        venue: 'Room B2',
        day: 'Wednesday',
        startTime: '14:00',
        endTime: '16:00',
        type: 'Lecture',
        status: currentDay === 3 && currentTime >= '14:00' && currentTime <= '16:00' ? 'ongoing' : 'scheduled'
      },
      {
        id: 4,
        moduleCode: 'PHY101',
        moduleName: 'Physics I',
        lecturer: 'Dr. Brown',
        venue: 'Physics Lab',
        day: 'Thursday',
        startTime: '08:00',
        endTime: '10:00',
        type: 'Practical',
        status: currentDay === 4 && currentTime >= '08:00' && currentTime <= '10:00' ? 'ongoing' : 'scheduled'
      },
      {
        id: 5,
        moduleCode: 'GNS101',
        moduleName: 'General Studies',
        lecturer: 'Dr. Davis',
        venue: 'Auditorium',
        day: 'Friday',
        startTime: '10:00',
        endTime: '12:00',
        type: 'Lecture',
        status: currentDay === 5 && currentTime >= '10:00' && currentTime <= '12:00' ? 'ongoing' : 'scheduled'
      }
    ];
    
    console.log('[TIMETABLE] Timetable loaded successfully');
    return new Response(JSON.stringify({
      success: true,
      data: timetable
    }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=300'
      }
    });
  } catch (error) {
    console.error('[TIMETABLE] Error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to load timetable'
    }), { status: 500 });
  }
}